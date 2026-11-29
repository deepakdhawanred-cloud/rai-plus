import type {
  BrainGameAttempt,
  BrainGameId,
  BrainGameSpec,
  HabitProgramme,
  ManagementRolePermissions,
  PersonalGrowthInsight,
  PromoCoupon,
  ServiceCatalogItem,
  StressCheckInRecord,
  StudentAchievementState,
  StudentGoalRecord,
  UnifiedPersonalGrowthReport,
} from '../types/counsellingAndHub';

export const BRAIN_GAMES_ETHICAL_NOTICE =
  'Rai Plus Brain Games measure and track task-specific performance (accuracy, speed, consistency) over time. Game scores are NEVER equated with IQ and are not clinical intelligence claims.';

export const GROWTH_REPORT_ETHICAL_NOTICE =
  'Personal Growth Report insights are educational coaching reflections compiled only with your explicit consent — NEVER psychological diagnoses, and NEVER shared with school rankings or admission decisions.';

export const DEFAULT_BRAIN_GAMES_CATALOG: BrainGameSpec[] = [
  {
    id: 'memory_matrix',
    name: 'Memory Matrix',
    skillDeveloped: 'Working memory',
    category: 'Memory',
    description: 'Memorise illuminated tiles on a grid and reproduce the exact pattern from working memory.',
    timeLimitSeconds: 60,
    freeTierAvailable: true,
    ageBenchmarks: {
      'Under 12': { targetScore: 60, targetAccuracyPct: 70 },
      '12–15': { targetScore: 75, targetAccuracyPct: 78 },
      '16–18': { targetScore: 85, targetAccuracyPct: 82 },
      '18+': { targetScore: 90, targetAccuracyPct: 85 },
    },
    active: true,
  },
  {
    id: 'number_sequence',
    name: 'Number Sequence',
    skillDeveloped: 'Numerical reasoning',
    category: 'Reasoning',
    description: 'Identify arithmetic, geometric, and multi-step numeric progressions accurately under time.',
    timeLimitSeconds: 60,
    freeTierAvailable: true,
    ageBenchmarks: {
      'Under 12': { targetScore: 60, targetAccuracyPct: 70 },
      '12–15': { targetScore: 75, targetAccuracyPct: 78 },
      '16–18': { targetScore: 85, targetAccuracyPct: 84 },
      '18+': { targetScore: 90, targetAccuracyPct: 88 },
    },
    active: true,
  },
  {
    id: 'pattern_detective',
    name: 'Pattern Detective',
    skillDeveloped: 'Pattern recognition',
    category: 'Reasoning',
    description: 'Spot repeating visual & symbolic sequences and select the exact missing piece.',
    timeLimitSeconds: 60,
    freeTierAvailable: true,
    ageBenchmarks: {
      'Under 12': { targetScore: 65, targetAccuracyPct: 72 },
      '12–15': { targetScore: 78, targetAccuracyPct: 80 },
      '16–18': { targetScore: 86, targetAccuracyPct: 84 },
      '18+': { targetScore: 90, targetAccuracyPct: 86 },
    },
    active: true,
  },
  {
    id: 'focus_challenge',
    name: 'Focus Challenge',
    skillDeveloped: 'Attention',
    category: 'Attention',
    description: 'Filter distractors in a Stroop colour-vs-word selective attention challenge.',
    timeLimitSeconds: 45,
    freeTierAvailable: true,
    ageBenchmarks: {
      'Under 12': { targetScore: 60, targetAccuracyPct: 75 },
      '12–15': { targetScore: 75, targetAccuracyPct: 82 },
      '16–18': { targetScore: 85, targetAccuracyPct: 86 },
      '18+': { targetScore: 88, targetAccuracyPct: 88 },
    },
    active: true,
  },
  {
    id: 'reaction_test',
    name: 'Reaction Test',
    skillDeveloped: 'Response speed',
    category: 'Speed',
    description: 'Respond rapidly to visual signal shifts while maintaining impulse control against false starts.',
    timeLimitSeconds: 40,
    freeTierAvailable: true,
    ageBenchmarks: {
      'Under 12': { targetScore: 65, targetAccuracyPct: 75 },
      '12–15': { targetScore: 76, targetAccuracyPct: 82 },
      '16–18': { targetScore: 84, targetAccuracyPct: 85 },
      '18+': { targetScore: 85, targetAccuracyPct: 86 },
    },
    active: true,
  },
  {
    id: 'visual_recall',
    name: 'Visual Recall',
    skillDeveloped: 'Visual memory',
    category: 'Memory',
    description: 'Briefly inspect an array of paired symbols and match every pair cleanly from visual memory.',
    timeLimitSeconds: 75,
    freeTierAvailable: false,
    ageBenchmarks: {
      'Under 12': { targetScore: 65, targetAccuracyPct: 72 },
      '12–15': { targetScore: 78, targetAccuracyPct: 78 },
      '16–18': { targetScore: 85, targetAccuracyPct: 84 },
      '18+': { targetScore: 88, targetAccuracyPct: 86 },
    },
    active: true,
  },
  {
    id: 'logic_master',
    name: 'Logic Master',
    skillDeveloped: 'Logical reasoning',
    category: 'Reasoning',
    description: 'Solve structured deductive syllogisms and rule-constraint puzzles step by step.',
    timeLimitSeconds: 75,
    freeTierAvailable: false,
    ageBenchmarks: {
      'Under 12': { targetScore: 60, targetAccuracyPct: 70 },
      '12–15': { targetScore: 75, targetAccuracyPct: 78 },
      '16–18': { targetScore: 86, targetAccuracyPct: 85 },
      '18+': { targetScore: 90, targetAccuracyPct: 88 },
    },
    active: true,
  },
  {
    id: 'word_builder',
    name: 'Word Builder',
    skillDeveloped: 'Verbal ability',
    category: 'Verbal & Spatial',
    description: 'Unscramble academic & everyday vocabulary clues rapidly to strengthen verbal agility.',
    timeLimitSeconds: 60,
    freeTierAvailable: false,
    ageBenchmarks: {
      'Under 12': { targetScore: 60, targetAccuracyPct: 72 },
      '12–15': { targetScore: 74, targetAccuracyPct: 80 },
      '16–18': { targetScore: 84, targetAccuracyPct: 85 },
      '18+': { targetScore: 88, targetAccuracyPct: 88 },
    },
    active: true,
  },
  {
    id: 'spatial_puzzle',
    name: 'Spatial Puzzle',
    skillDeveloped: 'Spatial reasoning',
    category: 'Verbal & Spatial',
    description: 'Identify rotated geometric transformations and mirror-symmetry matches accurately.',
    timeLimitSeconds: 60,
    freeTierAvailable: false,
    ageBenchmarks: {
      'Under 12': { targetScore: 62, targetAccuracyPct: 70 },
      '12–15': { targetScore: 75, targetAccuracyPct: 78 },
      '16–18': { targetScore: 85, targetAccuracyPct: 84 },
      '18+': { targetScore: 88, targetAccuracyPct: 86 },
    },
    active: true,
  },
  {
    id: 'mental_maths',
    name: 'Mental Maths',
    skillDeveloped: 'Numerical fluency',
    category: 'Numeracy',
    description: 'Rapid adaptive mental arithmetic sprints to sharpen calculation confidence and speed.',
    timeLimitSeconds: 45,
    freeTierAvailable: true,
    ageBenchmarks: {
      'Under 12': { targetScore: 60, targetAccuracyPct: 75 },
      '12–15': { targetScore: 78, targetAccuracyPct: 84 },
      '16–18': { targetScore: 86, targetAccuracyPct: 88 },
      '18+': { targetScore: 90, targetAccuracyPct: 90 },
    },
    active: true,
  },
];

const SEED_TS = '2026-11-29T00:00:00.000Z';

export const DEFAULT_SERVICE_CATALOG: ServiceCatalogItem[] = [
  {
    id: 'svc-brain-basic',
    code: 'BRAIN_BASIC',
    name: 'Brain Games – Basic',
    vertical: 'Student Hub',
    categoryTag: 'Cognitive Development',
    description: 'Free starter access to 6 core brain-training games, streaks, and age-band progress tracking.',
    features: ['6 Core Brain Games', 'Daily streak & badge tracking', 'Age-appropriate task benchmarks'],
    billingCycle: 'Free',
    priceInr: 0,
    includedEntitlements: ['brain_games_basic', 'student_hub_core'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-brain-premium',
    code: 'BRAIN_PREMIUM',
    name: 'Brain Games – Premium',
    vertical: 'Student Hub',
    categoryTag: 'Cognitive Development',
    description: 'All 10 cognitive games across 3 difficulty tiers with longitudinal accuracy analytics.',
    features: ['All 10 Brain Games (Difficulty 1–3)', 'Visual Recall, Logic Master, Word Builder & Spatial Puzzle', 'Monthly personal improvement reports'],
    billingCycle: 'Monthly',
    priceInr: 99,
    annualDiscountPct: 20,
    includedEntitlements: ['brain_games_basic', 'brain_games_premium', 'student_hub_core'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-study-planner',
    code: 'STUDY_PLANNER',
    name: 'Personal Study Planner',
    vertical: 'Student Hub',
    categoryTag: 'Study Programmes',
    description: 'AI daily study routine, homework planning, 1-4-7-15-30 spaced revision & weak-topic tracking.',
    features: ['Personalised 4-level roadmap', '1-4-7-15-30 spaced revision', 'Adaptive task replanning'],
    billingCycle: 'Monthly',
    priceInr: 149,
    annualDiscountPct: 20,
    includedEntitlements: ['study_planner', 'student_hub_core'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-competitive-exam',
    code: 'COMP_EXAM',
    name: 'Competitive Exam Planner (JEE / NEET / NDA / CUET)',
    vertical: 'Student Hub',
    categoryTag: 'Competitive Academy',
    description: 'Exam-specific syllabi, target achievement calculator, mock-test analytics & adaptive replanning.',
    features: ['JEE, NEET, NDA (+ Physical/SSB), CUET & Sainik tracks', 'Target Achievement Calculator', 'Mock-test weak-topic adaptive engine'],
    billingCycle: 'Monthly',
    priceInr: 199,
    annualDiscountPct: 20,
    includedEntitlements: ['study_planner', 'competitive_exam', 'brain_games_basic', 'student_hub_core'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-ssb-academy',
    code: 'SSB_ACADEMY',
    name: 'SSB Practice Academy',
    vertical: 'Student Hub',
    categoryTag: 'Defence & SSB',
    description: 'WAT, SRT, TAT, PPDT practice sets with 15-OLQ developmental feedback.',
    features: ['Timed WAT, SRT, TAT & PPDT sets', '15 Officer-Like Qualities (OLQ) tracker', 'Performance history & interview prep'],
    billingCycle: 'Monthly',
    priceInr: 299,
    maxPriceInr: 399,
    annualDiscountPct: 20,
    includedEntitlements: ['ssb_academy', 'student_hub_core'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-personality',
    code: 'PERSONALITY_DEV',
    name: 'Personality & Life Skills',
    vertical: 'Student Hub',
    categoryTag: 'Personality Development',
    description: 'Communication, confidence, leadership, emotional intelligence & time-management sprints.',
    features: ['Weekly guided life-skills missions', 'Decision-making & communication drills', 'Unified Personal Growth Report'],
    billingCycle: 'Monthly',
    priceInr: 299,
    annualDiscountPct: 20,
    includedEntitlements: ['personality_dev', 'brain_games_basic', 'student_hub_core'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-bundle-all-in-one',
    code: 'STUDENT_GROWTH_BUNDLE',
    name: 'Complete Student Growth Bundle (All-in-One)',
    vertical: 'Bundle',
    categoryTag: 'Best Value Bundle',
    description: 'All 10 Brain Games + Competitive & Personal Study Planner + Personality Life Skills + SSB Starter.',
    features: ['All 10 Brain Games Premium', 'Full Competitive & Personal Study Planner', 'Personality & Life Skills + SSB Starter', 'Unified Personal Growth Report'],
    billingCycle: 'Monthly',
    priceInr: 449,
    annualDiscountPct: 25,
    includedEntitlements: [
      'brain_games_basic',
      'brain_games_premium',
      'study_planner',
      'competitive_exam',
      'personality_dev',
      'ssb_academy',
      'student_hub_core',
    ],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-counselling-individual',
    code: 'COUNSELLING_INDIV',
    name: 'Individual Personal Counselling Session',
    vertical: 'Personal Counselling',
    categoryTag: '1-on-1 Session',
    description: 'Confidential 50-minute 1-on-1 session for stress, student focus, emotional wellbeing or life direction.',
    features: ['Assigned qualified counsellor', 'Private action & reflection plan', 'Confidential session notes'],
    billingCycle: 'Per Session',
    priceInr: 699,
    maxPriceInr: 999,
    includedEntitlements: ['counselling_individual'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-counselling-n3c',
    code: 'COUNSELLING_N3C',
    name: 'N3C Relationship Counselling Session',
    vertical: 'Personal Counselling',
    categoryTag: 'Signature N3C',
    description: 'Independent & mutual-consent paired N3C assessment + structured 30-day relationship improvement plan.',
    features: ['Individual & Paired N3C Report', '60-min relationship counselling session', '30-day practical exercise roadmap'],
    billingCycle: 'Per Session',
    priceInr: 1299,
    maxPriceInr: 1999,
    includedEntitlements: ['counselling_n3c'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
  {
    id: 'svc-habit-programme',
    code: 'HABIT_TRANSFORM',
    name: 'Break the Loop – Habit Transformation Programme',
    vertical: 'Personal Counselling',
    categoryTag: '30-Day Programme',
    description: 'Trigger mapping, daily habit tracker, relapse prevention & weekly counsellor reviews (30 days).',
    features: ['Confidential habit & trigger baseline', 'Daily urge & streak dashboard', '4 weekly counsellor reviews + progress report'],
    billingCycle: 'Per Programme',
    priceInr: 1999,
    maxPriceInr: 2999,
    includedEntitlements: ['habit_transformation'],
    isIllustrativePricing: true,
    active: true,
    updatedAt: SEED_TS,
    updatedBy: 'Super Admin',
  },
];

export const DEFAULT_PROMO_COUPONS: PromoCoupon[] = [
  {
    code: 'RAIPLUS20',
    discountPct: 20,
    maxDiscountInr: 500,
    applicableVerticals: ['Student Hub', 'Bundle', 'Personal Counselling'],
    validUntil: '2027-03-31',
    active: true,
  },
  {
    code: 'STUDENT100',
    discountPct: 100,
    maxDiscountInr: 199,
    applicableVerticals: ['Student Hub'],
    validUntil: '2027-03-31',
    active: true,
  },
];

export const DEFAULT_MANAGEMENT_PERMISSIONS: ManagementRolePermissions[] = [
  {
    roleKey: 'super_admin',
    label: 'Super Admin',
    canConfigurePricingAndServices: true,
    canAllocateCounsellors: true,
    canAccessAssignedClinicalNotes: false, // Clinical notes stay restricted to assigned professional!
    canManageN3cAndHabitTemplates: true,
    canManageStudentHubAndGames: true,
    canViewRevenueAndSubscriptions: true,
    canHandleEnquiriesAndSupport: true,
  },
  {
    roleKey: 'counselling_manager',
    label: 'Counselling Manager',
    canConfigurePricingAndServices: false,
    canAllocateCounsellors: true,
    canAccessAssignedClinicalNotes: true,
    canManageN3cAndHabitTemplates: true,
    canManageStudentHubAndGames: false,
    canViewRevenueAndSubscriptions: true,
    canHandleEnquiriesAndSupport: true,
  },
  {
    roleKey: 'counsellor',
    label: 'Counsellor',
    canConfigurePricingAndServices: false,
    canAllocateCounsellors: false,
    canAccessAssignedClinicalNotes: true,
    canManageN3cAndHabitTemplates: false,
    canManageStudentHubAndGames: false,
    canViewRevenueAndSubscriptions: false,
    canHandleEnquiriesAndSupport: false,
  },
  {
    roleKey: 'student_programme_manager',
    label: 'Student Programme Manager',
    canConfigurePricingAndServices: false,
    canAllocateCounsellors: false,
    canAccessAssignedClinicalNotes: false,
    canManageN3cAndHabitTemplates: false,
    canManageStudentHubAndGames: true,
    canViewRevenueAndSubscriptions: true,
    canHandleEnquiriesAndSupport: true,
  },
  {
    roleKey: 'academic_content_manager',
    label: 'Academic Content Manager',
    canConfigurePricingAndServices: false,
    canAllocateCounsellors: false,
    canAccessAssignedClinicalNotes: false,
    canManageN3cAndHabitTemplates: false,
    canManageStudentHubAndGames: true,
    canViewRevenueAndSubscriptions: false,
    canHandleEnquiriesAndSupport: false,
  },
  {
    roleKey: 'game_manager',
    label: 'Game Manager',
    canConfigurePricingAndServices: false,
    canAllocateCounsellors: false,
    canAccessAssignedClinicalNotes: false,
    canManageN3cAndHabitTemplates: false,
    canManageStudentHubAndGames: true,
    canViewRevenueAndSubscriptions: false,
    canHandleEnquiriesAndSupport: false,
  },
  {
    roleKey: 'accounts_manager',
    label: 'Accounts Manager',
    canConfigurePricingAndServices: false,
    canAllocateCounsellors: false,
    canAccessAssignedClinicalNotes: false,
    canManageN3cAndHabitTemplates: false,
    canManageStudentHubAndGames: false,
    canViewRevenueAndSubscriptions: true,
    canHandleEnquiriesAndSupport: false,
  },
  {
    roleKey: 'support_executive',
    label: 'Support Executive',
    canConfigurePricingAndServices: false,
    canAllocateCounsellors: false,
    canAccessAssignedClinicalNotes: false,
    canManageN3cAndHabitTemplates: false,
    canManageStudentHubAndGames: false,
    canViewRevenueAndSubscriptions: false,
    canHandleEnquiriesAndSupport: true,
  },
];

export function calculateAgeFromDob(dobIso: string, now = new Date()): number {
  const parsed = Date.parse(dobIso);
  if (!Number.isFinite(parsed)) return 16;
  const dob = new Date(parsed);
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
    age -= 1;
  }
  return Math.max(4, Math.min(100, age));
}

export function getAgeBandForBenchmark(ageYears: number): 'Under 12' | '12–15' | '16–18' | '18+' {
  if (ageYears < 12) return 'Under 12';
  if (ageYears <= 15) return '12–15';
  if (ageYears <= 18) return '16–18';
  return '18+';
}

export function calculateCheckoutPricing(params: {
  service: ServiceCatalogItem;
  billingCycle?: 'Monthly' | 'Annual' | 'One-Time';
  couponCode?: string;
  coupons: PromoCoupon[];
  gstPct?: number;
}): {
  baseAmountInr: number;
  discountInr: number;
  appliedCoupon: string | null;
  gstAmountInr: number;
  totalPayableInr: number;
} {
  const gstPct = params.gstPct ?? 18;
  const isAnnual = params.billingCycle === 'Annual' && params.service.billingCycle === 'Monthly';
  let baseAmountInr = params.service.priceInr;
  if (isAnnual) {
    const annualDiscount = params.service.annualDiscountPct ?? 20;
    baseAmountInr = Math.round(params.service.priceInr * 12 * (1 - annualDiscount / 100));
  }

  let discountInr = 0;
  let appliedCoupon: string | null = null;
  const code = (params.couponCode || '').trim().toUpperCase();
  if (code && baseAmountInr > 0) {
    const match = params.coupons.find(
      (c) =>
        c.active &&
        c.code.toUpperCase() === code &&
        c.applicableVerticals.includes(params.service.vertical),
    );
    if (match) {
      discountInr = Math.min(
        match.maxDiscountInr,
        Math.round((baseAmountInr * match.discountPct) / 100),
      );
      appliedCoupon = match.code;
    }
  }

  const net = Math.max(0, baseAmountInr - discountInr);
  const gstAmountInr = net > 0 ? Math.round((net * gstPct) / 100) : 0;
  return {
    baseAmountInr,
    discountInr,
    appliedCoupon,
    gstAmountInr,
    totalPayableInr: net + gstAmountInr,
  };
}

export function updateAchievementsAfterGame(
  current: StudentAchievementState,
  attempt: BrainGameAttempt,
  todayIso: string,
): StudentAchievementState {
  const pointsEarned = Math.max(10, Math.round(attempt.score * 0.6 + attempt.accuracyPct * 0.4));
  const totalPoints = current.totalPoints + pointsEarned;
  const level = Math.max(1, Math.floor(totalPoints / 250) + 1);
  const streakDays =
    current.lastActiveDate === todayIso
      ? Math.max(1, current.streakDays)
      : current.streakDays + 1;

  const badges = [...current.badges];
  const grantBadge = (id: string, title: string) => {
    if (!badges.some((b) => b.id === id)) {
      badges.push({ id, title, earnedAt: new Date().toISOString() });
    }
  };
  grantBadge('first-game', 'First Brain Workout');
  if (attempt.accuracyPct >= 85) grantBadge('sharp-focus', 'Sharp Focus (85%+ Accuracy)');
  if (streakDays >= 3) grantBadge('streak-3', '3-Day Growth Streak');
  if (totalPoints >= 500) grantBadge('level-up', 'Dedicated Learner (500+ pts)');

  return {
    ...current,
    totalPoints,
    level,
    streakDays,
    lastActiveDate: todayIso,
    badges,
  };
}

export function generateUnifiedPersonalGrowthReport(params: {
  userId: string;
  studentName: string;
  consentActive: boolean;
  gameAttempts: BrainGameAttempt[];
  goals: StudentGoalRecord[];
  studyTasksCompletedPct: number;
  stressCheckIns: StressCheckInRecord[];
  habitProgrammes: HabitProgramme[];
}): UnifiedPersonalGrowthReport {
  const avgGameAccuracyPct =
    params.gameAttempts.length > 0
      ? Math.round(
          params.gameAttempts.reduce((sum, a) => sum + a.accuracyPct, 0) / params.gameAttempts.length,
        )
      : 0;
  const avgGoalCompletionPct =
    params.goals.length > 0
      ? Math.round(params.goals.reduce((sum, g) => sum + g.progressPct, 0) / params.goals.length)
      : 0;
  const latestStress = params.stressCheckIns[0] || null;
  const activeHabitStreakDays = params.habitProgrammes.reduce(
    (max, h) => Math.max(max, h.currentStreakDays),
    0,
  );

  const insights: PersonalGrowthInsight[] = [];

  // 1. Memory & Cognition
  insights.push(
    params.gameAttempts.length === 0
      ? {
          area: 'Memory & Cognition',
          observation: 'No cognitive game baselines logged yet.',
          suggestedAction: 'Complete 2 quick 60-second games (Memory Matrix + Focus Challenge) to establish your personal task baseline.',
          status: 'Improving',
        }
      : avgGameAccuracyPct >= 80
        ? {
            area: 'Memory & Cognition',
            observation: `Strong game task accuracy (${avgGameAccuracyPct}% across ${params.gameAttempts.length} attempt(s)).`,
            suggestedAction: 'Increase difficulty to Level 2 or Level 3 gradually to keep sessions engaging.',
            status: 'Strong',
          }
        : {
            area: 'Memory & Cognition',
            observation: `Building familiarity (${avgGameAccuracyPct}% accuracy across ${params.gameAttempts.length} attempt(s)).`,
            suggestedAction: 'Practise 5 minutes daily at Level 1 focusing on accuracy before speed.',
            status: 'Improving',
          },
  );

  // 2. Concentration & Study Discipline
  insights.push(
    params.studyTasksCompletedPct >= 75
      ? {
          area: 'Study Discipline',
          observation: `Consistent routine (${params.studyTasksCompletedPct}% study task completion).`,
          suggestedAction: 'Maintain your protected sleep schedule and 1-4-7-15-30 spaced revision blocks.',
          status: 'Strong',
        }
      : {
          area: 'Concentration & Focus',
          observation: `Study task completion currently at ${params.studyTasksCompletedPct}%.`,
          suggestedAction: 'Break sessions into smaller 30-minute focused study blocks and celebrate daily micro-wins.',
          status: 'Needs Gentle Support',
        },
  );

  // 3. Emotional Wellbeing (only if check-ins exist)
  if (latestStress) {
    insights.push(
      latestStress.stressScore >= 7
        ? {
            area: 'Emotional Wellbeing',
            observation: `Self-reported elevated stress (${latestStress.stressScore}/10 · Mood: ${latestStress.mood}).`,
            suggestedAction: 'Use the 4-7-8 breathing exercise today and consider booking a supportive Personal Counselling session.',
            status: 'Needs Gentle Support',
          }
        : {
            area: 'Emotional Wellbeing',
            observation: `Balanced self-reported wellbeing (Stress ${latestStress.stressScore}/10 · Mood: ${latestStress.mood}).`,
            suggestedAction: 'Keep logging quick mood check-ins to spot exam or workload stress early.',
            status: 'Strong',
          },
    );
  }

  // 4. Goal Achievement
  insights.push({
    area: 'Goal Achievement',
    observation:
      params.goals.length > 0
        ? `${avgGoalCompletionPct}% average progress across ${params.goals.length} active personal goal(s).`
        : 'Set 2 clear personal or academic goals to track weekly momentum.',
    suggestedAction:
      avgGoalCompletionPct >= 70
        ? 'Review upcoming milestones and lock in weekly mock or skill check-ins.'
        : 'Review workload balance and trim targets into realistic weekly deliverables.',
    status: avgGoalCompletionPct >= 70 ? 'Strong' : 'Improving',
  });

  return {
    userId: params.userId,
    studentName: params.studentName,
    generatedAt: new Date().toISOString(),
    consentActive: params.consentActive,
    summaryMetrics: {
      gamesPlayed: params.gameAttempts.length,
      avgGameAccuracyPct,
      avgGoalCompletionPct,
      studyTasksCompletedPct: params.studyTasksCompletedPct,
      latestStressScore: latestStress ? latestStress.stressScore : null,
      activeHabitStreakDays,
    },
    insights,
    ethicalGovernanceNote: GROWTH_REPORT_ETHICAL_NOTICE,
  };
}

export function canUserAccessGame(
  game: BrainGameSpec,
  activeEntitlements: string[],
): boolean {
  if (game.freeTierAvailable) return true;
  return activeEntitlements.includes('brain_games_premium');
}

/**
 * Enforces minor vs adult privacy:
 * - Self can always read own profile.
 * - Assigned counsellor can read assigned client's counselling records (logged).
 * - Guardian can view minor safeguarding summary ONLY when target is minor (<18) AND consent confirmed.
 * - Adult counselling records are NEVER visible to parents/guardians or school admins!
 */
export function canActorViewCounsellingRecord(params: {
  actorUserId: string;
  actorRole: string;
  targetUserId: string;
  targetIsMinor: boolean;
  assignedCounsellorId: string | null;
  isVerifiedGuardianOfTarget: boolean;
  isClinicalNote: boolean;
}): { allowed: boolean; reason: string } {
  if (params.actorUserId === params.targetUserId) {
    if (params.isClinicalNote) {
      return { allowed: false, reason: 'Raw professional clinical notes are restricted to the assigned counsellor; clients receive the curated action plan.' };
    }
    return { allowed: true, reason: 'Self access permitted.' };
  }

  if (params.actorRole === 'counsellor' || params.actorRole === 'counselling_manager') {
    if (params.assignedCounsellorId && params.assignedCounsellorId === params.actorUserId) {
      return { allowed: true, reason: 'Assigned professional counsellor access permitted.' };
    }
    return {
      allowed: false,
      reason: 'Counsellors may only access records of clients explicitly assigned to them.',
    };
  }

  if (params.isVerifiedGuardianOfTarget) {
    if (!params.targetIsMinor) {
      return {
        allowed: false,
        reason: 'Adult counselling records (age >= 18) are strictly confidential and never visible to parents or guardians.',
      };
    }
    if (params.isClinicalNote) {
      return {
        allowed: false,
        reason: 'Restricted counsellor notes are not directly exposed; guardians receive minor safeguarding summaries.',
      };
    }
    return { allowed: true, reason: 'Minor guardian safeguarding summary permitted with consent.' };
  }

  return {
    allowed: false,
    reason: 'Private counselling records are strictly isolated from school ERP staff, marketing, and other users.',
  };
}
