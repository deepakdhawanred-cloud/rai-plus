import type { UserAccount } from '../types';
import type {
  HubSubscription,
  TrialIdentityRecord,
} from '../types/counsellingAndHub';
import type { PaymentOrderRecord } from '../types/paymentConfig';

export const INDIVIDUAL_TRIAL_DURATION_DAYS = 7;
export const INDIVIDUAL_TRIAL_DURATION_MS = INDIVIDUAL_TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000;

export type IndividualAccessStatus =
  | 'trial_active'
  | 'trial_expired'
  | 'pending_coo_verification'
  | 'paid_active'
  | 'payment_rejected'
  | 'subscription_expired';

export interface IndividualAccessEvaluation {
  status: IndividualAccessStatus;
  hasAccess: boolean;
  isTrialActive: boolean;
  isPaidActive: boolean;
  trialStartedAt: string | null;
  trialExpiresAt: string | null;
  trialDaysRemaining: number;
  trialHoursRemaining: number;
  activePaidSubscription: HubSubscription | null;
  latestPlatformOrder: PaymentOrderRecord | null;
  eligibleProductEntitlements: string[];
  bannerTitle: string;
  bannerDetail: string;
  rejectionReason?: string;
}

/**
 * Normalizes an Indian/global mobile string to digits-only tail (last 10 digits if >=10)
 * so students cannot bypass duplicate trial prevention using "+91 98..." vs "98..." formatting.
 */
export function normalizeMobileForTrialIdentity(mobile?: string | null): string {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

export function normalizeEmailForTrialIdentity(email?: string | null): string {
  return String(email || '').trim().toLowerCase();
}

/**
 * Checks whether an individual student identity (verified email or mobile) has already consumed
 * their one-time 7-day Rai Plus free trial.
 */
export function hasIdentityAlreadyUsedTrial(params: {
  email?: string | null;
  mobile?: string | null;
  registry: TrialIdentityRecord[];
  existingUsers?: UserAccount[];
}): { alreadyUsed: boolean; matchedBy?: 'email' | 'mobile'; existingRecord?: TrialIdentityRecord } {
  const normEmail = normalizeEmailForTrialIdentity(params.email);
  const normMobile = normalizeMobileForTrialIdentity(params.mobile);

  for (const rec of params.registry || []) {
    if (normEmail && rec.normalizedEmail === normEmail) {
      return { alreadyUsed: true, matchedBy: 'email', existingRecord: rec };
    }
    if (normMobile && normMobile.length >= 10 && rec.normalizedMobile === normMobile) {
      return { alreadyUsed: true, matchedBy: 'mobile', existingRecord: rec };
    }
  }

  for (const u of params.existingUsers || []) {
    if (normEmail && normalizeEmailForTrialIdentity(u.email) === normEmail && (u.trialConsumed || u.trialStartedAt)) {
      return { alreadyUsed: true, matchedBy: 'email' };
    }
  }

  return { alreadyUsed: false };
}

/**
 * Computes exact server-side trial start and expiry timestamps (7 full days = 168 hours from first activation).
 * Never relies on client device clocks.
 */
export function computeTrialWindow(serverNowMs: number = Date.now()): {
  trialStartedAt: string;
  trialExpiresAt: string;
} {
  return {
    trialStartedAt: new Date(serverNowMs).toISOString(),
    trialExpiresAt: new Date(serverNowMs + INDIVIDUAL_TRIAL_DURATION_MS).toISOString(),
  };
}

/**
 * Computes subscription validity end date (YYYY-MM-DD & ISO timestamp) from server-side activation date.
 */
export function computePaidValidityWindow(
  durationDays: number,
  serverNowMs: number = Date.now(),
): {
  startedAtDate: string;
  validUntilDate: string;
  validUntilIso: string;
} {
  const safeDays = Math.max(1, Math.min(1825, Math.round(durationDays || 30)));
  const startDate = new Date(serverNowMs);
  const endDate = new Date(serverNowMs + safeDays * 24 * 60 * 60 * 1000);
  return {
    startedAtDate: startDate.toISOString().slice(0, 10),
    validUntilDate: endDate.toISOString().slice(0, 10),
    validUntilIso: endDate.toISOString(),
  };
}

/**
 * Authoritative Server-Side Access Rule Evaluator for Individual Rai Plus Accounts.
 * Enforces all 8 states using server UTC time (`serverNowMs`) ONLY:
 * - School ERP users are explicitly untouched (separate school-level policy).
 * - Paid active subscription (COO-approved & within validity) -> `paid_active` (full plan access).
 * - Active 7-day trial (`serverNowMs < trialExpiresAt`) -> `trial_active` (product-scoped access).
 * - Expired trial / expired paid subscription -> blocked (`hasAccess = false`), preserving all user data!
 * - Pending COO verification or rejected payment -> stays blocked if trial expired.
 */
export function evaluateIndividualSubscriptionAccess(params: {
  user: UserAccount;
  subscriptions: HubSubscription[];
  platformOrders: PaymentOrderRecord[];
  serverNowMs?: number;
}): IndividualAccessEvaluation {
  const nowMs = typeof params.serverNowMs === 'number' ? params.serverNowMs : Date.now();
  const userSubs = (params.subscriptions || []).filter((s) => s.userId === params.user.id);
  const userOrders = (params.platformOrders || [])
    .filter((o) => o.scope === 'platform' && o.payerUserId === params.user.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const latestOrder = userOrders[0] || null;

  // 1. Check for an active, unexpired COO-approved PAID subscription (or free basic permanent plan only if explicitly paid/active)
  const paidSubs = userSubs.filter(
    (s) => s.status === 'Active' && s.billingCycle !== 'Free',
  );
  let activePaidSub: HubSubscription | null = null;
  let expiredPaidSub: HubSubscription | null = null;

  for (const sub of paidSubs) {
    const endMs = sub.validUntilIso
      ? Date.parse(sub.validUntilIso)
      : Date.parse(`${sub.validUntil}T23:59:59.999Z`);
    if (Number.isFinite(endMs) && nowMs < endMs) {
      activePaidSub = sub;
      break;
    } else {
      expiredPaidSub = sub;
    }
  }

  const trialStartedAt = params.user.trialStartedAt || null;
  const trialExpiresAt = params.user.trialExpiresAt || null;
  const trialEndMs = trialExpiresAt ? Date.parse(trialExpiresAt) : NaN;
  const remainingMs = Number.isFinite(trialEndMs) ? Math.max(0, trialEndMs - nowMs) : 0;
  const trialHoursRemaining = Math.ceil(remainingMs / (60 * 60 * 1000));
  const trialDaysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
  const isTrialActive = Boolean(trialStartedAt && Number.isFinite(trialEndMs) && nowMs < trialEndMs);

  // Active Paid Subscription wins immediately!
  if (activePaidSub) {
    return {
      status: 'paid_active',
      hasAccess: true,
      isTrialActive: false,
      isPaidActive: true,
      trialStartedAt,
      trialExpiresAt,
      trialDaysRemaining: 0,
      trialHoursRemaining: 0,
      activePaidSubscription: activePaidSub,
      latestPlatformOrder: latestOrder,
      eligibleProductEntitlements: Array.from(
        new Set(['student_hub_core', ...(activePaidSub.entitlements || [])]),
      ),
      bannerTitle: `Active Paid Plan — ${activePaidSub.serviceName}`,
      bannerDetail: `COO-verified access valid until ${activePaidSub.validUntil}.`,
    };
  }

  // Active 7-Day Free Trial (Product-Scoped)
  if (isTrialActive) {
    const trialSub = userSubs.find((s) => s.status === 'Trial') || userSubs[0] || null;
    const trialEntitlements = Array.from(
      new Set(['student_hub_core', 'brain_games_basic', ...(trialSub?.entitlements || [])]),
    );
    return {
      status: 'trial_active',
      hasAccess: true,
      isTrialActive: true,
      isPaidActive: false,
      trialStartedAt,
      trialExpiresAt,
      trialDaysRemaining,
      trialHoursRemaining,
      activePaidSubscription: null,
      latestPlatformOrder: latestOrder,
      eligibleProductEntitlements: trialEntitlements,
      bannerTitle: `FREE TRIAL — ${trialDaysRemaining} ${trialDaysRemaining === 1 ? 'Day' : 'Days'} Remaining`,
      bannerDetail:
        latestOrder?.status === 'Pending Manual Verification'
          ? `Your UPI payment (${latestOrder.orderRef}) is pending COO verification. Enjoy full trial access until ${trialExpiresAt?.slice(0, 10)}.`
          : `Full eligible access to ${trialSub?.serviceName || 'your selected Rai Plus product'}. Upgrade via The Counsellor's UPI QR to continue after ${trialExpiresAt?.slice(0, 10)}.`,
    };
  }

  // From here onward: Trial is EXPIRED (or ineligible) and NO active paid plan -> Access SUSPENDED!
  // Preserve all data, determine exact suspended reason for clear student messaging.
  if (latestOrder && latestOrder.status === 'Pending Manual Verification') {
    return {
      status: 'pending_coo_verification',
      hasAccess: false,
      isTrialActive: false,
      isPaidActive: false,
      trialStartedAt,
      trialExpiresAt,
      trialDaysRemaining: 0,
      trialHoursRemaining: 0,
      activePaidSubscription: null,
      latestPlatformOrder: latestOrder,
      eligibleProductEntitlements: [],
      bannerTitle: 'Payment Submitted — Pending COO Verification',
      bannerDetail: `Order ${latestOrder.orderRef} (UTR ${latestOrder.manualClaim?.utrNumber || 'Submitted'}) is awaiting manual verification by the COO. Access will restore immediately upon approval. All your progress is safely preserved.`,
    };
  }

  if (latestOrder && latestOrder.status === 'Rejected') {
    const reason =
      latestOrder.rejectionReason ||
      latestOrder.manualClaim?.reviewRemarks ||
      'Payment could not be matched against bank credit records.';
    return {
      status: 'payment_rejected',
      hasAccess: false,
      isTrialActive: false,
      isPaidActive: false,
      trialStartedAt,
      trialExpiresAt,
      trialDaysRemaining: 0,
      trialHoursRemaining: 0,
      activePaidSubscription: null,
      latestPlatformOrder: latestOrder,
      eligibleProductEntitlements: [],
      bannerTitle: 'Payment Verification Rejected — Action Required',
      bannerDetail: `Your previous payment (${latestOrder.orderRef}) was rejected by the COO: ${reason}. Please submit a valid UTR & payment screenshot to activate access.`,
      rejectionReason: reason,
    };
  }

  if (expiredPaidSub || userSubs.some((s) => s.status === 'Expired')) {
    return {
      status: 'subscription_expired',
      hasAccess: false,
      isTrialActive: false,
      isPaidActive: false,
      trialStartedAt,
      trialExpiresAt,
      trialDaysRemaining: 0,
      trialHoursRemaining: 0,
      activePaidSubscription: null,
      latestPlatformOrder: latestOrder,
      eligibleProductEntitlements: [],
      bannerTitle: 'Paid Subscription Expired — Renewal Required',
      bannerDetail:
        'Your Rai Plus paid validity has ended. All your learning records and progress remain safely preserved. Renew via The Counsellor’s UPI QR to restore full access after COO verification.',
    };
  }

  return {
    status: 'trial_expired',
    hasAccess: false,
    isTrialActive: false,
    isPaidActive: false,
    trialStartedAt,
    trialExpiresAt,
    trialDaysRemaining: 0,
    trialHoursRemaining: 0,
    activePaidSubscription: null,
    latestPlatformOrder: latestOrder,
    eligibleProductEntitlements: [],
    bannerTitle: '7-Day Free Trial Expired — Upgrade to Continue',
    bannerDetail:
      'Your 7-day free trial has ended and access is temporarily suspended. All your progress, scores, goals and study plans are safely preserved. Pay via The Counsellor’s UPI QR and submit your UTR + screenshot for COO verification.',
  };
}

/**
 * Authorizes ONLY Platform COO (`super_admin` / `isPlatformCoo`) to verify, approve, reject,
 * flag duplicate UTR, or review refunds on individual Rai Plus (The Counsellor) payments.
 */
export function canActorVerifyCooPlatformPayment(actor: {
  role: string;
  isPlatformCoo?: boolean;
}): { allowed: boolean; reason: string } {
  if (actor.role === 'super_admin' || actor.isPlatformCoo === true) {
    return { allowed: true, reason: 'Authorized Rai Plus COO account.' };
  }
  return {
    allowed: false,
    reason: 'Access denied: Only authorized Rai Plus COO accounts may verify, approve, or reject platform payments.',
  };
}
