export type MarksMasterCategory =
  | 'CT'
  | 'UT'
  | 'Semester'
  | 'Annual'
  | 'Internal'
  | 'Custom';

export type MarkEntryStatus = 'numeric' | 'absent' | 'exempt' | 'na' | 'pending';

export type MarksheetWorkflowStatus =
  | 'Not Entered'
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Published'
  | 'Reopened for Correction';

export interface GradeBandRule {
  grade: string;
  minPct: number;
  maxPct: number;
  gradePoint: number;
  remark: string;
  pass: boolean;
}

export interface AssessmentDefinition {
  id: string;
  schoolId: string;
  academicSession: string;
  category: MarksMasterCategory;
  code: string;
  name: string;
  term: string;
  maxMarks: number;
  passingMarks: number;
  allowNegativeMarks: boolean;
  minNegativeMarks?: number;
  weightagePct: number;
  applicableClasses: string[];
  applicableSubjects: string[];
  examDate: string;
  active: boolean;
  createdBy: string;
  createdAt: string;
}

export interface ExamWeightageScheme {
  id: string;
  schoolId: string;
  academicSession: string;
  name: string;
  board: string;
  applicableClasses: string[];
  weights: Record<MarksMasterCategory, number>;
  passingOverallPct: number;
  passingSubjectPct: number;
  gradeScale: GradeBandRule[];
  approvedBy?: string;
  approvedAt?: string;
  isDefault: boolean;
}

export interface MarksheetVersionSnapshot {
  version: number;
  status: MarksheetWorkflowStatus;
  savedAt: string;
  savedBy: string;
  reason?: string;
  entriesCount: number;
  avgPct: number | null;
}

export interface ClassMarksheetRecord {
  id: string;
  schoolId: string;
  academicSession: string;
  classSection: string;
  subject: string;
  assessmentId: string;
  assessmentName: string;
  category: MarksMasterCategory;
  teacherId: string;
  teacherName: string;
  maxMarks: number;
  passingMarks: number;
  status: MarksheetWorkflowStatus;
  submittedBy?: string;
  submittedAt?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  publishedBy?: string;
  publishedAt?: string;
  reopenReason?: string;
  reopenedBy?: string;
  reopenedAt?: string;
  version: number;
  versions: MarksheetVersionSnapshot[];
  updatedAt: string;
}

export interface MarkChangeAuditEntry {
  id: string;
  schoolId: string;
  markId: string;
  sheetId: string;
  studentId: string;
  studentName: string;
  assessmentId: string;
  assessmentName: string;
  subject: string;
  previousValue: string;
  newValue: string;
  changedBy: string;
  changedByRole: string;
  changedAt: string;
  reason: string;
  postApprovalChange: boolean;
}

export interface MarksMasterState {
  assessments: AssessmentDefinition[];
  schemes: ExamWeightageScheme[];
  sheets: ClassMarksheetRecord[];
  changeLogs: MarkChangeAuditEntry[];
}

export type ReportCardFormatType =
  | 'ct'
  | 'ut'
  | 'semester_1'
  | 'semester_2'
  | 'annual'
  | 'consolidated_annual';
