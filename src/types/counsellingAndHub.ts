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

export interface TrialIdentityRecord {
  id: string;
  normalizedEmail: string;
  normalizedMobile: string;
  firstUserId: string;
  trialProductId: string;
  trialStartedAt: string;
  trialExpiresAt: string;
}

export interface HubNotificationRecord {
  id: string;
  userId: string;
  category: 'trial_activated' | 'trial_expiring' | 'trial_expired' | 'payment_submitted' | 'payment_approved' | 'payment_rejected' | 'refund_status';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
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
  validUntilIso?: string;
  durationDays?: number;
  activatedByCooId?: string;
  activatedByCooName?: string;
  activatedAt?: string;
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

// ---------------- 4-DIMENSIONAL N3C RELATIONSHIP COUNSELLING MODEL (SSLD-ALIGNED) ----------------

export type N3cDimensionKey = 'needs' | 'circumstances' | 'characteristics' | 'capacity';

export type N3cAssessmentMode = 'individual' | 'couple' | 'professional_assisted';

export type N3cRelationshipServiceType =
  | 'Individual Relationship Counselling'
  | 'Couple Counselling'
  | 'Pre-Marital Counselling'
  | 'Married-Life Counselling'
  | 'Family Relationship Counselling'
  | 'Communication Improvement'
  | 'Conflict Resolution';

/** Dimension 1 (N): NEEDS — What each person expects and requires from the relationship (1–5 importance / intensity) */
export interface N3cNeedsProfile {
  emotionalNeeds: number; // Love, affection, reassurance, appreciation
  securityNeeds: number; // Trust, stability, commitment and safety
  communicationNeeds: number; // Listening, sharing, openness
  personalSpace: number; // Independence, privacy and freedom
  practicalNeeds: number; // Financial support, responsibilities and cooperation
  intimacyNeeds: number; // Emotional and physical closeness
  recognition: number; // Respect, appreciation and acknowledgement
  futureExpectations: number; // Marriage, children, lifestyle and shared goals
  topUnmetNeedsText?: string;
}

/** Dimension 2 (C): CIRCUMSTANCES — External conditions surrounding the relationship (1–5 pressure / impact) */
export interface N3cCircumstancesProfile {
  familyInterference: number; // Family environment, expectations and interference
  financialStress: number; // Income, debt, financial responsibilities
  workPressure: number; // Professional life, job/business hours
  socialExpectations: number; // Culture, friends and social expectations
  distanceOrTimeGap: number; // Living arrangements: joint/nuclear family, distance
  healthOrCaregivingLoad: number; // Physical and emotional health / caregiving load
  lifeTransitions?: number; // Marriage, parenthood, relocation (1–5)
  externalStressors?: number; // Unexpected conflicts and external situations (1–5)
  livingArrangementType?: 'Nuclear' | 'Joint Family' | 'Long Distance' | 'Living Independently' | 'Other';
  lifeStageNotes: string;
}

/** Dimension 3 (C): CHARACTERISTICS — Personal traits, values, habits & behavioural tendencies */
export interface N3cDimensionScores {
  communicationStyle: 'Direct' | 'Passive' | 'Assertive' | 'Reflective' | 'Expressive' | 'Avoidant under Stress';
  attachmentPattern: 'Secure' | 'Anxious / Reassurance-Seeking' | 'Independent / Space-Seeking' | 'Mixed';
  coreValues: string[];
  temperament: string; // Calm, reactive, expressive, reserved
  personality?: 'Introverted' | 'Extroverted' | 'Ambivert' | 'Structured / Analytical' | 'Spontaneous / Intuitive';
  emotionalExpression?: 'Open & Expressive' | 'Measured & Reflective' | 'Reserved / Internalising' | 'Reactive under Pressure';
  conflictBehaviour?: 'Calm Compromise' | 'Direct Confrontation' | 'Withdrawal / Silence' | 'Appeasing / Avoiding';
  habitsSummary?: string; // Daily routines and lifestyle
  emotionalNeeds: string[]; // Legacy/summary tags for backward compatibility
  expectations: string; // Attitudes towards roles and responsibilities
}

/** Dimension 4 (C): CAPACITY — What each person is realistically able & willing to contribute (1–5) */
export interface N3cCapacityProfile {
  emotionalMaturity: number; // Emotional capacity / ability to regulate emotions
  empathy: number; // Ability to understand another person
  activeListening: number; // Communication capacity: listen & express needs
  adaptability?: number; // Ability to adjust to changing circumstances
  conflictResolution: number; // Ability to resolve disagreements constructively
  timeAvailability?: number; // Realistic time available for the relationship
  financialCapacity?: number; // Available financial resources / bandwidth
  patience: number; // Composure and patience
  responsibility: number; // Accountability & follow-through
  willingnessToChange: number; // Commitment capacity: willingness & ability to sustain effort
}

export interface N3cSafeguardingAssessment {
  feelsSafeInRelationship: boolean;
  coercionOrAbuseConcern: boolean;
  safetyNotes?: string;
  escalationTriggered: boolean;
}

export interface N3cFollowUpCheckpoint {
  id: string;
  scheduledDate: string;
  focusDimension: N3cDimensionKey | 'all_four';
  goalSummary: string;
  status: 'Scheduled' | 'Completed' | 'Rescheduled';
  counsellorNotes?: string;
}

export interface N3cQuestionItem {
  id: string;
  dimension: N3cDimensionKey;
  areaKey: string;
  areaLabel: string;
  prompt: string;
  reflectionHint: string;
  scaleType: 'likert_1_5' | 'choice' | 'reflection';
  versionId: string;
  orderIndex: number;
  active: boolean;
}

export interface N3cAssessmentVersion {
  id: string;
  code: string; // e.g., 'N3C-4D-v2.0'
  title: string;
  description: string;
  active: boolean;
  publishedAt: string;
  publishedBy: string;
}

export interface N3cInterpretationRulesConfig {
  id: string;
  versionId: string;
  highNeedThreshold: number; // default 4
  unmetNeedGapThreshold: number; // default 2
  highCircumstancePressureThreshold: number; // default 4
  lowCapacityThreshold: number; // default 3
  strongCapacityThreshold: number; // default 4
  /** Non-negotiable ethical locks */
  forbidCompatibilityPercentage: true;
  forbidClinicalDiagnosis: true;
  requireMutualConsentForPairing: true;
  autoEscalateSafeguardingConcerns: true;
  updatedAt: string;
  updatedBy: string;
}

export interface N3cIndividualAssessment {
  id: string;
  userId: string;
  personName: string;
  assessmentMode?: N3cAssessmentMode;
  assessmentVersionId?: string;
  relationshipContext:
    | 'Couple / Partner'
    | 'Pre-Marital / Planning Marriage'
    | 'Married Couple'
    | 'Parent & Child'
    | 'Family Members'
    | 'Individual Self-Understanding';
  preferredServiceType?: N3cRelationshipServiceType;
  pairInviteCode: string;
  pairedWithAssessmentId?: string;
  partnerComparisonConsent: boolean;
  partnerConsentWithdrawnAt?: string;
  needs?: N3cNeedsProfile;
  circumstances: N3cCircumstancesProfile;
  characteristics: N3cDimensionScores;
  capacity: N3cCapacityProfile;
  safeguarding?: N3cSafeguardingAssessment;
  assignedCounsellorId?: string | null;
  assignedCounsellorName?: string;
  counsellorObservations?: string;
  counsellorInterviewSummary?: string;
  counsellorInterventionPlan?: string;
  followUpSchedule?: N3cFollowUpCheckpoint[];
  createdAt: string;
  updatedAt: string;
}

export interface N3cPersonDimensionSummary {
  name: string;
  needsSummary: string;
  topNeeds: string[];
  needsAvg: number;
  circumstancesSummary: string;
  circumstancesPressureAvg: number;
  characteristicsSummary: string;
  capacitySummary: string;
  capacityAvg: number;
  topStrengths: string[];
}

export interface N3cRelationshipReport {
  reportId: string;
  generatedAt: string;
  frameworkAttribution: string;
  assessmentMode: N3cAssessmentMode;
  isPairedReport: boolean;
  mutualConsentVerified: boolean;
  safeguardingEscalation: {
    triggered: boolean;
    message: string;
    jointSessionPaused: boolean;
    helplines: Array<{ name: string; number: string }>;
  };
  /** Explicit attribution separating self-report, system observation, and counsellor conclusion */
  attributionLegend: {
    selfReported: string;
    systemGenerated: string;
    professionalConclusion: string;
  };
  individualA: N3cPersonDimensionSummary;
  individualB?: N3cPersonDimensionSummary;
  primaryFrictionSource:
    | 'External Circumstances (High Capacity Present)'
    | 'Unmet or Competing Relationship Needs'
    | 'Need vs Current Capacity Bandwidth Gap'
    | 'Characteristic & Communication Differences'
    | 'Capacity Building Needed (Empathy & Conflict Skills)'
    | 'Safeguarding Priority — Individual Safety First'
    | 'Balanced — Preventive Relationship Strengthening';
  /** 12 Signature Report Sections */
  needsComparison: {
    fulfilledNeeds: string[];
    unmetNeeds: string[];
    conflictingNeeds: string[];
    needVsCapacityInsight: string;
  };
  circumstantialPressures: string[];
  characteristicDifferences: string[];
  capacityAnalysis: {
    availableCapacities: string[];
    capacityGaps: string[];
    realisticLimitationsNote: string;
  };
  /** Legacy alias kept for full backward compatibility */
  capacityGaps: string[];
  sharedStrengths: string[];
  conflictTriggers: string[];
  mutualAdjustmentAreas: string[];
  communicationRecommendations: string[];
  counsellingRecommendations: string[];
  counsellorObservations: string;
  counsellorInterventionPlan?: string;
  thirtyDayImprovementPlan: Array<{
    week: string;
    focus: string;
    jointExercise: string;
    individualReflection: string;
  }>;
  followUpAssessmentSchedule: Array<{
    checkpoint: string;
    timeframe: string;
    reassessFocus: string;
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
