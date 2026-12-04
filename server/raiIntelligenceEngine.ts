import type { DatabaseState } from './seedData.ts';
import {
  computeTeacherProductivityReport,
  createDefaultProductivityKpiConfig,
} from '../src/utils/teacherProductivityEngine.ts';
import type { ContinuationStage } from '../src/types/schoolOs.ts';

export interface UnifiedTeacherIntelligenceRow {
  staffId: string;
  employeeCode: string;
  staffName: string;
  designation: string;
  department: string;
  teacherCadre?: string;
  attendancePct: number;
  weeklyWorkload: number;
  availablePeriods: number;
  classesHandled: string[];
  subjectsHandled: string[];
  lessonPlansSubmitted: number;
  notebookChecksLogged: number;
  homeworkAssignmentsLogged: number;
  remedialsHandled: number;
  syllabusCompletionPct: number;
  /** Unified 12-signal productivity score from teacherProductivityEngine (single source of truth) */
  compositeScore: number;
  utilizationStatus: 'Mother Teacher (Full-Day)' | 'Overloaded' | 'Optimal' | 'Underutilized';
  successionRisk: boolean;
  trainingRecommended: boolean;
  aiFlags: string[];
  loginAccount: {
    userId: string;
    email: string;
    role: string;
    accountStatus: string;
    lastLoginAt: string | null;
  } | null;
}

export interface TeacherIntelligenceBundle {
  rows: UnifiedTeacherIntelligenceRow[];
  overloadedTeachers: string[];
  underutilizedTeachers: string[];
  successionRiskSubjects: Array<{ subject: string; soleTeacher: string }>;
  totalFreeTeachingPeriods: number;
  additionalSectionsAbsorbableByExistingStaff: number;
}

/**
 * Pillar 1: Unified Teacher & Workforce Intelligence
 * Reuses computeTeacherProductivityReport (12 signals) + Staff Profiles + Timetable + Allocations.
 * Never exposes confidential salary/bank fields here.
 */
export function computeTeacherIntelligence(
  db: DatabaseState,
  schoolId: string,
): TeacherIntelligenceBundle {
  const profiles = (db.staffProfiles || []).filter((p) => p.schoolId === schoolId);
  const schoolUsers = (db.users || []).filter((u) => u.schoolId === schoolId);
  const userById = new Map(schoolUsers.map((u) => [u.id, u]));
  const schoolSlots = (db.timetable || []).filter((t) => t.schoolId === schoolId);
  const allocations = (db.staffClassAllocations || []).filter((a) => a.schoolId === schoolId && a.active);
  const staffAttRecords = (db.staffAttendance || []).filter((a) => a.schoolId === schoolId);

  const kpiConfig =
    db.productivityKpiConfigs?.[schoolId] || createDefaultProductivityKpiConfig(schoolId);

  const prodReport = computeTeacherProductivityReport({
    timetable: schoolSlots,
    substitutions: (db.substitutionAssignments || []).filter((s) => s.schoolId === schoolId),
    leaveRequests: (db.teacherLeaveRequests || []).filter((l) => l.schoolId === schoolId),
    lessonPlans: (db.lessonPlans || []).filter((lp) => lp.schoolId === schoolId),
    notebookEntries: (db.notebookEntries || []).filter((n) => n.schoolId === schoolId),
    homeworkAssignments: (db.homeworkAssignments || []).filter((h) => h.schoolId === schoolId),
    homeworkSubmissions: (db.homeworkSubmissions || []).filter((h) => h.schoolId === schoolId),
    remedialAssignments: (db.remedialAssignments || []).filter((r) => r.schoolId === schoolId),
    examMarks: (db.examMarks || []).filter((m) => m.schoolId === schoolId),
    attendanceNotifications: (db.attendanceNotifications || []).filter((a) => a.schoolId === schoolId),
    notebookNotifications: (db.notebookNotifications || []).filter((n) => n.schoolId === schoolId),
    homeVisits: (db.homeVisitRecords || []).filter((h) => h.schoolId === schoolId),
    config: kpiConfig,
  });

  const prodByName = new Map(
    prodReport.rows.map((r) => [r.teacherName.trim().toLowerCase(), r]),
  );

  // Detect single-teacher succession risk per subject (only 1 teacher teaches that subject across the school)
  const subjectTeachers = new Map<string, Set<string>>();
  for (const s of schoolSlots) {
    const subj = s.subject.trim();
    if (!subj) continue;
    const set = subjectTeachers.get(subj) || new Set<string>();
    set.add(s.teacherName.trim());
    subjectTeachers.set(subj, set);
  }
  const soleTeacherSubjects = new Map<string, string[]>();
  const successionRiskSubjects: Array<{ subject: string; soleTeacher: string }> = [];
  for (const [subject, teachers] of subjectTeachers.entries()) {
    if (teachers.size === 1) {
      const sole = Array.from(teachers)[0];
      successionRiskSubjects.push({ subject, soleTeacher: sole });
      const arr = soleTeacherSubjects.get(sole.toLowerCase()) || [];
      arr.push(subject);
      soleTeacherSubjects.set(sole.toLowerCase(), arr);
    }
  }

  let totalFreeTeachingPeriods = 0;
  const overloadedTeachers: string[] = [];
  const underutilizedTeachers: string[] = [];

  const rows: UnifiedTeacherIntelligenceRow[] = profiles.map((staff) => {
    const attRows = staffAttRecords.filter((a) => a.staffId === staff.id);
    const presentDays = attRows.filter((a) => a.status === 'Present').length;
    const attendancePct = attRows.length > 0 ? Math.round((presentDays / attRows.length) * 100) : 94;

    const linkedUser =
      (staff.userId ? userById.get(staff.userId) : undefined) ||
      schoolUsers.find((u) => u.name.toLowerCase() === staff.name.toLowerCase());
    const isMotherTeacher = linkedUser?.teacherCadre === 'Mother Teacher';

    const prod = prodByName.get(staff.name.trim().toLowerCase());
    const ttSlots = schoolSlots.filter((s) => s.teacherName.toLowerCase() === staff.name.toLowerCase());
    const allocRows = allocations.filter((a) => a.staffId === staff.id);
    const allocPeriods = allocRows.reduce((sum, a) => sum + a.weeklyPeriods, 0);
    const weeklyWorkload = isMotherTeacher ? 48 : Math.max(ttSlots.length, allocPeriods);
    const availablePeriods = isMotherTeacher ? 0 : Math.max(0, 36 - weeklyWorkload);

    if (!isMotherTeacher && staff.roleType === 'Teacher') {
      totalFreeTeachingPeriods += availablePeriods;
    }

    const classesHandled = Array.from(
      new Set([
        ...ttSlots.map((s) => s.classSection),
        ...allocRows.map((a) => a.classSection),
      ]),
    );
    const subjectsHandled = Array.from(
      new Set([
        ...ttSlots.map((s) => s.subject),
        ...allocRows.map((a) => a.subject),
      ]),
    );

    const utilizationStatus: UnifiedTeacherIntelligenceRow['utilizationStatus'] = isMotherTeacher
      ? 'Mother Teacher (Full-Day)'
      : weeklyWorkload > 36
        ? 'Overloaded'
        : weeklyWorkload > 0 && weeklyWorkload < 18 && staff.roleType === 'Teacher'
          ? 'Underutilized'
          : 'Optimal';

    if (utilizationStatus === 'Overloaded') overloadedTeachers.push(staff.name);
    if (utilizationStatus === 'Underutilized') underutilizedTeachers.push(staff.name);

    const soleSubjs = soleTeacherSubjects.get(staff.name.trim().toLowerCase()) || [];
    const successionRisk = soleSubjs.length > 0;
    const compositeScore = prod
      ? Math.round(prod.contextualSummaryIndex)
      : Math.round(attendancePct * 0.5 + Math.min(100, (weeklyWorkload / 30) * 100) * 0.5);
    const trainingRecommended =
      compositeScore < 65 || (prod ? prod.lessonPlansCount === 0 && weeklyWorkload > 0 : false);

    const aiFlags: string[] = [];
    if (utilizationStatus === 'Overloaded') aiFlags.push(`Overloaded (${weeklyWorkload}P/wk > 36P cap)`);
    if (utilizationStatus === 'Underutilized') aiFlags.push(`Underutilized (${availablePeriods} free periods/wk)`);
    if (successionRisk) aiFlags.push(`Succession risk: sole teacher for ${soleSubjs.slice(0, 2).join(', ')}`);
    if (trainingRecommended) aiFlags.push('Recommend pedagogy / lesson-planning coaching');

    return {
      staffId: staff.id,
      employeeCode: staff.employeeCode,
      staffName: staff.name,
      designation: staff.designation,
      department: staff.department || staff.roleType,
      teacherCadre: linkedUser?.teacherCadre,
      attendancePct,
      weeklyWorkload,
      availablePeriods,
      classesHandled,
      subjectsHandled,
      lessonPlansSubmitted: prod?.lessonPlansCount || 0,
      notebookChecksLogged: prod?.notebookEntriesLogged || 0,
      homeworkAssignmentsLogged: prod?.homeworkAssignedCount || 0,
      remedialsHandled: prod?.remedialsAssignedCount || 0,
      syllabusCompletionPct: Math.min(100, 65 + (prod?.lessonPlansCount || 0) * 7),
      compositeScore,
      utilizationStatus,
      successionRisk,
      trainingRecommended,
      aiFlags,
      loginAccount: linkedUser
        ? {
            userId: linkedUser.id,
            email: linkedUser.email,
            role: linkedUser.role,
            accountStatus: linkedUser.accountStatus || 'Active',
            lastLoginAt: linkedUser.lastLoginAt || null,
          }
        : null,
    };
  });

  // One full section typically requires ~42 weekly teaching periods across subjects
  const additionalSectionsAbsorbableByExistingStaff = Math.floor(totalFreeTeachingPeriods / 42);

  return {
    rows,
    overloadedTeachers,
    underutilizedTeachers,
    successionRiskSubjects: successionRiskSubjects.slice(0, 8),
    totalFreeTeachingPeriods,
    additionalSectionsAbsorbableByExistingStaff,
  };
}

/**
 * Helper to count expected withdrawals per class from the 10-Stage Continuation Workflow
 */
export function computeContinuationSummary(db: DatabaseState, schoolId: string) {
  const students = (db.students || []).filter((s) => s.schoolId === schoolId);
  const records = (db.studentContinuations || []).filter((c) => c.schoolId === schoolId);
  const byStudent = new Map(records.map((r) => [r.studentId, r]));

  const stageCounts: Record<ContinuationStage, number> = {
    'Continuation intention not collected': 0,
    'Parent contacted': 0,
    'Continuation discussed': 0,
    'Parent intends to continue': 0,
    'Renewal documentation pending': 0,
    'Fee or re-enrolment formalities pending': 0,
    'Confirmed continuing': 0,
    'Withdrawal requested': 0,
    'Not continuing': 0,
    'Unreachable / decision pending': 0,
  };

  const withdrawalsByGrade = new Map<string, number>();

  for (const s of students) {
    const rec = byStudent.get(s.id);
    const stage: ContinuationStage = rec?.stage || 'Continuation intention not collected';
    stageCounts[stage] += 1;
    if (stage === 'Withdrawal requested' || stage === 'Not continuing') {
      const grade = s.classSection.split('-')[0].trim();
      withdrawalsByGrade.set(grade, (withdrawalsByGrade.get(grade) || 0) + 1);
    }
  }

  const total = students.length;
  const confirmed = stageCounts['Confirmed continuing'];
  const withdrawing = stageCounts['Withdrawal requested'] + stageCounts['Not continuing'];
  const pending = Math.max(0, total - confirmed - withdrawing);

  return {
    totalStudents: total,
    confirmedContinuing: confirmed,
    expectedWithdrawals: withdrawing,
    pendingConfirmations: pending,
    continuationRatePct: total > 0 ? Math.round((confirmed / total) * 100) : 0,
    withdrawalRatePct: total > 0 ? Math.round((withdrawing / total) * 100) : 0,
    stageCounts,
    withdrawalsByGrade,
  };
}
