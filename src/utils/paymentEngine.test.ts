import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLATFORM_COO_VERIFICATION_NOTICES,
  PLATFORM_OFFICIAL_STATIC_QR_URL,
  PLATFORM_OFFICIAL_UPI_ID,
  PLATFORM_UNDERLYING_UPI_PAYEE,
  buildUpiPaymentUri,
  canActorManageMerchantPayments,
  generateDeterministicQrSvgDataUrl,
  resolveMerchantScopeForProduct,
  resolveOrderStatusAfterClientAction,
  validateIfscCode,
  validateRefundRequest,
  validateUpiId,
  validateUtrNumber,
} from './paymentEngine';
import type { PaymentOrderRecord } from '../types/paymentConfig';

function makeOrder(overrides: Partial<PaymentOrderRecord> = {}): PaymentOrderRecord {
  return {
    id: 'pord-1',
    orderRef: 'ORD-SCH-2026-1001',
    idempotencyKey: 'idem-1',
    scope: 'school',
    schoolId: 'school-vis-jjr',
    merchantConfigId: 'mcfg-school-school-vis-jjr',
    merchantLegalName: 'Virat International School',
    productDomain: 'school_fee',
    payerUserId: 'usr-parent-1',
    payerName: 'Parent One',
    purposeTitle: 'Quarterly Tuition Fee',
    baseAmountInr: 4000,
    discountInr: 0,
    gstAmountInr: 0,
    amountInr: 4000,
    currency: 'INR',
    selectedRail: 'dynamic_upi_qr',
    gatewayProvider: 'none',
    status: 'Confirmed',
    refundedAmountInr: 0,
    createdAt: '2026-11-29T00:00:00.000Z',
    updatedAt: '2026-11-29T00:00:00.000Z',
    ...overrides,
  };
}

test('Merchant-of-Record Governance: The Counsellor settles ALL Rai Plus products; only school_fee routes to school', () => {
  assert.equal(resolveMerchantScopeForProduct('school_fee'), 'school');
  for (const platformProduct of [
    'student_hub_subscription',
    'personal_counselling',
    'study_iq_pro',
    'ssb_academy',
    'rai_plus_school_erp_subscription',
  ] as const) {
    assert.equal(resolveMerchantScopeForProduct(platformProduct), 'platform');
  }
});

test('UPI ID, IFSC & UTR validation reject malformed inputs cleanly', () => {
  assert.equal(validateUpiId('viratintschool@sbi').valid, true);
  assert.equal(validateUpiId(PLATFORM_OFFICIAL_UPI_ID).valid, true);
  assert.equal(PLATFORM_OFFICIAL_UPI_ID, 'deepakdhawanred-1@okaxis');
  assert.equal(PLATFORM_UNDERLYING_UPI_PAYEE, 'Deepak Dhawan – DESI COUNSELLOR');
  assert.equal(PLATFORM_OFFICIAL_STATIC_QR_URL, '/assets/payments/the-counsellor-rai-plus-qr.png');
  assert.equal(PLATFORM_COO_VERIFICATION_NOTICES.length, 3);
  assert.ok(PLATFORM_COO_VERIFICATION_NOTICES.some((l) => /COO/.test(l)));
  assert.equal(validateUpiId('not-a-vpa').valid, false);
  assert.equal(validateUpiId('').valid, false);

  assert.equal(validateIfscCode('SBIN0001539').valid, true);
  assert.equal(validateIfscCode('BADIFSC').valid, false);

  assert.equal(validateUtrNumber('433219847561').valid, true);
  assert.equal(validateUtrNumber('123').valid, false);
});

test('NPCI Dynamic UPI URI & deterministic SVG QR generation work offline without external servers', () => {
  const uri = buildUpiPaymentUri({
    upiId: 'viratintschool@sbi',
    payeeName: 'Virat International School',
    amountInr: 2500,
    transactionRef: 'ORD-SCH-2026-1001',
    transactionNote: 'Q2 Tuition Fee',
  });
  assert.ok(uri.startsWith('upi://pay?'));
  assert.ok(uri.includes('pa=viratintschool%40sbi'));
  assert.ok(uri.includes('am=2500.00'));
  assert.ok(uri.includes('tr=ORD-SCH-2026-1001'));
  assert.ok(uri.includes('cu=INR'));

  const qr1 = generateDeterministicQrSvgDataUrl(uri);
  const qr2 = generateDeterministicQrSvgDataUrl(uri);
  assert.ok(qr1.startsWith('data:image/svg+xml;utf8,'));
  assert.equal(qr1, qr2);
});

test('ANTI-SPOOFING RULE #8: Frontend callbacks and manual UTR submissions NEVER mark orders Confirmed', () => {
  assert.equal(resolveOrderStatusAfterClientAction('manual_utr_submission'), 'Pending Manual Verification');
  assert.notEqual(resolveOrderStatusAfterClientAction('manual_utr_submission'), 'Confirmed');

  assert.equal(resolveOrderStatusAfterClientAction('frontend_gateway_callback'), 'Awaiting Webhook');
  assert.notEqual(resolveOrderStatusAfterClientAction('frontend_gateway_callback'), 'Confirmed');
});

test('Refund validation enforces Confirmed status and partial/full refundable bounds', () => {
  const pendingOrder = makeOrder({ status: 'Pending Manual Verification' });
  assert.equal(validateRefundRequest(pendingOrder, 500).allowed, false);

  const confirmed = makeOrder({ amountInr: 4000, refundedAmountInr: 0 });
  const partial = validateRefundRequest(confirmed, 1500);
  assert.equal(partial.allowed, true);
  assert.equal(partial.nextStatus, 'Partially Refunded');

  const partialOrder = makeOrder({ status: 'Partially Refunded', amountInr: 4000, refundedAmountInr: 1500 });
  assert.equal(validateRefundRequest(partialOrder, 3000).allowed, false);
  const finalRefund = validateRefundRequest(partialOrder, 2500);
  assert.equal(finalRefund.allowed, true);
  assert.equal(finalRefund.nextStatus, 'Refunded');
});

test('MULTI-TENANT ISOLATION: School A cannot manage School B or Platform (The Counsellor); only super_admin configures Platform', () => {
  // School Admin for School A -> allowed for School A
  assert.equal(
    canActorManageMerchantPayments({
      actorRole: 'school_admin',
      actorSchoolId: 'school-vis-jjr',
      targetScope: 'school',
      targetSchoolId: 'school-vis-jjr',
    }).allowed,
    true,
  );

  // School Admin for School A -> DENIED for School B
  assert.equal(
    canActorManageMerchantPayments({
      actorRole: 'school_admin',
      actorSchoolId: 'school-vis-jjr',
      targetScope: 'school',
      targetSchoolId: 'school-b-other',
    }).allowed,
    false,
  );

  // School Admin / Principal / Accountant -> DENIED for Platform ('The Counsellor')
  for (const role of ['school_admin', 'principal', 'accountant', 'teacher', 'parent']) {
    assert.equal(
      canActorManageMerchantPayments({
        actorRole: role,
        actorSchoolId: 'school-vis-jjr',
        targetScope: 'platform',
        targetSchoolId: null,
      }).allowed,
      false,
      `Role ${role} must NEVER modify The Counsellor platform payment config`,
    );
  }

  // Super Admin -> ALLOWED for Platform
  assert.equal(
    canActorManageMerchantPayments({
      actorRole: 'super_admin',
      actorSchoolId: null,
      targetScope: 'platform',
      targetSchoolId: null,
    }).allowed,
    true,
  );
});
