import test from 'node:test';
import assert from 'node:assert/strict';
import type { StudentRecord, TimetableSlot, VisParsedReportProfile } from '../types';
import type { WorkspaceData, WorkspaceTab } from '../types/workspace';
import { buildUnifiedWorkspaceAlerts } from './alertsCenterEngine.ts';
import { buildRoleOptimizedTodos } from './roleTodoEngine.ts';
import {
  autoPlaceUnscheduledLessons,
  getTimetablePeriodColumnsForSchool,
  unscheduleAllUnlockedSlots,
} from './smartTimetableMasterEngine.ts';
import { buildAutoSeatingPlan, swapSeatsInPlan } from './classSeatingPlanEngine.ts';
import {
  computeBoardReadinessMetrics,
  createInitialBoardPreboardPlan,
} from './boardPreboardPlanEngine.ts';
import {
  VIS_ADMISSION_LEADS,
  VIS_FEES,
  VIS_HOME_VISITS,
  VIS_PARENT_COMPLAINTS,
} from '../../server/visSeedData.ts';

test('VIS seed data contains zero fabricated Jhajjar dummy leads, complaints, visits, or legacy fee rows', () => {
  assert.equal(VIS_ADMISSION_LEADS.length, 0);
  assert.equal(VIS_HOME_VISITS.length, 0);
  assert.equal(VIS_PARENT_COMPLAINTS.length, 0);
  assert.equal(VIS_FEES.length, 0);
});

test('Alerts Center strictly scopes teacher alerts to her Class Teacher homeroom and taught classes only', () => {
  const mockData = {
    user: {
      id: 'usr-teach-1',
      name: 'Anita Sharma',
      email: 'anita@viratschool.com',
      role: 'teacher',
      schoolId: 'school-vis-jjr',
      designation: 'TGT Science',
      classTeacherOf: '6-A',
    },
    activeSchool: { id: 'school-vis-jjr', code: 'VIS', name: 'Virat International School', board: 'HBSE' },
    students: [
      { id: 's-6a', classSection: '6-A', name: 'Abhiraj', attendancePct: 90 } as StudentRecord,
      { id: 's-9a', classSection: '9-A', name: 'Mohit', attendancePct: 88 } as StudentRecord,
      { id: 's-12a', classSection: '12-Arts', name: 'Chirag', attendancePct: 85 } as StudentRecord,
    ],
    timetable: [
      { id: 't1', schoolId: 'school-vis-jjr', day: 'Monday', period: 1, timeRange: '08:50-09:30', classSection: '9-A', subject: 'Science', teacherName: 'Anita Sharma' },
    ],
    absenceTargetRiskAlerts: [
      { id: 'r1', studentId: 's-6a', studentName: 'Abhiraj', classSection: '6-A', riskLevel: 'At Risk', attendancePct: 78, absencesLast30Days: 4, managementMessage: '6-A alert', parentMessage: 'p', status: 'Open', triggeredAt: '2026-11-28' },
      { id: 'r2', studentId: 's-12a', studentName: 'Chirag', classSection: '12-Arts', riskLevel: 'Critical Risk', attendancePct: 60, absencesLast30Days: 9, managementMessage: '12-Arts unrelated alert', parentMessage: 'p', status: 'Open', triggeredAt: '2026-11-28' },
    ],
    notebookNotifications: [
      { id: 'n1', studentId: 's-9a', studentName: 'Mohit', classSection: '9-A', subject: 'Science', chapter: 'Ch 4', notebookStatus: 'Incomplete', status: 'Open', messageEn: 'Sci nb', date: '2026-11-28' },
      { id: 'n2', studentId: 's-9a', studentName: 'Mohit', classSection: '9-A', subject: 'Hindi', chapter: 'Ch 2', notebookStatus: 'Incomplete', status: 'Open', messageEn: 'Hindi nb (not taught)', date: '2026-11-28' },
      { id: 'n3', studentId: 's-12a', studentName: 'Chirag', classSection: '12-Arts', subject: 'History', chapter: 'Ch 1', notebookStatus: 'Incomplete', status: 'Open', messageEn: '12-Arts nb', date: '2026-11-28' },
    ],
  } as unknown as WorkspaceData;

  const allowed = new Set<WorkspaceTab>(['students', 'notebook', 'academic_calendar', 'campus_gate']);
  const alerts = buildUnifiedWorkspaceAlerts({ data: mockData, allowedTabIds: allowed });
  const ids = alerts.map((a) => a.id);

  assert.ok(ids.includes('absence-risk:r1'), 'Class Teacher must see her 6-A homeroom alert');
  assert.ok(!ids.includes('absence-risk:r2'), 'Teacher must NOT see unrelated 12-Arts alert');
  assert.ok(ids.includes('notebook-notif:n1'), 'Teacher must see 9-A Science alert (taught subject)');
  assert.ok(!ids.includes('notebook-notif:n2'), 'Teacher must NOT see 9-A Hindi alert (different subject)');
  assert.ok(!ids.includes('notebook-notif:n3'), 'Teacher must NOT see 12-Arts notebook alert');
});

test('Timetable Unscheduled Pool staging + Two-Stage Auto-Generate allocates lessons clash-free on 7×40m VIS grid', () => {
  const visCols = getTimetablePeriodColumnsForSchool('school-vis-jjr');
  const teachingCols = visCols.filter((c) => typeof c.periodNumber === 'number');
  assert.equal(teachingCols.length, 7);
  assert.equal(teachingCols[0].timeRange, '08:50–09:30');

  const initialSlots: TimetableSlot[] = [
    { id: 's1', schoolId: 'school-vis-jjr', day: 'Monday', period: 1, timeRange: '08:50–09:30', classSection: '10-A', subject: 'Maths', teacherName: 'Praveen', room: 'R10' },
    { id: 's2', schoolId: 'school-vis-jjr', day: 'Tuesday', period: 1, timeRange: '08:50–09:30', classSection: '10-A', subject: 'Maths', teacherName: 'Praveen', room: 'R10' },
    { id: 's3', schoolId: 'school-vis-jjr', day: 'Monday', period: 2, timeRange: '09:30–10:10', classSection: '10-A', subject: 'Science', teacherName: 'Pooja', room: 'R10' },
  ];

  const staged = unscheduleAllUnlockedSlots({
    slots: initialSlots,
    existingUnscheduled: [],
    lockedSlotIds: ['s1'], // Keep s1 locked
  });
  assert.equal(staged.remainingSlots.length, 1);
  assert.equal(staged.movedCount, 2);
  assert.equal(staged.nextUnscheduled.length, 2);

  const generated = autoPlaceUnscheduledLessons({
    existingSlots: staged.remainingSlots,
    unscheduled: staged.nextUnscheduled,
    schoolId: 'school-vis-jjr',
  });
  assert.equal(generated.newlyPlacedCount, 2);
  assert.equal(generated.remainingUnscheduled.length, 0);
  assert.equal(generated.placedSlots.length, 3);
  assert.equal(generated.distributionInsights.sameDayRepeats, 0, 'Maths should be spread across separate days');
});

test('Visual Class Seating Plan prioritizes Reflective X-series DMIT learners in front rows and supports seat swapping', () => {
  const students: StudentRecord[] = [
    { id: 'stu-1', schoolId: 'school-vis-jjr', admissionNo: 'V1', rollNo: '01', name: 'Normal One', classSection: '6-A', house: 'Arjuna', guardianName: 'G1', guardianPhone: '1', udiseStudentId: 'u1', haryanaMisId: 'm1', attendancePct: 95, feeBalanceInr: 0, totalFeeAnnualInr: 20000, reportApprovalStatus: 'Approved', formulaVersion: 'v1', documents: [], responsibilities: [], achievements: [], confidentialCounsellorNote: '' },
    { id: 'stu-2', schoolId: 'school-vis-jjr', admissionNo: 'V2', rollNo: '02', name: 'Normal Two', classSection: '6-A', house: 'Arjuna', guardianName: 'G2', guardianPhone: '2', udiseStudentId: 'u2', haryanaMisId: 'm2', attendancePct: 94, feeBalanceInr: 0, totalFeeAnnualInr: 20000, reportApprovalStatus: 'Approved', formulaVersion: 'v1', documents: [], responsibilities: [], achievements: [], confidentialCounsellorNote: '' },
    { id: 'stu-x', schoolId: 'school-vis-jjr', admissionNo: 'V3', rollNo: '03', name: 'Reflective X Learner', classSection: '6-A', house: 'Arjuna', guardianName: 'G3', guardianPhone: '3', udiseStudentId: 'u3', haryanaMisId: 'm3', attendancePct: 92, feeBalanceInr: 0, totalFeeAnnualInr: 20000, reportApprovalStatus: 'Approved', formulaVersion: 'v1', documents: [], responsibilities: [], achievements: [], confidentialCounsellorNote: '', visReportFileId: 'rep-x' },
  ];

  const reports: Record<string, VisParsedReportProfile> = {
    'rep-x': {
      fileId: 'rep-x',
      reportSubjectName: 'Reflective X Learner',
      brainDominance: { leftPct: 50, rightPct: 50 },
      vak: { visualPct: 33, auditoryPct: 34, kinestheticPct: 33, dominantStyle: 'Auditory' },
      quotients: { iq: 25, eq: 25, aq: 25, cq: 25 },
      multipleIntelligences: { interpersonal: null, visualSpatial: null, bodilyKinesthetic: null, musical: null, intrapersonal: null, logicalMathematical: null, verbalLinguistic: null, naturalist: null },
      topIntelligences: [],
      brainLobes: { action: null, thinking: null, tactile: null, auditory: null, visual: null },
      personality: { primaryTrait: 'CAUTIOUS', secondaryTrait: 'STEADY', primaryBird: 'Owl', secondaryBird: 'Dove' },
      motiveThought: { motivePct: null, thoughtPct: null },
      leadership: { taskOrientedPct: null, relationshipOrientedPct: null },
      fingerprintProfile: {
        detectedPatterns: ['X1', 'X2.1'],
        hasExpandableXSeries: true,
        matchedXPatterns: ['X1', 'X2.1'],
        potentialBand: 'Expandable Potential',
        learnerArchetype: 'Reflective Learner',
        requiresOneOnOneFocus: true,
        respondsToGuidedPressure: true,
        coachingDirective: '1-on-1 focus with guided pressure',
      },
      advisorySummary: { studyTips: [], classroomSupport: [], suggestedCognitiveCategories: [], governanceNotice: '' },
      extractedAt: '2026-11-28',
      extractionSource: 'preparsed_bundle',
    },
  };

  const plan = buildAutoSeatingPlan({
    schoolId: 'school-vis-jjr',
    classSection: '6-A',
    students,
    visParsedReports: reports,
    strategy: 'brain_testing_dmit',
  });

  const xSeat = plan.seats.find((s) => s.studentId === 'stu-x');
  assert.ok(xSeat, 'Reflective X student must be seated');
  assert.equal(xSeat.row, 1, 'Reflective X learner must be prioritized in Row 1');

  const swapped = swapSeatsInPlan(plan, 'R1-C1-L', 'R1-C1-R', 'Teacher');
  assert.equal(swapped.seats.find((s) => s.seatKey === 'R1-C1-R')?.studentId, 'stu-x');
  assert.equal(swapped.strategy, 'custom_manual');
});

test('Class 10 & 12 Pre-Board Plan schedules 100% full-syllabus revision before Dec last week & Jan Pre-Boards', () => {
  const plan = createInitialBoardPreboardPlan('school-vis-jjr');
  assert.equal(plan.windows.length, 2);
  assert.equal(plan.windows[0].examStart, '2026-12-23');
  assert.equal(plan.windows[0].examEnd, '2026-12-31');
  assert.equal(plan.windows[1].examStart, '2027-01-18');
  assert.equal(plan.windows[1].examEnd, '2027-01-28');

  for (const cls of ['10-A', '12-Science', '12-Commerce', '12-Arts'] as const) {
    const clsTasks = plan.tasks.filter((t) => t.classSection === cls);
    assert.ok(clsTasks.length >= 6, `Expected syllabus tasks for ${cls}`);
    for (const t of clsTasks) {
      assert.ok(t.pb1TargetDate <= '2026-12-22', `${cls} PB1 revision must complete before Dec 23`);
      assert.ok(t.pb2TargetDate <= '2027-01-17', `${cls} PB2 revision must complete before Jan 18`);
    }
    const metrics = computeBoardReadinessMetrics(plan, cls);
    assert.equal(metrics.totalChapters, clsTasks.length);
  }

  // Verify Class 10 student receives Board Pre-Board item in daily To-Do list
  const studentTodos = buildRoleOptimizedTodos({
    user: { id: 'u-stu10', name: 'Ajay', role: 'student', schoolId: 'school-vis-jjr' },
    activeSchool: { id: 'school-vis-jjr', board: 'HBSE' },
    students: [{ id: 'stu-10', name: 'Ajay', classSection: '10-A', documents: [] }],
  } as unknown as WorkspaceData);
  assert.ok(studentTodos.some((t) => t.targetTab === 'board_preboard_plan'));
});
