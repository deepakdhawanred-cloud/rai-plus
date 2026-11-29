export type CounsellingCategoryId =
  | 'stress_wellbeing'
  | 'habit_transformation'
  | 'relationship_n3c'
  | 'student_counselling'
  | 'personality_development'
  | 'life_direction';

export type HabitType =
  | 'Alcohol'
  | 'Smoking'
  | 'Mobile Addiction'
  | 'Social Media Scrolling'
  | 'Gaming'
  | 'Procrastination'
  | 'Other Custom Habit';

export type StudentObjectiveId =
  | 'memory_concentration'
  | 'study_habits'
  | 'jee'
  | 'neet'
  | 'nda'
  | 'ssb'
  | 'other_exam'
  | 'personality_life_skills';

export type BrainGameId =
  | 'memory_matrix'
  | 'number_sequence'
  | 'pattern_detective'
  | 'focus_challenge'
  | 'reaction_test'
  | 'visual_recall'
  | 'logic_master'
  | 'word_builder'
  | 'spatial_puzzle'
  | 'mental_maths';

export type BillingCycleOption = 'Free' | 'Monthly' | 'Quarterly' | 'Annual' | 'Per Session' | 'Per Programme';

export interface IndividualProfile {
  id: string;
  userId: string;
  accountScope: 'independent_student' | 'counselling_client';
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  ageYears: number;
  isMinor: boolean;
  mobile: string;
  email: string;
  city: string;
  state: string;
  classOrEducationLevel: string;
  objectives: StudentObjectiveId[];
  initialAssessment?: {
    academicLevel: string;
    strengths: string[];
    weaknesses: string[];
    learningPreference: 'Visual' | 'Auditory' | 'Practice-First' | 'Reading/Notes';
    availableHoursPerDay: number;
    targetExamSlug?: string;
    targetExamDate?: string;
    preparationLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
    personalGoalsSummary: string;
  };
  unifiedGrowthConsent: boolean;
  dataDeletionRequestedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GuardianRelationship {
  id: string;
  minorUserId: string;
  guardianName: string;
  relation: 'Mother' | 'Father' | 'Legal Guardian';
  guardianMobile: string;
  guardianEmail: string;
  consentConfirmed: boolean;
  consentTimestamp: string;
  /** Strictly false for adults (>=18); controls safeguarding summaries for minors only */
  canViewMinorWellbeingSummary: boolean;
}

export interface ServiceCatalogItem {
  id: string;
  code: string;
  name: string;
  vertical: 'Personal Counselling' | 'Student Hub' | 'Bundle';
  categoryTag: string;
  description: string;
  features: string[];
  billingCycle: BillingCycleOption;
  priceInr: number;
  maxPriceInr?: number;
  annualDiscountPct?: number;
  includedEntitlements: string[];
  isIllustrativePricing: boolean;
  active: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface PromoCoupon {
  code: string;
  discountPct: number;
  maxDiscountInr: number;
  applicableVerticals: Array<'Personal Counselling' | 'Student Hub' | 'Bundle'>;
  validUntil: string;
  active: boolean;
}

export interface HubSubscription {
  id: string;
  userId: string;
  serviceId: string;
  serviceName: string;
  vertical: ServiceCatalogItem['vertical'];
  billingCycle: BillingCycleOption;
  status: 'Active' | 'Trial' | 'Pending Verification' | 'Expired' | 'Cancelled';
  startedAt: string;
  validUntil: string;
  autoRenew: boolean;
  entitlements: string[];
}

export interface HubPaymentTransaction {
  id: string;
  receiptNo: string;
  userId: string;
  payerName: string;
  serviceId: string;
  serviceName: string;
  baseAmountInr: number;
  discountInr: number;
  couponCode?: string;
  gstAmountInr: number;
  totalPaidInr: number;
  paymentMode: 'UPI' | 'Card' | 'NetBanking' | 'Free Trial / Basic';
  status: 'Paid' | 'Pending COO Verification' | 'Free Activated' | 'Refunded';
  createdAt: string;
}

export interface CounsellingConsentRecord {
  id: string;
  userId: string;
  consentType:
    | 'privacy_policy'
    | 'counselling_confidentiality'
    | 'n3c_partner_comparison'
    | 'minor_guardian_consent'
    | 'unified_growth_profile';
  granted: boolean;
  actorName: string;
  timestamp: string;
  notes?: string;
}

export interface CounsellingAppointment {
  id: string;
  clientUserId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  isMinorClient: boolean;
  category: CounsellingCategoryId;
  preferredSlot: string;
  mode: 'Video Session' | 'Audio Session' | 'In-Person (Centre)';
  assignedCounsellorId: string | null;
  assignedCounsellorName: string;
  status: 'Requested' | 'Assigned' | 'Scheduled' | 'Completed' | 'Escalated';
  concernSummary: string;
  emergencyRiskFlagged: boolean;
  serviceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RestrictedCounsellingNote {
  id: string;
  clientUserId: string;
  appointmentId?: string;
  counsellorUserId: string;
  counsellorName: string;
  sessionDate: string;
  observations: string;
  interventionPlan: string;
  followUpExercises: string[];
  /** Only summaries explicitly marked safe may be viewed by the client; raw notes stay private to assigned counsellor */
  clientVisibleActionPlan: string;
  riskEscalationStatus: 'None' | 'Monitoring' | 'Specialist Referral Advised' | 'Immediate Crisis Escalation';
  createdAt: string;
}

export interface CounsellingAccessLog {
  id: string;
  actorUserId: string;
  actorName: string;
  actorRole: string;
  targetUserId: string;
  resourceType: 'n3c_profile' | 'counselling_note' | 'habit_programme' | 'stress_record' | 'data_export' | 'deletion_request';
  action: 'READ' | 'WRITE' | 'EXPORT' | 'DELETE_REQUEST' | 'DENIED';
  timestamp: string;
  detail: string;
}

// ---------------- N3C RELATIONSHIP COUNSELLING MODEL ----------------

export interface N3cDimensionScores {
  // 1-5 Likert averages & structured traits
  communicationStyle: 'Direct' | 'Reflective' | 'Expressive' | 'Avoidant under Stress';
  attachmentPattern: 'Secure' | 'Anxious / Reassurance-Seeking' | 'Independent / Space-Seeking' | 'Mixed';
  coreValues: string[];
  temperament: string;
  emotionalNeeds: string[];
  expectations: string;
}

export interface N3cCapacityProfile {
  emotionalMaturity: number; // 1-5
  empathy: number; // 1-5
  activeListening: number; // 1-5
  conflictResolution: number; // 1-5
  patience: number; // 1-5
  responsibility: number; // 1-5
  willingnessToChange: number; // 1-5
}

export interface N3cCircumstancesProfile {
  familyInterference: number; // 1-5 pressure level
  financialStress: number; // 1-5
  workPressure: number; // 1-5
  socialExpectations: number; // 1-5
  distanceOrTimeGap: number; // 1-5
  healthOrCaregivingLoad: number; // 1-5
  lifeStageNotes: string;
}

export interface N3cIndividualAssessment {
  id: string;
  userId: string;
  personName: string;
  relationshipContext: 'Couple / Partner' | 'Parent & Child' | 'Family Members' | 'Individual Self-Understanding';
  pairInviteCode: string;
  pairedWithAssessmentId?: string;
  partnerComparisonConsent: boolean;
  characteristics: N3cDimensionScores;
  capacity: N3cCapacityProfile;
  circumstances: N3cCircumstancesProfile;
  assignedCounsellorId?: string | null;
  counsellorObservations?: string;
  createdAt: string;
  updatedAt: string;
}

export interface N3cRelationshipReport {
  reportId: string;
  generatedAt: string;
  isPairedReport: boolean;
  individualA: {
    name: string;
    characteristicsSummary: string;
    capacityAvg: number;
    circumstancesPressureAvg: number;
    topStrengths: string[];
  };
  individualB?: {
    name: string;
    characteristicsSummary: string;
    capacityAvg: number;
    circumstancesPressureAvg: number;
    topStrengths: string[];
  };
  primaryFrictionSource:
    | 'External Circumstances (High Capacity Present)'
    | 'Characteristic & Communication Differences'
    | 'Capacity Building Needed (Empathy & Conflict Skills)'
    | 'Balanced — Preventive Relationship Strengthening';
  sharedStrengths: string[];
  characteristicDifferences: string[];
  capacityGaps: string[];
  circumstantialPressures: string[];
  mutualAdjustmentAreas: string[];
  communicationRecommendations: string[];
  counsellorObservations: string;
  thirtyDayImprovementPlan: Array<{
    week: string;
    focus: string;
    jointExercise: string;
    individualReflection: string;
  }>;
  ethicalDisclaimer: string;
}

// ---------------- HABIT TRANSFORMATION PROGRAMME ----------------

export interface HabitProgramme {
  id: string;
  userId: string;
  personName: string;
  habitType: HabitType;
  customHabitName?: string;
  baselineSummary: string;
  frequencyPerWeek: number;
  dailyDurationOrQuantity: string;
  readinessScore: number; // 1-10
  triggers: string[];
  consequencesNoted: string[];
  dependenceRiskLevel: 'Low' | 'Moderate' | 'High — Medical/Specialist Screening Recommended';
  medicalSafetyWarning?: string;
  weeklyTargets: string[];
  relapsePreventionPlan: string[];
  assignedCounsellorId?: string | null;
  counsellorObservations?: string;
  currentStreakDays: number;
  bestStreakDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface HabitDailyLog {
  id: string;
  programmeId: string;
  userId: string;
  date: string; // YYYY-MM-DD
  targetMet: boolean;
  urgeIntensity: number; // 1-10
  triggerEncountered: string;
  copingActionUsed: string;
  reflectionNote: string;
  createdAt: string;
}

// ---------------- STRESS & EMOTIONAL WELLBEING ----------------

export interface StressCheckInRecord {
  id: string;
  userId: string;
  date: string;
  mood: 'Calm' | 'Focused' | 'Tired' | 'Stressed' | 'Anxious' | 'Overwhelmed';
  stressScore: number; // 1-10
  sleepHours: number;
  primaryStressors: string[];
  journalEntry: string;
  breathingExerciseCompleted: boolean;
  escalationGuidanceTriggered: boolean;
  weeklyPlanSuggestions: string[];
  createdAt: string;
}

// ---------------- INDEPENDENT STUDENT HUB: GOALS, 10 BRAIN GAMES, GROWTH PROFILE ----------------

export interface StudentGoalRecord {
  id: string;
  userId: string;
  title: string;
  category: 'Exam' | 'Brain Fitness' | 'Study Habit' | 'Personality & Life Skills';
  targetDate: string;
  progressPct: number; // 0-100
  status: 'Active' | 'Completed';
  createdAt: string;
}

export interface BrainGameSpec {
  id: BrainGameId;
  name: string;
  skillDeveloped: string;
  category: 'Memory' | 'Attention' | 'Reasoning' | 'Speed' | 'Verbal & Spatial' | 'Numeracy';
  description: string;
  timeLimitSeconds: number;
  freeTierAvailable: boolean;
  ageBenchmarks: Record<'Under 12' | '12–15' | '16–18' | '18+', { targetScore: number; targetAccuracyPct: number }>;
  active: boolean;
}

export interface BrainGameAttempt {
  id: string;
  userId: string;
  gameId: BrainGameId;
  gameName: string;
  difficulty: 1 | 2 | 3;
  score: number;
  accuracyPct: number;
  durationSeconds: number;
  playedAt: string;
}

export interface StudentAchievementState {
  userId: string;
  totalPoints: number;
  level: number;
  streakDays: number;
  lastActiveDate: string | null;
  badges: Array<{ id: string; title: string; earnedAt: string }>;
}

export interface PersonalGrowthInsight {
  area: 'Memory & Cognition' | 'Concentration & Focus' | 'Study Discipline' | 'Emotional Wellbeing' | 'Goal Achievement';
  observation: string;
  suggestedAction: string;
  status: 'Strong' | 'Improving' | 'Needs Gentle Support';
}

export interface UnifiedPersonalGrowthReport {
  userId: string;
  studentName: string;
  generatedAt: string;
  consentActive: boolean;
  summaryMetrics: {
    gamesPlayed: number;
    avgGameAccuracyPct: number;
    avgGoalCompletionPct: number;
    studyTasksCompletedPct: number;
    latestStressScore: number | null;
    activeHabitStreakDays: number;
  };
  insights: PersonalGrowthInsight[];
  ethicalGovernanceNote: string;
}

export interface ManagementRolePermissions {
  roleKey:
    | 'super_admin'
    | 'counselling_manager'
    | 'counsellor'
    | 'student_programme_manager'
    | 'academic_content_manager'
    | 'game_manager'
    | 'accounts_manager'
    | 'support_executive';
  label: string;
  canConfigurePricingAndServices: boolean;
  canAllocateCounsellors: boolean;
  canAccessAssignedClinicalNotes: boolean;
  canManageN3cAndHabitTemplates: boolean;
  canManageStudentHubAndGames: boolean;
  canViewRevenueAndSubscriptions: boolean;
  canHandleEnquiriesAndSupport: boolean;
}
