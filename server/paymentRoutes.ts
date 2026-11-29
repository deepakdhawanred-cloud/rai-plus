import type { Express, NextFunction, Request, Response } from 'express';
import type { FeeTransaction, UserAccount, UserRole } from '../src/types';
import type {
  MerchantPaymentConfigRecord,
  PaymentAuditLogEntry,
  PaymentGatewayProvider,
  PaymentMerchantScope,
  PaymentOrderRecord,
  PaymentProductDomain,
  PaymentRailMode,
  PaymentRefundRecord,
  PaymentWebhookEventRecord,
} from '../src/types/paymentConfig';
import {
  PLATFORM_COO_VERIFICATION_AUTHORITY,
  PLATFORM_COO_VERIFICATION_NOTICES,
  PLATFORM_MERCHANT_CONFIG_ID,
  PLATFORM_MERCHANT_NAME,
  PLATFORM_OFFICIAL_STATIC_QR_URL,
  PLATFORM_OFFICIAL_UPI_ID,
  PLATFORM_UNDERLYING_UPI_PAYEE,
  SUPPORTED_GATEWAY_PROVIDERS,
  buildPublicCheckoutInfo,
  buildUpiPaymentUri,
  canActorManageMerchantPayments,
  generateDeterministicQrSvgDataUrl,
  resolveMerchantScopeForProduct,
  resolveOrderStatusAfterClientAction,
  validateIfscCode,
  validateRefundRequest,
  validateUpiId,
  validateUtrNumber,
} from '../src/utils/paymentEngine.ts';
import {
  decryptSensitiveCredential,
  encryptSensitiveCredential,
  sanitizePaymentConfigForClient,
  verifyWebhookSignature,
} from './paymentVault.ts';
import {
  canActorVerifyCooPlatformPayment,
  computePaidValidityWindow,
} from '../src/utils/trialAccessEngine.ts';
import type { DatabaseState } from './seedData.ts';
import { getDb, saveDb } from './store.ts';
import { createSlidingWindowRateLimiter } from './security.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface PaymentRouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  requireRoles: (roles: UserRole[]) => (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

function makeDefaultPlatformConfig(): MerchantPaymentConfigRecord {
  const nowIso = new Date().toISOString();
  return {
    id: PLATFORM_MERCHANT_CONFIG_ID,
    scope: 'platform',
    schoolId: null,
    merchantLegalName: PLATFORM_MERCHANT_NAME,
    merchantDisplayName: 'The Counsellor (Rai Plus Direct)',
    settlementAccountLabel: 'The Counsellor — Primary Platform Settlement Account',
    gstin: '06AABCT1234K1Z5',
    supportEmail: 'billing@thecounsellor.ai',
    supportPhone: '+91 9992023224',
    upiId: PLATFORM_OFFICIAL_UPI_ID,
    upiPayeeName: PLATFORM_MERCHANT_NAME,
    upiUnderlyingPayeeName: PLATFORM_UNDERLYING_UPI_PAYEE,
    staticQrImageDataUrl: PLATFORM_OFFICIAL_STATIC_QR_URL,
    verificationAuthority: PLATFORM_COO_VERIFICATION_AUTHORITY,
    verificationNoticeLines: [...PLATFORM_COO_VERIFICATION_NOTICES],
    enabledRails: {
      staticUpiQr: true,
      dynamicUpiQr: true,
      upiIntent: true,
      paymentGateway: true,
    },
    bankName: 'ICICI Bank',
    bankIfsc: 'ICIC0000172',
    bankAccountEncrypted: encryptSensitiveCredential('017205009841'),
    gatewayProvider: 'razorpay',
    gatewayMode: 'test',
    gatewayMerchantId: 'merch_the_counsellor',
    gatewayKeyId: 'rzp_test_thecounsellor01',
    gatewayKeySecretEncrypted: encryptSensitiveCredential('rzp_test_secret_thecounsellor_dev_01'),
    gatewayWebhookSecretEncrypted: encryptSensitiveCredential('whsec_thecounsellor_dev_01'),
    manualVerificationFallbackEnabled: true,
    autoGenerateReceiptOnConfirm: true,
    active: true,
    updatedAt: nowIso,
    updatedBy: 'Platform Bootstrap',
  };
}

function makeDefaultSchoolConfig(school: {
  id: string;
  name: string;
  code: string;
  city: string;
}): MerchantPaymentConfigRecord {
  const nowIso = new Date().toISOString();
  const handle = school.code.toLowerCase().replace(/[^a-z0-9]/g, '') || 'school';
  return {
    id: `mcfg-school-${school.id}`,
    scope: 'school',
    schoolId: school.id,
    merchantLegalName: school.name,
    merchantDisplayName: school.name,
    settlementAccountLabel: `${school.name} — Direct School Fee Account`,
    supportEmail: `${handle}@raiplus.in`,
    supportPhone: school.id === 'school-vis-jjr' ? '+91 9992023224' : '+91 9812000000',
    upiId: school.id === 'school-vis-jjr' ? 'viratintschool@sbi' : `${handle}@sbi`,
    upiPayeeName: school.name.slice(0, 40),
    enabledRails: {
      staticUpiQr: true,
      dynamicUpiQr: true,
      upiIntent: true,
      paymentGateway: false,
    },
    bankName: 'State Bank of India',
    bankIfsc: 'SBIN0001539',
    bankAccountEncrypted: encryptSensitiveCredential('3910482015390'),
    gatewayProvider: 'none',
    gatewayMode: 'test',
    manualVerificationFallbackEnabled: true,
    autoGenerateReceiptOnConfirm: true,
    active: true,
    updatedAt: nowIso,
    updatedBy: 'School Tenant Bootstrap',
  };
}

export function ensurePaymentConfigInitialized(db: DatabaseState): boolean {
  let dirty = false;
  if (!Array.isArray(db.merchantPaymentConfigs)) {
    db.merchantPaymentConfigs = [];
    dirty = true;
  }
  if (!Array.isArray(db.paymentOrders)) {
    db.paymentOrders = [];
    dirty = true;
  }
  if (!Array.isArray(db.paymentWebhookEvents)) {
    db.paymentWebhookEvents = [];
    dirty = true;
  }
  if (!Array.isArray(db.paymentRefunds)) {
    db.paymentRefunds = [];
    dirty = true;
  }
  if (!Array.isArray(db.paymentAuditLogs)) {
    db.paymentAuditLogs = [];
    dirty = true;
  }

  const existingPlatform = db.merchantPaymentConfigs.find((c) => c.scope === 'platform');
  if (!existingPlatform) {
    db.merchantPaymentConfigs.unshift(makeDefaultPlatformConfig());
    dirty = true;
  } else {
    // Upgrade legacy placeholder VPA / missing official QR & COO verification policy
    if (existingPlatform.upiId === 'thecounsellor@icici') {
      existingPlatform.upiId = PLATFORM_OFFICIAL_UPI_ID;
      dirty = true;
    }
    if (!existingPlatform.staticQrImageDataUrl) {
      existingPlatform.staticQrImageDataUrl = PLATFORM_OFFICIAL_STATIC_QR_URL;
      dirty = true;
    }
    if (!existingPlatform.upiUnderlyingPayeeName) {
      existingPlatform.upiUnderlyingPayeeName = PLATFORM_UNDERLYING_UPI_PAYEE;
      dirty = true;
    }
    if (!existingPlatform.verificationAuthority) {
      existingPlatform.verificationAuthority = PLATFORM_COO_VERIFICATION_AUTHORITY;
      dirty = true;
    }
    if (!existingPlatform.verificationNoticeLines || existingPlatform.verificationNoticeLines.length === 0) {
      existingPlatform.verificationNoticeLines = [...PLATFORM_COO_VERIFICATION_NOTICES];
      dirty = true;
    }
  }

  for (const sc of db.schools || []) {
    if (!db.merchantPaymentConfigs.some((c) => c.scope === 'school' && c.schoolId === sc.id)) {
      db.merchantPaymentConfigs.push(makeDefaultSchoolConfig(sc));
      dirty = true;
    }
  }

  return dirty;
}

function logPaymentAudit(
  db: DatabaseState,
  entry: Omit<PaymentAuditLogEntry, 'id' | 'timestamp'>,
): void {
  if (!Array.isArray(db.paymentAuditLogs)) db.paymentAuditLogs = [];
  db.paymentAuditLogs.unshift({
    id: `paud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  if (db.paymentAuditLogs.length > 3000) {
    db.paymentAuditLogs.length = 3000;
  }
}

function generateImmutableReceiptNo(db: DatabaseState, scope: PaymentMerchantScope): string {
  const prefix = scope === 'platform' ? 'TC-RCPT' : 'SCH-RCPT';
  const seq = (db.paymentOrders || []).filter((o) => Boolean(o.receiptNo)).length + 1001;
  return `${prefix}-${new Date().getFullYear()}-${seq}`;
}

function reconcileConfirmedOrderToSchoolFeeLedger(
  db: DatabaseState,
  order: PaymentOrderRecord,
): void {
  if (order.scope !== 'school' || !order.schoolId || order.productDomain !== 'school_fee') {
    return;
  }
  if (!order.studentId) return;
  const student = (db.students || []).find(
    (s) => s.id === order.studentId && s.schoolId === order.schoolId,
  );
  if (!student) return;

  // Idempotent guard: never double-post same receiptNo into feeTransactions
  if (
    order.receiptNo &&
    (db.feeTransactions || []).some(
      (tx) => tx.schoolId === order.schoolId && tx.receiptNo === order.receiptNo,
    )
  ) {
    return;
  }

  const tx: FeeTransaction = {
    id: `fee-pay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    schoolId: order.schoolId,
    studentId: student.id,
    studentName: student.name,
    classSection: student.classSection,
    schedule: 'Quarterly',
    amountDueInr: order.amountInr,
    concessionInr: order.discountInr,
    amountPaidInr: order.amountInr,
    receiptNo: order.receiptNo || `SCH-${Date.now()}`,
    status: 'Paid',
    paidDate: new Date().toISOString().slice(0, 10),
  };
  db.feeTransactions.unshift(tx);
  student.feeBalanceInr = Math.max(0, (student.feeBalanceInr || 0) - order.amountInr);
}

/**
 * Unlocks portal access & activates paid subscriptions when the COO (or verified gateway webhook)
 * confirms a Platform ('The Counsellor') payment order.
 * Records verifier ID, timestamp, UTR, configurable validity duration & pushes student notification.
 */
function reconcileConfirmedPlatformAccountAccess(
  db: DatabaseState,
  order: PaymentOrderRecord,
  decision: 'Approved' | 'Rejected',
  actor?: UserAccount,
  durationDaysOverride?: number,
): void {
  if (order.scope !== 'platform' || !order.payerUserId) return;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  if (!Array.isArray(db.hubNotifications)) db.hubNotifications = [];

  const user = (db.users || []).find((u) => u.id === order.payerUserId);
  if (user) {
    user.paymentVerificationStatus = decision === 'Approved' ? 'verified' : 'rejected';
    if (decision === 'Approved') {
      user.pendingPaymentOrderRef = undefined;
    }
  }

  if (decision === 'Approved') {
    const durationDays =
      typeof durationDaysOverride === 'number' && durationDaysOverride > 0
        ? Math.round(durationDaysOverride)
        : order.subscriptionDurationDays || 30;
    const window = computePaidValidityWindow(durationDays, nowMs);

    const catalogService = (db.personalServiceCatalog || []).find(
      (s) => s.id === order.serviceId,
    );

    // Upgrade matching Pending Verification subscription OR create a fresh Active paid subscription
    let activatedSub = (db.hubSubscriptions || []).find(
      (sub) =>
        sub.userId === order.payerUserId &&
        (sub.status === 'Pending Verification' ||
          (order.serviceId && sub.serviceId === order.serviceId && sub.status === 'Trial')),
    );

    if (activatedSub) {
      activatedSub.status = 'Active';
      activatedSub.startedAt = window.startedAtDate;
      activatedSub.validUntil = window.validUntilDate;
      activatedSub.validUntilIso = window.validUntilIso;
      activatedSub.durationDays = durationDays;
      activatedSub.activatedByCooId = actor?.id || 'system';
      activatedSub.activatedByCooName = actor?.name || 'COO';
      activatedSub.activatedAt = nowIso;
      if (catalogService) {
        activatedSub.entitlements = [...catalogService.includedEntitlements];
        activatedSub.billingCycle = durationDays >= 360 ? 'Annual' : catalogService.billingCycle === 'Free' ? 'Monthly' : catalogService.billingCycle;
      }
    } else {
      activatedSub = {
        id: `sub-paid-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        userId: order.payerUserId,
        serviceId: order.serviceId || catalogService?.id || 'svc-complete-bundle',
        serviceName: catalogService?.name || order.purposeTitle,
        vertical: catalogService?.vertical || 'Student Hub',
        billingCycle: durationDays >= 360 ? 'Annual' : 'Monthly',
        status: 'Active',
        startedAt: window.startedAtDate,
        validUntil: window.validUntilDate,
        validUntilIso: window.validUntilIso,
        durationDays,
        activatedByCooId: actor?.id || 'system',
        activatedByCooName: actor?.name || 'COO',
        activatedAt: nowIso,
        autoRenew: false,
        entitlements: catalogService
          ? [...catalogService.includedEntitlements]
          : ['student_hub_core', 'brain_games_basic', 'brain_games_premium', 'study_iq_pro'],
      };
      if (!Array.isArray(db.hubSubscriptions)) db.hubSubscriptions = [];
      db.hubSubscriptions.unshift(activatedSub);
    }

    order.activatedSubscriptionId = activatedSub.id;
    order.verificationSubStatus = 'Verified';

    let matchedTx = (db.hubPaymentTransactions || []).find(
      (tx) => tx.userId === order.payerUserId && tx.status === 'Pending COO Verification',
    );
    if (matchedTx) {
      matchedTx.status = 'Paid';
      if (order.receiptNo) matchedTx.receiptNo = order.receiptNo;
    } else {
      if (!Array.isArray(db.hubPaymentTransactions)) db.hubPaymentTransactions = [];
      db.hubPaymentTransactions.unshift({
        id: `tx-coo-${Date.now()}`,
        receiptNo: order.receiptNo || `TC-RCPT-${Date.now()}`,
        userId: order.payerUserId,
        payerName: order.payerName,
        serviceId: activatedSub.serviceId,
        serviceName: activatedSub.serviceName,
        baseAmountInr: order.baseAmountInr,
        discountInr: order.discountInr,
        gstAmountInr: order.gstAmountInr,
        totalPaidInr: order.amountInr,
        paymentMode: 'UPI',
        status: 'Paid',
        createdAt: nowIso,
      });
    }

    db.hubNotifications.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: order.payerUserId,
      category: 'payment_approved',
      title: 'Payment Verified by COO — Access Activated!',
      message: `Your UPI payment (${order.orderRef}, UTR ${order.manualClaim?.utrNumber || 'Verified'}) was approved by ${actor?.name || 'COO'}. ${activatedSub.serviceName} is active until ${window.validUntilDate}. Receipt: ${order.receiptNo}.`,
      read: false,
      createdAt: nowIso,
    });
  } else {
    db.hubNotifications.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: order.payerUserId,
      category: 'payment_rejected',
      title: 'Payment Verification Not Approved',
      message: `Order ${order.orderRef} could not be verified by the COO. Reason: ${order.rejectionReason || order.manualClaim?.reviewRemarks || 'Payment mismatch'}. Please re-submit a valid UTR and payment screenshot.`,
      read: false,
      createdAt: nowIso,
    });
  }
}

export function registerPaymentRoutes(app: Express, deps: PaymentRouteDeps): void {
  const { requireAuth, appendAuditLog } = deps;

  const paymentOrderLimiter = createSlidingWindowRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 50,
    message: 'Too many payment order requests from this device. Please retry in a few minutes.',
  });

  // ============================================================================
  // 1. PUBLIC & PAYER CHECKOUT INFO (ZERO SECRETS!)
  // ============================================================================

  // Platform Merchant ('The Counsellor') public checkout info for all Rai Plus products
  app.get('/api/public/payments/platform-checkout-info', (_req, res) => {
    const db = getDb();
    if (ensurePaymentConfigInitialized(db)) saveDb(db);
    const platformCfg = (db.merchantPaymentConfigs || []).find((c) => c.scope === 'platform');
    if (!platformCfg) {
      res.status(503).json({ error: 'Platform payment configuration unavailable.' });
      return;
    }
    res.json({
      merchant: buildPublicCheckoutInfo(platformCfg),
      supportedProviders: SUPPORTED_GATEWAY_PROVIDERS,
    });
  });

  // School Merchant checkout info for authenticated school parents/students/staff (strictly own school!)
  app.get('/api/payments/school-checkout-info', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    if (ensurePaymentConfigInitialized(db)) saveDb(db);
    const user = req.user!;
    const targetSchoolId = req.activeSchoolId || user.schoolId;
    if (!targetSchoolId) {
      res.status(400).json({ error: 'No active school tenant associated with this account.' });
      return;
    }
    // Enforce strict tenant match for non-super_admin users
    if (user.role !== 'super_admin' && user.schoolId && user.schoolId !== targetSchoolId) {
      res.status(403).json({ error: 'Cross-school payment checkout lookup is forbidden.' });
      return;
    }
    const schoolCfg = (db.merchantPaymentConfigs || []).find(
      (c) => c.scope === 'school' && c.schoolId === targetSchoolId,
    );
    if (!schoolCfg) {
      res.status(404).json({ error: 'School payment configuration not found.' });
      return;
    }
    const myOrders = (db.paymentOrders || [])
      .filter(
        (o) =>
          o.scope === 'school' &&
          o.schoolId === targetSchoolId &&
          (o.payerUserId === user.id || ['school_admin', 'principal', 'accountant', 'super_admin'].includes(user.role)),
      )
      .slice(0, 30);

    res.json({
      merchant: buildPublicCheckoutInfo(schoolCfg),
      recentOrders: myOrders,
    });
  });

  // ============================================================================
  // 2. SELF-SERVICE PAYMENT CONFIGURATION & RECONCILIATION CONSOLE
  // ============================================================================

  app.get('/api/payments/config', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    if (ensurePaymentConfigInitialized(db)) saveDb(db);
    const actor = req.user!;

    const requestedScope =
      req.query.scope === 'platform' ? 'platform' : ('school' as PaymentMerchantScope);
    const requestedSchoolId =
      requestedScope === 'platform'
        ? null
        : String(req.query.schoolId || req.activeSchoolId || actor.schoolId || '').trim() || null;

    const authz = canActorManageMerchantPayments({
      actorRole: actor.role,
      actorSchoolId: actor.schoolId || req.activeSchoolId || null,
      targetScope: requestedScope,
      targetSchoolId: requestedSchoolId,
    });
    if (!authz.allowed) {
      logPaymentAudit(db, {
        scope: requestedScope,
        schoolId: requestedSchoolId,
        actorUserId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'ACCESS_DENIED',
        entityId: requestedSchoolId || 'platform',
        detail: authz.reason,
      });
      saveDb(db);
      res.status(403).json({ error: authz.reason });
      return;
    }

    const config = (db.merchantPaymentConfigs || []).find((c) =>
      requestedScope === 'platform'
        ? c.scope === 'platform'
        : c.scope === 'school' && c.schoolId === requestedSchoolId,
    );
    if (!config) {
      res.status(404).json({ error: 'Merchant payment configuration not found.' });
      return;
    }

    const scopedOrders = (db.paymentOrders || []).filter((o) =>
      requestedScope === 'platform'
        ? o.scope === 'platform'
        : o.scope === 'school' && o.schoolId === requestedSchoolId,
    );
    const scopedWebhooks = (db.paymentWebhookEvents || []).filter((w) =>
      requestedScope === 'platform'
        ? w.scope === 'platform'
        : w.scope === 'school' && w.schoolId === requestedSchoolId,
    );
    const scopedRefunds = (db.paymentRefunds || []).filter((r) =>
      requestedScope === 'platform'
        ? r.scope === 'platform'
        : r.scope === 'school' && r.schoolId === requestedSchoolId,
    );
    const scopedAudit = (db.paymentAuditLogs || []).filter((a) =>
      requestedScope === 'platform'
        ? a.scope === 'platform'
        : a.scope === 'school' && a.schoolId === requestedSchoolId,
    );

    const allSchoolSummaries =
      actor.role === 'super_admin'
        ? (db.merchantPaymentConfigs || [])
            .filter((c) => c.scope === 'school')
            .map((c) => ({
              schoolId: c.schoolId,
              merchantDisplayName: c.merchantDisplayName,
              upiId: c.upiId,
              gatewayProvider: c.gatewayProvider,
              active: c.active,
            }))
        : [];

    res.json({
      config: sanitizePaymentConfigForClient(config),
      supportedProviders: SUPPORTED_GATEWAY_PROVIDERS,
      orders: scopedOrders.slice(0, 100),
      webhookEvents: scopedWebhooks.slice(0, 50),
      refunds: scopedRefunds.slice(0, 50),
      auditLogs: scopedAudit.slice(0, 60),
      allSchoolSummaries,
      summary: {
        confirmedTotalInr: scopedOrders
          .filter((o) => o.status === 'Confirmed' || o.status === 'Partially Refunded')
          .reduce((sum, o) => sum + Math.max(0, o.amountInr - o.refundedAmountInr), 0),
        pendingManualCount: scopedOrders.filter((o) => o.status === 'Pending Manual Verification').length,
        awaitingWebhookCount: scopedOrders.filter((o) => o.status === 'Awaiting Webhook').length,
        refundedTotalInr: scopedRefunds.reduce((sum, r) => sum + r.amountInr, 0),
      },
    });
  });

  // Self-Service Payment Config Save (Write-Only Encrypted Secrets!)
  app.patch('/api/payments/config', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensurePaymentConfigInitialized(db);
    const actor = req.user!;
    const b = req.body || {};

    const targetScope: PaymentMerchantScope = b.scope === 'platform' ? 'platform' : 'school';
    const targetSchoolId =
      targetScope === 'platform'
        ? null
        : String(b.schoolId || req.activeSchoolId || actor.schoolId || '').trim() || null;

    const authz = canActorManageMerchantPayments({
      actorRole: actor.role,
      actorSchoolId: actor.schoolId || req.activeSchoolId || null,
      targetScope,
      targetSchoolId,
    });
    if (!authz.allowed) {
      logPaymentAudit(db, {
        scope: targetScope,
        schoolId: targetSchoolId,
        actorUserId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'ACCESS_DENIED',
        entityId: targetSchoolId || 'platform',
        detail: authz.reason,
      });
      saveDb(db);
      res.status(403).json({ error: authz.reason });
      return;
    }

    const cfg = (db.merchantPaymentConfigs || []).find((c) =>
      targetScope === 'platform'
        ? c.scope === 'platform'
        : c.scope === 'school' && c.schoolId === targetSchoolId,
    );
    if (!cfg) {
      res.status(404).json({ error: 'Merchant payment configuration not found.' });
      return;
    }

    // Validate UPI ID & IFSC
    if (typeof b.upiId === 'string') {
      const upiCheck = validateUpiId(b.upiId);
      if (!upiCheck.valid) {
        res.status(400).json({ error: upiCheck.error });
        return;
      }
      cfg.upiId = b.upiId.trim();
    }
    if (typeof b.bankIfsc === 'string' && b.bankIfsc.trim()) {
      const ifscCheck = validateIfscCode(b.bankIfsc);
      if (!ifscCheck.valid) {
        res.status(400).json({ error: ifscCheck.error });
        return;
      }
      cfg.bankIfsc = b.bankIfsc.trim().toUpperCase();
    }

    // Platform merchant legal name stays anchored to The Counsellor
    if (targetScope === 'school') {
      if (typeof b.merchantLegalName === 'string' && b.merchantLegalName.trim()) {
        cfg.merchantLegalName = b.merchantLegalName.trim().slice(0, 120);
      }
      if (typeof b.merchantDisplayName === 'string' && b.merchantDisplayName.trim()) {
        cfg.merchantDisplayName = b.merchantDisplayName.trim().slice(0, 120);
      }
    }
    if (typeof b.settlementAccountLabel === 'string' && b.settlementAccountLabel.trim()) {
      cfg.settlementAccountLabel = b.settlementAccountLabel.trim().slice(0, 120);
    }
    if (typeof b.upiPayeeName === 'string' && b.upiPayeeName.trim()) {
      cfg.upiPayeeName = b.upiPayeeName.trim().slice(0, 48);
    }
    if (typeof b.gstin === 'string') cfg.gstin = b.gstin.trim().toUpperCase().slice(0, 20);
    if (typeof b.supportEmail === 'string') cfg.supportEmail = b.supportEmail.trim().slice(0, 90);
    if (typeof b.supportPhone === 'string') cfg.supportPhone = b.supportPhone.trim().slice(0, 24);
    if (typeof b.bankName === 'string') cfg.bankName = b.bankName.trim().slice(0, 80);

    // Optional uploaded Static QR image (strictly validated image data URL <= 1.5 MB)
    if (typeof b.staticQrImageDataUrl === 'string') {
      const trimmedQr = b.staticQrImageDataUrl.trim();
      if (trimmedQr === '') {
        cfg.staticQrImageDataUrl = undefined;
      } else if (
        /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(trimmedQr) &&
        trimmedQr.length <= 2_000_000
      ) {
        cfg.staticQrImageDataUrl = trimmedQr;
      } else {
        res.status(400).json({ error: 'Static QR must be a PNG/JPG/WebP/SVG image under 1.5 MB.' });
        return;
      }
    }

    if (b.enabledRails && typeof b.enabledRails === 'object') {
      cfg.enabledRails = {
        staticUpiQr: Boolean(b.enabledRails.staticUpiQr),
        dynamicUpiQr: Boolean(b.enabledRails.dynamicUpiQr),
        upiIntent: Boolean(b.enabledRails.upiIntent),
        paymentGateway: Boolean(b.enabledRails.paymentGateway),
      };
    }

    const validProviders: PaymentGatewayProvider[] = [
      'none',
      'razorpay',
      'cashfree',
      'phonepe',
      'payu',
      'easebuzz',
      'stripe',
    ];
    if (typeof b.gatewayProvider === 'string' && validProviders.includes(b.gatewayProvider as PaymentGatewayProvider)) {
      cfg.gatewayProvider = b.gatewayProvider as PaymentGatewayProvider;
    }
    if (b.gatewayMode === 'live' || b.gatewayMode === 'test') {
      cfg.gatewayMode = b.gatewayMode;
    }
    if (typeof b.gatewayMerchantId === 'string') {
      cfg.gatewayMerchantId = b.gatewayMerchantId.trim().slice(0, 80);
    }
    if (typeof b.gatewayKeyId === 'string') {
      cfg.gatewayKeyId = b.gatewayKeyId.trim().slice(0, 120);
    }
    if (typeof b.manualVerificationFallbackEnabled === 'boolean') {
      cfg.manualVerificationFallbackEnabled = b.manualVerificationFallbackEnabled;
    }
    if (typeof b.autoGenerateReceiptOnConfirm === 'boolean') {
      cfg.autoGenerateReceiptOnConfirm = b.autoGenerateReceiptOnConfirm;
    }
    if (typeof b.active === 'boolean') {
      cfg.active = b.active;
    }

    // Encrypt write-only secrets strictly server-side (AES-256-GCM)
    let rotatedSecrets: string[] = [];
    if (typeof b.bankAccountNumber === 'string' && b.bankAccountNumber.trim().length >= 6) {
      cfg.bankAccountEncrypted = encryptSensitiveCredential(b.bankAccountNumber.trim());
      rotatedSecrets.push('bankAccountNumber');
    }
    if (typeof b.gatewayKeySecret === 'string' && b.gatewayKeySecret.trim().length >= 6) {
      cfg.gatewayKeySecretEncrypted = encryptSensitiveCredential(b.gatewayKeySecret.trim());
      rotatedSecrets.push('gatewayKeySecret');
    }
    if (typeof b.gatewayWebhookSecret === 'string' && b.gatewayWebhookSecret.trim().length >= 6) {
      cfg.gatewayWebhookSecretEncrypted = encryptSensitiveCredential(b.gatewayWebhookSecret.trim());
      rotatedSecrets.push('gatewayWebhookSecret');
    }

    cfg.updatedAt = new Date().toISOString();
    cfg.updatedBy = actor.name;

    logPaymentAudit(db, {
      scope: targetScope,
      schoolId: targetSchoolId,
      actorUserId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: rotatedSecrets.length > 0 ? 'SECRET_ROTATED' : 'CONFIG_UPDATED',
      entityId: cfg.id,
      detail: `Updated ${targetScope} payment config (UPI=${cfg.upiId}, PG=${cfg.gatewayProvider}/${cfg.gatewayMode}${rotatedSecrets.length > 0 ? `, encrypted=${rotatedSecrets.join('+')}` : ''})`,
    });
    appendAuditLog({
      schoolId: targetSchoolId,
      actor,
      action: 'PAYMENT_CONFIG_UPDATED',
      entityType: 'merchant_payment_config',
      entityId: cfg.id,
      detail: `Updated payment settlement configuration (${cfg.merchantLegalName}, UPI ${cfg.upiId}, Gateway ${cfg.gatewayProvider})`,
    });
    saveDb(db);

    res.json({ config: sanitizePaymentConfigForClient(cfg) });
  });

  // ============================================================================
  // 3. PROVIDER-AGNOSTIC ORDER CREATION WITH DUPLICATE-PAYMENT PREVENTION
  // ============================================================================

  app.post('/api/payments/orders', paymentOrderLimiter, requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensurePaymentConfigInitialized(db);
    const actor = req.user!;
    const b = req.body || {};

    const productDomain = String(b.productDomain || 'school_fee') as PaymentProductDomain;
    const enforcedScope = resolveMerchantScopeForProduct(productDomain);
    const targetSchoolId =
      enforcedScope === 'platform'
        ? null
        : String(b.schoolId || req.activeSchoolId || actor.schoolId || '').trim() || null;

    if (enforcedScope === 'school') {
      if (!targetSchoolId) {
        res.status(400).json({ error: 'School ID is required for school fee payments.' });
        return;
      }
      if (actor.role !== 'super_admin' && actor.schoolId && actor.schoolId !== targetSchoolId) {
        res.status(403).json({ error: 'Cross-school fee order creation is forbidden.' });
        return;
      }
    }

    const cfg = (db.merchantPaymentConfigs || []).find((c) =>
      enforcedScope === 'platform'
        ? c.scope === 'platform'
        : c.scope === 'school' && c.schoolId === targetSchoolId,
    );
    if (!cfg || !cfg.active) {
      res.status(404).json({ error: 'Target merchant payment configuration is not active.' });
      return;
    }

    const amountInr = Math.round(Number(b.amountInr) * 100) / 100;
    if (!Number.isFinite(amountInr) || amountInr <= 0) {
      res.status(400).json({ error: 'Payment amount must be greater than ₹0.' });
      return;
    }

    const selectedRail = (b.selectedRail || 'dynamic_upi_qr') as PaymentRailMode;
    const purposeTitle = String(b.purposeTitle || 'Fee / Programme Payment').trim().slice(0, 120);
    const idempotencyKey =
      String(b.idempotencyKey || '').trim() ||
      `idem::${enforcedScope}::${targetSchoolId || 'platform'}::${actor.id}::${productDomain}::${amountInr}::${purposeTitle}`;

    // Duplicate-Payment Prevention (Idempotency Check!)
    const existingDuplicate = (db.paymentOrders || []).find(
      (o) =>
        o.idempotencyKey === idempotencyKey &&
        o.status !== 'Failed' &&
        o.status !== 'Rejected' &&
        o.status !== 'Refunded',
    );
    if (existingDuplicate) {
      logPaymentAudit(db, {
        scope: enforcedScope,
        schoolId: targetSchoolId,
        actorUserId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'DUPLICATE_PREVENTED',
        entityId: existingDuplicate.id,
        detail: `Idempotency guard prevented duplicate order creation for key ${idempotencyKey}`,
      });
      saveDb(db);
      const qrDataUrl = existingDuplicate.upiIntentUri
        ? generateDeterministicQrSvgDataUrl(existingDuplicate.upiIntentUri)
        : undefined;
      res.status(200).json({
        duplicatePrevented: true,
        order: existingDuplicate,
        dynamicQrSvgDataUrl: qrDataUrl,
        merchant: buildPublicCheckoutInfo(cfg),
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const seq = (db.paymentOrders?.length || 0) + 1001;
    const orderRef = `${enforcedScope === 'platform' ? 'ORD-TC' : 'ORD-SCH'}-${new Date().getFullYear()}-${seq}`;
    const upiIntentUri = cfg.upiId
      ? buildUpiPaymentUri({
          upiId: cfg.upiId,
          payeeName: cfg.upiPayeeName || cfg.merchantDisplayName,
          amountInr: selectedRail === 'static_upi_qr' ? undefined : amountInr,
          transactionRef: orderRef,
          transactionNote: purposeTitle,
        })
      : undefined;

    const order: PaymentOrderRecord = {
      id: `pord-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      orderRef,
      idempotencyKey,
      scope: enforcedScope,
      schoolId: targetSchoolId,
      merchantConfigId: cfg.id,
      merchantLegalName: cfg.merchantLegalName,
      productDomain,
      payerUserId: actor.id,
      payerName: String(b.payerName || actor.name).trim(),
      payerEmail: String(b.payerEmail || actor.email || '').trim(),
      payerPhone: String(b.payerPhone || '').trim(),
      studentId: b.studentId ? String(b.studentId) : null,
      purposeTitle,
      baseAmountInr: Number(b.baseAmountInr) || amountInr,
      discountInr: Number(b.discountInr) || 0,
      gstAmountInr: Number(b.gstAmountInr) || 0,
      amountInr,
      currency: 'INR',
      selectedRail,
      gatewayProvider: selectedRail === 'payment_gateway' ? cfg.gatewayProvider : 'none',
      providerOrderId:
        selectedRail === 'payment_gateway'
          ? `${cfg.gatewayProvider}_order_${orderRef.replace(/[^A-Z0-9]/g, '')}`
          : undefined,
      upiIntentUri,
      status: 'Created',
      refundedAmountInr: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.paymentOrders!.unshift(order);
    logPaymentAudit(db, {
      scope: enforcedScope,
      schoolId: targetSchoolId,
      actorUserId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'ORDER_CREATED',
      entityId: order.id,
      detail: `Created ${order.orderRef} for ₹${order.amountInr} via ${order.selectedRail} (Merchant: ${cfg.merchantLegalName})`,
    });
    saveDb(db);

    res.status(201).json({
      duplicatePrevented: false,
      order,
      dynamicQrSvgDataUrl: upiIntentUri
        ? generateDeterministicQrSvgDataUrl(upiIntentUri)
        : undefined,
      merchant: buildPublicCheckoutInfo(cfg),
    });
  });

  // ============================================================================
  // 4. ANTI-SPOOFING: FRONTEND CALLBACK & MANUAL UTR FALLBACK (NEVER CONFIRMS!)
  // ============================================================================

  // Frontend gateway callback ONLY marks 'Awaiting Webhook' — NEVER 'Confirmed'!
  app.post('/api/payments/orders/:orderId/client-callback', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    const order = (db.paymentOrders || []).find((o) => o.id === req.params.orderId);
    if (!order) {
      res.status(404).json({ error: 'Payment order not found.' });
      return;
    }
    if (order.payerUserId && order.payerUserId !== req.user!.id && req.user!.role !== 'super_admin') {
      res.status(403).json({ error: 'Not authorized to update this payment order.' });
      return;
    }
    if (order.status === 'Confirmed') {
      res.json({ order, note: 'Payment already confirmed via verified server event.' });
      return;
    }
    order.status = resolveOrderStatusAfterClientAction('frontend_gateway_callback');
    order.providerPaymentId = req.body?.providerPaymentId
      ? String(req.body.providerPaymentId).slice(0, 80)
      : order.providerPaymentId;
    order.updatedAt = new Date().toISOString();
    saveDb(db);

    res.json({
      order,
      message:
        'Payment attempt recorded (Awaiting Webhook). Receipts are issued strictly after server-side HMAC webhook verification or audited finance reconciliation.',
    });
  });

  // Manual UPI UTR / Screenshot fallback — STRICTLY moves to 'Pending Manual Verification' (NEVER 'Confirmed'!)
  app.post('/api/payments/orders/:orderId/manual-utr', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensurePaymentConfigInitialized(db);
    const actor = req.user!;
    const order = (db.paymentOrders || []).find((o) => o.id === req.params.orderId);
    if (!order) {
      res.status(404).json({ error: 'Payment order not found.' });
      return;
    }
    if (order.status === 'Confirmed') {
      res.status(409).json({ error: 'This payment order is already confirmed.' });
      return;
    }

    const utr = String(req.body?.utrNumber || '').trim().toUpperCase();
    const utrCheck = validateUtrNumber(utr);
    if (!utrCheck.valid) {
      res.status(400).json({ error: utrCheck.error });
      return;
    }

    // Duplicate UTR Prevention across ALL orders in the same merchant scope!
    const reused = (db.paymentOrders || []).find(
      (o) =>
        o.id !== order.id &&
        o.merchantConfigId === order.merchantConfigId &&
        o.manualClaim?.utrNumber?.toUpperCase() === utr &&
        o.status !== 'Rejected' &&
        o.status !== 'Failed',
    );
    if (reused) {
      res.status(409).json({
        error: `UTR ${utr} has already been submitted on order ${reused.orderRef}. Duplicate UTR reuse is blocked.`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    order.manualClaim = {
      utrNumber: utr,
      submittedAt: nowIso,
      submittedBy: actor.name,
      screenshotNote: String(req.body?.screenshotNote || '').trim().slice(0, 240) || undefined,
      screenshotDataUrl:
        typeof req.body?.screenshotDataUrl === 'string' &&
        /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(req.body.screenshotDataUrl) &&
        req.body.screenshotDataUrl.length <= 1_500_000
          ? req.body.screenshotDataUrl
          : undefined,
    };
    // STRICT RULE #8: UTR/screenshot NEVER confirms payment!
    order.status = resolveOrderStatusAfterClientAction('manual_utr_submission');
    order.updatedAt = nowIso;

    logPaymentAudit(db, {
      scope: order.scope,
      schoolId: order.schoolId,
      actorUserId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'MANUAL_CLAIM_SUBMITTED',
      entityId: order.id,
      detail: `Submitted UTR ${utr} for ${order.orderRef} — queued in Pending Manual Verification (NOT confirmed).`,
    });
    saveDb(db);

    res.json({
      order,
      message:
        'UTR reference submitted for manual bank-statement verification. Payment is NOT confirmed until approved by authorised finance staff.',
    });
  });

  // ============================================================================
  // 5. AUDITED MANUAL APPROVAL / REJECTION (FINANCE RECONCILIATION FALLBACK)
  // ============================================================================

  app.post('/api/payments/orders/:orderId/manual-review', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensurePaymentConfigInitialized(db);
    const actor = req.user!;
    const order = (db.paymentOrders || []).find((o) => o.id === req.params.orderId);
    if (!order) {
      res.status(404).json({ error: 'Payment order not found.' });
      return;
    }

    const authz =
      order.scope === 'platform'
        ? canActorVerifyCooPlatformPayment(actor)
        : canActorManageMerchantPayments({
            actorRole: actor.role,
            actorSchoolId: actor.schoolId || req.activeSchoolId || null,
            targetScope: order.scope,
            targetSchoolId: order.schoolId,
          });
    if (!authz.allowed) {
      logPaymentAudit(db, {
        scope: order.scope,
        schoolId: order.schoolId,
        actorUserId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        action: 'ACCESS_DENIED',
        entityId: order.id,
        detail: authz.reason,
      });
      saveDb(db);
      res.status(403).json({ error: authz.reason });
      return;
    }

    const rawAction = String(req.body?.action || req.body?.decision || 'Rejected');
    const isFlagDuplicate = rawAction === 'FlagDuplicateUtr';
    const decision: 'Approved' | 'Rejected' = rawAction === 'Approved' ? 'Approved' : 'Rejected';
    const bankStatementRef = String(req.body?.bankStatementRef || '').trim();
    const remarks = String(req.body?.rejectionReason || req.body?.remarks || '').trim().slice(0, 300);
    const durationDaysOverride =
      typeof req.body?.durationDays === 'number' && req.body.durationDays > 0
        ? Math.round(req.body.durationDays)
        : undefined;

    if (decision === 'Approved' && bankStatementRef.length < 3) {
      res.status(400).json({
        error: 'Bank statement credit reference is mandatory to approve a manual payment.',
      });
      return;
    }
    if (decision === 'Rejected' && !isFlagDuplicate && order.scope === 'platform' && remarks.length < 3) {
      res.status(400).json({
        error: 'A clear rejection reason (mismatch detail) is required when rejecting a payment.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    order.manualClaim = {
      utrNumber: order.manualClaim?.utrNumber || bankStatementRef,
      submittedAt: order.manualClaim?.submittedAt || nowIso,
      submittedBy: order.manualClaim?.submittedBy || order.payerName,
      screenshotNote: order.manualClaim?.screenshotNote,
      screenshotDataUrl: order.manualClaim?.screenshotDataUrl,
      reviewerUserId: actor.id,
      reviewerName: actor.name,
      reviewedAt: nowIso,
      reviewDecision: decision,
      bankStatementRef,
      reviewRemarks: remarks,
    };

    if (decision === 'Approved') {
      order.status = 'Confirmed';
      order.verificationSubStatus = 'Verified';
      order.rejectionReason = undefined;
      order.confirmedAt = nowIso;
      order.confirmationMethod = 'manual_finance_approval';
      if (!order.receiptNo) {
        order.receiptNo = generateImmutableReceiptNo(db, order.scope);
      }
      reconcileConfirmedOrderToSchoolFeeLedger(db, order);
      reconcileConfirmedPlatformAccountAccess(db, order, 'Approved', actor, durationDaysOverride);
    } else if (isFlagDuplicate) {
      order.status = 'Rejected';
      order.verificationSubStatus = 'Duplicate UTR Flagged';
      order.flaggedForInvestigation = true;
      order.rejectionReason = remarks || 'Flagged as Duplicate UTR for COO investigation.';
      reconcileConfirmedPlatformAccountAccess(db, order, 'Rejected', actor);
    } else {
      order.status = 'Rejected';
      order.verificationSubStatus = 'Mismatch';
      order.rejectionReason = remarks || 'Payment details did not match bank statement credit.';
      reconcileConfirmedPlatformAccountAccess(db, order, 'Rejected', actor);
    }
    order.updatedAt = nowIso;

    logPaymentAudit(db, {
      scope: order.scope,
      schoolId: order.schoolId,
      actorUserId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: decision === 'Approved' ? 'MANUAL_CLAIM_APPROVED' : 'MANUAL_CLAIM_REJECTED',
      entityId: order.id,
      detail: `${isFlagDuplicate ? 'FLAGGED_DUPLICATE_UTR' : decision} ${order.orderRef} by ${actor.name} (${actor.id}) [UTR=${order.manualClaim.utrNumber}, BankRef=${bankStatementRef || 'N/A'}${order.receiptNo ? `, Receipt=${order.receiptNo}` : ''}${order.activatedSubscriptionId ? `, Sub=${order.activatedSubscriptionId}` : ''}${order.rejectionReason ? `, Reason=${order.rejectionReason}` : ''}]`,
    });
    appendAuditLog({
      schoolId: order.schoolId,
      actor,
      action: decision === 'Approved' ? 'PAYMENT_MANUAL_APPROVED' : 'PAYMENT_MANUAL_REJECTED',
      entityType: 'payment_order',
      entityId: order.id,
      detail: `${decision} manual payment ${order.orderRef} for ₹${order.amountInr}`,
    });
    saveDb(db);

    res.json({ order });
  });

  // ============================================================================
  // 6. HMAC-SHA256 VERIFIED GATEWAY WEBHOOK RECEIVER (REPLAY-SAFE)
  // ============================================================================

  app.post('/api/webhooks/payments/:provider/:merchantKey', (req, res) => {
    const db = getDb();
    ensurePaymentConfigInitialized(db);
    const provider = String(req.params.provider || 'razorpay') as PaymentGatewayProvider;
    const merchantKey = decodeURIComponent(String(req.params.merchantKey || 'platform'));

    const cfg = (db.merchantPaymentConfigs || []).find((c) =>
      merchantKey === 'platform'
        ? c.scope === 'platform'
        : c.scope === 'school' && (c.schoolId === merchantKey || c.id === merchantKey),
    );
    if (!cfg) {
      res.status(404).json({ error: 'Merchant webhook target not found.' });
      return;
    }

    const rawBody =
      typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    const providedSig = String(
      req.headers['x-razorpay-signature'] ||
        req.headers['x-webhook-signature'] ||
        req.headers['x-payment-signature'] ||
        req.headers['x-verify'] ||
        req.headers['stripe-signature'] ||
        '',
    );

    const webhookSecret = decryptSensitiveCredential(cfg.gatewayWebhookSecretEncrypted);
    const signatureValid = verifyWebhookSignature({
      rawBody,
      providedSignature: providedSig,
      webhookSecret,
    });

    const payload = typeof req.body === 'object' && req.body ? req.body : {};
    const providerEventId = String(payload.eventId || payload.id || `evt-${Date.now()}`);
    const eventType = String(payload.event || payload.eventType || 'payment.captured');
    const orderRef = String(payload.orderRef || payload.order_id || '');
    const nowIso = new Date().toISOString();

    if (!signatureValid) {
      const rejectedEvent: PaymentWebhookEventRecord = {
        id: `wh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        provider,
        providerEventId,
        merchantConfigId: cfg.id,
        scope: cfg.scope,
        schoolId: cfg.schoolId,
        orderRef: orderRef || undefined,
        eventType,
        signatureValid: false,
        status: 'Rejected Invalid Signature',
        receivedAt: nowIso,
        detail: 'Rejected webhook with missing or invalid HMAC-SHA256 signature.',
      };
      db.paymentWebhookEvents!.unshift(rejectedEvent);
      logPaymentAudit(db, {
        scope: cfg.scope,
        schoolId: cfg.schoolId,
        actorUserId: 'webhook',
        actorName: `${provider} webhook`,
        actorRole: 'system',
        action: 'WEBHOOK_REJECTED',
        entityId: rejectedEvent.id,
        detail: `Invalid signature on ${eventType} (${orderRef || 'unknown order'})`,
      });
      saveDb(db);
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    // Replay / Duplicate Webhook Idempotency Guard
    if (
      (db.paymentWebhookEvents || []).some(
        (ev) =>
          ev.merchantConfigId === cfg.id &&
          ev.providerEventId === providerEventId &&
          ev.status === 'Processed',
      )
    ) {
      res.status(200).json({ ok: true, duplicateIgnored: true });
      return;
    }

    const order = (db.paymentOrders || []).find(
      (o) =>
        o.merchantConfigId === cfg.id &&
        (o.orderRef === orderRef || o.providerOrderId === orderRef || o.id === orderRef),
    );
    if (!order) {
      db.paymentWebhookEvents!.unshift({
        id: `wh-${Date.now()}`,
        provider,
        providerEventId,
        merchantConfigId: cfg.id,
        scope: cfg.scope,
        schoolId: cfg.schoolId,
        orderRef,
        eventType,
        signatureValid: true,
        status: 'Order Not Found',
        receivedAt: nowIso,
        detail: `Verified signature but no order matched "${orderRef}" for merchant ${cfg.id}.`,
      });
      saveDb(db);
      res.status(404).json({ error: 'Order not found for this merchant tenant.' });
      return;
    }

    if (eventType === 'payment.captured' || eventType === 'payment.succeeded') {
      order.status = 'Confirmed';
      order.confirmedAt = nowIso;
      order.confirmationMethod = 'gateway_webhook';
      order.providerPaymentId = String(payload.providerPaymentId || payload.payment_id || `pay_${Date.now()}`);
      if (!order.receiptNo) {
        order.receiptNo = generateImmutableReceiptNo(db, order.scope);
      }
      reconcileConfirmedOrderToSchoolFeeLedger(db, order);
      reconcileConfirmedPlatformAccountAccess(db, order, 'Approved');
    } else if (eventType === 'payment.failed') {
      order.status = 'Failed';
    }
    order.updatedAt = nowIso;

    db.paymentWebhookEvents!.unshift({
      id: `wh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      provider,
      providerEventId,
      merchantConfigId: cfg.id,
      scope: cfg.scope,
      schoolId: cfg.schoolId,
      orderRef: order.orderRef,
      eventType,
      signatureValid: true,
      status: 'Processed',
      receivedAt: nowIso,
      detail: `HMAC verified & reconciled ${order.orderRef} → ${order.status}${order.receiptNo ? ` (${order.receiptNo})` : ''}`,
    });
    logPaymentAudit(db, {
      scope: cfg.scope,
      schoolId: cfg.schoolId,
      actorUserId: 'webhook',
      actorName: `${provider} webhook`,
      actorRole: 'system',
      action: 'WEBHOOK_VERIFIED',
      entityId: order.id,
      detail: `Verified ${eventType} for ${order.orderRef} → ${order.status}`,
    });
    saveDb(db);

    res.json({ ok: true, order });
  });

  // ============================================================================
  // 7. FULL & PARTIAL REFUNDS (AUDITED & TENANT-ISOLATED)
  // ============================================================================

  app.post('/api/payments/orders/:orderId/refund', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensurePaymentConfigInitialized(db);
    const actor = req.user!;
    const order = (db.paymentOrders || []).find((o) => o.id === req.params.orderId);
    if (!order) {
      res.status(404).json({ error: 'Payment order not found.' });
      return;
    }

    const authz = canActorManageMerchantPayments({
      actorRole: actor.role,
      actorSchoolId: actor.schoolId || req.activeSchoolId || null,
      targetScope: order.scope,
      targetSchoolId: order.schoolId,
    });
    if (!authz.allowed) {
      res.status(403).json({ error: authz.reason });
      return;
    }

    const refundAmount = Math.round(Number(req.body?.amountInr) * 100) / 100;
    const reason = String(req.body?.reason || '').trim();
    if (!reason || reason.length < 3) {
      res.status(400).json({ error: 'A refund reason is required for audit compliance.' });
      return;
    }

    const check = validateRefundRequest(order, refundAmount);
    if (!check.allowed) {
      res.status(400).json({ error: check.error });
      return;
    }

    const nowIso = new Date().toISOString();
    const refund: PaymentRefundRecord = {
      id: `rfnd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      refundRef: `RFND-${new Date().getFullYear()}-${(db.paymentRefunds?.length || 0) + 1001}`,
      orderId: order.id,
      orderRef: order.orderRef,
      scope: order.scope,
      schoolId: order.schoolId,
      amountInr: refundAmount,
      reason: reason.slice(0, 240),
      providerRefundId:
        order.gatewayProvider !== 'none' ? `pg_rfnd_${Date.now().toString(36)}` : undefined,
      status: 'Processed',
      initiatedByUserId: actor.id,
      initiatedByName: actor.name,
      createdAt: nowIso,
    };

    order.refundedAmountInr = Math.round((order.refundedAmountInr + refundAmount) * 100) / 100;
    order.status = check.nextStatus!;
    order.updatedAt = nowIso;
    db.paymentRefunds!.unshift(refund);

    logPaymentAudit(db, {
      scope: order.scope,
      schoolId: order.schoolId,
      actorUserId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'REFUND_ISSUED',
      entityId: refund.id,
      detail: `Issued ${refund.refundRef} of ₹${refundAmount} on ${order.orderRef} (${reason})`,
    });
    appendAuditLog({
      schoolId: order.schoolId,
      actor,
      action: 'PAYMENT_REFUND_ISSUED',
      entityType: 'payment_refund',
      entityId: refund.id,
      detail: `Refunded ₹${refundAmount} on ${order.orderRef} (${order.status})`,
    });
    saveDb(db);

    res.status(201).json({ refund, order });
  });
}
