import type { UserRole } from '../types';

export type FinancialMonthKey =
  | 'April'
  | 'May'
  | 'June'
  | 'July'
  | 'August'
  | 'September'
  | 'October'
  | 'November'
  | 'December'
  | 'January'
  | 'February'
  | 'March';

export const FINANCIAL_YEAR_MONTHS: FinancialMonthKey[] = [
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'January',
  'February',
  'March',
];

export interface StaffClassAllocationRecord {
  id: string;
  schoolId: string;
  academicSession: string;
  staffId: string;
  staffName: string;
  classSection: string;
  subject: string;
  weeklyPeriods: number;
  isClassTeacher: boolean;
  houseAssigned?: string;
  examDuty?: string;
  clubResponsibility?: string;
  additionalResponsibilities?: string;
  active: boolean;
  assignedBy: string;
  assignedAt: string;
  reassignedAt?: string;
}

export interface StaffPromotionRecord {
  id: string;
  schoolId: string;
  staffId: string;
  staffName: string;
  previousDesignation: string;
  newDesignation: string;
  previousSalaryInr: number;
  newSalaryInr: number;
  effectiveDate: string;
  appraisalRating: number; // 1–5
  serviceYears: number;
  recommendationNote: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  initiatedBy: string;
  initiatedAt: string;
  decidedBy?: string;
  decidedAt?: string;
}

export interface StaffSalaryPaymentEntry {
  id: string;
  schoolId: string;
  staffId: string;
  staffName: string;
  financialYear: string; // e.g. 2026-27
  month: FinancialMonthKey;
  basicSalaryInr: number;
  hraAndAllowancesInr: number;
  incentivesInr: number;
  overtimeInr: number;
  advanceDeductionInr: number;
  loanDeductionInr: number;
  attendanceDeductionInr: number;
  lwpDeductionInr: number;
  otherDeductionsInr: number;
  netPayableInr: number;
  amountPaidInr: number;
  status: 'Paid' | 'Partially Paid' | 'Pending';
  paymentDate?: string;
  transactionRef?: string;
  verifiedBy?: string;
  createdAt: string;
}

export interface AdmissionTargetPlan {
  schoolId: string;
  academicSession: string;
  annualTarget: number;
  monthlyTargets: Record<FinancialMonthKey, number>;
  classTargets: Record<string, number>;
  routeTargets: Record<string, number>;
  /** Conversion ratios (auto-derived from historical data when available, else configurable) */
  enquiryToLeadRate: number; // e.g. 0.65
  leadToVisitRate: number; // e.g. 0.55
  visitToAdmissionRate: number; // e.g. 0.45
  costPerEnquiryInr: number; // e.g. 450
  maxStudentsPerSection: number; // e.g. 40
  updatedBy: string;
  updatedAt: string;
}

export interface RetentionInterventionTask {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  classSection: string;
  riskScore: number;
  riskCategory: 'Low Risk' | 'Moderate Risk' | 'High Risk' | 'Critical Risk';
  primaryReason: string;
  indicators: string[];
  recommendedIntervention: string;
  responsibleStaff: string;
  followUpDeadline: string;
  status: 'Open' | 'In Progress' | 'Retained' | 'Escalated' | 'Closed';
  outcomeNote?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScholarshipQuestion {
  id: string;
  type: 'MCQ' | 'Descriptive';
  subject: string;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  marks: number;
}

export interface ScholarshipSlab {
  label: string;
  minPercentage: number;
  scholarshipPct: number;
  fixedAmountInr?: number;
  renewalCondition: string;
}

export interface ScholarshipExam {
  id: string;
  schoolId: string;
  title: string;
  targetClasses: string[];
  category:
    | 'General Aptitude'
    | 'Mental Ability'
    | 'Mathematics'
    | 'Science'
    | 'English'
    | 'Reasoning'
    | 'Olympiad'
    | 'All-Subject Merit';
  examDate: string;
  durationMinutes: number;
  negativeMarkingPerWrong: number;
  randomizeQuestions: boolean;
  validitySession: string;
  status: 'Draft' | 'Open for Registration' | 'Live' | 'Completed';
  slabs: ScholarshipSlab[];
  questions: ScholarshipQuestion[];
  createdBy: string;
  createdAt: string;
}

export interface ScholarshipRegistration {
  id: string;
  schoolId: string;
  examId: string;
  studentName: string;
  classLevel: string;
  parentName: string;
  mobile: string;
  email?: string;
  currentSchoolName: string;
  isExternal: boolean;
  otpCode: string;
  otpVerified: boolean;
  /** Explicit consent required before syncing an external participant into Admission CRM */
  consentToAdmissionCrm: boolean;
  crmLeadId?: string;
  status: 'Registered' | 'Completed';
  registeredAt: string;
}

export interface ScholarshipAttempt {
  id: string;
  schoolId: string;
  examId: string;
  registrationId: string;
  studentName: string;
  classLevel: string;
  isExternal: boolean;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  rawScore: number;
  maxScore: number;
  percentage: number;
  scholarshipPctAwarded: number;
  scholarshipSlabLabel: string;
  certificateCode: string;
  submittedAt: string;
}

export type ContinuationStage =
  | 'Continuation intention not collected'
  | 'Parent contacted'
  | 'Continuation discussed'
  | 'Parent intends to continue'
  | 'Renewal documentation pending'
  | 'Fee or re-enrolment formalities pending'
  | 'Confirmed continuing'
  | 'Withdrawal requested'
  | 'Not continuing'
  | 'Unreachable / decision pending';

export const CONTINUATION_STAGES: ContinuationStage[] = [
  'Continuation intention not collected',
  'Parent contacted',
  'Continuation discussed',
  'Parent intends to continue',
  'Renewal documentation pending',
  'Fee or re-enrolment formalities pending',
  'Confirmed continuing',
  'Withdrawal requested',
  'Not continuing',
  'Unreachable / decision pending',
];

export interface StudentContinuationRecord {
  id: string;
  schoolId: string;
  academicSession: string;
  studentId: string;
  studentName: string;
  classSection: string;
  stage: ContinuationStage;
  renewalFormReceived: boolean;
  feeClearanceVerified: boolean;
  parentNotes?: string;
  confirmedAt?: string;
  confirmedBy?: string;
  updatedBy: string;
  updatedAt: string;
}

export interface AiRecommendationDecision {
  recommendationId: string;
  schoolId: string;
  status: 'Approved' | 'Rejected' | 'Deferred' | 'Assigned' | 'Dismissed';
  assignedTo?: string;
  decidedBy: string;
  decidedByRole: UserRole;
  decidedAt: string;
  note?: string;
}
