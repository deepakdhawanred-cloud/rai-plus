export type StudyIqExamCategory =
  | 'Engineering'
  | 'Medical'
  | 'Defence'
  | 'Government & Civil Services'
  | 'University & Law'
  | 'Commerce & Professional'
  | 'School Entrance & Olympiads'
  | 'Board & School Academics'
  | 'General Daily Routine';

export type StudyIqPreparationLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type StudyIqStudyMode = 'Coaching + Self-Study' | 'Self-Study Only';

export type StudyIqTaskStatus = 'Pending' | 'Completed' | 'Partially Completed' | 'Missed';

export type StudyIqTier = 'free' | 'premium';

export type StudyIqDifficulty = 'Foundation' | 'Moderate' | 'High-Yield' | 'Advanced';

export type StudyIqAdaptiveScenario =
  | 'early_achievement'
  | 'declining_mock'
  | 'growing_backlog'
  | 'low_accuracy'
  | 'low_speed'
  | 'forgotten_revision'
  | 'missed_tasks'
  | 'consistent_improvement';

export interface StudyIqChapterSpec {
  id: string;
  name: string;
  difficulty: StudyIqDifficulty;
  weightagePct: number;
  estimatedHours: number;
  highYield?: boolean;
}

export interface StudyIqSubjectSpec {
  id: string;
  name: string;
  weightagePct: number;
  recommendedDailySharePct: number;
  focusStyle: string;
  chapters: StudyIqChapterSpec[];
}

export interface StudyIqExamConfig {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: StudyIqExamCategory;
  examYear: number;
  officialAuthority: string;
  syllabusVersion: string;
  examDate: string; // YYYY-MM-DD (next official/expected date)
  maxScore: number;
  scoreUnit: string; // e.g., 'Marks', 'Percentile', 'Percentage', 'Readiness Score'
  tagline: string;
  seoDescription: string;
  planningPriorities: string[];
  hasPhysicalSsbTrack?: boolean;
  isGeneralRoutine?: boolean;
  supportsRankGoal?: boolean;
  active: boolean;
  subjects: StudyIqSubjectSpec[];
  updatedAt: string;
}

export interface StudyIqStudentInput {
  studentName: string;
  classOrStage: string;
  examId: string;
  examSlug?: string;
  targetYear: number;
  studentDefinedTargetScore: number;
  targetRankOrGoal: string;
  currentPreparationLevel: StudyIqPreparationLevel;
  lastMockScore: number | null;
  dailyAvailableHours: number;
  schoolOrCoachingStart: string; // HH:MM
  schoolOrCoachingEnd: string; // HH:MM
  hasSchoolOrCoaching: boolean;
  studyMode: StudyIqStudyMode;
  weakSubjects: string[];
  strongSubjects: string[];
  backlogChapters: string[];
  sleepStart: string; // HH:MM
  sleepEnd: string; // HH:MM
  weeklyHolidays: string[]; // e.g., ['Sunday']
  preferredStudySlot: 'Early Morning' | 'Afternoon' | 'Evening' | 'Late Night' | 'Balanced';
  use1471530Revision: boolean;
  // Optional NDA-specific preferences
  ndaPhysicalFitnessMinutes?: number;
  ndaSsbMinutes?: number;
  // Optional General Routine subjects
  customGeneralSubjects?: string[];
  // Optional student metadata (only collected when saving/registering)
  city?: string;
}

export interface StudyIqAnnualPhase {
  phaseIndex: number;
  title: string;
  startDate: string;
  endDate: string;
  weeksCount: number;
  primaryGoal: string;
  keyDeliverables: string[];
  mockFrequency: string;
}

export interface StudyIqMonthlyTarget {
  monthLabel: string;
  focusTheme: string;
  targetChaptersCount: number;
  practiceQuestionsTarget: number;
  mockTestsTarget: number;
  aiEstimatedScoreCheckpoint: number;
  subjectFocus: string[];
}

export interface StudyIqWeeklyChapterGoal {
  weekNumber: number;
  weekLabel: string;
  chapters: Array<{
    subject: string;
    chapter: string;
    difficulty: StudyIqDifficulty;
    priority: 'Critical' | 'High' | 'Standard';
    estimatedHours: number;
  }>;
  practiceQuestionsTarget: number;
  revisionFocus: string;
  weeklyTestGoal: string;
}

export interface StudyIqDailyTimeBlock {
  id: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  category:
    | 'Study'
    | 'Revision'
    | 'Practice'
    | 'Backlog'
    | 'Break'
    | 'School/Coaching'
    | 'Sleep'
    | 'NDA Physical'
    | 'NDA SSB'
    | 'Homework';
  subject: string;
  title: string;
  guidance: string;
  priority: 'High' | 'Medium' | 'Restorative';
}

export interface StudyIqSubjectStrategy {
  subject: string;
  status: 'Weak' | 'Strong' | 'Balanced';
  weeklyHours: number;
  dailyQuestionsTarget: number;
  priorityChapters: string[];
  strategySummary: string;
}

export interface StudyIqRevisionItem {
  id: string;
  subject: string;
  chapter: string;
  cycleType: '1-4-7-15-30' | 'Weekly-Spaced';
  day1: string;
  day4: string;
  day7: string;
  day15: string;
  day30: string;
  completedSteps: number[]; // e.g., [1, 4]
}

export interface StudyIqMockScheduleItem {
  id: string;
  label: string;
  scheduledDate: string;
  type: 'Sectional Test' | 'Part-Syllabus Mock' | 'Full-Length Mock' | 'School Unit Test';
  targetQuestions: number;
  durationMinutes: number;
  focusArea: string;
}

export interface StudyIqBacklogItem {
  id: string;
  subject: string;
  chapter: string;
  targetClearanceDate: string;
  weeklyMinutesAllocated: number;
  status: 'Queued' | 'In Progress' | 'Cleared';
}

export interface StudyIqNdaPhysicalSsbTrack {
  separateTrackNote: string;
  dailyPhysicalRoutine: Array<{
    slot: string;
    activity: string;
    durationMinutes: number;
    benchmarkGoal: string;
  }>;
  weeklySsbSchedule: Array<{
    day: string;
    module: 'OIR & PPDT' | 'WAT & TAT' | 'SRT & Self-Description' | 'GTO & Lecturette' | 'Interview & Current Affairs';
    durationMinutes: number;
    focus: string;
  }>;
  medicalAndDisciplineTips: string[];
}

export interface StudyIqTargetAchievementReport {
  currentBaseline: number;
  studentDefinedTarget: number;
  maxScore: number;
  scoreUnit: string;
  improvementGap: number;
  remainingDays: number;
  requiredGainPer30Days: number;
  feasibilityBand:
    | 'On Track — Maintain Momentum'
    | 'Achievable with Consistent Routine'
    | 'Ambitious — Structured Milestone Ramp';
  dailyPracticeQuestionsTarget: number;
  weeklyTestTarget: number;
  subjectRequirements: Array<{
    subject: string;
    currentEstimatedPct: number;
    targetContributionPct: number;
    gapPct: number;
    weeklyHoursAllocated: number;
    priorityAction: string;
  }>;
  aiEstimatedMilestones: Array<{
    label: string;
    targetDate: string;
    estimatedScore: number;
    evidenceBasis: string;
  }>;
  governanceDisclaimer: string;
}

export interface StudyIqDailyTask {
  id: string;
  date: string;
  subject: string;
  title: string;
  blockType: 'Study' | 'Revision' | 'Practice' | 'Backlog' | 'Homework' | 'NDA Physical' | 'NDA SSB';
  durationMinutes: number;
  status: StudyIqTaskStatus;
  rescheduledFromDate?: string;
  updatedAt: string;
}

export interface StudyIqMockAttempt {
  id: string;
  date: string;
  testName: string;
  score: number;
  maxScore: number;
  accuracyPct: number; // 0-100
  speedPct: number; // 0-100 (questions attempted vs target)
  weakTopics: string[];
  notes?: string;
}

export interface StudyIqAdaptiveAdjustment {
  id: string;
  triggeredAt: string;
  triggerSource: 'mock_test' | 'task_update' | 'backlog_update' | 'manual_replan' | 'syllabus_update';
  scenariosDetected: StudyIqAdaptiveScenario[];
  headline: string;
  actionsTaken: string[];
  dailyLoadGuardNote: string;
}

export interface StudyIqGeneratedPlan {
  id: string;
  ownerAccountId?: string | null;
  examId: string;
  examSlug: string;
  examName: string;
  examYear: number;
  syllabusVersion: string;
  isGeneralRoutine: boolean;
  generatedAt: string;
  updatedAt: string;
  input: StudyIqStudentInput;
  targetAchievement: StudyIqTargetAchievementReport;
  annualRoadmap: StudyIqAnnualPhase[];
  monthlyTargets: StudyIqMonthlyTarget[];
  weeklyPlan: StudyIqWeeklyChapterGoal[];
  dailyTimetable: StudyIqDailyTimeBlock[];
  subjectStrategies: StudyIqSubjectStrategy[];
  revisionSchedule: StudyIqRevisionItem[];
  mockTestSchedule: StudyIqMockScheduleItem[];
  backlogItems: StudyIqBacklogItem[];
  ndaPhysicalSsbTrack?: StudyIqNdaPhysicalSsbTrack;
  tasks: StudyIqDailyTask[];
  mockAttempts: StudyIqMockAttempt[];
  adaptiveHistory: StudyIqAdaptiveAdjustment[];
  aiRecommendations: string[];
  replanCountUsed: number;
  parentAccessEnabled: boolean;
  parentShareCode: string;
}

export interface StudyIqParentProgressView {
  planId: string;
  studentName: string;
  classOrStage: string;
  examName: string;
  examYear: number;
  generatedAt: string;
  updatedAt: string;
  dailyStudyHours: number;
  weeklyCompletionPct: number;
  tasksSummary: {
    total: number;
    completed: number;
    partiallyCompleted: number;
    missed: number;
    pending: number;
  };
  dailyRoutinePreview: StudyIqDailyTimeBlock[];
  recentMockTests: StudyIqMockAttempt[];
  upcomingMilestones: StudyIqTargetAchievementReport['aiEstimatedMilestones'];
  targetSummary: {
    currentBaseline: number;
    studentDefinedTarget: number;
    maxScore: number;
    scoreUnit: string;
    remainingDays: number;
    governanceDisclaimer: string;
  };
  parentGuidance: string[];
}

export interface StudyIqAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  classOrStage: string;
  city: string;
  tier: StudyIqTier;
  isUnder18: boolean;
  parentEmailOrPhone?: string;
  consentAcceptedAt: string;
  parentConsentConfirmed: boolean;
  createdAt: string;
  lastLoginAt: string;
}

export interface StudyIqLeadRecord {
  id: string;
  dedupeKey: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  examId: string;
  examName: string;
  targetYear: number;
  intent: 'Study Plan Registration' | 'Premium Upgrade Enquiry' | 'Counselling Request' | 'School Partnership';
  consentAccepted: boolean;
  parentConsentConfirmed: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyIqAdminConfig {
  productName: string;
  tagline: string;
  freeTierLimits: {
    maxSavedPlans: number;
    maxAdaptiveReplansPerMonth: number;
    parentDashboardEnabled: boolean;
    advancedMockAnalyticsEnabled: boolean;
    customRemindersEnabled: boolean;
  };
  premiumTierLimits: {
    maxSavedPlans: number;
    maxAdaptiveReplansPerMonth: number; // -1 for unlimited
    parentDashboardEnabled: boolean;
    advancedMockAnalyticsEnabled: boolean;
    customRemindersEnabled: boolean;
  };
  premiumOfferLabel: string; // Configurable label — NEVER hardcoded price!
  premiumOfferSubtext: string;
  counsellingCtaLabel: string;
  promptVersion: string;
  aiPromptSystemInstructions: string;
  antiBurnoutMaxExtraMinutes: number;
  default1471530Enabled: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface StudyIqAnalyticsState {
  totalPlansGenerated: number;
  plansGeneratedByExam: Record<string, number>;
  lastGeneratedAt: string | null;
}

export interface StudyIqEntitlementCheck {
  tier: StudyIqTier;
  canCreateAnotherPlan: boolean;
  canRunAdaptiveReplan: boolean;
  remainingReplans: number | 'Unlimited';
  canUseParentDashboard: boolean;
  canUseAdvancedMockAnalytics: boolean;
  upgradeReason?: string;
}
