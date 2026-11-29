export type PaymentMerchantScope = 'platform' | 'school';

export type PaymentGatewayProvider =
  | 'none'
  | 'razorpay'
  | 'cashfree'
  | 'phonepe'
  | 'payu'
  | 'easebuzz'
  | 'stripe';

export type PaymentRailMode =
  | 'static_upi_qr'
  | 'dynamic_upi_qr'
  | 'upi_intent'
  | 'payment_gateway';

export type PaymentOrderStatus =
  | 'Created'
  | 'Awaiting Webhook'
  | 'Pending Manual Verification'
  | 'Confirmed'
  | 'Failed'
  | 'Rejected'
  | 'Partially Refunded'
  | 'Refunded';

export type PaymentProductDomain =
  | 'school_fee'
  | 'student_hub_subscription'
  | 'personal_counselling'
  | 'study_iq_pro'
  | 'ssb_academy'
  | 'rai_plus_school_erp_subscription';

export interface EncryptedSecretEnvelope {
  iv: string;
  tag: string;
  ciphertext: string;
  keyVersion: string;
  last4: string;
}

/**
 * Authoritative Server-Side Merchant Payment Configuration.
 * Secrets are ALWAYS stored encrypted (AES-256-GCM) and NEVER returned to clients.
 */
export interface MerchantPaymentConfigRecord {
  id: string;
  scope: PaymentMerchantScope;
  /** Strictly null for Platform ('The Counsellor'), required schoolId for every school tenant */
  schoolId: string | null;
  merchantLegalName: string;
  merchantDisplayName: string;
  settlementAccountLabel: string;
  gstin?: string;
  supportEmail: string;
  supportPhone: string;
  // UPI & QR configuration
  upiId: string; // e.g., viratintschool@sbi or deepakdhawanred-1@okaxis
  upiPayeeName: string;
  upiUnderlyingPayeeName?: string; // Underlying UPI handle name if displayed business branding differs
  staticQrImageDataUrl?: string; // Optional uploaded static QR PNG/JPG/SVG (data URL or /assets path)
  verificationAuthority?: string; // e.g., 'COO (Chief Operating Officer)'
  verificationNoticeLines?: string[]; // Customer-visible verification & portal-access rules
  enabledRails: {
    staticUpiQr: boolean;
    dynamicUpiQr: boolean;
    upiIntent: boolean;
    paymentGateway: boolean;
  };
  // Settlement bank details (encrypted full account at rest)
  bankName?: string;
  bankIfsc?: string;
  bankAccountEncrypted?: EncryptedSecretEnvelope | null;
  // Provider-agnostic Payment Gateway credentials (encrypted secrets at rest!)
  gatewayProvider: PaymentGatewayProvider;
  gatewayMode: 'test' | 'live';
  gatewayMerchantId?: string;
  gatewayKeyId?: string; // Public key / app ID (non-secret)
  gatewayKeySecretEncrypted?: EncryptedSecretEnvelope | null;
  gatewayWebhookSecretEncrypted?: EncryptedSecretEnvelope | null;
  // Governance flags
  manualVerificationFallbackEnabled: boolean;
  autoGenerateReceiptOnConfirm: boolean;
  active: boolean;
  updatedAt: string;
  updatedBy: string;
}

/**
 * Strictly Sanitized Client-Safe View of MerchantPaymentConfigRecord.
 * Zero plaintext secrets, zero ciphertext blobs, zero raw bank account numbers.
 */
export interface ClientSafeMerchantPaymentConfig {
  id: string;
  scope: PaymentMerchantScope;
  schoolId: string | null;
  merchantLegalName: string;
  merchantDisplayName: string;
  settlementAccountLabel: string;
  gstin?: string;
  supportEmail: string;
  supportPhone: string;
  upiId: string;
  upiPayeeName: string;
  upiUnderlyingPayeeName?: string;
  staticQrImageDataUrl?: string;
  verificationAuthority?: string;
  verificationNoticeLines?: string[];
  enabledRails: MerchantPaymentConfigRecord['enabledRails'];
  bankName?: string;
  bankIfsc?: string;
  bankAccountMasked: string | null;
  gatewayProvider: PaymentGatewayProvider;
  gatewayMode: 'test' | 'live';
  gatewayMerchantId?: string;
  gatewayKeyId?: string;
  hasGatewayKeySecret: boolean;
  gatewayKeySecretMasked: string | null;
  hasWebhookSecret: boolean;
  webhookSecretMasked: string | null;
  webhookEndpointUrl: string;
  manualVerificationFallbackEnabled: boolean;
  autoGenerateReceiptOnConfirm: boolean;
  active: boolean;
  updatedAt: string;
  updatedBy: string;
}

/**
 * Minimal Public/Payer Checkout View — exposes ONLY what a payer needs to pay safely.
 */
export interface PublicCheckoutMerchantInfo {
  configId: string;
  scope: PaymentMerchantScope;
  schoolId: string | null;
  merchantDisplayName: string;
  merchantLegalName: string;
  settlementNotice: string;
  upiId: string;
  upiPayeeName: string;
  upiUnderlyingPayeeName?: string;
  staticQrImageDataUrl?: string;
  verificationAuthority?: string;
  verificationNoticeLines?: string[];
  enabledRails: MerchantPaymentConfigRecord['enabledRails'];
  gatewayProvider: PaymentGatewayProvider;
  gatewayMode: 'test' | 'live';
  gatewayKeyId?: string;
  manualVerificationFallbackEnabled: boolean;
}

export interface PaymentOrderRecord {
  id: string;
  orderRef: string; // e.g., ORD-VIS-2026-1001 or ORD-TC-2026-1001
  idempotencyKey: string;
  scope: PaymentMerchantScope;
  schoolId: string | null;
  merchantConfigId: string;
  merchantLegalName: string;
  productDomain: PaymentProductDomain;
  payerUserId?: string | null;
  payerName: string;
  payerEmail?: string;
  payerPhone?: string;
  studentId?: string | null;
  purposeTitle: string;
  baseAmountInr: number;
  discountInr: number;
  gstAmountInr: number;
  amountInr: number;
  currency: 'INR';
  selectedRail: PaymentRailMode;
  gatewayProvider: PaymentGatewayProvider;
  providerOrderId?: string;
  providerPaymentId?: string;
  upiIntentUri?: string;
  status: PaymentOrderStatus;
  /** Granular COO verification workflow status */
  verificationSubStatus?:
    | 'Pending Verification'
    | 'Verified'
    | 'Mismatch'
    | 'Duplicate UTR Flagged'
    | 'Refund Requested';
  serviceId?: string;
  subscriptionDurationDays?: number;
  rejectionReason?: string;
  flaggedForInvestigation?: boolean;
  refundRequestedAt?: string;
  refundRequestReason?: string;
  activatedSubscriptionId?: string;
  // Manual fallback claim (NEVER auto-confirms payment!)
  manualClaim?: {
    utrNumber: string;
    submittedAt: string;
    submittedBy: string;
    screenshotNote?: string;
    screenshotDataUrl?: string;
    reviewerUserId?: string;
    reviewerName?: string;
    reviewedAt?: string;
    reviewDecision?: 'Approved' | 'Rejected';
    bankStatementRef?: string;
    reviewRemarks?: string;
  };
  // Verified settlement details (populated ONLY via verified webhook or audited manual approval)
  confirmedAt?: string;
  confirmationMethod?: 'gateway_webhook' | 'manual_finance_approval';
  receiptNo?: string;
  refundedAmountInr: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentWebhookEventRecord {
  id: string;
  provider: PaymentGatewayProvider;
  providerEventId: string;
  merchantConfigId: string;
  scope: PaymentMerchantScope;
  schoolId: string | null;
  orderRef?: string;
  eventType: string;
  signatureValid: boolean;
  status: 'Processed' | 'Duplicate Ignored' | 'Rejected Invalid Signature' | 'Order Not Found';
  receivedAt: string;
  detail: string;
}

export interface PaymentRefundRecord {
  id: string;
  refundRef: string;
  orderId: string;
  orderRef: string;
  scope: PaymentMerchantScope;
  schoolId: string | null;
  amountInr: number;
  reason: string;
  providerRefundId?: string;
  status: 'Initiated' | 'Processed' | 'Failed';
  initiatedByUserId: string;
  initiatedByName: string;
  createdAt: string;
}

export interface PaymentAuditLogEntry {
  id: string;
  scope: PaymentMerchantScope;
  schoolId: string | null;
  actorUserId: string;
  actorName: string;
  actorRole: string;
  action:
    | 'CONFIG_UPDATED'
    | 'SECRET_ROTATED'
    | 'ORDER_CREATED'
    | 'DUPLICATE_PREVENTED'
    | 'MANUAL_CLAIM_SUBMITTED'
    | 'MANUAL_CLAIM_APPROVED'
    | 'MANUAL_CLAIM_REJECTED'
    | 'WEBHOOK_VERIFIED'
    | 'WEBHOOK_REJECTED'
    | 'REFUND_ISSUED'
    | 'ACCESS_DENIED';
  entityId: string;
  detail: string;
  timestamp: string;
}
