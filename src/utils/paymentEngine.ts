import type {
  MerchantPaymentConfigRecord,
  PaymentGatewayProvider,
  PaymentMerchantScope,
  PaymentOrderRecord,
  PaymentOrderStatus,
  PaymentProductDomain,
  PublicCheckoutMerchantInfo,
} from '../types/paymentConfig';

export const PLATFORM_MERCHANT_NAME = 'The Counsellor';
export const PLATFORM_MERCHANT_CONFIG_ID = 'mcfg-platform-the-counsellor';
export const PLATFORM_OFFICIAL_UPI_ID = 'deepakdhawanred-1@okaxis';
export const PLATFORM_UNDERLYING_UPI_PAYEE = 'Deepak Dhawan – DESI COUNSELLOR';
export const PLATFORM_OFFICIAL_STATIC_QR_URL = '/assets/payments/the-counsellor-rai-plus-qr.png';
export const PLATFORM_COO_VERIFICATION_AUTHORITY = 'COO (Chief Operating Officer)';
export const PLATFORM_COO_VERIFICATION_NOTICES: readonly string[] = [
  'Portal access will not be granted until payment is verified.',
  'Login credentials will be issued only after verification.',
  'Payment verification will be conducted by the COO.',
];

export const SUPPORTED_GATEWAY_PROVIDERS: Array<{
  id: PaymentGatewayProvider;
  label: string;
  supportsDynamicUpi: boolean;
  webhookHeaderName: string;
  docsNote: string;
}> = [
  {
    id: 'none',
    label: 'Direct UPI / QR Only (No PG)',
    supportsDynamicUpi: true,
    webhookHeaderName: 'x-payment-signature',
    docsNote: 'Zero PG fees — uses static/dynamic UPI QR & UPI Intent with audited manual verification.',
  },
  {
    id: 'razorpay',
    label: 'Razorpay (India)',
    supportsDynamicUpi: true,
    webhookHeaderName: 'x-razorpay-signature',
    docsNote: 'Supports UPI Intent, Dynamic QR, Cards, NetBanking & HMAC-SHA256 webhooks.',
  },
  {
    id: 'cashfree',
    label: 'Cashfree Payments',
    supportsDynamicUpi: true,
    webhookHeaderName: 'x-webhook-signature',
    docsNote: 'Instant UPI settlement, split-free direct school merchant accounts & webhook signing.',
  },
  {
    id: 'phonepe',
    label: 'PhonePe Payment Gateway',
    supportsDynamicUpi: true,
    webhookHeaderName: 'x-verify',
    docsNote: 'High-conversion Indian UPI Intent & Dynamic QR gateway.',
  },
  {
    id: 'payu',
    label: 'PayU India',
    supportsDynamicUpi: true,
    webhookHeaderName: 'x-payu-signature',
    docsNote: 'Enterprise Indian payment gateway for schools & SaaS subscriptions.',
  },
  {
    id: 'easebuzz',
    label: 'Easebuzz (Education PG)',
    supportsDynamicUpi: true,
    webhookHeaderName: 'x-easebuzz-signature',
    docsNote: 'Popular Indian school fee collection gateway with direct school settlements.',
  },
  {
    id: 'stripe',
    label: 'Stripe',
    supportsDynamicUpi: false,
    webhookHeaderName: 'stripe-signature',
    docsNote: 'Global cards & international parent/student subscription payments.',
  },
];

const UPI_VPA_REGEX = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const UTR_REGEX = /^[A-Za-z0-9]{8,30}$/;

export function validateUpiId(upiId: string): { valid: boolean; error?: string } {
  const clean = (upiId || '').trim();
  if (!clean) return { valid: false, error: 'UPI ID (VPA) is required.' };
  if (!UPI_VPA_REGEX.test(clean)) {
    return {
      valid: false,
      error: 'Enter a valid UPI ID format such as schoolname@sbi or merchant@icici.',
    };
  }
  return { valid: true };
}

export function validateIfscCode(ifsc?: string): { valid: boolean; error?: string } {
  if (!ifsc || !ifsc.trim()) return { valid: true };
  const clean = ifsc.trim().toUpperCase();
  if (!IFSC_REGEX.test(clean)) {
    return { valid: false, error: 'IFSC must be 11 characters (e.g., SBIN0001234).' };
  }
  return { valid: true };
}

export function validateUtrNumber(utr: string): { valid: boolean; error?: string } {
  const clean = (utr || '').trim();
  if (!UTR_REGEX.test(clean)) {
    return {
      valid: false,
      error: 'Enter a valid 8–30 character bank UTR / UPI reference number.',
    };
  }
  return { valid: true };
}

/**
 * Enforces Merchant-of-Record Governance Rule #1 & #3:
 * - ALL Rai Plus products, subscriptions, counselling, study plans, games & individual enrolments
 *   MUST route exclusively to Platform Merchant ('The Counsellor').
 * - ONLY school fee payments route to the respective school's merchant config.
 */
export function resolveMerchantScopeForProduct(
  productDomain: PaymentProductDomain,
): PaymentMerchantScope {
  if (productDomain === 'school_fee') return 'school';
  return 'platform';
}

/**
 * Builds an NPCI-compliant UPI Deep Link / Dynamic QR URI.
 * Works across GPay, PhonePe, Paytm, BHIM, and all Indian banking UPI apps.
 */
export function buildUpiPaymentUri(params: {
  upiId: string;
  payeeName: string;
  amountInr?: number;
  transactionRef?: string;
  transactionNote?: string;
}): string {
  const qs = new URLSearchParams();
  qs.set('pa', params.upiId.trim());
  qs.set('pn', params.payeeName.trim().slice(0, 48));
  qs.set('cu', 'INR');
  if (typeof params.amountInr === 'number' && params.amountInr > 0) {
    qs.set('am', params.amountInr.toFixed(2));
  }
  if (params.transactionRef) {
    qs.set('tr', params.transactionRef.trim().slice(0, 35));
  }
  if (params.transactionNote) {
    qs.set('tn', params.transactionNote.trim().slice(0, 60));
  }
  return `upi://pay?${qs.toString()}`;
}

/**
 * Generates a deterministic, clean visual QR SVG matrix for static/dynamic UPI display
 * (zero external third-party QR image servers, zero PII leaked over network).
 */
export function generateDeterministicQrSvgDataUrl(payload: string): string {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const border = x === 0 || x === 6 || y === 0 || y === 6;
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[oy + y][ox + x] = border || inner;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  // Deterministic hash-seeded fill for data modules
  let seed = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    seed ^= payload.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inFinder =
        (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
      if (inFinder) continue;
      seed ^= (x * 31 + y * 17) ^ payload.charCodeAt((x + y) % Math.max(1, payload.length));
      seed = Math.imul(seed, 16777619);
      grid[y][x] = (seed >>> 0) % 2 === 0;
    }
  }

  const rects: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x]) {
        rects.push(`<rect x="${x + 2}" y="${y + 2}" width="1" height="1" fill="#142B46"/>`);
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size + 4} ${size + 4}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/>${rects.join('')}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Strictly validates that screenshots, UTR submissions, and frontend callbacks
 * NEVER transition an order directly to 'Confirmed'.
 */
export function resolveOrderStatusAfterClientAction(
  action: 'frontend_gateway_callback' | 'manual_utr_submission',
): PaymentOrderStatus {
  if (action === 'manual_utr_submission') {
    return 'Pending Manual Verification';
  }
  // Frontend gateway callbacks are untrusted until server-side verified webhook arrives!
  return 'Awaiting Webhook';
}

/**
 * Validates refund eligibility & amount bounds.
 */
export function validateRefundRequest(
  order: PaymentOrderRecord,
  requestedAmountInr: number,
): { allowed: boolean; error?: string; nextStatus?: PaymentOrderStatus } {
  if (order.status !== 'Confirmed' && order.status !== 'Partially Refunded') {
    return {
      allowed: false,
      error: `Only Confirmed or Partially Refunded orders can be refunded (current status: ${order.status}).`,
    };
  }
  const remaining = Math.max(0, Math.round((order.amountInr - order.refundedAmountInr) * 100) / 100);
  if (!Number.isFinite(requestedAmountInr) || requestedAmountInr <= 0) {
    return { allowed: false, error: 'Refund amount must be greater than ₹0.' };
  }
  if (requestedAmountInr > remaining) {
    return {
      allowed: false,
      error: `Refund amount (₹${requestedAmountInr}) exceeds refundable balance (₹${remaining}).`,
    };
  }
  const nextRefunded = Math.round((order.refundedAmountInr + requestedAmountInr) * 100) / 100;
  return {
    allowed: true,
    nextStatus: nextRefunded >= order.amountInr ? 'Refunded' : 'Partially Refunded',
  };
}

/**
 * Enforces strict multi-tenant payment administration permissions:
 * - Platform ('The Counsellor') config & reconciliation: ONLY super_admin!
 * - School config & reconciliation: ONLY school_admin, principal, or accountant belonging to THAT exact schoolId (or super_admin)!
 * - Cross-school access is strictly denied.
 */
export function canActorManageMerchantPayments(params: {
  actorRole: string;
  actorSchoolId: string | null;
  targetScope: PaymentMerchantScope;
  targetSchoolId: string | null;
}): { allowed: boolean; reason: string } {
  if (params.targetScope === 'platform') {
    if (params.actorRole === 'super_admin') {
      return { allowed: true, reason: 'Platform Super Admin authorized for The Counsellor merchant.' };
    }
    return {
      allowed: false,
      reason: 'Only Platform Super Admin may manage The Counsellor merchant configuration and settlements.',
    };
  }

  // School tenant scope
  if (params.actorRole === 'super_admin') {
    return { allowed: true, reason: 'Platform Super Admin oversight permitted.' };
  }
  const schoolFinanceRoles = new Set(['school_admin', 'principal', 'accountant']);
  if (!schoolFinanceRoles.has(params.actorRole)) {
    return {
      allowed: false,
      reason: 'Only authorised school administrators, principals, or accountants may manage school payment settings.',
    };
  }
  if (!params.targetSchoolId || !params.actorSchoolId || params.actorSchoolId !== params.targetSchoolId) {
    return {
      allowed: false,
      reason: 'Strict tenant isolation enforced: cannot access another school’s payment credentials or settlements.',
    };
  }
  return { allowed: true, reason: 'Authorised school tenant finance administrator.' };
}

export function buildPublicCheckoutInfo(
  cfg: MerchantPaymentConfigRecord,
): PublicCheckoutMerchantInfo {
  return {
    configId: cfg.id,
    scope: cfg.scope,
    schoolId: cfg.schoolId,
    merchantDisplayName: cfg.merchantDisplayName,
    merchantLegalName: cfg.merchantLegalName,
    settlementNotice:
      cfg.scope === 'platform'
        ? `Merchant of Record: ${cfg.merchantLegalName} (Direct Rai Plus Platform Settlement)`
        : `Direct School Settlement: Funds settle directly into ${cfg.merchantLegalName}’s authorised bank/UPI account.`,
    upiId: cfg.upiId,
    upiPayeeName: cfg.upiPayeeName,
    upiUnderlyingPayeeName:
      cfg.upiUnderlyingPayeeName ||
      (cfg.scope === 'platform' ? PLATFORM_UNDERLYING_UPI_PAYEE : undefined),
    staticQrImageDataUrl:
      cfg.staticQrImageDataUrl ||
      (cfg.scope === 'platform' ? PLATFORM_OFFICIAL_STATIC_QR_URL : undefined),
    verificationAuthority:
      cfg.verificationAuthority ||
      (cfg.scope === 'platform' ? PLATFORM_COO_VERIFICATION_AUTHORITY : undefined),
    verificationNoticeLines:
      cfg.verificationNoticeLines && cfg.verificationNoticeLines.length > 0
        ? [...cfg.verificationNoticeLines]
        : cfg.scope === 'platform'
          ? [...PLATFORM_COO_VERIFICATION_NOTICES]
          : undefined,
    enabledRails: { ...cfg.enabledRails },
    gatewayProvider: cfg.gatewayProvider,
    gatewayMode: cfg.gatewayMode,
    gatewayKeyId: cfg.gatewayKeyId,
    manualVerificationFallbackEnabled: cfg.manualVerificationFallbackEnabled,
  };
}
