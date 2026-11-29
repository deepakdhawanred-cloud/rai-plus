import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWebhookHmacHex,
  decryptSensitiveCredential,
  encryptSensitiveCredential,
  sanitizePaymentConfigForClient,
  verifyWebhookSignature,
} from './paymentVault.ts';
import type { MerchantPaymentConfigRecord } from '../src/types/paymentConfig';

test('AES-256-GCM payment vault encrypts uniquely, decrypts accurately, and enforces PAYMENT_VAULT_KEY in production', () => {
  const testEnv = { PAYMENT_VAULT_KEY: 'super-strong-production-vault-secret-32chars' };
  const secret = 'rzp_live_secret_998877665544';
  const enc1 = encryptSensitiveCredential(secret, testEnv);
  const enc2 = encryptSensitiveCredential(secret, testEnv);

  assert.notEqual(enc1.ciphertext, secret);
  assert.notEqual(enc1.iv, enc2.iv, 'Each encryption must use a fresh random IV');
  assert.equal(enc1.last4, '5544');
  assert.equal(decryptSensitiveCredential(enc1, testEnv), secret);

  assert.throws(
    () => encryptSensitiveCredential(secret, { NODE_ENV: 'production' }),
    /PAYMENT_VAULT_KEY/,
  );
});

test('sanitizePaymentConfigForClient strips ALL encrypted secrets and plaintext credentials from client responses', () => {
  const rawConfig: MerchantPaymentConfigRecord = {
    id: 'mcfg-school-vis',
    scope: 'school',
    schoolId: 'school-vis-jjr',
    merchantLegalName: 'Virat International School',
    merchantDisplayName: 'VIS Kapriwas',
    settlementAccountLabel: 'VIS Direct Fee Account',
    supportEmail: 'viratintschool@gmail.com',
    supportPhone: '+91 9992023224',
    upiId: 'viratintschool@sbi',
    upiPayeeName: 'Virat International School',
    enabledRails: { staticUpiQr: true, dynamicUpiQr: true, upiIntent: true, paymentGateway: true },
    bankName: 'SBI',
    bankIfsc: 'SBIN0001539',
    bankAccountEncrypted: encryptSensitiveCredential('3910482015390'),
    gatewayProvider: 'razorpay',
    gatewayMode: 'live',
    gatewayKeyId: 'rzp_live_public_123',
    gatewayKeySecretEncrypted: encryptSensitiveCredential('rzp_live_TOP_SECRET_KEY_8821'),
    gatewayWebhookSecretEncrypted: encryptSensitiveCredential('whsec_TOP_SECRET_WH_7733'),
    manualVerificationFallbackEnabled: true,
    autoGenerateReceiptOnConfirm: true,
    active: true,
    updatedAt: '2026-11-29T00:00:00.000Z',
    updatedBy: 'Principal',
  };

  const safe = sanitizePaymentConfigForClient(rawConfig);
  const serialized = JSON.stringify(safe);
  assert.equal(safe.hasGatewayKeySecret, true);
  assert.equal(safe.gatewayKeySecretMasked, '••••••••8821');
  assert.equal(safe.hasWebhookSecret, true);
  assert.equal(safe.webhookSecretMasked, '••••••••7733');
  assert.equal(safe.bankAccountMasked, 'XXXXXX5390');
  assert.equal(serialized.includes('TOP_SECRET'), false);
  assert.equal(serialized.includes('3910482015390'), false);
  assert.equal(serialized.includes('ciphertext'), false);
  assert.equal(safe.webhookEndpointUrl, '/api/webhooks/payments/razorpay/school-vis-jjr');
});

test('HMAC-SHA256 webhook signature verification validates authentic webhooks and rejects tampered or forged ones', () => {
  const secret = 'whsec_school_vis_hmac_9911';
  const payload = JSON.stringify({
    eventId: 'evt_1001',
    event: 'payment.captured',
    orderRef: 'ORD-SCH-2026-1001',
  });
  const validSig = computeWebhookHmacHex(payload, secret);

  assert.equal(
    verifyWebhookSignature({ rawBody: payload, providedSignature: validSig, webhookSecret: secret }),
    true,
  );
  assert.equal(
    verifyWebhookSignature({
      rawBody: payload,
      providedSignature: `sha256=${validSig}`,
      webhookSecret: secret,
    }),
    true,
  );
  // Tampered amount/payload rejected!
  assert.equal(
    verifyWebhookSignature({
      rawBody: payload.replace('1001', '9999'),
      providedSignature: validSig,
      webhookSecret: secret,
    }),
    false,
  );
  // Wrong tenant secret rejected!
  assert.equal(
    verifyWebhookSignature({
      rawBody: payload,
      providedSignature: validSig,
      webhookSecret: 'wrong_school_secret',
    }),
    false,
  );
  // Missing signature rejected!
  assert.equal(
    verifyWebhookSignature({ rawBody: payload, providedSignature: '', webhookSecret: secret }),
    false,
  );
});
