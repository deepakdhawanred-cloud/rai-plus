import crypto from 'node:crypto';
import type {
  ClientSafeMerchantPaymentConfig,
  EncryptedSecretEnvelope,
  MerchantPaymentConfigRecord,
} from '../src/types/paymentConfig';

const VAULT_ALGO = 'aes-256-gcm';
const KEY_VERSION = 'v1';

/**
 * Derives a 32-byte AES-256 key strictly server-side from process.env.PAYMENT_VAULT_KEY
 * (falling back to a deterministic dev-only derivation when NODE_ENV !== 'production').
 */
function resolveVaultKey(env: Record<string, string | undefined> = process.env): Buffer {
  const raw = env.PAYMENT_VAULT_KEY?.trim() || env.SESSION_SECRET?.trim() || '';
  if (raw.length >= 16) {
    return crypto.createHash('sha256').update(raw, 'utf8').digest();
  }
  if (env.NODE_ENV === 'production') {
    throw new Error(
      'PAYMENT_VAULT_KEY environment variable (>= 16 chars) is mandatory in production to encrypt gateway credentials.',
    );
  }
  return crypto
    .createHash('sha256')
    .update('rai-plus-local-dev-payment-vault-key-do-not-use-in-prod', 'utf8')
    .digest();
}

export function encryptSensitiveCredential(
  plaintext: string,
  env: Record<string, string | undefined> = process.env,
): EncryptedSecretEnvelope {
  const clean = plaintext.trim();
  const key = resolveVaultKey(env);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(VAULT_ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(clean, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ciphertext: encrypted.toString('base64'),
    keyVersion: KEY_VERSION,
    last4: clean.slice(-4),
  };
}

export function decryptSensitiveCredential(
  envelope: EncryptedSecretEnvelope | null | undefined,
  env: Record<string, string | undefined> = process.env,
): string | null {
  if (!envelope || !envelope.ciphertext || !envelope.iv || !envelope.tag) return null;
  const key = resolveVaultKey(env);
  const decipher = crypto.createDecipheriv(
    VAULT_ALGO,
    key,
    Buffer.from(envelope.iv, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(envelope.tag, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(envelope.ciphertext, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

export function maskSecretEnvelope(
  envelope: EncryptedSecretEnvelope | null | undefined,
  prefix = '••••••••',
): string | null {
  if (!envelope || !envelope.ciphertext) return null;
  return `${prefix}${envelope.last4 || '****'}`;
}

/**
 * Computes an HMAC-SHA256 hex digest for webhook validation & signing.
 */
export function computeWebhookHmacHex(rawBody: string, webhookSecret: string): string {
  return crypto.createHmac('sha256', webhookSecret).update(rawBody, 'utf8').digest('hex');
}

/**
 * Constant-time HMAC-SHA256 webhook signature verification.
 * Rejects empty secrets, malformed lengths, or tampered payloads safely.
 */
export function verifyWebhookSignature(params: {
  rawBody: string;
  providedSignature: string;
  webhookSecret: string | null;
}): boolean {
  if (!params.webhookSecret || !params.providedSignature) return false;
  const expected = computeWebhookHmacHex(params.rawBody, params.webhookSecret);
  const cleanProvided = params.providedSignature.trim().toLowerCase().replace(/^sha256=/, '');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(cleanProvided, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Strips ALL encrypted blobs and plaintext secrets before sending any config to frontend clients.
 */
export function sanitizePaymentConfigForClient(
  cfg: MerchantPaymentConfigRecord,
): ClientSafeMerchantPaymentConfig {
  const merchantKey = cfg.scope === 'platform' ? 'platform' : cfg.schoolId || cfg.id;
  return {
    id: cfg.id,
    scope: cfg.scope,
    schoolId: cfg.schoolId,
    merchantLegalName: cfg.merchantLegalName,
    merchantDisplayName: cfg.merchantDisplayName,
    settlementAccountLabel: cfg.settlementAccountLabel,
    gstin: cfg.gstin,
    supportEmail: cfg.supportEmail,
    supportPhone: cfg.supportPhone,
    upiId: cfg.upiId,
    upiPayeeName: cfg.upiPayeeName,
    upiUnderlyingPayeeName: cfg.upiUnderlyingPayeeName,
    staticQrImageDataUrl: cfg.staticQrImageDataUrl,
    verificationAuthority: cfg.verificationAuthority,
    verificationNoticeLines: cfg.verificationNoticeLines ? [...cfg.verificationNoticeLines] : undefined,
    enabledRails: { ...cfg.enabledRails },
    bankName: cfg.bankName,
    bankIfsc: cfg.bankIfsc,
    bankAccountMasked: maskSecretEnvelope(cfg.bankAccountEncrypted, 'XXXXXX'),
    gatewayProvider: cfg.gatewayProvider,
    gatewayMode: cfg.gatewayMode,
    gatewayMerchantId: cfg.gatewayMerchantId,
    gatewayKeyId: cfg.gatewayKeyId,
    hasGatewayKeySecret: Boolean(cfg.gatewayKeySecretEncrypted?.ciphertext),
    gatewayKeySecretMasked: maskSecretEnvelope(cfg.gatewayKeySecretEncrypted),
    hasWebhookSecret: Boolean(cfg.gatewayWebhookSecretEncrypted?.ciphertext),
    webhookSecretMasked: maskSecretEnvelope(cfg.gatewayWebhookSecretEncrypted),
    webhookEndpointUrl: `/api/webhooks/payments/${cfg.gatewayProvider}/${encodeURIComponent(merchantKey)}`,
    manualVerificationFallbackEnabled: cfg.manualVerificationFallbackEnabled,
    autoGenerateReceiptOnConfirm: cfg.autoGenerateReceiptOnConfirm,
    active: cfg.active,
    updatedAt: cfg.updatedAt,
    updatedBy: cfg.updatedBy,
  };
}
