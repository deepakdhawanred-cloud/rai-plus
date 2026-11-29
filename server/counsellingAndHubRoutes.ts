import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import type {
  BrainGameAttempt,
  BrainGameId,
  CounsellingAccessLog,
  CounsellingAppointment,
  CounsellingCategoryId,
  CounsellingConsentRecord,
  GuardianRelationship,
  HabitDailyLog,
  HabitProgramme,
  HabitType,
  HubPaymentTransaction,
  HubSubscription,
  IndividualProfile,
  N3cIndividualAssessment,
  PromoCoupon,
  RestrictedCounsellingNote,
  ServiceCatalogItem,
  StressCheckInRecord,
  StudentGoalRecord,
  StudentObjectiveId,
} from '../src/types/counsellingAndHub';
import {
  COUNSELLING_CATEGORIES,
  CRISIS_SUPPORT_HELPLINES,
  DEFAULT_N3C_INTERPRETATION_RULES,
  DEFAULT_N3C_QUESTIONS,
  DEFAULT_N3C_VERSIONS,
  N3C_COUNSELLING_SERVICES,
  N3C_ETHICAL_DISCLAIMER,
  N3C_FOUR_DIMENSIONS,
  N3C_FRAMEWORK_ATTRIBUTION,
  N3C_WHO_SHOULD_USE,
  SUBSTANCE_SAFETY_NOTICE,
  buildHabitTransformationPlan,
  evaluateStressCheckIn,
  generateN3cRelationshipReport,
  makeDefaultNeedsProfile,
  normalizeN3cAssessment,
  recalculateHabitStreaks,
} from '../src/utils/personalCounsellingEngine.ts';
import {
  BRAIN_GAMES_ETHICAL_NOTICE,
  DEFAULT_BRAIN_GAMES_CATALOG,
  DEFAULT_MANAGEMENT_PERMISSIONS,
  DEFAULT_PROMO_COUPONS,
  DEFAULT_SERVICE_CATALOG,
  calculateAgeFromDob,
  calculateCheckoutPricing,
  canActorViewCounsellingRecord,
  canUserAccessGame,
  generateUnifiedPersonalGrowthReport,
  getAgeBandForBenchmark,
  updateAchievementsAfterGame,
} from '../src/utils/studentHubEngine.ts';
import {
  DEFAULT_STUDY_IQ_EXAMS,
  findStudyIqExamByIdOrSlug,
} from '../src/data/studyIqExamCatalog.ts';
import { generateStudyIqPlan } from '../src/utils/studyIqEngine.ts';
import type { DatabaseState } from './seedData.ts';
import { getDb, saveDb } from './store.ts';
import {
  createSlidingWindowRateLimiter,
  hashPassword,
  sanitizeUserForClient,
} from './security.ts';
import { ensurePaymentConfigInitialized } from './paymentRoutes.ts';
import {
  computeTrialWindow,
  evaluateIndividualSubscriptionAccess,
  hasIdentityAlreadyUsedTrial,
  normalizeEmailForTrialIdentity,
  normalizeMobileForTrialIdentity,
} from '../src/utils/trialAccessEngine.ts';
import {
  PLATFORM_COO_VERIFICATION_NOTICES,
  PLATFORM_MERCHANT_CONFIG_ID,
  PLATFORM_MERCHANT_NAME,
  PLATFORM_OFFICIAL_UPI_ID,
  buildUpiPaymentUri,
  validateUtrNumber,
} from '../src/utils/paymentEngine.ts';
import type { PaymentOrderRecord } from '../src/types/paymentConfig';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface CounsellingHubRouteDeps {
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
  createSessionForUser: (user: UserAccount, res: Response, req: Request) => string;
}

export function ensureCounsellingAndHubInitialized(db: DatabaseState): boolean {
  let dirty = false;

  if (!Array.isArray(db.personalServiceCatalog) || db.personalServiceCatalog.length === 0) {
    db.personalServiceCatalog = structuredClone(DEFAULT_SERVICE_CATALOG);
    dirty = true;
  }
  if (!Array.isArray(db.promoCoupons) || db.promoCoupons.length === 0) {
    db.promoCoupons = structuredClone(DEFAULT_PROMO_COUPONS);
    dirty = true;
  }
  if (!Array.isArray(db.brainGamesCatalog) || db.brainGamesCatalog.length === 0) {
    db.brainGamesCatalog = structuredClone(DEFAULT_BRAIN_GAMES_CATALOG);
    dirty = true;
  }
  if (!Array.isArray(db.managementPermissions) || db.managementPermissions.length === 0) {
    db.managementPermissions = structuredClone(DEFAULT_MANAGEMENT_PERMISSIONS);
    dirty = true;
  }
  if (!Array.isArray(db.individualProfiles)) {
    db.individualProfiles = [];
    dirty = true;
  }
  if (!Array.isArray(db.guardianRelationships)) {
    db.guardianRelationships = [];
    dirty = true;
  }
  if (!Array.isArray(db.hubSubscriptions)) {
    db.hubSubscriptions = [];
    dirty = true;
  }
  if (!Array.isArray(db.hubPaymentTransactions)) {
    db.hubPaymentTransactions = [];
    dirty = true;
  }
  if (!Array.isArray(db.trialIdentityRegistry)) {
    db.trialIdentityRegistry = [];
    dirty = true;
  }
  if (!Array.isArray(db.hubNotifications)) {
    db.hubNotifications = [];
    dirty = true;
  }
  if (!Array.isArray(db.counsellingConsents)) {
    db.counsellingConsents = [];
    dirty = true;
  }
  if (!Array.isArray(db.counsellingAppointments)) {
    db.counsellingAppointments = [];
    dirty = true;
  }
  if (!Array.isArray(db.restrictedCounsellingNotes)) {
    db.restrictedCounsellingNotes = [];
    dirty = true;
  }
  if (!Array.isArray(db.counsellingAccessLogs)) {
    db.counsellingAccessLogs = [];
    dirty = true;
  }
  if (!Array.isArray(db.n3cAssessments)) {
    db.n3cAssessments = [];
    dirty = true;
  } else {
    // Migrate any legacy 3D assessments seamlessly to full 4-dimensional N3C structure
    for (let i = 0; i < db.n3cAssessments.length; i++) {
      if (!db.n3cAssessments[i].needs) {
        db.n3cAssessments[i] = normalizeN3cAssessment(db.n3cAssessments[i]);
        dirty = true;
      }
    }
  }
  if (!Array.isArray(db.n3cQuestions) || db.n3cQuestions.length === 0) {
    db.n3cQuestions = DEFAULT_N3C_QUESTIONS.map((q) => ({ ...q }));
    dirty = true;
  }
  if (!Array.isArray(db.n3cAssessmentVersions) || db.n3cAssessmentVersions.length === 0) {
    db.n3cAssessmentVersions = DEFAULT_N3C_VERSIONS.map((v) => ({ ...v }));
    dirty = true;
  }
  if (!db.n3cInterpretationRules) {
    db.n3cInterpretationRules = { ...DEFAULT_N3C_INTERPRETATION_RULES };
    dirty = true;
  }
  if (!Array.isArray(db.habitProgrammes)) {
    db.habitProgrammes = [];
    dirty = true;
  }
  if (!Array.isArray(db.habitDailyLogs)) {
    db.habitDailyLogs = [];
    dirty = true;
  }
  if (!Array.isArray(db.stressCheckIns)) {
    db.stressCheckIns = [];
    dirty = true;
  }
  if (!Array.isArray(db.studentGoals)) {
    db.studentGoals = [];
    dirty = true;
  }
  if (!Array.isArray(db.brainGameAttempts)) {
    db.brainGameAttempts = [];
    dirty = true;
  }
  if (!db.studentAchievements) {
    db.studentAchievements = {};
    dirty = true;
  }

  // Ensure a dedicated Counselling Manager account exists for platform management
  const mgrId = 'usr-counselling-manager';
  if (!db.users.some((u) => u.id === mgrId)) {
    db.users.push({
      id: mgrId,
      name: 'Dr. Meera Kulkarni',
      email: 'counselling.manager@raiplus.in',
      role: 'counselling_manager',
      schoolId: null,
      designation: 'Head of Personal Counselling & N3C Services',
      professionalRegistrationNo: 'RCI-CRR-A84219',
      registrationCouncil: 'Rehabilitation Council of India (RCI)',
      credentialVerified: true,
      passwordHash: hashPassword('counselling_manager123'),
      mustChangePassword: false,
      productEntitlements: ['personal_counselling', 'student_hub'],
    });
    dirty = true;
  }

  // Ensure one standalone Independent Student demo account (schoolId: null — NOT an artificial school tenant!)
  const demoStudentId = 'usr-ind-student-demo';
  if (!db.users.some((u) => u.id === demoStudentId)) {
    db.users.push({
      id: demoStudentId,
      name: 'Ananya Verma',
      email: 'student.hub@raiplus.in',
      role: 'independent_student',
      schoolId: null,
      designation: 'Independent Student Hub Learner (Class 11)',
      isMinor: true,
      guardianConsentName: 'Rajesh Verma',
      consentAcceptedAt: '2026-11-01T08:00:00.000Z',
      passwordHash: hashPassword('student123'),
      mustChangePassword: false,
      productEntitlements: ['student_hub'],
    });
    dirty = true;
  }

  if (!db.individualProfiles.some((p) => p.userId === demoStudentId)) {
    const nowIso = new Date().toISOString();
    db.individualProfiles.push({
      id: 'ind-prof-demo-1',
      userId: demoStudentId,
      accountScope: 'independent_student',
      fullName: 'Ananya Verma',
      dateOfBirth: '2010-05-14',
      ageYears: 16,
      isMinor: true,
      mobile: '9811001122',
      email: 'student.hub@raiplus.in',
      city: 'Gurugram',
      state: 'Haryana',
      classOrEducationLevel: 'Class 11 (Science)',
      objectives: ['memory_concentration', 'jee'],
      initialAssessment: {
        academicLevel: 'Class 11',
        strengths: ['Chemistry', 'Pattern Recognition'],
        weaknesses: ['Physics Numericals'],
        learningPreference: 'Visual',
        availableHoursPerDay: 4.5,
        targetExamSlug: 'jee',
        targetExamDate: '2027-01-24',
        preparationLevel: 'Intermediate',
        personalGoalsSummary: 'Build consistent 4.5h study routine & sharpen working memory.',
      },
      unifiedGrowthConsent: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    db.guardianRelationships.push({
      id: 'guard-demo-1',
      minorUserId: demoStudentId,
      guardianName: 'Rajesh Verma',
      relation: 'Father',
      guardianMobile: '9811001123',
      guardianEmail: 'rajesh.verma@example.com',
      consentConfirmed: true,
      consentTimestamp: nowIso,
      canViewMinorWellbeingSummary: true,
    });
    const demoWindow = computeTrialWindow(Date.now());
    db.hubSubscriptions.push({
      id: 'sub-demo-1',
      userId: demoStudentId,
      serviceId: 'svc-brain-premium',
      serviceName: 'Brain Games – Premium',
      vertical: 'Student Hub',
      billingCycle: 'Monthly',
      status: 'Trial',
      startedAt: demoWindow.trialStartedAt.slice(0, 10),
      validUntil: demoWindow.trialExpiresAt.slice(0, 10),
      validUntilIso: demoWindow.trialExpiresAt,
      durationDays: 7,
      autoRenew: false,
      entitlements: ['brain_games_basic', 'brain_games_premium', 'student_hub_core'],
    });
    const demoUser = db.users.find((u) => u.id === demoStudentId);
    if (demoUser && !demoUser.trialStartedAt) {
      demoUser.trialStartedAt = demoWindow.trialStartedAt;
      demoUser.trialExpiresAt = demoWindow.trialExpiresAt;
      demoUser.trialProductId = 'svc-brain-premium';
      demoUser.trialConsumed = true;
    }
    db.studentGoals.push({
      id: 'goal-demo-1',
      userId: demoStudentId,
      title: 'Complete JEE Physics Kinematics & Electrostatics PYQs',
      category: 'Exam',
      targetDate: '2027-01-15',
      progressPct: 45,
      status: 'Active',
      createdAt: nowIso,
    });
    db.studentAchievements[demoStudentId] = {
      userId: demoStudentId,
      totalPoints: 180,
      level: 1,
      streakDays: 2,
      lastActiveDate: nowIso.slice(0, 10),
      badges: [{ id: 'first-game', title: 'First Brain Workout', earnedAt: nowIso }],
    };
    dirty = true;
  }

  return dirty;
}

function logCounsellingAccess(
  db: DatabaseState,
  entry: Omit<CounsellingAccessLog, 'id' | 'timestamp'>,
): void {
  if (!Array.isArray(db.counsellingAccessLogs)) db.counsellingAccessLogs = [];
  db.counsellingAccessLogs.unshift({
    id: `cacc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  if (db.counsellingAccessLogs.length > 2000) {
    db.counsellingAccessLogs.length = 2000;
  }
}

function getActiveEntitlementsForUser(db: DatabaseState, userId: string): string[] {
  const subs = (db.hubSubscriptions || []).filter(
    (s) => s.userId === userId && (s.status === 'Active' || s.status === 'Trial'),
  );
  const set = new Set<string>(['brain_games_basic', 'student_hub_core']);
  for (const s of subs) {
    for (const ent of s.entitlements) set.add(ent);
  }
  return Array.from(set);
}

function addDaysIso(days: number): string {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}

export function registerCounsellingAndHubRoutes(
  app: Express,
  deps: CounsellingHubRouteDeps,
): void {
  const { requireAuth, requireRoles, appendAuditLog, createSessionForUser } = deps;

  const publicActionLimiter = createSlidingWindowRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 40,
    message: 'Too many requests from this device. Please wait a few minutes and try again.',
  });

  // Backend Authorization Guard: enforces server-side 7-day trial & COO-verified paid access!
  // Never trusts client clock; preserves all student data while blocking expired accounts from feature APIs.
  const requireIndividualActiveAccess = (
    req: AuthedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    // School ERP users & platform staff follow separate institutional/admin policies
    if (user.role !== 'independent_student' && user.role !== 'counselling_client') {
      next();
      return;
    }
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    ensurePaymentConfigInitialized(db);
    const access = evaluateIndividualSubscriptionAccess({
      user,
      subscriptions: db.hubSubscriptions || [],
      platformOrders: db.paymentOrders || [],
      serverNowMs: Date.now(),
    });
    if (!access.hasAccess) {
      res.status(402).json({
        error: access.bannerDetail,
        code: 'SUBSCRIPTION_SUSPENDED',
        accessState: access,
      });
      return;
    }
    next();
  };

  // ============================================================================
  // 1. PUBLIC CATALOGUE, PREVIEWS & INDEPENDENT REGISTRATION
  // ============================================================================

  app.get('/api/public/counselling-hub/catalog', (_req, res) => {
    const db = getDb();
    if (ensureCounsellingAndHubInitialized(db)) {
      saveDb(db);
    }
    res.json({
      categories: COUNSELLING_CATEGORIES,
      services: (db.personalServiceCatalog || []).filter((s) => s.active),
      games: (db.brainGamesCatalog || []).filter((g) => g.active),
      couponsHint: (db.promoCoupons || [])
        .filter((c) => c.active)
        .map((c) => ({ code: c.code, discountPct: c.discountPct, maxDiscountInr: c.maxDiscountInr })),
      notices: {
        n3c: N3C_ETHICAL_DISCLAIMER,
        substanceSafety: SUBSTANCE_SAFETY_NOTICE,
        brainGames: BRAIN_GAMES_ETHICAL_NOTICE,
        helplines: CRISIS_SUPPORT_HELPLINES,
        pricingDisclaimer:
          'Illustrative launch pricing shown — configurable live by Super Admin. Final prices depend on programme duration, counsellor credentials & 18% GST.',
      },
      stats: {
        independentStudentsCount: (db.individualProfiles || []).filter(
          (p) => p.accountScope === 'independent_student',
        ).length,
        activeServicesCount: (db.personalServiceCatalog || []).filter((s) => s.active).length,
        brainGamesCount: (db.brainGamesCatalog || []).filter((g) => g.active).length,
      },
    });
  });

  // Public 4-Dimensional N3C Configuration (Dimensions, Active Questions, Versions & Services)
  app.get('/api/public/counselling-hub/n3c-config', (_req, res) => {
    const db = getDb();
    if (ensureCounsellingAndHubInitialized(db)) {
      saveDb(db);
    }
    const activeVersion =
      (db.n3cAssessmentVersions || []).find((v) => v.active) || DEFAULT_N3C_VERSIONS[0];
    res.json({
      frameworkAttribution: N3C_FRAMEWORK_ATTRIBUTION,
      ethicalDisclaimer: N3C_ETHICAL_DISCLAIMER,
      dimensions: N3C_FOUR_DIMENSIONS,
      whoShouldUse: N3C_WHO_SHOULD_USE,
      counsellingServices: N3C_COUNSELLING_SERVICES,
      activeVersion,
      questions: (db.n3cQuestions || []).filter((q) => q.active),
    });
  });

  // Helper to build a normalized 4D N3C assessment from request payload
  const build4dN3cFromBody = (
    b: Record<string, any>,
    userId: string,
    defaultName: string,
    activeVersionId: string,
  ): N3cIndividualAssessment => {
    const nowIso = new Date().toISOString();
    const feelsSafe = b.safeguarding?.feelsSafeInRelationship !== false;
    const coercionOrAbuse = Boolean(b.safeguarding?.coercionOrAbuseConcern);
    return normalizeN3cAssessment({
      id: `n3c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId,
      personName: String(b.personName || defaultName).trim(),
      assessmentMode: b.assessmentMode === 'couple' ? 'couple' : b.assessmentMode === 'professional_assisted' ? 'professional_assisted' : 'individual',
      assessmentVersionId: String(b.assessmentVersionId || activeVersionId),
      relationshipContext: b.relationshipContext || 'Couple / Partner',
      preferredServiceType: b.preferredServiceType || undefined,
      pairInviteCode: `N3C-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      partnerComparisonConsent: Boolean(b.partnerComparisonConsent),
      needs: makeDefaultNeedsProfile({
        emotionalNeeds: Number(b.needs?.emotionalNeeds) || 4,
        securityNeeds: Number(b.needs?.securityNeeds) || 4,
        communicationNeeds: Number(b.needs?.communicationNeeds) || 4,
        personalSpace: Number(b.needs?.personalSpace) || 3,
        practicalNeeds: Number(b.needs?.practicalNeeds) || 3,
        intimacyNeeds: Number(b.needs?.intimacyNeeds) || 4,
        recognition: Number(b.needs?.recognition) || 4,
        futureExpectations: Number(b.needs?.futureExpectations) || 4,
        topUnmetNeedsText: String(b.needs?.topUnmetNeedsText || '').trim().slice(0, 280),
      }),
      circumstances: {
        familyInterference: Number(b.circumstances?.familyInterference) || 3,
        financialStress: Number(b.circumstances?.financialStress) || 3,
        workPressure: Number(b.circumstances?.workPressure) || 3,
        socialExpectations: Number(b.circumstances?.socialExpectations) || 2,
        distanceOrTimeGap: Number(b.circumstances?.distanceOrTimeGap) || 2,
        healthOrCaregivingLoad: Number(b.circumstances?.healthOrCaregivingLoad) || 2,
        lifeTransitions: Number(b.circumstances?.lifeTransitions) || 2,
        externalStressors: Number(b.circumstances?.externalStressors) || 2,
        livingArrangementType: b.circumstances?.livingArrangementType || 'Nuclear',
        lifeStageNotes: String(b.circumstances?.lifeStageNotes || '').trim().slice(0, 280),
      },
      characteristics: {
        communicationStyle: b.characteristics?.communicationStyle || 'Reflective',
        attachmentPattern: b.characteristics?.attachmentPattern || 'Secure',
        coreValues: Array.isArray(b.characteristics?.coreValues)
          ? b.characteristics.coreValues
          : String(b.characteristics?.coreValues || 'Respect, Honesty, Stability')
              .split(',')
              .map((s: string) => s.trim())
              .filter(Boolean),
        temperament: String(b.characteristics?.temperament || 'Calm and thoughtful').trim(),
        personality: b.characteristics?.personality || 'Ambivert',
        emotionalExpression: b.characteristics?.emotionalExpression || 'Measured & Reflective',
        conflictBehaviour: b.characteristics?.conflictBehaviour || 'Calm Compromise',
        habitsSummary: String(b.characteristics?.habitsSummary || '').trim().slice(0, 200),
        emotionalNeeds: Array.isArray(b.characteristics?.emotionalNeeds)
          ? b.characteristics.emotionalNeeds
          : ['Being heard', 'Appreciation'],
        expectations: String(b.characteristics?.expectations || 'Mutual respect and clear communication').trim(),
      },
      capacity: {
        emotionalMaturity: Number(b.capacity?.emotionalMaturity) || 4,
        empathy: Number(b.capacity?.empathy) || 4,
        activeListening: Number(b.capacity?.activeListening) || 3,
        adaptability: Number(b.capacity?.adaptability) || 4,
        conflictResolution: Number(b.capacity?.conflictResolution) || 3,
        timeAvailability: Number(b.capacity?.timeAvailability) || 3,
        financialCapacity: Number(b.capacity?.financialCapacity) || 4,
        patience: Number(b.capacity?.patience) || 3,
        responsibility: Number(b.capacity?.responsibility) || 4,
        willingnessToChange: Number(b.capacity?.willingnessToChange) || 4,
      },
      safeguarding: {
        feelsSafeInRelationship: feelsSafe,
        coercionOrAbuseConcern: coercionOrAbuse,
        safetyNotes: String(b.safeguarding?.safetyNotes || '').trim().slice(0, 280) || undefined,
        escalationTriggered: !feelsSafe || coercionOrAbuse,
      },
      assignedCounsellorId: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  };

  // Public 4D N3C Assessment Preview (Individual OR Mutual-Consent Couple Mode!)
  app.post('/api/public/counselling-hub/n3c-preview', publicActionLimiter, (req, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const activeVersion =
      (db.n3cAssessmentVersions || []).find((v) => v.active) || DEFAULT_N3C_VERSIONS[0];
    const b = req.body || {};

    const assessment = build4dN3cFromBody(b, 'public-preview', 'Individual A', activeVersion.id);
    const partnerAssessment =
      b.partner && typeof b.partner === 'object'
        ? build4dN3cFromBody(b.partner, 'public-preview-partner', 'Individual B', activeVersion.id)
        : null;

    const report = generateN3cRelationshipReport(
      assessment,
      partnerAssessment,
      db.n3cInterpretationRules || DEFAULT_N3C_INTERPRETATION_RULES,
    );
    res.json({ assessment, partnerAssessment, report });
  });

  // Public Break the Loop Habit Baseline Preview (includes substance medical safety screening!)
  app.post('/api/public/counselling-hub/habit-preview', publicActionLimiter, (req, res) => {
    const b = req.body || {};
    const programme = buildHabitTransformationPlan({
      userId: 'public-preview',
      personName: String(b.personName || 'Guest').trim(),
      habitType: (b.habitType || 'Mobile Addiction') as HabitType,
      customHabitName: b.customHabitName ? String(b.customHabitName).trim() : undefined,
      frequencyPerWeek: Math.max(1, Math.min(7, Number(b.frequencyPerWeek) || 5)),
      dailyDurationOrQuantity: String(b.dailyDurationOrQuantity || '2–3 hours/day').trim(),
      readinessScore: Number(b.readinessScore) || 7,
      triggers: Array.isArray(b.triggers)
        ? b.triggers.map((t: unknown) => String(t).trim()).filter(Boolean)
        : String(b.triggers || 'Stress, late-night boredom')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      consequencesNoted: Array.isArray(b.consequencesNoted)
        ? b.consequencesNoted.map((c: unknown) => String(c).trim()).filter(Boolean)
        : ['Reduced focus and sleep quality'],
    });
    res.json({ programme, helplines: CRISIS_SUPPORT_HELPLINES });
  });

  // Public 5-Step Independent Registration + Programme Enrolment & Receipt (Unified Auth!)
  app.post('/api/public/counselling-hub/register', publicActionLimiter, (req, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const b = req.body || {};

    const accountScope: 'independent_student' | 'counselling_client' =
      b.accountScope === 'counselling_client' ? 'counselling_client' : 'independent_student';
    const fullName = String(b.fullName || b.name || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const mobile = String(b.mobile || b.phone || '').trim();
    const password = String(b.password || '');
    const dateOfBirth = String(b.dateOfBirth || '2009-01-15').slice(0, 10);
    const city = String(b.city || '').trim() || 'India';
    const state = String(b.state || '').trim() || 'Haryana';
    const classOrEducationLevel = String(b.classOrEducationLevel || 'Class 11').trim();
    const consentAccepted = Boolean(b.consentAccepted);

    if (!fullName || fullName.length < 2) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    if (!password || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (!consentAccepted) {
      res.status(400).json({ error: 'Explicit privacy & DPDP consent is required.' });
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({
        error: 'An account with this email already exists. Please use Portal Sign In.',
      });
      return;
    }

    const ageYears = calculateAgeFromDob(dateOfBirth);
    const isMinor = ageYears < 18;
    const guardianName = String(b.guardianName || '').trim();
    const guardianMobile = String(b.guardianMobile || '').trim();
    const guardianEmail = String(b.guardianEmail || '').trim();
    const guardianConsentConfirmed = Boolean(b.guardianConsentConfirmed);

    if (isMinor && (!guardianName || !guardianConsentConfirmed)) {
      res.status(400).json({
        error:
          'For learners under 18, parent/guardian name and explicit guardian consent are required under Indian safeguarding & DPDP guidelines.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const userId = `usr-${accountScope === 'independent_student' ? 'ind' : 'ccl'}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

    const newUser: UserAccount = {
      id: userId,
      name: fullName,
      email,
      role: accountScope,
      schoolId: null, // Explicitly standalone — NEVER an artificial school tenant!
      designation:
        accountScope === 'independent_student'
          ? `Independent Student (${classOrEducationLevel})`
          : 'Personal Counselling Client',
      isMinor,
      guardianConsentName: isMinor ? guardianName : undefined,
      consentAcceptedAt: nowIso,
      passwordHash: hashPassword(password),
      mustChangePassword: false,
      productEntitlements:
        accountScope === 'independent_student' ? ['student_hub'] : ['personal_counselling'],
    };
    db.users.push(newUser);

    const objectives: StudentObjectiveId[] = Array.isArray(b.objectives)
      ? b.objectives.slice(0, 6)
      : ['memory_concentration', 'study_habits'];

    const profile: IndividualProfile = {
      id: `ind-prof-${Date.now()}`,
      userId,
      accountScope,
      fullName,
      dateOfBirth,
      ageYears,
      isMinor,
      mobile,
      email,
      city,
      state,
      classOrEducationLevel,
      objectives,
      initialAssessment: b.initialAssessment
        ? {
            academicLevel: String(b.initialAssessment.academicLevel || classOrEducationLevel),
            strengths: Array.isArray(b.initialAssessment.strengths) ? b.initialAssessment.strengths : [],
            weaknesses: Array.isArray(b.initialAssessment.weaknesses) ? b.initialAssessment.weaknesses : [],
            learningPreference: b.initialAssessment.learningPreference || 'Visual',
            availableHoursPerDay: Number(b.initialAssessment.availableHoursPerDay) || 3,
            targetExamSlug: b.initialAssessment.targetExamSlug || undefined,
            targetExamDate: b.initialAssessment.targetExamDate || undefined,
            preparationLevel: b.initialAssessment.preparationLevel || 'Intermediate',
            personalGoalsSummary: String(b.initialAssessment.personalGoalsSummary || ''),
          }
        : undefined,
      unifiedGrowthConsent: Boolean(b.unifiedGrowthConsent),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.individualProfiles!.unshift(profile);

    if (isMinor) {
      const guardianRec: GuardianRelationship = {
        id: `guard-${Date.now()}`,
        minorUserId: userId,
        guardianName,
        relation: b.guardianRelation || 'Father',
        guardianMobile,
        guardianEmail,
        consentConfirmed: true,
        consentTimestamp: nowIso,
        canViewMinorWellbeingSummary: true,
      };
      db.guardianRelationships!.unshift(guardianRec);
      db.counsellingConsents!.unshift({
        id: `cons-g-${Date.now()}`,
        userId,
        consentType: 'minor_guardian_consent',
        granted: true,
        actorName: guardianName,
        timestamp: nowIso,
      });
    }

    db.counsellingConsents!.unshift({
      id: `cons-p-${Date.now()}`,
      userId,
      consentType: 'privacy_policy',
      granted: true,
      actorName: fullName,
      timestamp: nowIso,
    });

    // Step 4 & 5: Official 7-Day Free Trial (Product-Scoped) + Static UPI QR COO Verification Model
    const chosenServiceId = String(b.selectedServiceId || 'svc-brain-basic');
    const service =
      (db.personalServiceCatalog || []).find((s) => s.id === chosenServiceId && s.active) ||
      (db.personalServiceCatalog || []).find((s) => s.id === 'svc-brain-basic')!;

    const billingPref = b.billingPreference === 'Annual' ? 'Annual' : 'Monthly';
    const pricing = calculateCheckoutPricing({
      service,
      billingCycle: billingPref,
      couponCode: b.couponCode,
      coupons: db.promoCoupons || [],
    });

    ensurePaymentConfigInitialized(db);
    const trialDupCheck = hasIdentityAlreadyUsedTrial({
      email,
      mobile,
      registry: db.trialIdentityRegistry || [],
      existingUsers: db.users.filter((u) => u.id !== userId),
    });

    const submittedUtr = String(b.utrNumber || '').trim().toUpperCase();
    if (submittedUtr) {
      const utrCheck = validateUtrNumber(submittedUtr);
      if (!utrCheck.valid) {
        db.users = db.users.filter((u) => u.id !== userId);
        db.individualProfiles = (db.individualProfiles || []).filter((p) => p.userId !== userId);
        res.status(400).json({ error: utrCheck.error });
        return;
      }
      const dupUtr = (db.paymentOrders || []).find(
        (o) =>
          o.scope === 'platform' &&
          o.manualClaim?.utrNumber?.toUpperCase() === submittedUtr &&
          o.status !== 'Rejected' &&
          o.status !== 'Failed',
      );
      if (dupUtr) {
        db.users = db.users.filter((u) => u.id !== userId);
        db.individualProfiles = (db.individualProfiles || []).filter((p) => p.userId !== userId);
        res.status(409).json({
          error: `UTR ${submittedUtr} has already been submitted on order ${dupUtr.orderRef}. Duplicate UTR reuse is blocked.`,
        });
        return;
      }
    }

    const durationDays =
      billingPref === 'Annual'
        ? 365
        : service.billingCycle === 'Monthly'
          ? 30
          : service.billingCycle === 'Quarterly'
            ? 90
            : 30;

    // 7-Day Free Trial Activation (Server UTC Time ONLY, strictly ONE trial per email/mobile identity!)
    // If identity already consumed a trial (even if the first account's trial is still active!),
    // DO NOT grant any future trialExpiresAt on the duplicate account -> access stays immediately blocked until COO payment verification!
    const serverNowMs = Date.now();
    const grantTrial = !trialDupCheck.alreadyUsed && b.skipFreeTrial !== true;
    const trialWindow = grantTrial
      ? computeTrialWindow(serverNowMs)
      : {
          trialStartedAt: null as string | null,
          trialExpiresAt: null as string | null,
        };

    newUser.trialStartedAt = trialWindow.trialStartedAt;
    newUser.trialExpiresAt = trialWindow.trialExpiresAt;
    newUser.trialProductId = service.id;
    newUser.trialConsumed = true;

    if (grantTrial && trialWindow.trialStartedAt && trialWindow.trialExpiresAt) {
      db.trialIdentityRegistry!.unshift({
        id: `treg-${serverNowMs}-${Math.random().toString(36).slice(2, 5)}`,
        normalizedEmail: normalizeEmailForTrialIdentity(email),
        normalizedMobile: normalizeMobileForTrialIdentity(mobile),
        firstUserId: userId,
        trialProductId: service.id,
        trialStartedAt: trialWindow.trialStartedAt,
        trialExpiresAt: trialWindow.trialExpiresAt,
      });
    }

    const subscription: HubSubscription = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId,
      serviceId: service.id,
      serviceName: service.name,
      vertical: service.vertical,
      billingCycle:
        billingPref === 'Annual' && service.billingCycle === 'Monthly'
          ? 'Annual'
          : service.billingCycle,
      status: grantTrial ? 'Trial' : 'Pending Verification',
      startedAt: (trialWindow.trialStartedAt || nowIso).slice(0, 10),
      validUntil: (trialWindow.trialExpiresAt || nowIso).slice(0, 10),
      validUntilIso: trialWindow.trialExpiresAt || nowIso,
      durationDays: grantTrial ? 7 : durationDays,
      autoRenew: false,
      entitlements: [...service.includedEntitlements],
    };
    db.hubSubscriptions!.unshift(subscription);

    let paymentOrder: PaymentOrderRecord | null = null;
    if (submittedUtr && pricing.totalPayableInr > 0) {
      const platformCfg = (db.merchantPaymentConfigs || []).find((c) => c.scope === 'platform');
      const seq = (db.paymentOrders || []).length + 1001;
      const orderRef = `ORD-TC-${new Date().getFullYear()}-${seq}`;
      const upiId = platformCfg?.upiId || PLATFORM_OFFICIAL_UPI_ID;
      const payeeName = platformCfg?.upiPayeeName || PLATFORM_MERCHANT_NAME;
      const screenshotDataUrl =
        typeof b.screenshotDataUrl === 'string' &&
        /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(b.screenshotDataUrl) &&
        b.screenshotDataUrl.length <= 1_600_000
          ? b.screenshotDataUrl
          : undefined;
      paymentOrder = {
        id: `pord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderRef,
        idempotencyKey: `reg-${userId}-${service.id}`,
        scope: 'platform',
        schoolId: null,
        merchantConfigId: platformCfg?.id || PLATFORM_MERCHANT_CONFIG_ID,
        merchantLegalName: platformCfg?.merchantLegalName || PLATFORM_MERCHANT_NAME,
        productDomain:
          accountScope === 'counselling_client'
            ? 'personal_counselling'
            : 'student_hub_subscription',
        payerUserId: userId,
        payerName: fullName,
        payerEmail: email,
        payerPhone: mobile,
        studentId: null,
        purposeTitle: `${service.name} (${billingPref})`,
        serviceId: service.id,
        subscriptionDurationDays: durationDays,
        baseAmountInr: pricing.baseAmountInr,
        discountInr: pricing.discountInr,
        gstAmountInr: pricing.gstAmountInr,
        amountInr: pricing.totalPayableInr,
        currency: 'INR',
        selectedRail: 'static_upi_qr',
        gatewayProvider: 'none',
        upiIntentUri: buildUpiPaymentUri({
          upiId,
          payeeName,
          amountInr: pricing.totalPayableInr,
          transactionRef: orderRef,
          transactionNote: service.name,
        }),
        status: 'Pending Manual Verification',
        verificationSubStatus: 'Pending Verification',
        manualClaim: {
          utrNumber: submittedUtr,
          submittedAt: nowIso,
          submittedBy: fullName,
          screenshotNote: String(b.utrNote || '').trim().slice(0, 200) || 'Submitted via The Counsellor Static UPI QR',
          screenshotDataUrl,
        },
        refundedAmountInr: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      db.paymentOrders!.unshift(paymentOrder);
      db.paymentAuditLogs!.unshift({
        id: `paud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        scope: 'platform',
        schoolId: null,
        actorUserId: userId,
        actorName: fullName,
        actorRole: accountScope,
        action: 'MANUAL_CLAIM_SUBMITTED',
        entityId: paymentOrder.id,
        detail: `Submitted Static UPI UTR ${submittedUtr} on ${orderRef} (₹${pricing.totalPayableInr}) — Pending COO Verification.`,
        timestamp: nowIso,
      });
      newUser.paymentVerificationStatus = 'pending_coo_verification';
      newUser.pendingPaymentOrderRef = orderRef;
    }

    const receipt: HubPaymentTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      receiptNo: paymentOrder
        ? `PENDING-${paymentOrder.orderRef}`
        : `TRIAL-${new Date().getFullYear()}-${String((db.hubPaymentTransactions?.length || 0) + 1001)}`,
      userId,
      payerName: fullName,
      serviceId: service.id,
      serviceName: service.name,
      baseAmountInr: paymentOrder ? pricing.baseAmountInr : 0,
      discountInr: paymentOrder ? pricing.discountInr : 0,
      couponCode: pricing.appliedCoupon || undefined,
      gstAmountInr: paymentOrder ? pricing.gstAmountInr : 0,
      totalPaidInr: paymentOrder ? pricing.totalPayableInr : 0,
      paymentMode: paymentOrder ? 'UPI' : 'Free Trial / Basic',
      status: paymentOrder ? 'Pending COO Verification' : 'Free Activated',
      createdAt: nowIso,
    };
    db.hubPaymentTransactions!.unshift(receipt);

    db.hubNotifications!.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId,
      category: grantTrial ? 'trial_activated' : 'trial_expired',
      title: grantTrial
        ? `7-Day Free Trial Activated — ${service.name}`
        : 'Free Trial Already Used — Payment Verification Required',
      message: grantTrial
        ? `Welcome to Rai Plus! You have full eligible access to ${service.name} for 7 days (until ${(trialWindow.trialExpiresAt || nowIso).slice(0, 10)}). Upgrade via The Counsellor's UPI QR before expiry.`
        : `A 7-day free trial was already used for this ${trialDupCheck.matchedBy || 'account'}. Complete UPI payment to The Counsellor and submit your UTR + screenshot for COO verification.`,
      read: false,
      createdAt: nowIso,
    });

    db.studentAchievements![userId] = {
      userId,
      totalPoints: 50,
      level: 1,
      streakDays: 1,
      lastActiveDate: nowIso.slice(0, 10),
      badges: [{ id: 'welcome-explorer', title: 'Independent Learner Onboarded', earnedAt: nowIso }],
    };

    if (profile.initialAssessment?.personalGoalsSummary) {
      db.studentGoals!.unshift({
        id: `goal-${Date.now()}`,
        userId,
        title: profile.initialAssessment.personalGoalsSummary.slice(0, 120),
        category: objectives.some((o) => ['jee', 'neet', 'nda', 'ssb', 'other_exam'].includes(o))
          ? 'Exam'
          : 'Study Habit',
        targetDate: profile.initialAssessment.targetExamDate || addDaysIso(90),
        progressPct: 10,
        status: 'Active',
        createdAt: nowIso,
      });
    }

    appendAuditLog({
      schoolId: null,
      actor: newUser,
      action: grantTrial ? 'SEVEN_DAY_TRIAL_ACTIVATED' : 'DUPLICATE_TRIAL_BLOCKED',
      entityType: accountScope,
      entityId: userId,
      detail: grantTrial
        ? `Activated product-scoped 7-day free trial for ${service.name} (expires ${trialWindow.trialExpiresAt})`
        : `Duplicate trial prevented (${trialDupCheck.matchedBy || 'identity match'}) — redirected to COO-verified Static UPI QR payment`,
    });
    saveDb(db);

    const accessState = evaluateIndividualSubscriptionAccess({
      user: newUser,
      subscriptions: db.hubSubscriptions || [],
      platformOrders: db.paymentOrders || [],
      serverNowMs,
    });

    const token = createSessionForUser(newUser, res, req);
    res.status(201).json({
      pendingVerification: !accessState.hasAccess,
      trialGranted: grantTrial,
      duplicateTrialBlocked: trialDupCheck.alreadyUsed,
      token,
      user: sanitizeUserForClient(newUser),
      activeSchoolId: null,
      profile,
      subscription,
      order: paymentOrder,
      receipt,
      accessState,
      verificationPolicy: [...PLATFORM_COO_VERIFICATION_NOTICES],
      message: grantTrial
        ? `7-Day Free Trial activated for ${service.name}! Explore your product now and upgrade via The Counsellor's UPI QR before ${(trialWindow.trialExpiresAt || nowIso).slice(0, 10)}.`
        : 'A 7-day free trial has already been used for this verified identity. Complete UPI payment to The Counsellor and submit your UTR + screenshot for COO verification to unlock access.',
    });
  });

  // Public Counselling Appointment Booking (isolated from School ERP!)
  app.post('/api/public/counselling-hub/book-appointment', publicActionLimiter, (req, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const b = req.body || {};
    const clientName = String(b.clientName || '').trim();
    const clientEmail = String(b.clientEmail || '').trim().toLowerCase();
    const clientPhone = String(b.clientPhone || '').trim();
    const concernSummary = String(b.concernSummary || '').trim();
    const category = (b.category || 'stress_wellbeing') as CounsellingCategoryId;
    const isMinorClient = Boolean(b.isMinorClient);
    const consentAccepted = Boolean(b.consentAccepted);

    if (!clientName || (!clientEmail && !clientPhone) || !concernSummary) {
      res.status(400).json({ error: 'Name, contact details, and a brief concern summary are required.' });
      return;
    }
    if (!consentAccepted) {
      res.status(400).json({ error: 'Please confirm confidentiality and consent before booking.' });
      return;
    }

    const lower = concernSummary.toLowerCase();
    const emergencyRiskFlagged = [
      'suicide',
      'self harm',
      'self-harm',
      'end my life',
      'withdrawal seizure',
      'emergency',
      'abuse',
    ].some((kw) => lower.includes(kw));

    const nowIso = new Date().toISOString();
    const appt: CounsellingAppointment = {
      id: `cappt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      clientUserId: String(b.clientUserId || `guest-${Date.now()}`),
      clientName,
      clientEmail,
      clientPhone,
      isMinorClient,
      category,
      preferredSlot: String(b.preferredSlot || 'Tomorrow 11:00 IST'),
      mode: b.mode || 'Video Session',
      assignedCounsellorId: null,
      assignedCounsellorName: 'Pending Counselling Manager Allocation',
      status: emergencyRiskFlagged ? 'Escalated' : 'Requested',
      concernSummary: concernSummary.slice(0, 600),
      emergencyRiskFlagged,
      serviceId: b.serviceId || 'svc-counselling-individual',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.counsellingAppointments!.unshift(appt);
    saveDb(db);

    res.status(201).json({
      appointment: appt,
      emergencyGuidance: emergencyRiskFlagged
        ? {
            urgent: true,
            message:
              'Your booking has been marked priority for immediate clinical escalation. If you or someone with you is in immediate danger, please call Tele-MANAS (14416) or Emergency (112) right now.',
            helplines: CRISIS_SUPPORT_HELPLINES,
          }
        : null,
    });
  });

  // ============================================================================
  // 2. AUTHENTICATED INDEPENDENT STUDENT & COUNSELLING CLIENT WORKSPACE
  // ============================================================================

  app.get('/api/hub/me', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const userId = user.id;

    let profile = (db.individualProfiles || []).find((p) => p.userId === userId) || null;
    if (!profile) {
      const nowIso = new Date().toISOString();
      profile = {
        id: `ind-prof-${userId}`,
        userId,
        accountScope: user.role === 'counselling_client' ? 'counselling_client' : 'independent_student',
        fullName: user.name,
        dateOfBirth: '2009-01-15',
        ageYears: 17,
        isMinor: Boolean(user.isMinor),
        mobile: '',
        email: user.email,
        city: 'India',
        state: 'Haryana',
        classOrEducationLevel: user.designation,
        objectives: ['memory_concentration', 'study_habits'],
        unifiedGrowthConsent: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      db.individualProfiles!.unshift(profile);
      saveDb(db);
    }

    const guardian = profile.isMinor
      ? (db.guardianRelationships || []).find((g) => g.minorUserId === userId) || null
      : null;
    ensurePaymentConfigInitialized(db);
    const subscriptions = (db.hubSubscriptions || []).filter((s) => s.userId === userId);
    const receipts = (db.hubPaymentTransactions || []).filter((t) => t.userId === userId);
    const platformOrders = (db.paymentOrders || []).filter(
      (o) => o.scope === 'platform' && o.payerUserId === userId,
    );
    const accessState =
      user.role === 'independent_student' || user.role === 'counselling_client'
        ? evaluateIndividualSubscriptionAccess({
            user,
            subscriptions,
            platformOrders,
            serverNowMs: Date.now(),
          })
        : null;
    const activeEntitlements = accessState
      ? accessState.eligibleProductEntitlements
      : getActiveEntitlementsForUser(db, userId);
    const notifications = (db.hubNotifications || [])
      .filter((n) => n.userId === userId)
      .slice(0, 20);
    const goals = (db.studentGoals || []).filter((g) => g.userId === userId);
    const gameAttempts = (db.brainGameAttempts || []).filter((a) => a.userId === userId);
    const achievements = db.studentAchievements?.[userId] || {
      userId,
      totalPoints: 0,
      level: 1,
      streakDays: 0,
      lastActiveDate: null,
      badges: [],
    };
    const appointments = (db.counsellingAppointments || []).filter(
      (a) => a.clientUserId === userId || (user.email && a.clientEmail === user.email.toLowerCase()),
    );
    // Clients ONLY receive clientVisibleActionPlan — raw professional clinical notes remain restricted!
    const sharedActionPlans = (db.restrictedCounsellingNotes || [])
      .filter((n) => n.clientUserId === userId)
      .map((n) => ({
        id: n.id,
        counsellorName: n.counsellorName,
        sessionDate: n.sessionDate,
        actionPlan: n.clientVisibleActionPlan,
        followUpExercises: n.followUpExercises,
      }));
    const n3cList = (db.n3cAssessments || []).filter((a) => a.userId === userId);
    const n3cReports = n3cList.map((a) => {
      const partner = a.pairedWithAssessmentId
        ? (db.n3cAssessments || []).find((p) => p.id === a.pairedWithAssessmentId) || null
        : null;
      return { assessment: a, report: generateN3cRelationshipReport(a, partner) };
    });
    const habitProgrammes = (db.habitProgrammes || []).filter((h) => h.userId === userId);
    const habitLogs = (db.habitDailyLogs || []).filter((l) => l.userId === userId);
    const stressCheckIns = (db.stressCheckIns || []).filter((s) => s.userId === userId);
    const studyPlans = (db.studyIqPlans || []).filter((p) => p.ownerAccountId === userId);

    const firstPlan = studyPlans[0];
    const studyTasksCompletedPct =
      firstPlan && firstPlan.tasks.length > 0
        ? Math.round(
            (firstPlan.tasks.filter((t) => t.status === 'Completed').length /
              firstPlan.tasks.length) *
              100,
          )
        : 0;

    const growthReport = profile.unifiedGrowthConsent
      ? generateUnifiedPersonalGrowthReport({
          userId,
          studentName: profile.fullName,
          consentActive: true,
          gameAttempts,
          goals,
          studyTasksCompletedPct,
          stressCheckIns,
          habitProgrammes,
        })
      : null;

    res.json({
      user: sanitizeUserForClient(user),
      profile,
      guardian,
      ageBand: getAgeBandForBenchmark(profile.ageYears),
      subscriptions,
      activeEntitlements,
      accessState,
      platformOrders: platformOrders.slice(0, 25),
      notifications,
      receipts,
      catalogServices: (db.personalServiceCatalog || []).filter((s) => s.active),
      brainGames: (db.brainGamesCatalog || []).filter((g) => g.active),
      goals,
      gameAttempts: gameAttempts.slice(0, 50),
      achievements,
      appointments,
      sharedActionPlans,
      n3cReports,
      habitProgrammes,
      habitLogs: habitLogs.slice(0, 60),
      stressCheckIns: stressCheckIns.slice(0, 30),
      studyPlans,
      studyExams: (db.studyIqExams || DEFAULT_STUDY_IQ_EXAMS).filter((e) => e.active),
      growthReport,
      notices: {
        brainGames: BRAIN_GAMES_ETHICAL_NOTICE,
        n3c: N3C_ETHICAL_DISCLAIMER,
        substanceSafety: SUBSTANCE_SAFETY_NOTICE,
        helplines: CRISIS_SUPPORT_HELPLINES,
      },
    });
  });

  // Update Profile / Consent Preferences
  app.patch('/api/hub/profile', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const profile = (db.individualProfiles || []).find((p) => p.userId === user.id);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    const b = req.body || {};
    if (typeof b.city === 'string') profile.city = b.city.trim();
    if (typeof b.state === 'string') profile.state = b.state.trim();
    if (typeof b.classOrEducationLevel === 'string') {
      profile.classOrEducationLevel = b.classOrEducationLevel.trim();
    }
    if (typeof b.unifiedGrowthConsent === 'boolean') {
      profile.unifiedGrowthConsent = b.unifiedGrowthConsent;
      db.counsellingConsents!.unshift({
        id: `cons-ug-${Date.now()}`,
        userId: user.id,
        consentType: 'unified_growth_profile',
        granted: b.unifiedGrowthConsent,
        actorName: user.name,
        timestamp: new Date().toISOString(),
      });
    }
    profile.updatedAt = new Date().toISOString();
    saveDb(db);
    res.json({ profile });
  });

  // DPDP Data Export (Self-Service)
  app.get('/api/hub/privacy/export', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    logCounsellingAccess(db, {
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      targetUserId: user.id,
      resourceType: 'data_export',
      action: 'EXPORT',
      detail: 'Self-service DPDP personal data export downloaded.',
    });
    saveDb(db);

    res.json({
      exportedAt: new Date().toISOString(),
      profile: (db.individualProfiles || []).find((p) => p.userId === user.id) || null,
      subscriptions: (db.hubSubscriptions || []).filter((s) => s.userId === user.id),
      receipts: (db.hubPaymentTransactions || []).filter((t) => t.userId === user.id),
      goals: (db.studentGoals || []).filter((g) => g.userId === user.id),
      gameAttempts: (db.brainGameAttempts || []).filter((a) => a.userId === user.id),
      n3cAssessments: (db.n3cAssessments || []).filter((a) => a.userId === user.id),
      habitProgrammes: (db.habitProgrammes || []).filter((h) => h.userId === user.id),
      stressCheckIns: (db.stressCheckIns || []).filter((s) => s.userId === user.id),
      consents: (db.counsellingConsents || []).filter((c) => c.userId === user.id),
    });
  });

  // DPDP Data Deletion Request Workflow
  app.post('/api/hub/privacy/delete-request', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const profile = (db.individualProfiles || []).find((p) => p.userId === user.id);
    const nowIso = new Date().toISOString();
    if (profile) {
      profile.dataDeletionRequestedAt = nowIso;
      profile.updatedAt = nowIso;
    }
    logCounsellingAccess(db, {
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      targetUserId: user.id,
      resourceType: 'deletion_request',
      action: 'DELETE_REQUEST',
      detail: `Account data deletion requested: ${String(req.body?.reason || 'User initiated').slice(0, 180)}`,
    });
    saveDb(db);
    res.json({
      ok: true,
      requestedAt: nowIso,
      message:
        'Your data deletion request has been logged for processing within statutory legal retention requirements.',
    });
  });

  // Static UPI QR Payment Submission & Renewal (ONLY The Counsellor's Static UPI QR — NEVER auto-approves!)
  const handleSubmitStaticUpiPayment = (req: AuthedRequest, res: Response) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    ensurePaymentConfigInitialized(db);
    const user = req.user!;
    const b = req.body || {};

    const service = (db.personalServiceCatalog || []).find(
      (s) => s.id === b.serviceId && s.active,
    );
    if (!service) {
      res.status(404).json({ error: 'Selected service or programme is unavailable.' });
      return;
    }

    const billingPref = b.billingCycle === 'Annual' ? 'Annual' : 'Monthly';
    const pricing = calculateCheckoutPricing({
      service,
      billingCycle: billingPref,
      couponCode: b.couponCode,
      coupons: db.promoCoupons || [],
    });

    const utr = String(b.utrNumber || '').trim().toUpperCase();
    const utrCheck = validateUtrNumber(utr);
    if (!utrCheck.valid) {
      res.status(400).json({ error: utrCheck.error });
      return;
    }

    // Strict Duplicate UTR Prevention across ALL Platform orders!
    const dupOrder = (db.paymentOrders || []).find(
      (o) =>
        o.scope === 'platform' &&
        o.manualClaim?.utrNumber?.toUpperCase() === utr &&
        o.status !== 'Rejected' &&
        o.status !== 'Failed',
    );
    if (dupOrder) {
      db.paymentAuditLogs!.unshift({
        id: `paud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        scope: 'platform',
        schoolId: null,
        actorUserId: user.id,
        actorName: user.name,
        actorRole: user.role,
        action: 'DUPLICATE_PREVENTED',
        entityId: dupOrder.id,
        detail: `Blocked duplicate UTR ${utr} submitted by ${user.name} (already exists on ${dupOrder.orderRef}).`,
        timestamp: new Date().toISOString(),
      });
      saveDb(db);
      res.status(409).json({
        error: `UTR ${utr} has already been used on order ${dupOrder.orderRef}. Duplicate UTR reuse is blocked and logged.`,
        duplicateUtr: true,
      });
      return;
    }

    const screenshotDataUrl =
      typeof b.screenshotDataUrl === 'string' &&
      /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(b.screenshotDataUrl) &&
      b.screenshotDataUrl.length <= 1_600_000
        ? b.screenshotDataUrl
        : undefined;

    const nowIso = new Date().toISOString();
    const durationDays =
      typeof b.durationDays === 'number' && b.durationDays >= 7
        ? Math.min(1825, Math.round(b.durationDays))
        : billingPref === 'Annual'
          ? 365
          : service.billingCycle === 'Quarterly'
            ? 90
            : 30;

    const platformCfg = (db.merchantPaymentConfigs || []).find((c) => c.scope === 'platform');
    const seq = (db.paymentOrders || []).length + 1001;
    const orderRef = `ORD-TC-${new Date().getFullYear()}-${seq}`;
    const order: PaymentOrderRecord = {
      id: `pord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderRef,
      idempotencyKey: `upi-${user.id}-${utr}`,
      scope: 'platform',
      schoolId: null,
      merchantConfigId: platformCfg?.id || PLATFORM_MERCHANT_CONFIG_ID,
      merchantLegalName: platformCfg?.merchantLegalName || PLATFORM_MERCHANT_NAME,
      productDomain:
        service.vertical === 'Personal Counselling'
          ? 'personal_counselling'
          : 'student_hub_subscription',
      payerUserId: user.id,
      payerName: user.name,
      payerEmail: user.email,
      studentId: null,
      purposeTitle: `${service.name} (${billingPref} · ${durationDays}d)`,
      serviceId: service.id,
      subscriptionDurationDays: durationDays,
      baseAmountInr: pricing.baseAmountInr,
      discountInr: pricing.discountInr,
      gstAmountInr: pricing.gstAmountInr,
      amountInr: pricing.totalPayableInr,
      currency: 'INR',
      selectedRail: 'static_upi_qr',
      gatewayProvider: 'none',
      status: 'Pending Manual Verification',
      verificationSubStatus: 'Pending Verification',
      manualClaim: {
        utrNumber: utr,
        submittedAt: nowIso,
        submittedBy: user.name,
        screenshotNote: String(b.screenshotNote || '').trim().slice(0, 240) || 'Paid via The Counsellor Static UPI QR',
        screenshotDataUrl,
      },
      refundedAmountInr: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.paymentOrders!.unshift(order);
    user.paymentVerificationStatus = 'pending_coo_verification';
    user.pendingPaymentOrderRef = orderRef;

    const receipt: HubPaymentTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      receiptNo: `PENDING-${orderRef}`,
      userId: user.id,
      payerName: user.name,
      serviceId: service.id,
      serviceName: service.name,
      baseAmountInr: pricing.baseAmountInr,
      discountInr: pricing.discountInr,
      couponCode: pricing.appliedCoupon || undefined,
      gstAmountInr: pricing.gstAmountInr,
      totalPaidInr: pricing.totalPayableInr,
      paymentMode: 'UPI',
      status: 'Pending COO Verification',
      createdAt: nowIso,
    };
    db.hubPaymentTransactions!.unshift(receipt);

    db.paymentAuditLogs!.unshift({
      id: `paud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      scope: 'platform',
      schoolId: null,
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'MANUAL_CLAIM_SUBMITTED',
      entityId: order.id,
      detail: `Submitted Static UPI QR payment ${orderRef} (₹${pricing.totalPayableInr}, UTR=${utr}, Screenshot=${screenshotDataUrl ? 'Attached' : 'None'}) — Pending COO Verification (NOT auto-approved).`,
      timestamp: nowIso,
    });

    db.hubNotifications!.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: user.id,
      category: 'payment_submitted',
      title: `Payment Submitted (${orderRef}) — Pending COO Verification`,
      message: `UTR ${utr} for ${service.name} (₹${pricing.totalPayableInr}) has been submitted. Access will be activated immediately after COO verification.`,
      read: false,
      createdAt: nowIso,
    });
    saveDb(db);

    const accessState = evaluateIndividualSubscriptionAccess({
      user,
      subscriptions: db.hubSubscriptions || [],
      platformOrders: db.paymentOrders || [],
      serverNowMs: Date.now(),
    });

    res.status(201).json({
      order,
      receipt,
      accessState,
      message:
        'UPI payment details submitted for COO verification. Paid access activates strictly after manual verification by the COO.',
    });
  };

  app.post('/api/hub/payments/submit-upi', requireAuth, handleSubmitStaticUpiPayment);
  app.post('/api/hub/checkout', requireAuth, handleSubmitStaticUpiPayment);

  // Student Refund Request (queues order under 'Refund Requested' in COO Verification Dashboard!)
  app.post('/api/hub/payments/:orderId/request-refund', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    ensurePaymentConfigInitialized(db);
    const user = req.user!;
    const order = (db.paymentOrders || []).find(
      (o) => o.id === req.params.orderId && o.scope === 'platform' && o.payerUserId === user.id,
    );
    if (!order) {
      res.status(404).json({ error: 'Payment order not found.' });
      return;
    }
    const reason = String(req.body?.reason || '').trim().slice(0, 260);
    if (reason.length < 3) {
      res.status(400).json({ error: 'Please provide a brief reason for your refund request.' });
      return;
    }
    const nowIso = new Date().toISOString();
    order.verificationSubStatus = 'Refund Requested';
    order.refundRequestedAt = nowIso;
    order.refundRequestReason = reason;
    order.updatedAt = nowIso;
    db.hubNotifications!.unshift({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: user.id,
      category: 'refund_status',
      title: `Refund Requested (${order.orderRef})`,
      message: `Your refund request has been queued for review by the COO.`,
      read: false,
      createdAt: nowIso,
    });
    saveDb(db);
    res.json({ order });
  });

  // Student Goals CRUD (Protected by Server-Side Trial/Paid Access Guard!)
  app.post('/api/hub/goals', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const title = String(req.body?.title || '').trim();
    if (!title) {
      res.status(400).json({ error: 'Goal title is required.' });
      return;
    }
    const goal: StudentGoalRecord = {
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
      userId: user.id,
      title: title.slice(0, 140),
      category: req.body?.category || 'Study Habit',
      targetDate: String(req.body?.targetDate || addDaysIso(30)).slice(0, 10),
      progressPct: Math.max(0, Math.min(100, Number(req.body?.progressPct) || 0)),
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    db.studentGoals!.unshift(goal);
    saveDb(db);
    res.status(201).json({ goal });
  });

  app.patch('/api/hub/goals/:goalId', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    const goal = (db.studentGoals || []).find(
      (g) => g.id === req.params.goalId && g.userId === req.user!.id,
    );
    if (!goal) {
      res.status(404).json({ error: 'Goal not found.' });
      return;
    }
    if (typeof req.body?.progressPct === 'number') {
      goal.progressPct = Math.max(0, Math.min(100, Math.round(req.body.progressPct)));
      goal.status = goal.progressPct >= 100 ? 'Completed' : 'Active';
    }
    saveDb(db);
    res.json({ goal });
  });

  // Record Brain Game Attempt (enforces Free vs Premium game subscription access!)
  app.post('/api/hub/games/attempt', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const gameId = String(req.body?.gameId || '') as BrainGameId;
    const game = (db.brainGamesCatalog || []).find((g) => g.id === gameId && g.active);
    if (!game) {
      res.status(404).json({ error: 'Brain game not found.' });
      return;
    }
    const entitlements = getActiveEntitlementsForUser(db, user.id);
    if (!canUserAccessGame(game, entitlements)) {
      res.status(403).json({
        error: `${game.name} requires Brain Games – Premium or the Complete Student Growth Bundle.`,
        upgradeRequired: true,
      });
      return;
    }

    const attempt: BrainGameAttempt = {
      id: `gma-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: user.id,
      gameId: game.id,
      gameName: game.name,
      difficulty: ([1, 2, 3].includes(Number(req.body?.difficulty))
        ? Number(req.body.difficulty)
        : 1) as 1 | 2 | 3,
      score: Math.max(0, Math.min(100, Math.round(Number(req.body?.score) || 0))),
      accuracyPct: Math.max(0, Math.min(100, Math.round(Number(req.body?.accuracyPct) || 0))),
      durationSeconds: Math.max(1, Math.round(Number(req.body?.durationSeconds) || 30)),
      playedAt: new Date().toISOString(),
    };
    db.brainGameAttempts!.unshift(attempt);

    const prevAch = db.studentAchievements![user.id] || {
      userId: user.id,
      totalPoints: 0,
      level: 1,
      streakDays: 0,
      lastActiveDate: null,
      badges: [],
    };
    const updatedAch = updateAchievementsAfterGame(
      prevAch,
      attempt,
      new Date().toISOString().slice(0, 10),
    );
    db.studentAchievements![user.id] = updatedAch;
    saveDb(db);

    res.status(201).json({ attempt, achievements: updatedAch });
  });

  // Save N3C Assessment (Individual or Mutual-Consent Paired!)
  app.post('/api/hub/n3c/assessments', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const b = req.body || {};
    const nowIso = new Date().toISOString();

    const activeVersion =
      (db.n3cAssessmentVersions || []).find((v) => v.active) || DEFAULT_N3C_VERSIONS[0];
    const assessment = build4dN3cFromBody(b, user.id, user.name, activeVersion.id);

    // Optional mutual-consent pairing via partner invite code
    let partnerAssessment: N3cIndividualAssessment | null = null;
    const inviteCode = String(b.joinPairInviteCode || '').trim().toUpperCase();
    if (inviteCode && assessment.partnerComparisonConsent) {
      const found = (db.n3cAssessments || []).find(
        (a) =>
          a.pairInviteCode.toUpperCase() === inviteCode &&
          a.partnerComparisonConsent &&
          !a.partnerConsentWithdrawnAt,
      );
      if (found) {
        assessment.pairedWithAssessmentId = found.id;
        assessment.assessmentMode = 'couple';
        found.pairedWithAssessmentId = assessment.id;
        found.assessmentMode = 'couple';
        found.updatedAt = nowIso;
        partnerAssessment = found;
        db.counsellingConsents!.unshift({
          id: `cons-n3c-${Date.now()}`,
          userId: user.id,
          consentType: 'n3c_partner_comparison',
          granted: true,
          actorName: user.name,
          timestamp: nowIso,
          notes: `Paired with N3C invite code ${inviteCode}`,
        });
      }
    }

    db.n3cAssessments!.unshift(assessment);
    logCounsellingAccess(db, {
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      targetUserId: user.id,
      resourceType: 'n3c_profile',
      action: 'WRITE',
      detail: `Submitted 4D N3C assessment ${assessment.id} (${assessment.assessmentMode}${assessment.safeguarding?.escalationTriggered ? ', SAFEGUARDING FLAGGED' : ''}).`,
    });
    saveDb(db);

    res.status(201).json({
      assessment,
      report: generateN3cRelationshipReport(
        assessment,
        partnerAssessment,
        db.n3cInterpretationRules || DEFAULT_N3C_INTERPRETATION_RULES,
      ),
    });
  });

  // Grant or Withdraw N3C Partner Sharing Consent (DPDP Consent Withdrawal Support!)
  app.post('/api/hub/n3c/:assessmentId/consent', requireAuth, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const assessment = (db.n3cAssessments || []).find((a) => a.id === req.params.assessmentId);
    if (!assessment) {
      res.status(404).json({ error: 'N3C assessment not found.' });
      return;
    }
    if (assessment.userId !== user.id && user.role !== 'super_admin') {
      res.status(403).json({ error: 'Only the profile owner may update or withdraw partner sharing consent.' });
      return;
    }
    const grant = Boolean(req.body?.partnerComparisonConsent);
    const nowIso = new Date().toISOString();
    assessment.partnerComparisonConsent = grant;
    assessment.partnerConsentWithdrawnAt = grant ? undefined : nowIso;
    assessment.updatedAt = nowIso;

    db.counsellingConsents!.unshift({
      id: `cons-n3c-${Date.now()}`,
      userId: user.id,
      consentType: 'n3c_partner_comparison',
      granted: grant,
      actorName: user.name,
      timestamp: nowIso,
      notes: grant
        ? `Partner sharing consent granted for ${assessment.id}`
        : `Partner sharing consent WITHDRAWN for ${assessment.id} — paired comparison disabled immediately`,
    });
    logCounsellingAccess(db, {
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      targetUserId: assessment.userId,
      resourceType: 'n3c_profile',
      action: 'WRITE',
      detail: grant
        ? `Granted N3C partner comparison consent on ${assessment.id}`
        : `WITHDREW N3C partner comparison consent on ${assessment.id}`,
    });
    saveDb(db);

    const partner =
      grant && assessment.pairedWithAssessmentId
        ? (db.n3cAssessments || []).find((p) => p.id === assessment.pairedWithAssessmentId) || null
        : null;
    res.json({
      assessment,
      report: generateN3cRelationshipReport(
        assessment,
        partner,
        db.n3cInterpretationRules || DEFAULT_N3C_INTERPRETATION_RULES,
      ),
    });
  });

  // Habit Transformation Programme & Daily Logs
  app.post('/api/hub/habits', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const b = req.body || {};

    const programme = buildHabitTransformationPlan({
      userId: user.id,
      personName: user.name,
      habitType: (b.habitType || 'Mobile Addiction') as HabitType,
      customHabitName: b.customHabitName ? String(b.customHabitName).trim() : undefined,
      frequencyPerWeek: Math.max(1, Math.min(7, Number(b.frequencyPerWeek) || 5)),
      dailyDurationOrQuantity: String(b.dailyDurationOrQuantity || '2 hours/day').trim(),
      readinessScore: Number(b.readinessScore) || 7,
      triggers: Array.isArray(b.triggers)
        ? b.triggers
        : String(b.triggers || 'Stress, boredom')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      consequencesNoted: Array.isArray(b.consequencesNoted)
        ? b.consequencesNoted
        : ['Focus loss'],
    });
    db.habitProgrammes!.unshift(programme);
    saveDb(db);
    res.status(201).json({ programme });
  });

  app.post('/api/hub/habits/:progId/log', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    const prog = (db.habitProgrammes || []).find(
      (p) => p.id === req.params.progId && p.userId === req.user!.id,
    );
    if (!prog) {
      res.status(404).json({ error: 'Habit programme not found.' });
      return;
    }
    const b = req.body || {};
    const log: HabitDailyLog = {
      id: `hlog-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
      programmeId: prog.id,
      userId: req.user!.id,
      date: String(b.date || new Date().toISOString().slice(0, 10)).slice(0, 10),
      targetMet: Boolean(b.targetMet),
      urgeIntensity: Math.max(1, Math.min(10, Number(b.urgeIntensity) || 4)),
      triggerEncountered: String(b.triggerEncountered || 'None').slice(0, 120),
      copingActionUsed: String(b.copingActionUsed || 'Deep breathing').slice(0, 120),
      reflectionNote: String(b.reflectionNote || '').slice(0, 240),
      createdAt: new Date().toISOString(),
    };
    db.habitDailyLogs!.unshift(log);
    const allLogs = db.habitDailyLogs!.filter((l) => l.programmeId === prog.id);
    const streaks = recalculateHabitStreaks(allLogs);
    prog.currentStreakDays = streaks.currentStreakDays;
    prog.bestStreakDays = Math.max(prog.bestStreakDays, streaks.bestStreakDays);
    prog.updatedAt = new Date().toISOString();
    saveDb(db);
    res.status(201).json({ log, programme: prog });
  });

  // Stress & Emotional Wellbeing Check-In
  app.post('/api/hub/stress/check-in', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const b = req.body || {};
    const record = evaluateStressCheckIn({
      userId: req.user!.id,
      mood: b.mood || 'Calm',
      stressScore: Number(b.stressScore) || 5,
      sleepHours: Number(b.sleepHours) || 7,
      primaryStressors: Array.isArray(b.primaryStressors)
        ? b.primaryStressors
        : String(b.primaryStressors || 'Academic / Work pressure')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      journalEntry: String(b.journalEntry || '').slice(0, 1000),
      breathingExerciseCompleted: Boolean(b.breathingExerciseCompleted),
    });
    db.stressCheckIns!.unshift(record);
    saveDb(db);
    res.status(201).json({
      record,
      helplines: record.escalationGuidanceTriggered ? CRISIS_SUPPORT_HELPLINES : [],
    });
  });

  // Integrated StudyIQ Personalised Plan inside Student Hub (Zero Duplication!)
  app.post('/api/hub/study-plan', requireAuth, requireIndividualActiveAccess, (req: AuthedRequest, res) => {
    const db = getDb();
    ensureCounsellingAndHubInitialized(db);
    const user = req.user!;
    const b = req.body || {};
    const exams = db.studyIqExams || DEFAULT_STUDY_IQ_EXAMS;
    const exam = findStudyIqExamByIdOrSlug(exams, String(b.examSlug || b.examId || 'jee')) || exams[0];

    const plan = generateStudyIqPlan(
      {
        studentName: user.name,
        classOrStage: String(b.classOrStage || 'Class 12'),
        examId: exam.id,
        examSlug: exam.slug,
        targetYear: Number(b.targetYear) || exam.examYear,
        studentDefinedTargetScore: Number(b.targetScore) || Math.round(exam.maxScore * 0.82),
        targetRankOrGoal: String(b.targetRankOrGoal || ''),
        currentPreparationLevel: b.preparationLevel || 'Intermediate',
        lastMockScore: b.lastMockScore !== undefined && b.lastMockScore !== '' ? Number(b.lastMockScore) : null,
        dailyAvailableHours: Math.max(1, Math.min(12, Number(b.dailyAvailableHours) || 4)),
        schoolOrCoachingStart: String(b.schoolStart || '08:00'),
        schoolOrCoachingEnd: String(b.schoolEnd || '14:30'),
        hasSchoolOrCoaching: b.hasSchoolOrCoaching !== false,
        studyMode: b.studyMode === 'Self-Study Only' ? 'Self-Study Only' : 'Coaching + Self-Study',
        weakSubjects: Array.isArray(b.weakSubjects) ? b.weakSubjects : [],
        strongSubjects: Array.isArray(b.strongSubjects) ? b.strongSubjects : [],
        backlogChapters: Array.isArray(b.backlogChapters) ? b.backlogChapters : [],
        sleepStart: String(b.sleepStart || '22:30'),
        sleepEnd: String(b.sleepEnd || '06:00'),
        weeklyHolidays: ['Sunday'],
        preferredStudySlot: 'Balanced',
        use1471530Revision: true,
      },
      exam,
      { ownerAccountId: user.id },
    );

    if (!Array.isArray(db.studyIqPlans)) db.studyIqPlans = [];
    db.studyIqPlans.unshift(plan);
    saveDb(db);
    res.status(201).json({ plan });
  });

  // ============================================================================
  // 3. MANAGEMENT PORTAL & ASSIGNED COUNSELLOR DESK (STRICT ISOLATION & RBAC)
  // ============================================================================

  const platformAdminRoles: UserRole[] = [
    'super_admin',
    'counselling_manager',
    'counsellor',
  ];

  app.get(
    '/api/admin/counselling-hub/overview',
    requireAuth,
    requireRoles(platformAdminRoles),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const actor = req.user!;
      const isCounsellorOnly = actor.role === 'counsellor';

      const counsellors = db.users
        .filter((u) => u.role === 'counsellor' || u.role === 'counselling_manager' || u.role === 'clinical_psychologist')
        .map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          designation: u.designation,
          credentialVerified: Boolean(u.credentialVerified),
        }));

      const allAppointments = db.counsellingAppointments || [];
      const scopedAppointments = isCounsellorOnly
        ? allAppointments.filter((a) => a.assignedCounsellorId === actor.id)
        : allAppointments;

      // Clinical notes strictly visible ONLY to the assigned counsellor!
      const assignedClientIds = new Set(
        allAppointments
          .filter((a) => a.assignedCounsellorId === actor.id)
          .map((a) => a.clientUserId),
      );
      const scopedNotes = (db.restrictedCounsellingNotes || []).filter(
        (n) => n.counsellorUserId === actor.id && assignedClientIds.has(n.clientUserId),
      );

      const scopedN3c = (db.n3cAssessments || [])
        .filter((a) =>
          isCounsellorOnly
            ? a.assignedCounsellorId === actor.id || assignedClientIds.has(a.userId)
            : actor.role === 'counselling_manager' || actor.role === 'super_admin',
        )
        .map((a) => {
          const partner = a.pairedWithAssessmentId
            ? (db.n3cAssessments || []).find((p) => p.id === a.pairedWithAssessmentId) || null
            : null;
          return {
            assessment: a,
            report: generateN3cRelationshipReport(
              a,
              partner,
              db.n3cInterpretationRules || DEFAULT_N3C_INTERPRETATION_RULES,
            ),
          };
        });

      const scopedHabits = (db.habitProgrammes || []).filter((h) =>
        isCounsellorOnly
          ? h.assignedCounsellorId === actor.id || assignedClientIds.has(h.userId)
          : actor.role === 'counselling_manager',
      );

      const transactions = db.hubPaymentTransactions || [];
      const totalRevenueInr = transactions
        .filter((t) => t.status === 'Paid')
        .reduce((sum, t) => sum + t.totalPaidInr, 0);

      res.json({
        actorRole: actor.role,
        services: db.personalServiceCatalog || [],
        coupons: db.promoCoupons || [],
        games: db.brainGamesCatalog || [],
        permissions: db.managementPermissions || [],
        counsellors,
        appointments: scopedAppointments,
        assignedClinicalNotes: scopedNotes,
        n3cCases: scopedN3c,
        n3cQuestions: db.n3cQuestions || [],
        n3cVersions: db.n3cAssessmentVersions || [],
        n3cInterpretationRules: db.n3cInterpretationRules || DEFAULT_N3C_INTERPRETATION_RULES,
        habitCases: scopedHabits,
        independentProfiles: isCounsellorOnly ? [] : (db.individualProfiles || []).slice(0, 100),
        subscriptions: isCounsellorOnly ? [] : (db.hubSubscriptions || []).slice(0, 100),
        transactions: isCounsellorOnly ? [] : transactions.slice(0, 100),
        accessLogs: actor.role === 'super_admin' || actor.role === 'counselling_manager'
          ? (db.counsellingAccessLogs || []).slice(0, 50)
          : [],
        analytics: {
          totalIndependentStudents: (db.individualProfiles || []).filter(
            (p) => p.accountScope === 'independent_student',
          ).length,
          totalCounsellingClients: (db.individualProfiles || []).filter(
            (p) => p.accountScope === 'counselling_client',
          ).length,
          totalAppointments: allAppointments.length,
          escalatedAppointments: allAppointments.filter((a) => a.emergencyRiskFlagged).length,
          totalGameAttempts: (db.brainGameAttempts || []).length,
          activeSubscriptions: (db.hubSubscriptions || []).filter(
            (s) => s.status === 'Active' || s.status === 'Trial',
          ).length,
          totalRevenueInr,
        },
      });
    },
  );

  // Super Admin: Configure Service / Programme Pricing & Activation (No code changes!)
  app.patch(
    '/api/admin/counselling-hub/services/:serviceId',
    requireAuth,
    requireRoles(['super_admin']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const svc = (db.personalServiceCatalog || []).find((s) => s.id === req.params.serviceId);
      if (!svc) {
        res.status(404).json({ error: 'Service not found.' });
        return;
      }
      const b = req.body || {};
      if (typeof b.name === 'string' && b.name.trim()) svc.name = b.name.trim();
      if (typeof b.priceInr === 'number' && b.priceInr >= 0) svc.priceInr = Math.round(b.priceInr);
      if (typeof b.annualDiscountPct === 'number') {
        svc.annualDiscountPct = Math.max(0, Math.min(60, Math.round(b.annualDiscountPct)));
      }
      if (typeof b.active === 'boolean') svc.active = b.active;
      if (typeof b.description === 'string') svc.description = b.description.trim();
      svc.updatedAt = new Date().toISOString();
      svc.updatedBy = req.user!.name;

      appendAuditLog({
        schoolId: null,
        actor: req.user!,
        action: 'SERVICE_CATALOG_UPDATED',
        entityType: 'service_catalog',
        entityId: svc.id,
        detail: `Updated "${svc.name}" (price=₹${svc.priceInr}, active=${svc.active})`,
      });
      saveDb(db);
      res.json({ service: svc });
    },
  );

  // Super Admin: Create Promo Coupon
  app.post(
    '/api/admin/counselling-hub/coupons',
    requireAuth,
    requireRoles(['super_admin']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const b = req.body || {};
      const code = String(b.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!code || code.length < 3) {
        res.status(400).json({ error: 'Coupon code must be at least 3 characters.' });
        return;
      }
      const coupon: PromoCoupon = {
        code,
        discountPct: Math.max(1, Math.min(100, Number(b.discountPct) || 15)),
        maxDiscountInr: Math.max(10, Number(b.maxDiscountInr) || 300),
        applicableVerticals: Array.isArray(b.applicableVerticals)
          ? b.applicableVerticals
          : ['Student Hub', 'Bundle', 'Personal Counselling'],
        validUntil: String(b.validUntil || '2027-03-31').slice(0, 10),
        active: true,
      };
      db.promoCoupons = (db.promoCoupons || []).filter((c) => c.code !== code);
      db.promoCoupons.unshift(coupon);
      saveDb(db);
      res.status(201).json({ coupon });
    },
  );

  // Toggle Brain Game active / freeTierAvailable
  app.patch(
    '/api/admin/counselling-hub/games/:gameId',
    requireAuth,
    requireRoles(['super_admin']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      const game = (db.brainGamesCatalog || []).find((g) => g.id === req.params.gameId);
      if (!game) {
        res.status(404).json({ error: 'Game not found.' });
        return;
      }
      if (typeof req.body?.active === 'boolean') game.active = req.body.active;
      if (typeof req.body?.freeTierAvailable === 'boolean') {
        game.freeTierAvailable = req.body.freeTierAvailable;
      }
      saveDb(db);
      res.json({ game });
    },
  );

  // Counselling Manager / Super Admin: Allocate Counsellor to Appointment
  app.patch(
    '/api/admin/counselling-hub/appointments/:appointmentId/assign',
    requireAuth,
    requireRoles(['super_admin', 'counselling_manager']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      const appt = (db.counsellingAppointments || []).find(
        (a) => a.id === req.params.appointmentId,
      );
      if (!appt) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }
      const counsellor = db.users.find((u) => u.id === req.body?.counsellorId);
      if (!counsellor) {
        res.status(404).json({ error: 'Selected counsellor not found.' });
        return;
      }
      appt.assignedCounsellorId = counsellor.id;
      appt.assignedCounsellorName = counsellor.name;
      appt.status = req.body?.status || 'Assigned';
      appt.updatedAt = new Date().toISOString();

      // Propagate assignment to client's N3C & Habit cases so assigned counsellor can review them
      for (const n of db.n3cAssessments || []) {
        if (n.userId === appt.clientUserId) n.assignedCounsellorId = counsellor.id;
      }
      for (const h of db.habitProgrammes || []) {
        if (h.userId === appt.clientUserId) h.assignedCounsellorId = counsellor.id;
      }

      appendAuditLog({
        schoolId: null,
        actor: req.user!,
        action: 'COUNSELLOR_ASSIGNED',
        entityType: 'counselling_appointment',
        entityId: appt.id,
        detail: `Assigned ${counsellor.name} to appointment ${appt.id} (${appt.category})`,
      });
      saveDb(db);
      res.json({ appointment: appt });
    },
  );

  // Restricted Professional Clinical Note Creation (Strictly Assigned Counsellor ONLY!)
  app.post(
    '/api/admin/counselling-hub/clinical-notes',
    requireAuth,
    requireRoles(['counsellor', 'counselling_manager']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const actor = req.user!;
      const b = req.body || {};
      const clientUserId = String(b.clientUserId || '');

      const assignedAppt = (db.counsellingAppointments || []).find(
        (a) => a.clientUserId === clientUserId && a.assignedCounsellorId === actor.id,
      );
      const targetProfile = (db.individualProfiles || []).find((p) => p.userId === clientUserId);

      const accessCheck = canActorViewCounsellingRecord({
        actorUserId: actor.id,
        actorRole: actor.role,
        targetUserId: clientUserId,
        targetIsMinor: Boolean(targetProfile?.isMinor),
        assignedCounsellorId: assignedAppt?.assignedCounsellorId || null,
        isVerifiedGuardianOfTarget: false,
        isClinicalNote: true,
      });

      if (!accessCheck.allowed) {
        logCounsellingAccess(db, {
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          targetUserId: clientUserId,
          resourceType: 'counselling_note',
          action: 'DENIED',
          detail: accessCheck.reason,
        });
        saveDb(db);
        res.status(403).json({ error: accessCheck.reason });
        return;
      }

      const note: RestrictedCounsellingNote = {
        id: `cnote-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        clientUserId,
        appointmentId: assignedAppt?.id,
        counsellorUserId: actor.id,
        counsellorName: actor.name,
        sessionDate: new Date().toISOString().slice(0, 10),
        observations: String(b.observations || '').trim(),
        interventionPlan: String(b.interventionPlan || '').trim(),
        followUpExercises: Array.isArray(b.followUpExercises)
          ? b.followUpExercises
          : String(b.followUpExercises || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
        clientVisibleActionPlan: String(b.clientVisibleActionPlan || '').trim(),
        riskEscalationStatus: b.riskEscalationStatus || 'None',
        createdAt: new Date().toISOString(),
      };
      db.restrictedCounsellingNotes!.unshift(note);
      logCounsellingAccess(db, {
        actorUserId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        targetUserId: clientUserId,
        resourceType: 'counselling_note',
        action: 'WRITE',
        detail: `Recorded restricted counselling note for assigned client (risk=${note.riskEscalationStatus}).`,
      });
      saveDb(db);
      res.status(201).json({ note });
    },
  );

  // Super Admin: Update Management Permissions Matrix
  app.patch(
    '/api/admin/counselling-hub/permissions',
    requireAuth,
    requireRoles(['super_admin']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      if (Array.isArray(req.body?.permissions)) {
        db.managementPermissions = req.body.permissions;
        appendAuditLog({
          schoolId: null,
          actor: req.user!,
          action: 'MANAGEMENT_PERMISSIONS_UPDATED',
          entityType: 'management_permissions',
          entityId: 'global',
          detail: 'Updated configurable management role permissions matrix.',
        });
        saveDb(db);
      }
      res.json({ permissions: db.managementPermissions });
    },
  );

  // ============================================================================
  // 5. ADMIN N3C MANAGEMENT: QUESTIONS, VERSIONS, INTERPRETATION RULES & CASE REVIEW
  // ============================================================================

  // Create a new N3C Question categorized under one of the 4 dimensions
  app.post(
    '/api/admin/counselling-hub/n3c/questions',
    requireAuth,
    requireRoles(['super_admin', 'counselling_manager']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const b = req.body || {};
      const dimension = ['needs', 'circumstances', 'characteristics', 'capacity'].includes(b.dimension)
        ? b.dimension
        : 'needs';
      const areaLabel = String(b.areaLabel || '').trim();
      const prompt = String(b.prompt || '').trim();
      if (!areaLabel || !prompt) {
        res.status(400).json({ error: 'Area label and question prompt are required.' });
        return;
      }
      const activeVersion =
        (db.n3cAssessmentVersions || []).find((v) => v.active) || DEFAULT_N3C_VERSIONS[0];
      const question = {
        id: `n3c-q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        dimension,
        areaKey: areaLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        areaLabel,
        prompt,
        reflectionHint: String(b.reflectionHint || '').trim() || areaLabel,
        scaleType: (['likert_1_5', 'choice', 'reflection'].includes(b.scaleType) ? b.scaleType : 'likert_1_5') as 'likert_1_5' | 'choice' | 'reflection',
        versionId: String(b.versionId || activeVersion.id),
        orderIndex: (db.n3cQuestions || []).length + 1,
        active: true,
      };
      db.n3cQuestions!.push(question);
      appendAuditLog({
        schoolId: null,
        actor: req.user!,
        action: 'N3C_QUESTION_CREATED',
        entityType: 'n3c_question',
        entityId: question.id,
        detail: `Added N3C ${dimension.toUpperCase()} question (${areaLabel}).`,
      });
      saveDb(db);
      res.status(201).json({ question });
    },
  );

  // Edit or toggle an N3C Question
  app.patch(
    '/api/admin/counselling-hub/n3c/questions/:questionId',
    requireAuth,
    requireRoles(['super_admin', 'counselling_manager']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const q = (db.n3cQuestions || []).find((item) => item.id === req.params.questionId);
      if (!q) {
        res.status(404).json({ error: 'N3C question not found.' });
        return;
      }
      const b = req.body || {};
      if (['needs', 'circumstances', 'characteristics', 'capacity'].includes(b.dimension)) {
        q.dimension = b.dimension;
      }
      if (typeof b.areaLabel === 'string' && b.areaLabel.trim()) q.areaLabel = b.areaLabel.trim();
      if (typeof b.prompt === 'string' && b.prompt.trim()) q.prompt = b.prompt.trim();
      if (typeof b.reflectionHint === 'string') q.reflectionHint = b.reflectionHint.trim();
      if (typeof b.active === 'boolean') q.active = b.active;
      saveDb(db);
      res.json({ question: q });
    },
  );

  // Create & optionally activate a new N3C Assessment Version
  app.post(
    '/api/admin/counselling-hub/n3c/versions',
    requireAuth,
    requireRoles(['super_admin', 'counselling_manager']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const b = req.body || {};
      const code = String(b.code || '').trim();
      const title = String(b.title || '').trim();
      if (!code || !title) {
        res.status(400).json({ error: 'Version code and title are required.' });
        return;
      }
      const setActive = Boolean(b.active);
      if (setActive) {
        for (const v of db.n3cAssessmentVersions || []) v.active = false;
      }
      const version = {
        id: `n3c-ver-${Date.now()}`,
        code,
        title,
        description: String(b.description || '').trim(),
        active: setActive,
        publishedAt: new Date().toISOString(),
        publishedBy: req.user!.name,
      };
      db.n3cAssessmentVersions!.unshift(version);
      saveDb(db);
      res.status(201).json({ version });
    },
  );

  // Activate a specific N3C Assessment Version
  app.patch(
    '/api/admin/counselling-hub/n3c/versions/:versionId/activate',
    requireAuth,
    requireRoles(['super_admin', 'counselling_manager']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const target = (db.n3cAssessmentVersions || []).find((v) => v.id === req.params.versionId);
      if (!target) {
        res.status(404).json({ error: 'Assessment version not found.' });
        return;
      }
      for (const v of db.n3cAssessmentVersions || []) {
        v.active = v.id === target.id;
      }
      saveDb(db);
      res.json({ version: target });
    },
  );

  // Configure transparent N3C Interpretation Rules (ethical locks strictly preserved!)
  app.patch(
    '/api/admin/counselling-hub/n3c/rules',
    requireAuth,
    requireRoles(['super_admin', 'counselling_manager']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const b = req.body || {};
      const current = db.n3cInterpretationRules || { ...DEFAULT_N3C_INTERPRETATION_RULES };
      const clamp15 = (v: unknown, fb: number) => {
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(1, Math.min(5, Math.round(n))) : fb;
      };
      db.n3cInterpretationRules = {
        ...current,
        highNeedThreshold: clamp15(b.highNeedThreshold, current.highNeedThreshold),
        unmetNeedGapThreshold: Math.max(1, Math.min(4, Number(b.unmetNeedGapThreshold) || current.unmetNeedGapThreshold)),
        highCircumstancePressureThreshold: clamp15(b.highCircumstancePressureThreshold, current.highCircumstancePressureThreshold),
        lowCapacityThreshold: clamp15(b.lowCapacityThreshold, current.lowCapacityThreshold),
        strongCapacityThreshold: clamp15(b.strongCapacityThreshold, current.strongCapacityThreshold),
        // Non-negotiable ethical locks — cannot be disabled via API
        forbidCompatibilityPercentage: true,
        forbidClinicalDiagnosis: true,
        requireMutualConsentForPairing: true,
        autoEscalateSafeguardingConcerns: true,
        updatedAt: new Date().toISOString(),
        updatedBy: req.user!.name,
      };
      appendAuditLog({
        schoolId: null,
        actor: req.user!,
        action: 'N3C_INTERPRETATION_RULES_UPDATED',
        entityType: 'n3c_rules',
        entityId: db.n3cInterpretationRules.id,
        detail: 'Updated N3C non-scoring interpretation thresholds (ethical locks preserved).',
      });
      saveDb(db);
      res.json({ rules: db.n3cInterpretationRules });
    },
  );

  // Review N3C Case: Assign Counsellor, Add Professional Observations, Interview Notes, Intervention Plan & Follow-Up Schedule
  app.patch(
    '/api/admin/counselling-hub/n3c/cases/:assessmentId',
    requireAuth,
    requireRoles(['super_admin', 'counselling_manager', 'counsellor']),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureCounsellingAndHubInitialized(db);
      const actor = req.user!;
      const assessment = (db.n3cAssessments || []).find((a) => a.id === req.params.assessmentId);
      if (!assessment) {
        res.status(404).json({ error: 'N3C case not found.' });
        return;
      }
      if (actor.role === 'counsellor' && assessment.assignedCounsellorId !== actor.id) {
        logCounsellingAccess(db, {
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          targetUserId: assessment.userId,
          resourceType: 'n3c_profile',
          action: 'DENIED',
          detail: `Denied unassigned counsellor access to N3C case ${assessment.id}.`,
        });
        saveDb(db);
        res.status(403).json({ error: 'Access denied: counsellors may only update their assigned N3C cases.' });
        return;
      }

      const b = req.body || {};
      if (typeof b.assignedCounsellorId === 'string' && b.assignedCounsellorId.trim()) {
        const cUser = db.users.find((u) => u.id === b.assignedCounsellorId);
        if (cUser) {
          assessment.assignedCounsellorId = cUser.id;
          assessment.assignedCounsellorName = cUser.name;
        }
      }
      if (typeof b.counsellorObservations === 'string') {
        assessment.counsellorObservations = b.counsellorObservations.trim().slice(0, 2000);
      }
      if (typeof b.counsellorInterviewSummary === 'string') {
        assessment.counsellorInterviewSummary = b.counsellorInterviewSummary.trim().slice(0, 2000);
      }
      if (typeof b.counsellorInterventionPlan === 'string') {
        assessment.counsellorInterventionPlan = b.counsellorInterventionPlan.trim().slice(0, 2500);
      }
      if (b.newFollowUp && typeof b.newFollowUp === 'object') {
        const scheduledDate = String(b.newFollowUp.scheduledDate || '').slice(0, 10);
        const goalSummary = String(b.newFollowUp.goalSummary || '').trim();
        if (scheduledDate && goalSummary) {
          if (!Array.isArray(assessment.followUpSchedule)) assessment.followUpSchedule = [];
          assessment.followUpSchedule.push({
            id: `n3c-fu-${Date.now()}`,
            scheduledDate,
            focusDimension: b.newFollowUp.focusDimension || 'all_four',
            goalSummary,
            status: 'Scheduled',
            counsellorNotes: String(b.newFollowUp.counsellorNotes || '').trim() || undefined,
          });
        }
      }
      assessment.updatedAt = new Date().toISOString();

      logCounsellingAccess(db, {
        actorUserId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        targetUserId: assessment.userId,
        resourceType: 'n3c_profile',
        action: 'WRITE',
        detail: `Updated N3C case ${assessment.id} (observations / intervention plan / follow-up).`,
      });
      saveDb(db);

      const partner = assessment.pairedWithAssessmentId
        ? (db.n3cAssessments || []).find((p) => p.id === assessment.pairedWithAssessmentId) || null
        : null;
      res.json({
        assessment,
        report: generateN3cRelationshipReport(
          assessment,
          partner,
          db.n3cInterpretationRules || DEFAULT_N3C_INTERPRETATION_RULES,
        ),
      });
    },
  );
}
