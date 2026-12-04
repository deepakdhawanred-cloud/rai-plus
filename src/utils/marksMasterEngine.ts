import type { ExamCategory, ExamMark, StudentRecord } from '../types';
import type {
  AssessmentDefinition,
  ClassMarksheetRecord,
  ExamWeightageScheme,
  GradeBandRule,
  MarkEntryStatus,
  MarksMasterCategory,
  MarksMasterState,
} from '../types/marksMaster';

export const DEFAULT_GRADE_SCALE: GradeBandRule[] = [
  { grade: 'A1', minPct: 91, maxPct: 100, gradePoint: 10, remark: 'Outstanding Mastery', pass: true },
  { grade: 'A2', minPct: 81, maxPct: 90.99, gradePoint: 9, remark: 'Excellent Performance', pass: true },
  { grade: 'B1', minPct: 71, maxPct: 80.99, gradePoint: 8, remark: 'Very Good Command', pass: true },
  { grade: 'B2', minPct: 61, maxPct: 70.99, gradePoint: 7, remark: 'Good Steady Progress', pass: true },
  { grade: 'C1', minPct: 51, maxPct: 60.99, gradePoint: 6, remark: 'Satisfactory Progress', pass: true },
  { grade: 'C2', minPct: 41, maxPct: 50.99, gradePoint: 5, remark: 'Developing Foundation', pass: true },
  { grade: 'D', minPct: 33, maxPct: 40.99, gradePoint: 4, remark: 'Needs Targeted Practice', pass: true },
  { grade: 'E', minPct: 0, maxPct: 32.99, gradePoint: 0, remark: 'Needs Remedial Support', pass: false },
];

export const DEFAULT_EXAM_WEIGHTS: Record<MarksMasterCategory, number> = {
  CT: 10,
  UT: 15,
  Semester: 25,
  Annual: 40,
  Internal: 10,
  Custom: 0,
};

export function mapMasterCategoryToLegacy(category: MarksMasterCategory): ExamCategory {
  if (category === 'CT') return 'Class Test';
  if (category === 'UT') return 'UT';
  return 'Semester Exam';
}

export function inferMasterCategory(mark: Pick<ExamMark, 'masterCategory' | 'examType' | 'examName'>): MarksMasterCategory {
  if (mark.masterCategory) return mark.masterCategory;
  const name = (mark.examName || '').toLowerCase();
  if (name.includes('internal') || name.includes('practical') || name.includes('project') || name.includes('notebook') || name.includes('oral')) {
    return 'Internal';
  }
  if (name.includes('annual') || name.includes('final exam')) return 'Annual';
  if (mark.examType === 'Class Test' || name.includes('class test') || /\bct[\s-]?\d/.test(name)) return 'CT';
  if (mark.examType === 'UT' || name.includes('unit test') || /\but[\s-]?\d/.test(name) || /\bpt[\s-]?\d/.test(name)) return 'UT';
  if (name.includes('semester') || name.includes('half-yearly') || name.includes('half yearly') || name.includes('mid-term')) return 'Semester';
  return 'Custom';
}

export function evaluateGrade(pct: number, gradeScale: GradeBandRule[] = DEFAULT_GRADE_SCALE): GradeBandRule {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  const sorted = [...gradeScale].sort((a, b) => b.minPct - a.minPct);
  for (const rule of sorted) {
    if (clamped >= rule.minPct) return rule;
  }
  return sorted[sorted.length - 1] || DEFAULT_GRADE_SCALE[DEFAULT_GRADE_SCALE.length - 1];
}

export function isMarkNumeric(mark: ExamMark): boolean {
  const status: MarkEntryStatus = mark.markStatus || 'numeric';
  return status === 'numeric' && Number.isFinite(mark.obtainedMarks) && mark.maxMarks > 0;
}

export function formatMarkDisplay(mark?: ExamMark | null): string {
  if (!mark) return '—';
  const status: MarkEntryStatus = mark.markStatus || 'numeric';
  if (status === 'absent') return 'AB';
  if (status === 'exempt') return 'EX';
  if (status === 'na') return 'N/A';
  if (status === 'pending') return 'Pending';
  return Number.isInteger(mark.obtainedMarks)
    ? String(mark.obtainedMarks)
    : mark.obtainedMarks.toFixed(1);
}

export function resolveSchemeForClass(
  schemes: ExamWeightageScheme[],
  classSection: string,
  academicSession: string,
): ExamWeightageScheme {
  const match =
    schemes.find(
      (s) =>
        s.academicSession === academicSession &&
        (s.applicableClasses.includes(classSection) ||
          s.applicableClasses.includes(classSection.split('-')[0]) ||
          s.applicableClasses.includes('ALL')),
    ) ||
    schemes.find((s) => s.isDefault) ||
    schemes[0];

  if (match) return match;

  return {
    id: 'default-scheme',
    schoolId: 'default',
    academicSession,
    name: 'Default Balanced Examination Scheme',
    board: 'CBSE',
    applicableClasses: ['ALL'],
    weights: { ...DEFAULT_EXAM_WEIGHTS },
    passingOverallPct: 33,
    passingSubjectPct: 33,
    gradeScale: DEFAULT_GRADE_SCALE,
    isDefault: true,
  };
}

export interface CategoryBreakdownSummary {
  category: MarksMasterCategory;
  count: number;
  rawObtained: number;
  rawMax: number;
  rawAvgPct: number | null;
  configuredWeightPct: number;
  weightedContribution: number | null;
}

export interface SubjectWeightedResult {
  subject: string;
  categories: Record<MarksMasterCategory, CategoryBreakdownSummary>;
  rawTotalObtained: number;
  rawTotalMax: number;
  rawOverallPct: number | null;
  weightedOverallPct: number | null;
  activeWeightSumPct: number;
  grade: GradeBandRule | null;
  resultStatus: 'Pass' | 'Fail' | 'Pending';
  marks: ExamMark[];
}

export interface StudentMasterResultSummary {
  student: StudentRecord;
  academicSession: string;
  scheme: ExamWeightageScheme;
  subjects: SubjectWeightedResult[];
  rawGrandObtained: number;
  rawGrandMax: number;
  rawGrandPct: number | null;
  weightedGrandPct: number | null;
  overallGrade: GradeBandRule | null;
  overallResult: 'Pass' | 'Fail' | 'Pending';
  failedSubjects: string[];
  absentCount: number;
  exemptCount: number;
}

const ALL_CATEGORIES: MarksMasterCategory[] = ['CT', 'UT', 'Semester', 'Annual', 'Internal', 'Custom'];

export function computeStudentMasterResult(params: {
  student: StudentRecord;
  examMarks: ExamMark[];
  schemes: ExamWeightageScheme[];
  academicSession: string;
  publishedOnly?: boolean;
}): StudentMasterResultSummary {
  const { student, examMarks, schemes, academicSession, publishedOnly = false } = params;
  const scheme = resolveSchemeForClass(schemes, student.classSection, academicSession);

  const studentMarks = examMarks.filter((m) => {
    if (m.studentId !== student.id) return false;
    if (academicSession && academicSession !== 'ALL' && m.academicSession && m.academicSession !== academicSession) {
      return false;
    }
    if (publishedOnly && m.publicationStatus === 'Unpublished') return false;
    return true;
  });

  let absentCount = 0;
  let exemptCount = 0;
  const bySubject = new Map<string, ExamMark[]>();

  for (const m of studentMarks) {
    if (m.markStatus === 'absent') absentCount++;
    if (m.markStatus === 'exempt') exemptCount++;
    const key = m.subject.trim();
    const list = bySubject.get(key) || [];
    list.push(m);
    bySubject.set(key, list);
  }

  const subjects: SubjectWeightedResult[] = Array.from(bySubject.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([subject, marks]) => {
      const categories = {} as Record<MarksMasterCategory, CategoryBreakdownSummary>;
      let weightedNumerator = 0;
      let activeWeightSumPct = 0;
      let rawTotalObtained = 0;
      let rawTotalMax = 0;

      for (const cat of ALL_CATEGORIES) {
        const catMarks = marks.filter((m) => inferMasterCategory(m) === cat && isMarkNumeric(m));
        const rawObt = catMarks.reduce((s, m) => s + m.obtainedMarks, 0);
        const rawMx = catMarks.reduce((s, m) => s + m.maxMarks, 0);
        const rawAvgPct = rawMx > 0 ? Number(((rawObt / rawMx) * 100).toFixed(2)) : null;
        const w = scheme.weights[cat] ?? 0;

        rawTotalObtained += rawObt;
        rawTotalMax += rawMx;

        let weightedContribution: number | null = null;
        if (rawAvgPct !== null && w > 0) {
          weightedContribution = Number(((rawAvgPct * w) / 100).toFixed(2));
          weightedNumerator += rawAvgPct * w;
          activeWeightSumPct += w;
        }

        categories[cat] = {
          category: cat,
          count: catMarks.length,
          rawObtained: Number(rawObt.toFixed(2)),
          rawMax: Number(rawMx.toFixed(2)),
          rawAvgPct,
          configuredWeightPct: w,
          weightedContribution,
        };
      }

      const rawOverallPct =
        rawTotalMax > 0 ? Number(((rawTotalObtained / rawTotalMax) * 100).toFixed(2)) : null;
      // Normalized weighted percentage across categories that have actual marks
      const weightedOverallPct =
        activeWeightSumPct > 0
          ? Number((weightedNumerator / activeWeightSumPct).toFixed(2))
          : rawOverallPct;

      const grade =
        weightedOverallPct !== null ? evaluateGrade(weightedOverallPct, scheme.gradeScale) : null;
      const resultStatus: 'Pass' | 'Fail' | 'Pending' =
        weightedOverallPct === null
          ? 'Pending'
          : weightedOverallPct >= scheme.passingSubjectPct && (grade?.pass ?? true)
            ? 'Pass'
            : 'Fail';

      return {
        subject,
        categories,
        rawTotalObtained: Number(rawTotalObtained.toFixed(2)),
        rawTotalMax: Number(rawTotalMax.toFixed(2)),
        rawOverallPct,
        weightedOverallPct,
        activeWeightSumPct,
        grade,
        resultStatus,
        marks,
      };
    });

  const gradedSubjects = subjects.filter((s) => s.weightedOverallPct !== null);
  const rawGrandObtained = Number(
    subjects.reduce((s, r) => s + r.rawTotalObtained, 0).toFixed(2),
  );
  const rawGrandMax = Number(subjects.reduce((s, r) => s + r.rawTotalMax, 0).toFixed(2));
  const rawGrandPct =
    rawGrandMax > 0 ? Number(((rawGrandObtained / rawGrandMax) * 100).toFixed(2)) : null;
  const weightedGrandPct =
    gradedSubjects.length > 0
      ? Number(
          (
            gradedSubjects.reduce((s, r) => s + (r.weightedOverallPct ?? 0), 0) /
            gradedSubjects.length
          ).toFixed(2),
        )
      : null;

  const failedSubjects = gradedSubjects
    .filter((s) => s.resultStatus === 'Fail')
    .map((s) => s.subject);
  const overallGrade =
    weightedGrandPct !== null ? evaluateGrade(weightedGrandPct, scheme.gradeScale) : null;
  const overallResult: 'Pass' | 'Fail' | 'Pending' =
    weightedGrandPct === null
      ? 'Pending'
      : failedSubjects.length === 0 && weightedGrandPct >= scheme.passingOverallPct
        ? 'Pass'
        : 'Fail';

  return {
    student,
    academicSession,
    scheme,
    subjects,
    rawGrandObtained,
    rawGrandMax,
    rawGrandPct,
    weightedGrandPct,
    overallGrade,
    overallResult,
    failedSubjects,
    absentCount,
    exemptCount,
  };
}

export interface SchoolAnalyticsSummary {
  totalStudents: number;
  totalClasses: number;
  totalSubjects: number;
  totalAssessments: number;
  totalMarksRecorded: number;
  completionPct: number;
  pendingSubmissions: number;
  pendingVerification: number;
  approvedSheets: number;
  publishedSheets: number;
  passCount: number;
  failCount: number;
  passPct: number;
  gradeDistribution: Array<{ grade: string; count: number; pct: number }>;
  toppers: Array<{
    studentId: string;
    studentName: string;
    classSection: string;
    weightedPct: number;
    rawPct: number;
    grade: string;
  }>;
  subjectDifficulty: Array<{
    subject: string;
    entries: number;
    avgPct: number;
    passPct: number;
    difficultyBand: 'High Mastery' | 'Balanced' | 'Challenging' | 'Critical Gap';
  }>;
  classComparison: Array<{
    classSection: string;
    studentCount: number;
    avgWeightedPct: number;
    passPct: number;
  }>;
  aiInsights: {
    deterioratingStudents: Array<{
      studentId: string;
      studentName: string;
      classSection: string;
      deltaPct: number;
      recommendation: string;
    }>;
    improvingStudents: Array<{
      studentId: string;
      studentName: string;
      classSection: string;
      deltaPct: number;
    }>;
    remedialCandidates: Array<{
      studentId: string;
      studentName: string;
      classSection: string;
      weakSubjects: string[];
      weightedPct: number;
    }>;
    advancedLearners: Array<{
      studentId: string;
      studentName: string;
      classSection: string;
      weightedPct: number;
    }>;
  };
}

export function buildSchoolAnalytics(params: {
  students: StudentRecord[];
  examMarks: ExamMark[];
  masterState: MarksMasterState;
  academicSession: string;
  classFilter?: string;
  subjectFilter?: string;
}): SchoolAnalyticsSummary {
  const { students, examMarks, masterState, academicSession, classFilter, subjectFilter } = params;

  const scopedStudents =
    classFilter && classFilter !== 'ALL'
      ? students.filter((s) => s.classSection === classFilter)
      : students;
  const scopedStudentIds = new Set(scopedStudents.map((s) => s.id));

  const scopedMarks = examMarks.filter((m) => {
    if (!scopedStudentIds.has(m.studentId)) return false;
    if (academicSession && academicSession !== 'ALL' && m.academicSession && m.academicSession !== academicSession) {
      return false;
    }
    if (subjectFilter && subjectFilter !== 'ALL' && m.subject !== subjectFilter) return false;
    return true;
  });

  const classes = new Set(scopedStudents.map((s) => s.classSection));
  const subjects = new Set(scopedMarks.map((m) => m.subject));
  const assessments = masterState.assessments.filter(
    (a) => !academicSession || academicSession === 'ALL' || a.academicSession === academicSession,
  );
  const sheets = masterState.sheets.filter(
    (s) =>
      (!academicSession || academicSession === 'ALL' || s.academicSession === academicSession) &&
      (!classFilter || classFilter === 'ALL' || s.classSection === classFilter) &&
      (!subjectFilter || subjectFilter === 'ALL' || s.subject === subjectFilter),
  );

  const results = scopedStudents.map((student) =>
    computeStudentMasterResult({
      student,
      examMarks: scopedMarks,
      schemes: masterState.schemes,
      academicSession,
    }),
  );

  const evaluated = results.filter((r) => r.weightedGrandPct !== null);
  const passCount = evaluated.filter((r) => r.overallResult === 'Pass').length;
  const failCount = evaluated.filter((r) => r.overallResult === 'Fail').length;
  const passPct = evaluated.length > 0 ? Math.round((passCount / evaluated.length) * 100) : 0;

  // Grade distribution
  const gradeCounts = new Map<string, number>();
  for (const r of evaluated) {
    const g = r.overallGrade?.grade || 'E';
    gradeCounts.set(g, (gradeCounts.get(g) || 0) + 1);
  }
  const gradeDistribution = DEFAULT_GRADE_SCALE.map((band) => {
    const count = gradeCounts.get(band.grade) || 0;
    return {
      grade: band.grade,
      count,
      pct: evaluated.length > 0 ? Math.round((count / evaluated.length) * 100) : 0,
    };
  });

  // Toppers
  const toppers = [...evaluated]
    .sort((a, b) => (b.weightedGrandPct ?? 0) - (a.weightedGrandPct ?? 0))
    .slice(0, 10)
    .map((r) => ({
      studentId: r.student.id,
      studentName: r.student.name,
      classSection: r.student.classSection,
      weightedPct: r.weightedGrandPct ?? 0,
      rawPct: r.rawGrandPct ?? 0,
      grade: r.overallGrade?.grade || '—',
    }));

  // Subject difficulty analysis
  const subjMap = new Map<string, { sumPct: number; count: number; pass: number }>();
  for (const m of scopedMarks) {
    if (!isMarkNumeric(m)) continue;
    const pct = (m.obtainedMarks / m.maxMarks) * 100;
    const cur = subjMap.get(m.subject) || { sumPct: 0, count: 0, pass: 0 };
    cur.sumPct += pct;
    cur.count += 1;
    if (pct >= 33) cur.pass += 1;
    subjMap.set(m.subject, cur);
  }
  const subjectDifficulty = Array.from(subjMap.entries())
    .map(([subject, stat]) => {
      const avgPct = Math.round(stat.sumPct / stat.count);
      const sPassPct = Math.round((stat.pass / stat.count) * 100);
      const difficultyBand: 'High Mastery' | 'Balanced' | 'Challenging' | 'Critical Gap' =
        avgPct >= 80
          ? 'High Mastery'
          : avgPct >= 65
            ? 'Balanced'
            : avgPct >= 50
              ? 'Challenging'
              : 'Critical Gap';
      return { subject, entries: stat.count, avgPct, passPct: sPassPct, difficultyBand };
    })
    .sort((a, b) => a.avgPct - b.avgPct);

  // Class comparison
  const classComparison = Array.from(classes)
    .sort()
    .map((cls) => {
      const clsResults = evaluated.filter((r) => r.student.classSection === cls);
      const avgWeightedPct =
        clsResults.length > 0
          ? Math.round(
              clsResults.reduce((s, r) => s + (r.weightedGrandPct ?? 0), 0) / clsResults.length,
            )
          : 0;
      const clsPass = clsResults.filter((r) => r.overallResult === 'Pass').length;
      return {
        classSection: cls,
        studentCount: scopedStudents.filter((s) => s.classSection === cls).length,
        avgWeightedPct,
        passPct: clsResults.length > 0 ? Math.round((clsPass / clsResults.length) * 100) : 0,
      };
    });

  // AI Academic Intelligence (clearly derived trend indicators, separate from raw marks)
  const deterioratingStudents: SchoolAnalyticsSummary['aiInsights']['deterioratingStudents'] = [];
  const improvingStudents: SchoolAnalyticsSummary['aiInsights']['improvingStudents'] = [];

  for (const stu of scopedStudents) {
    const stuNumeric = scopedMarks
      .filter((m) => m.studentId === stu.id && isMarkNumeric(m))
      .sort((a, b) => a.date.localeCompare(b.date));
    if (stuNumeric.length >= 2) {
      const mid = Math.floor(stuNumeric.length / 2);
      const earlyAvg =
        stuNumeric.slice(0, mid).reduce((s, m) => s + (m.obtainedMarks / m.maxMarks) * 100, 0) /
        mid;
      const recentAvg =
        stuNumeric.slice(mid).reduce((s, m) => s + (m.obtainedMarks / m.maxMarks) * 100, 0) /
        (stuNumeric.length - mid);
      const deltaPct = Math.round(recentAvg - earlyAvg);
      if (deltaPct <= -8) {
        deterioratingStudents.push({
          studentId: stu.id,
          studentName: stu.name,
          classSection: stu.classSection,
          deltaPct,
          recommendation: `Schedule 1-on-1 diagnostic review; recent assessments dropped by ${Math.abs(deltaPct)}%.`,
        });
      } else if (deltaPct >= 8) {
        improvingStudents.push({
          studentId: stu.id,
          studentName: stu.name,
          classSection: stu.classSection,
          deltaPct,
        });
      }
    }
  }

  const remedialCandidates = evaluated
    .filter((r) => (r.weightedGrandPct ?? 100) < 55 || r.failedSubjects.length > 0)
    .map((r) => ({
      studentId: r.student.id,
      studentName: r.student.name,
      classSection: r.student.classSection,
      weakSubjects:
        r.failedSubjects.length > 0
          ? r.failedSubjects
          : r.subjects
              .filter((s) => (s.weightedOverallPct ?? 100) < 55)
              .map((s) => s.subject),
      weightedPct: r.weightedGrandPct ?? 0,
    }))
    .slice(0, 12);

  const advancedLearners = evaluated
    .filter((r) => (r.weightedGrandPct ?? 0) >= 88)
    .sort((a, b) => (b.weightedGrandPct ?? 0) - (a.weightedGrandPct ?? 0))
    .slice(0, 12)
    .map((r) => ({
      studentId: r.student.id,
      studentName: r.student.name,
      classSection: r.student.classSection,
      weightedPct: r.weightedGrandPct ?? 0,
    }));

  const pendingSubmissions = sheets.filter(
    (s) => s.status === 'Not Entered' || s.status === 'Draft' || s.status === 'Reopened for Correction',
  ).length;
  const pendingVerification = sheets.filter(
    (s) => s.status === 'Submitted' || s.status === 'Under Review',
  ).length;
  const approvedSheets = sheets.filter((s) => s.status === 'Approved').length;
  const publishedSheets = sheets.filter((s) => s.status === 'Published').length;
  const expectedMarks = Math.max(1, scopedStudents.length * Math.max(1, subjects.size));
  const completionPct = Math.min(100, Math.round((scopedMarks.length / expectedMarks) * 100));

  return {
    totalStudents: scopedStudents.length,
    totalClasses: classes.size,
    totalSubjects: subjects.size,
    totalAssessments: assessments.length,
    totalMarksRecorded: scopedMarks.length,
    completionPct,
    pendingSubmissions,
    pendingVerification,
    approvedSheets,
    publishedSheets,
    passCount,
    failCount,
    passPct,
    gradeDistribution,
    toppers,
    subjectDifficulty,
    classComparison,
    aiInsights: {
      deterioratingStudents: deterioratingStudents.sort((a, b) => a.deltaPct - b.deltaPct).slice(0, 10),
      improvingStudents: improvingStudents.sort((a, b) => b.deltaPct - a.deltaPct).slice(0, 10),
      remedialCandidates,
      advancedLearners,
    },
  };
}

/** Parses pasted Excel/TSV/CSV marks (e.g. "101\t38.5\tGood" or "Aarav,AB") */
export function parseMarkCellValue(
  raw: string,
  maxMarks: number,
  allowNegative: boolean,
  minNegative = 0,
): {
  status: MarkEntryStatus;
  obtainedMarks: number;
  error?: string;
} {
  const trimmed = (raw ?? '').trim().toUpperCase();
  if (!trimmed || trimmed === '-' || trimmed === 'PENDING') {
    return { status: 'pending', obtainedMarks: 0 };
  }
  if (trimmed === 'AB' || trimmed === 'ABSENT') {
    return { status: 'absent', obtainedMarks: 0 };
  }
  if (trimmed === 'EX' || trimmed === 'EXEMPT') {
    return { status: 'exempt', obtainedMarks: 0 };
  }
  if (trimmed === 'NA' || trimmed === 'N/A') {
    return { status: 'na', obtainedMarks: 0 };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { status: 'pending', obtainedMarks: 0, error: `Invalid mark "${raw}"` };
  }
  if (num > maxMarks) {
    return {
      status: 'numeric',
      obtainedMarks: num,
      error: `Exceeds max marks (${maxMarks})`,
    };
  }
  if (num < 0 && !allowNegative) {
    return {
      status: 'numeric',
      obtainedMarks: num,
      error: 'Negative marks not enabled for this assessment',
    };
  }
  if (allowNegative && num < minNegative) {
    return {
      status: 'numeric',
      obtainedMarks: num,
      error: `Below configured minimum (${minNegative})`,
    };
  }
  return { status: 'numeric', obtainedMarks: Number(num.toFixed(2)) };
}
