import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_STUDY_IQ_ADMIN_CONFIG,
  DEFAULT_STUDY_IQ_EXAMS,
  findStudyIqExamByIdOrSlug,
} from '../data/studyIqExamCatalog';
import {
  STUDY_IQ_GOVERNANCE_DISCLAIMER,
  buildParentProgressView,
  buildStudyIqLeadDedupeKey,
  calculateTargetAchievement,
  evaluateStudyIqEntitlement,
  generateStudyIqPlan,
  runAdaptiveReplanning,
} from './studyIqEngine';
import type { StudyIqStudentInput } from '../types/studyIq';

const FIXED_NOW = new Date('2026-11-28T06:00:00.000Z');

function makeBaseInput(overrides: Partial<StudyIqStudentInput> = {}): StudyIqStudentInput {
  return {
    studentName: 'Aarav Verma',
    classOrStage: 'Class 12',
    examId: 'exam-jee',
    examSlug: 'jee',
    targetYear: 2027,
    studentDefinedTargetScore: 245,
    targetRankOrGoal: 'Top 1% JEE Main',
    currentPreparationLevel: 'Intermediate',
    lastMockScore: 155,
    dailyAvailableHours: 5,
    schoolOrCoachingStart: '08:00',
    schoolOrCoachingEnd: '14:30',
    hasSchoolOrCoaching: true,
    studyMode: 'Coaching + Self-Study',
    weakSubjects: ['Physics'],
    strongSubjects: ['Chemistry'],
    backlogChapters: ['Rotational Motion', 'Thermodynamics'],
    sleepStart: '22:30',
    sleepEnd: '06:00',
    weeklyHolidays: ['Sunday'],
    preferredStudySlot: 'Balanced',
    use1471530Revision: true,
    ...overrides,
  };
}

test('StudyIQ catalog includes all 16 required exams & General Daily Study Routine', () => {
  const slugs = new Set(DEFAULT_STUDY_IQ_EXAMS.map((e) => e.slug));
  for (const required of [
    'jee',
    'neet',
    'nda',
    'upsc',
    'ssc',
    'banking',
    'railway',
    'cuet',
    'sainik',
    'olympiads',
    'clat',
    'ca-foundation',
    'boards-cbse',
    'boards-hbse',
    'academic-9-12',
    'general',
  ]) {
    assert.equal(slugs.has(required), true, `Missing required exam slug: ${required}`);
  }
});

test('StudyIQ generates complete 4-level JEE study plan with 1-4-7-15-30 revision & protected school/sleep blocks', () => {
  const jee = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'jee')!;
  const plan = generateStudyIqPlan(makeBaseInput(), jee, { now: FIXED_NOW });

  assert.equal(plan.annualRoadmap.length, 4);
  assert.ok(plan.monthlyTargets.length >= 2);
  assert.equal(plan.weeklyPlan.length, 4);
  assert.equal(plan.dailyTimetable.some((b) => b.category === 'School/Coaching'), true);
  assert.equal(plan.dailyTimetable.some((b) => b.category === 'Sleep'), true);
  assert.equal(plan.dailyTimetable.some((b) => b.category === 'Revision'), true);
  assert.ok(plan.revisionSchedule.length > 0);
  assert.equal(plan.revisionSchedule[0].cycleType, '1-4-7-15-30');
  assert.equal(plan.ndaPhysicalSsbTrack, undefined);

  const phy = plan.subjectStrategies.find((s) => s.subject === 'Physics')!;
  const chem = plan.subjectStrategies.find((s) => s.subject === 'Chemistry')!;
  assert.ok(phy.weeklyHours > chem.weeklyHours, 'Weak subject must receive more weekly hours than strong subject');
});

test('StudyIQ generates NEET UG plan across Botany, Zoology, Chemistry & Physics (720 max)', () => {
  const neet = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'neet')!;
  const plan = generateStudyIqPlan(
    makeBaseInput({
      examId: neet.id,
      examSlug: 'neet',
      studentDefinedTargetScore: 650,
      lastMockScore: 510,
      weakSubjects: ['Physics'],
      strongSubjects: ['Botany'],
    }),
    neet,
    { now: FIXED_NOW },
  );

  assert.equal(plan.targetAchievement.maxScore, 720);
  assert.equal(plan.targetAchievement.improvementGap, 140);
  assert.deepEqual(
    plan.subjectStrategies.map((s) => s.subject),
    ['Botany', 'Zoology', 'Chemistry', 'Physics'],
  );
});

test('StudyIQ keeps NDA Physical Fitness & SSB on a strictly separate track from written exam prep', () => {
  const nda = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'nda')!;
  const plan = generateStudyIqPlan(
    makeBaseInput({
      examId: nda.id,
      examSlug: 'nda',
      studentDefinedTargetScore: 520,
      lastMockScore: 360,
      weakSubjects: ['Mathematics (Paper I)'],
      strongSubjects: ['GAT — English'],
      ndaPhysicalFitnessMinutes: 50,
      ndaSsbMinutes: 35,
    }),
    nda,
    { now: FIXED_NOW },
  );

  assert.ok(plan.ndaPhysicalSsbTrack);
  assert.ok(plan.ndaPhysicalSsbTrack.dailyPhysicalRoutine.length >= 2);
  assert.ok(plan.ndaPhysicalSsbTrack.weeklySsbSchedule.length >= 5);
  assert.equal(plan.dailyTimetable.some((b) => b.category === 'NDA Physical'), true);
  assert.equal(plan.dailyTimetable.some((b) => b.category === 'NDA SSB'), true);
});

test('StudyIQ General Daily Study Routine omits competitive mock scores and focuses on school homework & balance', () => {
  const general = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'general')!;
  const plan = generateStudyIqPlan(
    makeBaseInput({
      examId: general.id,
      examSlug: 'general',
      classOrStage: 'Class 7',
      dailyAvailableHours: 2.5,
      lastMockScore: 155,
      targetRankOrGoal: '',
    }),
    general,
    { now: FIXED_NOW },
  );

  assert.equal(plan.isGeneralRoutine, true);
  assert.equal(plan.input.lastMockScore, null);
  assert.equal(plan.dailyTimetable.some((b) => b.category === 'Homework'), true);
  assert.equal(plan.mockTestSchedule.every((m) => m.type === 'School Unit Test'), true);
});

test('Target Achievement Calculator distinguishes Student-Defined Target from AI-Estimated Milestones without promising ranks', () => {
  const jee = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'jee')!;
  const report = calculateTargetAchievement(makeBaseInput(), jee, FIXED_NOW);

  assert.equal(report.currentBaseline, 155);
  assert.equal(report.studentDefinedTarget, 245);
  assert.equal(report.improvementGap, 90);
  assert.equal(report.aiEstimatedMilestones.length, 4);
  assert.equal(report.governanceDisclaimer, STUDY_IQ_GOVERNANCE_DISCLAIMER);
  assert.ok(report.governanceDisclaimer.toLowerCase().includes('does not guarantee'));
});

test('Adaptive Replanning redistributes missed & partial tasks gently WITHOUT punitive daily overload', () => {
  const jee = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'jee')!;
  const plan = generateStudyIqPlan(makeBaseInput(), jee, { now: FIXED_NOW });
  plan.tasks[0].status = 'Missed';
  plan.tasks[1].status = 'Partially Completed';

  const { updatedPlan, adjustment } = runAdaptiveReplanning(plan, 'task_update', {
    maxExtraDailyMinutes: 30,
    now: FIXED_NOW,
  });

  assert.equal(adjustment.scenariosDetected.includes('missed_tasks'), true);
  const redistributed = updatedPlan.tasks.filter((t) => Boolean(t.rescheduledFromDate));
  assert.equal(redistributed.length, 2);
  for (const r of redistributed) {
    assert.ok(r.durationMinutes <= 30, `Catch-up block ${r.durationMinutes}m exceeded anti-burnout cap`);
  }
  assert.ok(adjustment.dailyLoadGuardNote.includes('Anti-Burnout Guard Active'));
});

test('Adaptive Replanning detects declining mock, low accuracy, low speed, growing backlog, early achievement & consistent improvement', () => {
  const jee = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'jee')!;
  const plan = generateStudyIqPlan(
    makeBaseInput({ backlogChapters: ['Ch1', 'Ch2', 'Ch3'] }),
    jee,
    { now: FIXED_NOW },
  );

  plan.mockAttempts.push(
    {
      id: 'm1',
      date: '2026-11-20',
      testName: 'Mock 1',
      score: 180,
      maxScore: 300,
      accuracyPct: 78,
      speedPct: 82,
      weakTopics: ['Optics'],
    },
    {
      id: 'm2',
      date: '2026-11-27',
      testName: 'Mock 2',
      score: 150,
      maxScore: 300,
      accuracyPct: 62,
      speedPct: 68,
      weakTopics: ['Rotational Motion', 'Calculus'],
    },
  );

  const { adjustment } = runAdaptiveReplanning(plan, 'mock_test', { now: FIXED_NOW });
  assert.equal(adjustment.scenariosDetected.includes('declining_mock'), true);
  assert.equal(adjustment.scenariosDetected.includes('low_accuracy'), true);
  assert.equal(adjustment.scenariosDetected.includes('low_speed'), true);
  assert.equal(adjustment.scenariosDetected.includes('growing_backlog'), true);

  plan.mockAttempts.push({
    id: 'm3',
    date: '2026-11-28',
    testName: 'Mock 3',
    score: 260,
    maxScore: 300,
    accuracyPct: 88,
    speedPct: 91,
    weakTopics: [],
  });
  const res2 = runAdaptiveReplanning(plan, 'mock_test', { now: FIXED_NOW });
  assert.equal(res2.adjustment.scenariosDetected.includes('early_achievement'), true);
  assert.equal(res2.adjustment.scenariosDetected.includes('consistent_improvement'), true);
});

test('Freemium Entitlements obey Admin Config (zero hardcoded prices), Parent Progress View builds guidance, and Lead Dedupe normalizes contacts', () => {
  const freeBlocked = evaluateStudyIqEntitlement(
    'free',
    { savedPlansCount: 1, replanCountUsed: 2 },
    DEFAULT_STUDY_IQ_ADMIN_CONFIG,
  );
  assert.equal(freeBlocked.canCreateAnotherPlan, false);
  assert.equal(freeBlocked.canRunAdaptiveReplan, false);
  assert.equal(freeBlocked.canUseParentDashboard, false);

  const proAllowed = evaluateStudyIqEntitlement(
    'premium',
    { savedPlansCount: 3, replanCountUsed: 15 },
    DEFAULT_STUDY_IQ_ADMIN_CONFIG,
  );
  assert.equal(proAllowed.canCreateAnotherPlan, true);
  assert.equal(proAllowed.canRunAdaptiveReplan, true);
  assert.equal(proAllowed.remainingReplans, 'Unlimited');
  assert.equal(proAllowed.canUseParentDashboard, true);

  const nda = findStudyIqExamByIdOrSlug(DEFAULT_STUDY_IQ_EXAMS, 'nda')!;
  const plan = generateStudyIqPlan(makeBaseInput({ examId: nda.id, examSlug: 'nda' }), nda, {
    now: FIXED_NOW,
  });
  plan.tasks[0].status = 'Completed';
  const parentView = buildParentProgressView(plan);
  assert.equal(parentView.tasksSummary.completed, 1);
  assert.ok(parentView.parentGuidance.length >= 3);
  assert.equal(parentView.targetSummary.governanceDisclaimer, STUDY_IQ_GOVERNANCE_DISCLAIMER);

  assert.equal(
    buildStudyIqLeadDedupeKey('Aarav@Example.com', '+91 98765-43210'),
    buildStudyIqLeadDedupeKey('other@example.com', '9876543210'),
  );
  assert.equal(buildStudyIqLeadDedupeKey('  TEST@Email.com ', ''), 'email:test@email.com');
});
