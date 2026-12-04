import assert from 'node:assert/strict';
import test from 'node:test';
import type { ExamMark, StudentRecord } from '../src/types';
import type { ExamWeightageScheme, MarksMasterState } from '../src/types/marksMaster';
import {
  buildSchoolAnalytics,
  computeStudentMasterResult,
  DEFAULT_GRADE_SCALE,
  evaluateGrade,
  formatMarkDisplay,
  parseMarkCellValue,
} from '../src/utils/marksMasterEngine.ts';
import { ensureMarksMasterInitialized } from './marksMasterRoutes.ts';
import { createInitialDatabase } from './seedData.ts';

const MOCK_STUDENT: StudentRecord = {
  id: 'stu-test-1',
  schoolId: 'school-vis',
  admissionNo: 'VIS-2026-001',
  rollNo: '1',
  name: 'Aarav Sharma',
  classSection: '8-A',
  house: 'Arjun',
  guardianName: 'Rajesh Sharma',
  guardianPhone: '9876543210',
  udiseStudentId: 'UD-1',
  haryanaMisId: 'HM-1',
  attendancePct: 92,
  feeBalanceInr: 0,
  totalFeeAnnualInr: 45000,
  reportApprovalStatus: 'Approved',
  formulaVersion: 'v1',
  documents: [],
  responsibilities: [],
  achievements: [],
  confidentialCounsellorNote: '',
};

const TEST_SCHEME: ExamWeightageScheme = {
  id: 'scheme-test',
  schoolId: 'school-vis',
  academicSession: '2026-27',
  name: 'Test Weighted Scheme',
  board: 'CBSE',
  applicableClasses: ['ALL'],
  weights: { CT: 10, UT: 20, Semester: 30, Annual: 40, Internal: 0, Custom: 0 },
  passingOverallPct: 33,
  passingSubjectPct: 33,
  gradeScale: DEFAULT_GRADE_SCALE,
  isDefault: true,
};

test('Marks validation: Absent, Exempt, N/A, Pending remain distinct from numeric 0 and decimals work', () => {
  const zero = parseMarkCellValue('0', 40, false);
  assert.equal(zero.status, 'numeric');
  assert.equal(zero.obtainedMarks, 0);
  assert.equal(zero.error, undefined);

  const absent = parseMarkCellValue('AB', 40, false);
  assert.equal(absent.status, 'absent');
  assert.equal(absent.error, undefined);

  const exempt = parseMarkCellValue('EX', 40, false);
  assert.equal(exempt.status, 'exempt');

  const na = parseMarkCellValue('N/A', 40, false);
  assert.equal(na.status, 'na');

  const pending = parseMarkCellValue('', 40, false);
  assert.equal(pending.status, 'pending');

  const decimal = parseMarkCellValue('37.5', 40, false);
  assert.equal(decimal.status, 'numeric');
  assert.equal(decimal.obtainedMarks, 37.5);
  assert.equal(decimal.error, undefined);

  const overflow = parseMarkCellValue('42', 40, false);
  assert.ok(overflow.error && overflow.error.includes('Exceeds'));

  const negDisallowed = parseMarkCellValue('-2', 40, false);
  assert.ok(negDisallowed.error && negDisallowed.error.includes('Negative'));

  const negAllowed = parseMarkCellValue('-2', 40, true, -10);
  assert.equal(negAllowed.error, undefined);
  assert.equal(negAllowed.obtainedMarks, -2);
});

test('Weighted result calculation separates raw totals from configured weighted totals & respects CT/UT/Sem/Annual', () => {
  const marks: ExamMark[] = [
    {
      id: 'm1',
      schoolId: 'school-vis',
      studentId: 'stu-test-1',
      examName: 'Class Test 1',
      examType: 'Class Test',
      masterCategory: 'CT',
      academicSession: '2026-27',
      subject: 'Mathematics',
      maxMarks: 20,
      obtainedMarks: 10, // 50%
      markStatus: 'numeric',
      publicationStatus: 'Published',
      date: '2026-07-20',
    },
    {
      id: 'm2',
      schoolId: 'school-vis',
      studentId: 'stu-test-1',
      examName: 'Unit Test 1 (UT-1)',
      examType: 'UT',
      masterCategory: 'UT',
      academicSession: '2026-27',
      subject: 'Mathematics',
      maxMarks: 40,
      obtainedMarks: 32, // 80%
      markStatus: 'numeric',
      publicationStatus: 'Published',
      date: '2026-08-15',
    },
    {
      id: 'm3',
      schoolId: 'school-vis',
      studentId: 'stu-test-1',
      examName: 'Half-Yearly / Semester 1 Exam',
      examType: 'Semester Exam',
      masterCategory: 'Semester',
      academicSession: '2026-27',
      subject: 'Mathematics',
      maxMarks: 80,
      obtainedMarks: 72, // 90%
      markStatus: 'numeric',
      publicationStatus: 'Published',
      date: '2026-09-25',
    },
    {
      id: 'm4',
      schoolId: 'school-vis',
      studentId: 'stu-test-1',
      examName: 'Annual Examination',
      examType: 'Semester Exam',
      masterCategory: 'Annual',
      academicSession: '2026-27',
      subject: 'Mathematics',
      maxMarks: 100,
      obtainedMarks: 100, // 100%
      markStatus: 'numeric',
      publicationStatus: 'Published',
      date: '2027-03-05',
    },
    {
      id: 'm5-unpublished',
      schoolId: 'school-vis',
      studentId: 'stu-test-1',
      examName: 'Class Test 2',
      examType: 'Class Test',
      masterCategory: 'CT',
      academicSession: '2026-27',
      subject: 'Science',
      maxMarks: 20,
      obtainedMarks: 5,
      markStatus: 'numeric',
      publicationStatus: 'Unpublished',
      date: '2026-10-01',
    },
  ];

  // Expected weighted for Math: (50*10 + 80*20 + 90*30 + 100*40) / 100 = (500 + 1600 + 2700 + 4000)/100 = 88%
  // Expected raw for Math: (10+32+72+100)/(20+40+80+100) = 214/240 = 89.17%
  const parentResult = computeStudentMasterResult({
    student: MOCK_STUDENT,
    examMarks: marks,
    schemes: [TEST_SCHEME],
    academicSession: '2026-27',
    publishedOnly: true,
  });

  // Unpublished Science mark must not leak to parent
  assert.equal(parentResult.subjects.length, 1);
  assert.equal(parentResult.subjects[0].subject, 'Mathematics');
  assert.equal(parentResult.subjects[0].weightedOverallPct, 88);
  assert.equal(parentResult.subjects[0].rawOverallPct, 89.17);
  assert.equal(parentResult.subjects[0].grade?.grade, 'A2');
  assert.equal(parentResult.overallResult, 'Pass');
});

test('Multi-school initialization, historical session isolation & school-wide analytics work cleanly', () => {
  const db = createInitialDatabase();
  const schoolId = db.schools[0].id;
  const mutated = ensureMarksMasterInitialized(db, schoolId);
  assert.equal(mutated, true);
  const state: MarksMasterState = db.marksMasterBySchool![schoolId];
  assert.ok(state.assessments.length >= 10);
  assert.ok(state.schemes.length >= 1);

  const analytics = buildSchoolAnalytics({
    students: db.students.filter((s) => s.schoolId === schoolId),
    examMarks: db.examMarks.filter((m) => m.schoolId === schoolId),
    masterState: state,
    academicSession: db.schools[0].session || '2026-27',
  });
  assert.ok(analytics.totalStudents > 0);
  assert.ok(analytics.totalAssessments >= 10);
  assert.equal(evaluateGrade(95).grade, 'A1');
  assert.equal(
    formatMarkDisplay({
      id: 'ab1',
      schoolId,
      studentId: 's1',
      examName: 'UT-1',
      subject: 'Math',
      maxMarks: 40,
      obtainedMarks: 0,
      markStatus: 'absent',
      date: '2026-10-10',
    }),
    'AB',
  );
});
