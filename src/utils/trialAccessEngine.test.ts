import test from 'node:test';
import assert from 'node:assert/strict';
import type { UserAccount } from '../types';
import type { HubSubscription, TrialIdentityRecord } from '../types/counsellingAndHub';
import type { PaymentOrderRecord } from '../types/paymentConfig';
import {
  INDIVIDUAL_TRIAL_DURATION_MS,
  canActorVerifyCooPlatformPayment,
  computePaidValidityWindow,
  computeTrialWindow,
  evaluateIndividualSubscriptionAccess,
  hasIdentityAlreadyUsedTrial,
  normalizeMobileForTrialIdentity,
} from './trialAccessEngine';
import {
  canActorManageMerchantPayments,
  resolveMerchantScopeForProduct,
} from './paymentEngine';

function makeStudent(overrides: Partial<UserAccount> = {}): UserAccount {
  return {
    id: 'usr-ind-1',
    name: 'Aarav Learner',
    email: 'aarav.trial@example.com',
    role: 'independent_student',
    schoolId: null,
    designation: 'Independent Student (Class 11)',
    ...overrides,
  };
}

function makeSub(overrides: Partial<HubSubscription> = {}): HubSubscription {
  return {
    id: 'sub-1',
    userId: 'usr-ind-1',
    serviceId: 'svc-brain-premium',
    serviceName: 'Brain Games – Premium',
    vertical: 'Student Hub',
    billingCycle: 'Monthly',
    status: 'Trial',
    startedAt: '2026-11-29',
    validUntil: '2026-12-06',
    autoRenew: false,
    entitlements: ['brain_games_basic', 'brain_games_premium', 'student_hub_core'],
    ...overrides,
  };
}

function makePlatformOrder(overrides: Partial<PaymentOrderRecord> = {}): PaymentOrderRecord {
  return {
    id: 'pord-1',
    orderRef: 'ORD-TC-2026-1001',
    idempotencyKey: 'upi-1',
    scope: 'platform',
    schoolId: null,
    merchantConfigId: 'mcfg-platform-the-counsellor',
    merchantLegalName: 'The Counsellor',
    productDomain: 'student_hub_subscription',
    payerUserId: 'usr-ind-1',
    payerName: 'Aarav Learner',
    purposeTitle: 'Brain Games – Premium (Monthly)',
    serviceId: 'svc-brain-premium',
    subscriptionDurationDays: 30,
    baseAmountInr: 99,
    discountInr: 0,
    gstAmountInr: 18,
    amountInr: 117,
    currency: 'INR',
    selectedRail: 'static_upi_qr',
    gatewayProvider: 'none',
    status: 'Pending Manual Verification',
    verificationSubStatus: 'Pending Verification',
    manualClaim: {
      utrNumber: '433219847561',
      submittedAt: '2026-12-06T12:00:00.000Z',
      submittedBy: 'Aarav Learner',
    },
    refundedAmountInr: 0,
    createdAt: '2026-12-06T12:00:00.000Z',
    updatedAt: '2026-12-06T12:00:00.000Z',
    ...overrides,
  };
}

test('1 & 2. Exact 7-Day Server-Side Trial Activation & Expiry Boundary (UTC server clock)', () => {
  const t0 = Date.parse('2026-11-29T10:00:00.000Z');
  const win = computeTrialWindow(t0);
  assert.equal(win.trialStartedAt, '2026-11-29T10:00:00.000Z');
  assert.equal(win.trialExpiresAt, '2026-12-06T10:00:00.000Z');

  const student = makeStudent({
    trialStartedAt: win.trialStartedAt,
    trialExpiresAt: win.trialExpiresAt,
    trialProductId: 'svc-brain-premium',
    trialConsumed: true,
  });
  const trialSub = makeSub({ validUntilIso: win.trialExpiresAt });

  // Day 1 (just activated): full eligible product access, 7 days remaining
  const atStart = evaluateIndividualSubscriptionAccess({
    user: student,
    subscriptions: [trialSub],
    platformOrders: [],
    serverNowMs: t0 + 1000,
  });
  assert.equal(atStart.status, 'trial_active');
  assert.equal(atStart.hasAccess, true);
  assert.equal(atStart.trialDaysRemaining, 7);
  assert.ok(atStart.eligibleProductEntitlements.includes('brain_games_premium'));

  // 1 second before expiry (6d 23h 59m 59s): still active!
  const beforeEnd = evaluateIndividualSubscriptionAccess({
    user: student,
    subscriptions: [trialSub],
    platformOrders: [],
    serverNowMs: t0 + INDIVIDUAL_TRIAL_DURATION_MS - 1000,
  });
  assert.equal(beforeEnd.status, 'trial_active');
  assert.equal(beforeEnd.hasAccess, true);
  assert.equal(beforeEnd.trialDaysRemaining, 1);

  // Exact expiry instant (7d 00h 00m 00s): automatically suspended!
  const atExpiry = evaluateIndividualSubscriptionAccess({
    user: student,
    subscriptions: [trialSub],
    platformOrders: [],
    serverNowMs: t0 + INDIVIDUAL_TRIAL_DURATION_MS,
  });
  assert.equal(atExpiry.status, 'trial_expired');
  assert.equal(atExpiry.hasAccess, false);
  assert.deepEqual(atExpiry.eligibleProductEntitlements, []);
  // Student trial timestamps & metadata remain preserved after expiry
  assert.equal(atExpiry.trialStartedAt, win.trialStartedAt);
  assert.equal(atExpiry.trialExpiresAt, win.trialExpiresAt);
});

test('3. Duplicate Trial Prevention blocks same email or reformatted mobile (+91 vs 10-digit)', () => {
  assert.equal(normalizeMobileForTrialIdentity('+91 98110-01122'), '9811001122');
  const registry: TrialIdentityRecord[] = [
    {
      id: 'treg-1',
      normalizedEmail: 'aarav.trial@example.com',
      normalizedMobile: '9811001122',
      firstUserId: 'usr-ind-1',
      trialProductId: 'svc-brain-premium',
      trialStartedAt: '2026-11-29T10:00:00.000Z',
      trialExpiresAt: '2026-12-06T10:00:00.000Z',
    },
  ];

  const byEmail = hasIdentityAlreadyUsedTrial({
    email: '  AARAV.TRIAL@example.com ',
    mobile: '9999999999',
    registry,
  });
  assert.equal(byEmail.alreadyUsed, true);
  assert.equal(byEmail.matchedBy, 'email');

  const byMobile = hasIdentityAlreadyUsedTrial({
    email: 'fresh.alias@example.com',
    mobile: '+91-98110 01122',
    registry,
  });
  assert.equal(byMobile.alreadyUsed, true);
  assert.equal(byMobile.matchedBy, 'mobile');

  const brandNew = hasIdentityAlreadyUsedTrial({
    email: 'new.student@example.com',
    mobile: '9876543210',
    registry,
  });
  assert.equal(brandNew.alreadyUsed, false);

  // Duplicate-identity account created with trialConsumed=true & null trial window is IMMEDIATELY blocked!
  const dupStudent = makeStudent({
    id: 'usr-ind-dup',
    email: 'fresh.alias@example.com',
    trialStartedAt: null,
    trialExpiresAt: null,
    trialConsumed: true,
  });
  const dupAccess = evaluateIndividualSubscriptionAccess({
    user: dupStudent,
    subscriptions: [makeSub({ userId: 'usr-ind-dup', status: 'Pending Verification' })],
    platformOrders: [],
    serverNowMs: Date.parse('2026-11-29T10:05:00.000Z'),
  });
  assert.equal(dupAccess.hasAccess, false);
  assert.equal(dupAccess.isTrialActive, false);
  assert.deepEqual(dupAccess.eligibleProductEntitlements, []);
});

test('4, 5 & 9. Pending COO Verification & Rejected Payment keep expired trial strictly suspended', () => {
  const t0 = Date.parse('2026-11-29T10:00:00.000Z');
  const win = computeTrialWindow(t0);
  const expiredNow = t0 + INDIVIDUAL_TRIAL_DURATION_MS + 3600_000;
  const student = makeStudent({
    trialStartedAt: win.trialStartedAt,
    trialExpiresAt: win.trialExpiresAt,
    trialConsumed: true,
  });

  // Payment submitted (UTR + screenshot) -> STILL BLOCKED until COO approves!
  const pendingOrder = makePlatformOrder({ status: 'Pending Manual Verification' });
  const pendingAccess = evaluateIndividualSubscriptionAccess({
    user: student,
    subscriptions: [makeSub({ validUntilIso: win.trialExpiresAt })],
    platformOrders: [pendingOrder],
    serverNowMs: expiredNow,
  });
  assert.equal(pendingAccess.status, 'pending_coo_verification');
  assert.equal(pendingAccess.hasAccess, false);

  // Payment rejected by COO with reason -> REMAINS BLOCKED and exposes rejection reason!
  const rejectedOrder = makePlatformOrder({
    status: 'Rejected',
    verificationSubStatus: 'Mismatch',
    rejectionReason: 'UTR amount ₹100 did not match payable ₹117',
  });
  const rejectedAccess = evaluateIndividualSubscriptionAccess({
    user: student,
    subscriptions: [makeSub({ validUntilIso: win.trialExpiresAt })],
    platformOrders: [rejectedOrder],
    serverNowMs: expiredNow,
  });
  assert.equal(rejectedAccess.status, 'payment_rejected');
  assert.equal(rejectedAccess.hasAccess, false);
  assert.equal(rejectedAccess.rejectionReason, 'UTR amount ₹100 did not match payable ₹117');
});

test('7 & 8. COO-Only Verification Authorization blocks all unauthorized roles', () => {
  assert.equal(canActorVerifyCooPlatformPayment({ role: 'super_admin' }).allowed, true);
  assert.equal(canActorVerifyCooPlatformPayment({ role: 'accountant', isPlatformCoo: true }).allowed, true);

  for (const unauthorizedRole of [
    'school_admin',
    'principal',
    'accountant',
    'teacher',
    'independent_student',
    'counselling_client',
    'counsellor',
    'counselling_manager',
  ]) {
    assert.equal(
      canActorVerifyCooPlatformPayment({ role: unauthorizedRole }).allowed,
      false,
      `Role ${unauthorizedRole} must NEVER approve/reject platform COO payments`,
    );
  }
});

test('10 & 11. Paid Subscription Activation, Configurable Duration, Post-Validity Expiry & Data Preservation', () => {
  const approvedMs = Date.parse('2026-12-06T12:00:00.000Z');
  const paidWin = computePaidValidityWindow(30, approvedMs);
  assert.equal(paidWin.startedAtDate, '2026-12-06');
  assert.equal(paidWin.validUntilDate, '2027-01-05');

  const student = makeStudent({
    trialStartedAt: '2026-11-29T10:00:00.000Z',
    trialExpiresAt: '2026-12-06T10:00:00.000Z',
    trialConsumed: true,
  });
  const paidSub = makeSub({
    id: 'sub-paid-1',
    status: 'Active',
    startedAt: paidWin.startedAtDate,
    validUntil: paidWin.validUntilDate,
    validUntilIso: paidWin.validUntilIso,
    durationDays: 30,
    activatedByCooId: 'u-coo-1',
  });

  // Immediately after COO approval -> access restored!
  const restored = evaluateIndividualSubscriptionAccess({
    user: student,
    subscriptions: [paidSub],
    platformOrders: [makePlatformOrder({ status: 'Confirmed', verificationSubStatus: 'Verified' })],
    serverNowMs: approvedMs + 1000,
  });
  assert.equal(restored.status, 'paid_active');
  assert.equal(restored.hasAccess, true);
  assert.equal(restored.activePaidSubscription?.id, 'sub-paid-1');

  // After 30 days validity ends -> suspended until renewal (`subscription_expired`)
  const afterPaidEnd = evaluateIndividualSubscriptionAccess({
    user: student,
    subscriptions: [paidSub],
    platformOrders: [makePlatformOrder({ status: 'Confirmed', verificationSubStatus: 'Verified' })],
    serverNowMs: Date.parse(paidWin.validUntilIso) + 1000,
  });
  assert.equal(afterPaidEnd.status, 'subscription_expired');
  assert.equal(afterPaidEnd.hasAccess, false);
});

test('12. Multi-Tenant Isolation: Individual Rai Plus payments stay strictly separate from School ERP accounts', () => {
  assert.equal(resolveMerchantScopeForProduct('student_hub_subscription'), 'platform');
  assert.equal(resolveMerchantScopeForProduct('personal_counselling'), 'platform');
  assert.equal(resolveMerchantScopeForProduct('study_iq_pro'), 'platform');
  assert.equal(resolveMerchantScopeForProduct('school_fee'), 'school');

  // School Admin cannot touch Platform ('The Counsellor') settlements
  assert.equal(
    canActorManageMerchantPayments({
      actorRole: 'school_admin',
      actorSchoolId: 'school-vis-jjr',
      targetScope: 'platform',
      targetSchoolId: null,
    }).allowed,
    false,
  );
  // School A cannot access School B settlements
  assert.equal(
    canActorManageMerchantPayments({
      actorRole: 'school_admin',
      actorSchoolId: 'school-vis-jjr',
      targetScope: 'school',
      targetSchoolId: 'school-svm-rewari',
    }).allowed,
    false,
  );
});
