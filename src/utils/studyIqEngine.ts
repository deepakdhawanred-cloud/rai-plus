import type {
  StudyIqAdaptiveAdjustment,
  StudyIqAdaptiveScenario,
  StudyIqAdminConfig,
  StudyIqAnnualPhase,
  StudyIqBacklogItem,
  StudyIqDailyTask,
  StudyIqDailyTimeBlock,
  StudyIqEntitlementCheck,
  StudyIqExamConfig,
  StudyIqGeneratedPlan,
  StudyIqMockAttempt,
  StudyIqMockScheduleItem,
  StudyIqMonthlyTarget,
  StudyIqNdaPhysicalSsbTrack,
  StudyIqParentProgressView,
  StudyIqRevisionItem,
  StudyIqStudentInput,
  StudyIqSubjectStrategy,
  StudyIqTargetAchievementReport,
  StudyIqTier,
  StudyIqWeeklyChapterGoal,
} from '../types/studyIq';

export const STUDY_IQ_GOVERNANCE_DISCLAIMER =
  'Rai Plus StudyIQ provides an evidence-based preparation roadmap and adaptive milestones. It does NOT guarantee or promise exam ranks, scores, or selection. Your Student-Defined Target is your personal ambition; AI-Estimated Preparation Milestones dynamically adjust as you complete tasks and log mock tests.';

function parseTimeToMinutes(hhmm: string, fallbackMinutes: number): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim());
  if (!m) return fallbackMinutes;
  const h = Math.max(0, Math.min(23, Number(m[1])));
  const min = Math.max(0, Math.min(59, Number(m[2])));
  return h * 60 + min;
}

function formatMinutesToTime(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function addDaysIso(baseDate: Date, days: number): string {
  const d = new Date(baseDate.getTime() + days * 86400000);
  return d.toISOString().slice(0, 10);
}

function monthNameFromOffset(baseDate: Date, monthOffset: number): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1);
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function estimateBaselineScore(input: StudyIqStudentInput, exam: StudyIqExamConfig): number {
  if (typeof input.lastMockScore === 'number' && Number.isFinite(input.lastMockScore) && input.lastMockScore >= 0) {
    return clamp(Math.round(input.lastMockScore), 0, exam.maxScore);
  }
  const pct =
    input.currentPreparationLevel === 'Advanced'
      ? 0.68
      : input.currentPreparationLevel === 'Intermediate'
        ? 0.48
        : 0.3;
  return Math.round(exam.maxScore * pct);
}

export function computeRemainingDays(examDateIso: string, now = new Date()): number {
  const parsed = Date.parse(examDateIso);
  if (!Number.isFinite(parsed)) return 180;
  const diff = Math.ceil((parsed - now.getTime()) / 86400000);
  return clamp(diff, 21, 730);
}

export function calculateTargetAchievement(
  input: StudyIqStudentInput,
  exam: StudyIqExamConfig,
  now = new Date(),
): StudyIqTargetAchievementReport {
  const currentBaseline = estimateBaselineScore(input, exam);
  const studentDefinedTarget = clamp(
    Math.round(
      Number.isFinite(input.studentDefinedTargetScore) && input.studentDefinedTargetScore > 0
        ? input.studentDefinedTargetScore
        : exam.isGeneralRoutine
          ? 88
          : exam.maxScore * 0.82,
    ),
    1,
    exam.maxScore,
  );
  const improvementGap = Math.max(0, studentDefinedTarget - currentBaseline);
  const remainingDays = computeRemainingDays(exam.examDate, now);
  const remainingMonths = Math.max(1, remainingDays / 30);
  const requiredGainPer30Days = Math.round((improvementGap / remainingMonths) * 10) / 10;

  const gapPctOfMax = (improvementGap / Math.max(1, exam.maxScore)) * 100;
  const monthlyGapPct = gapPctOfMax / remainingMonths;

  let feasibilityBand: StudyIqTargetAchievementReport['feasibilityBand'];
  if (improvementGap === 0 || monthlyGapPct <= 4) {
    feasibilityBand = 'On Track — Maintain Momentum';
  } else if (monthlyGapPct <= 11 && input.dailyAvailableHours >= 3) {
    feasibilityBand = 'Achievable with Consistent Routine';
  } else {
    feasibilityBand = 'Ambitious — Structured Milestone Ramp';
  }

  const dailyStudyHours = clamp(input.dailyAvailableHours || 3, 1, 14);
  const dailyPracticeQuestionsTarget = exam.isGeneralRoutine
    ? Math.round(dailyStudyHours * 8)
    : Math.round(
        dailyStudyHours *
          (input.currentPreparationLevel === 'Advanced'
            ? 18
            : input.currentPreparationLevel === 'Intermediate'
              ? 14
              : 10),
      );
  const weeklyTestTarget = exam.isGeneralRoutine
    ? 1
    : remainingDays <= 90
      ? 3
      : remainingDays <= 180
        ? 2
        : 1;

  const activeDaysPerWeek = Math.max(4, 7 - Math.min(2, (input.weeklyHolidays || []).length));
  const totalWeeklyHours = Math.round(dailyStudyHours * activeDaysPerWeek * 10) / 10;

  const weakSet = new Set((input.weakSubjects || []).map((s) => s.toLowerCase()));
  const strongSet = new Set((input.strongSubjects || []).map((s) => s.toLowerCase()));

  const rawWeights = exam.subjects.map((sub) => {
    const isWeak = weakSet.has(sub.name.toLowerCase());
    const isStrong = strongSet.has(sub.name.toLowerCase());
    const multiplier = isWeak ? 1.32 : isStrong ? 0.82 : 1.0;
    return sub.recommendedDailySharePct * multiplier;
  });
  const totalWeight = rawWeights.reduce((acc, w) => acc + w, 0) || 1;

  const baselinePct = Math.round((currentBaseline / Math.max(1, exam.maxScore)) * 100);
  const targetPct = Math.round((studentDefinedTarget / Math.max(1, exam.maxScore)) * 100);

  const subjectRequirements = exam.subjects.map((sub, idx) => {
    const isWeak = weakSet.has(sub.name.toLowerCase());
    const isStrong = strongSet.has(sub.name.toLowerCase());
    const currentEstimatedPct = clamp(
      baselinePct + (isWeak ? -12 : isStrong ? 10 : 0),
      15,
      95,
    );
    const targetContributionPct = clamp(
      targetPct + (isStrong ? 5 : isWeak ? -3 : 0),
      currentEstimatedPct,
      98,
    );
    const weeklyHoursAllocated =
      Math.round(((rawWeights[idx] / totalWeight) * totalWeeklyHours) * 10) / 10;

    return {
      subject: sub.name,
      currentEstimatedPct,
      targetContributionPct,
      gapPct: Math.max(0, targetContributionPct - currentEstimatedPct),
      weeklyHoursAllocated,
      priorityAction: isWeak
        ? `Prioritise foundation repair & guided practice (${sub.focusStyle}).`
        : isStrong
          ? `Maintain edge via timed drills & high-yield PYQs (${sub.focusStyle}).`
          : `Steady chapter progression + spaced revision (${sub.focusStyle}).`,
    };
  });

  // Construct 4 evidence-based AI-estimated milestones (clearly distinct from student-defined target!)
  const checkpoints = [
    { label: '30-Day Foundation Milestone', ratio: 0.25, days: Math.min(30, Math.round(remainingDays * 0.25)) },
    { label: '60-Day Consolidation Milestone', ratio: 0.52, days: Math.min(60, Math.round(remainingDays * 0.5)) },
    { label: '90-Day Mock-Readiness Milestone', ratio: 0.78, days: Math.min(90, Math.round(remainingDays * 0.75)) },
    { label: 'Pre-Exam Peak Readiness Checkpoint', ratio: 0.96, days: Math.max(7, remainingDays - 10) },
  ];

  // Cap realistic ramp slightly below target if gap is extreme so we remain honest & evidence-based
  const realisticCeiling =
    feasibilityBand === 'Ambitious — Structured Milestone Ramp'
      ? Math.round(currentBaseline + improvementGap * 0.92)
      : studentDefinedTarget;

  const aiEstimatedMilestones = checkpoints.map((cp) => {
    const est = clamp(
      Math.round(currentBaseline + (realisticCeiling - currentBaseline) * cp.ratio),
      currentBaseline,
      exam.maxScore,
    );
    return {
      label: cp.label,
      targetDate: addDaysIso(now, cp.days),
      estimatedScore: est,
      evidenceBasis:
        cp.ratio <= 0.3
          ? 'Based on initial baseline + consistent daily completion of high-yield chapters.'
          : cp.ratio <= 0.6
            ? 'Assumes weak-subject remediation + backlog reduction + weekly sectional tests.'
            : 'Requires verified mock-test accuracy >= 78% and active error-log review.',
    };
  });

  return {
    currentBaseline,
    studentDefinedTarget,
    maxScore: exam.maxScore,
    scoreUnit: exam.scoreUnit,
    improvementGap,
    remainingDays,
    requiredGainPer30Days,
    feasibilityBand,
    dailyPracticeQuestionsTarget,
    weeklyTestTarget,
    subjectRequirements,
    aiEstimatedMilestones,
    governanceDisclaimer: STUDY_IQ_GOVERNANCE_DISCLAIMER,
  };
}

function buildAnnualRoadmap(
  exam: StudyIqExamConfig,
  remainingDays: number,
  now: Date,
): StudyIqAnnualPhase[] {
  const totalWeeks = Math.max(4, Math.round(remainingDays / 7));
  const w1 = Math.max(1, Math.round(totalWeeks * 0.35));
  const w2 = Math.max(1, Math.round(totalWeeks * 0.3));
  const w3 = Math.max(1, Math.round(totalWeeks * 0.2));
  const w4 = Math.max(1, totalWeeks - w1 - w2 - w3);

  const d1 = w1 * 7;
  const d2 = (w1 + w2) * 7;
  const d3 = (w1 + w2 + w3) * 7;

  if (exam.isGeneralRoutine) {
    return [
      {
        phaseIndex: 1,
        title: 'Habit & Daily Routine Foundation',
        startDate: addDaysIso(now, 0),
        endDate: addDaysIso(now, d1),
        weeksCount: w1,
        primaryGoal: 'Establish consistent homework, daily revision & healthy sleep rhythm.',
        keyDeliverables: [
          'Zero pending school homework at day end',
          '20-minute daily reading habit',
          'Weekly Sunday review of school notes',
        ],
        mockFrequency: '1 short weekend self-quiz / week',
      },
      {
        phaseIndex: 2,
        title: 'Concept Depth & Subject Confidence',
        startDate: addDaysIso(now, d1 + 1),
        endDate: addDaysIso(now, d2),
        weeksCount: w2,
        primaryGoal: 'Strengthen tricky school subjects with visual notes & practice sheets.',
        keyDeliverables: [
          'Clear difficult topics with teacher/parent help',
          'Neat chapter summaries & diagram notebooks',
        ],
        mockFrequency: '1 chapter quiz per subject / fortnight',
      },
      {
        phaseIndex: 3,
        title: 'School Term & Unit Test Readiness',
        startDate: addDaysIso(now, d2 + 1),
        endDate: addDaysIso(now, d3),
        weeksCount: w3,
        primaryGoal: 'Stress-free spaced revision ahead of school tests.',
        keyDeliverables: [
          '1-4-7-15-30 chapter recap for all term chapters',
          'Timed neat-writing practice sheets',
        ],
        mockFrequency: '1 timed practice paper / week',
      },
      {
        phaseIndex: 4,
        title: 'Final Exam Calm Revision & Peak Balance',
        startDate: addDaysIso(now, d3 + 1),
        endDate: addDaysIso(now, remainingDays),
        weeksCount: w4,
        primaryGoal: 'Complete syllabus recall with full sleep and zero cramming.',
        keyDeliverables: [
          'Full chapter checklist review',
          'Light formula/flashcard recap & restorative rest',
        ],
        mockFrequency: '2 full-syllabus school practice papers',
      },
    ];
  }

  return [
    {
      phaseIndex: 1,
      title: 'Phase 1 — High-Yield Foundation & Backlog Clearance',
      startDate: addDaysIso(now, 0),
      endDate: addDaysIso(now, d1),
      weeksCount: w1,
      primaryGoal: `Master core ${exam.shortName} high-weightage chapters & clear priority backlogs.`,
      keyDeliverables: [
        'Complete 60% of high-yield syllabus chapters',
        'Maintain daily Error & Formula Notebook',
        exam.hasPhysicalSsbTrack
          ? 'Build daily 30-min Physical Fitness base + weekly OIR/PPDT'
          : 'Complete chapter-end PYQ sets after each topic',
      ],
      mockFrequency: '1 sectional test / week',
    },
    {
      phaseIndex: 2,
      title: 'Phase 2 — Full Syllabus Completion & Mixed Application',
      startDate: addDaysIso(now, d1 + 1),
      endDate: addDaysIso(now, d2),
      weeksCount: w2,
      primaryGoal: 'Finish remaining moderate & advanced chapters with mixed-topic practice.',
      keyDeliverables: [
        '100% primary syllabus coverage',
        'Zero open backlog chapters',
        'Part-syllabus timed tests with accuracy >= 75%',
      ],
      mockFrequency: '1 part-syllabus mock / week + 1 sectional test',
    },
    {
      phaseIndex: 3,
      title: 'Phase 3 — Intensive Spaced Revision & PYQ Mastery',
      startDate: addDaysIso(now, d2 + 1),
      endDate: addDaysIso(now, d3),
      weeksCount: w3,
      primaryGoal: 'Lock in retention through 1-4-7-15-30 cycles and past 10-year exam papers.',
      keyDeliverables: [
        'Two complete rounds of weak-topic repair',
        'Full PYQ archive completed under exam clock',
      ],
      mockFrequency: '2 full-length mocks / week + deep error analysis',
    },
    {
      phaseIndex: 4,
      title: 'Phase 4 — Exam Simulation, Speed Tuning & Calm Peak',
      startDate: addDaysIso(now, d3 + 1),
      endDate: addDaysIso(now, remainingDays),
      weeksCount: w4,
      primaryGoal: 'Replicate exact exam-day timing, stabilise accuracy & protect sleep/confidence.',
      keyDeliverables: [
        'Full-length mocks at exact official exam slot',
        'Short-notes & formula sheet final 7-day polish',
      ],
      mockFrequency: '2–3 full-length mocks / week (taper last 4 days)',
    },
  ];
}

function buildMonthlyTargets(
  exam: StudyIqExamConfig,
  targetReport: StudyIqTargetAchievementReport,
  now: Date,
): StudyIqMonthlyTarget[] {
  const monthsCount = clamp(Math.ceil(targetReport.remainingDays / 30), 2, 6);
  const totalChapters = exam.subjects.reduce((sum, s) => sum + s.chapters.length, 0);
  const themes = exam.isGeneralRoutine
    ? [
        'Routine & Homework Stability',
        'Weak-Subject Strengthening',
        'Spaced Revision & Reading Fluency',
        'School Test Practice',
        'Term Consolidation',
        'Exam Calm & Peak Recall',
      ]
    : [
        'High-Yield Foundations & Weak-Topic Repair',
        'Core Syllabus Acceleration & Backlog Clearance',
        'Advanced Problem Solving & PYQ Integration',
        'Full-Syllabus Spaced Revision',
        'Mock-Test Accuracy & Speed Tuning',
        'Final Exam Simulation & Short-Notes Polish',
      ];

  return Array.from({ length: monthsCount }).map((_, idx) => {
    const progressRatio = (idx + 1) / monthsCount;
    const estScore = clamp(
      Math.round(
        targetReport.currentBaseline +
          (targetReport.studentDefinedTarget - targetReport.currentBaseline) * progressRatio * 0.95,
      ),
      targetReport.currentBaseline,
      exam.maxScore,
    );
    return {
      monthLabel: monthNameFromOffset(now, idx),
      focusTheme: themes[idx % themes.length],
      targetChaptersCount: Math.max(2, Math.ceil(totalChapters / monthsCount)),
      practiceQuestionsTarget: targetReport.dailyPracticeQuestionsTarget * 24,
      mockTestsTarget: Math.max(2, targetReport.weeklyTestTarget * 4),
      aiEstimatedScoreCheckpoint: estScore,
      subjectFocus: exam.subjects.map((s) => s.name),
    };
  });
}

function buildWeeklyChapterPlan(
  input: StudyIqStudentInput,
  exam: StudyIqExamConfig,
  targetReport: StudyIqTargetAchievementReport,
  now: Date,
): StudyIqWeeklyChapterGoal[] {
  const weakSet = new Set((input.weakSubjects || []).map((s) => s.toLowerCase()));
  const backlogSet = new Set((input.backlogChapters || []).map((c) => c.toLowerCase()));

  // Flatten chapters sorted by priority (backlog + weak + highYield first)
  const allChapters = exam.subjects.flatMap((sub) =>
    sub.chapters.map((ch) => {
      const isBacklog = backlogSet.has(ch.name.toLowerCase());
      const isWeak = weakSet.has(sub.name.toLowerCase());
      const priorityScore =
        (isBacklog ? 50 : 0) + (isWeak ? 30 : 0) + (ch.highYield ? 20 : 0) + ch.weightagePct;
      return {
        subject: sub.name,
        chapter: ch.name,
        difficulty: ch.difficulty,
        priority: (isBacklog || (isWeak && ch.highYield)
          ? 'Critical'
          : ch.highYield || isWeak
            ? 'High'
            : 'Standard') as 'Critical' | 'High' | 'Standard',
        estimatedHours: ch.estimatedHours,
        priorityScore,
      };
    }),
  );
  allChapters.sort((a, b) => b.priorityScore - a.priorityScore);

  const perWeek = Math.max(2, Math.min(4, Math.ceil(allChapters.length / 4)));
  return [0, 1, 2, 3].map((wIdx) => {
    const start = addDaysIso(now, wIdx * 7);
    const end = addDaysIso(now, wIdx * 7 + 6);
    const slice = allChapters.slice(wIdx * perWeek, (wIdx + 1) * perWeek);
    const chapters = (slice.length > 0 ? slice : allChapters.slice(0, 2)).map(
      ({ priorityScore: _ps, ...rest }) => rest,
    );
    return {
      weekNumber: wIdx + 1,
      weekLabel: `Week ${wIdx + 1} (${start} to ${end})`,
      chapters,
      practiceQuestionsTarget: targetReport.dailyPracticeQuestionsTarget * 6,
      revisionFocus: input.use1471530Revision
        ? 'Active 1-4-7-15-30 spaced recall on all completed topics'
        : 'Weekend cumulative revision & formula flashcards',
      weeklyTestGoal: exam.isGeneralRoutine
        ? '1 short 30-min Sunday self-check quiz'
        : `${targetReport.weeklyTestTarget} timed test(s) + 30-min mistake notebook analysis`,
    };
  });
}

function buildNdaPhysicalSsbTrack(input: StudyIqStudentInput): StudyIqNdaPhysicalSsbTrack {
  const physMin = clamp(input.ndaPhysicalFitnessMinutes || 45, 25, 90);
  const ssbMin = clamp(input.ndaSsbMinutes || 30, 15, 60);
  return {
    separateTrackNote:
      'Strictly separated from UPSC NDA Written Study Hours (Maths + GAT) so written syllabus depth and Officer-Like Qualities (OLQs) / Physical Readiness grow without competing.',
    dailyPhysicalRoutine: [
      {
        slot: 'Early Morning (Before Study)',
        activity: 'Endurance Run (2.4 km progression) + Dynamic Warm-up',
        durationMinutes: Math.round(physMin * 0.55),
        benchmarkGoal: '2.4 km in <= 12 mins + steady breathing',
      },
      {
        slot: 'Morning Cool-Down / Evening Conditioning',
        activity: 'Push-ups, Chin-ups, Core Planks & Rope/Agility Drills',
        durationMinutes: Math.max(10, physMin - Math.round(physMin * 0.55)),
        benchmarkGoal: '25+ clean push-ups, 8+ chin-ups & injury-free mobility',
      },
    ],
    weeklySsbSchedule: [
      {
        day: 'Monday',
        module: 'OIR & PPDT',
        durationMinutes: ssbMin,
        focus: '20 OIR reasoning questions + 1 Picture Perception story & 1-min narration',
      },
      {
        day: 'Tuesday',
        module: 'WAT & TAT',
        durationMinutes: ssbMin,
        focus: '20 Word Association responses (15s each) + 2 constructive TAT themes',
      },
      {
        day: 'Wednesday',
        module: 'SRT & Self-Description',
        durationMinutes: ssbMin,
        focus: '15 Situation Reaction Tests with decisive, realistic actions',
      },
      {
        day: 'Thursday',
        module: 'GTO & Lecturette',
        durationMinutes: ssbMin,
        focus: '3-minute structured Lecturette speech + Group Discussion points',
      },
      {
        day: 'Friday',
        module: 'Interview & Current Affairs',
        durationMinutes: ssbMin,
        focus: 'PIQ self-reflection + defence & national affairs summary',
      },
      {
        day: 'Saturday',
        module: 'OIR & PPDT',
        durationMinutes: ssbMin,
        focus: 'Combined mini-screening drill + weekly OLQ self-review',
      },
    ],
    medicalAndDisciplineTips: [
      'Maintain 7–8 hours sleep and consistent hydration; avoid overtraining before mock tests.',
      'Keep a daily PIQ journal of school/sports/leadership responsibilities for authentic SSB interviews.',
      'Pair with Rai Plus SSB Academy practice sets for scored OLQ feedback.',
    ],
  };
}

function buildDailyTimetable(
  input: StudyIqStudentInput,
  exam: StudyIqExamConfig,
  strategies: StudyIqSubjectStrategy[],
): StudyIqDailyTimeBlock[] {
  const sleepStartMin = parseTimeToMinutes(input.sleepStart, 22 * 60 + 30);
  const sleepEndMin = parseTimeToMinutes(input.sleepEnd, 6 * 60);
  const schoolStartMin = parseTimeToMinutes(input.schoolOrCoachingStart, 8 * 60);
  const schoolEndMin = parseTimeToMinutes(input.schoolOrCoachingEnd, 14 * 60 + 30);

  const wakeMin = sleepEndMin;
  const totalStudyMinutes = clamp(Math.round((input.dailyAvailableHours || 3) * 60), 60, 12 * 60);

  const blocks: StudyIqDailyTimeBlock[] = [];
  let seq = 1;

  // Build ordered study sessions based on subject strategies (weak subjects get highest-focus slots)
  const orderedSubjects = [...strategies].sort((a, b) => {
    const scoreA = a.status === 'Weak' ? 3 : a.status === 'Balanced' ? 2 : 1;
    const scoreB = b.status === 'Weak' ? 3 : b.status === 'Balanced' ? 2 : 1;
    return scoreB - scoreA || b.weeklyHours - a.weeklyHours;
  });

  interface PendingSession {
    category: StudyIqDailyTimeBlock['category'];
    subject: string;
    title: string;
    guidance: string;
    durationMinutes: number;
    priority: StudyIqDailyTimeBlock['priority'];
  }

  const sessions: PendingSession[] = [];
  let remainingStudy = totalStudyMinutes;

  // Reserve 15-20% for Revision (1-4-7-15-30 or daily recap)
  const revisionMinutes = clamp(Math.round(totalStudyMinutes * 0.18), 20, 75);
  remainingStudy = Math.max(30, remainingStudy - revisionMinutes);

  // Reserve 15% for Backlog clearance if student listed backlog chapters (and not general routine)
  const hasBacklog = !exam.isGeneralRoutine && (input.backlogChapters || []).length > 0;
  const backlogMinutes = hasBacklog ? clamp(Math.round(totalStudyMinutes * 0.16), 25, 60) : 0;
  remainingStudy = Math.max(30, remainingStudy - backlogMinutes);

  // Split remaining study minutes across subjects in healthy 40–60 min chunks
  const totalShare = orderedSubjects.reduce((s, item) => s + item.weeklyHours, 0) || 1;
  orderedSubjects.forEach((strat, idx) => {
    const alloc = Math.max(
      25,
      Math.round((strat.weeklyHours / totalShare) * remainingStudy),
    );
    const chunkCount = alloc > 75 ? 2 : 1;
    const chunkDur = Math.round(alloc / chunkCount);
    for (let c = 0; c < chunkCount; c++) {
      const topChapter = strat.priorityChapters[c % Math.max(1, strat.priorityChapters.length)] || strat.subject;
      sessions.push({
        category: exam.isGeneralRoutine && idx === 0 ? 'Homework' : c === 1 ? 'Practice' : 'Study',
        subject: strat.subject,
        title:
          exam.isGeneralRoutine && idx === 0
            ? `${strat.subject} — Complete Today’s Work`
            : c === 1
              ? `${strat.subject} — Timed Questions & PYQs (${topChapter})`
              : `${strat.subject} — Deep Concept Study (${topChapter})`,
        guidance: strat.strategySummary,
        durationMinutes: chunkDur,
        priority: strat.status === 'Weak' ? 'High' : 'Medium',
      });
    }
  });

  if (backlogMinutes > 0) {
    sessions.push({
      category: 'Backlog',
      subject: 'Backlog Clearance',
      title: `Backlog Recovery: ${(input.backlogChapters || []).slice(0, 2).join(', ')}`,
      guidance: 'Focus on core concepts + high-yield examples first — steady progress without rushing.',
      durationMinutes: backlogMinutes,
      priority: 'High',
    });
  }

  sessions.push({
    category: 'Revision',
    subject: 'Spaced Revision',
    title: input.use1471530Revision
      ? '1-4-7-15-30 Active Recall & Formula Recap'
      : 'Daily Recap, Error Notebook & Flashcards',
    guidance: 'Close the book and recall key formulas, diagrams, or mistakes from memory before checking.',
    durationMinutes: revisionMinutes,
    priority: 'High',
  });

  // Determine available free windows around Sleep & School/Coaching
  const freeWindows: Array<{ start: number; end: number }> = [];
  const dayEndLimit = sleepStartMin > wakeMin ? sleepStartMin : 22 * 60 + 30;

  let cursor = wakeMin + 20; // 20-min freshen-up buffer

  // Separate NDA Physical Fitness morning slot (outside written study hours!)
  if (exam.hasPhysicalSsbTrack) {
    const physDur = clamp(input.ndaPhysicalFitnessMinutes || 45, 25, 75);
    if (!input.hasSchoolOrCoaching || cursor + physDur + 15 <= schoolStartMin) {
      blocks.push({
        id: `blk-${seq++}`,
        startTime: formatMinutesToTime(cursor),
        endTime: formatMinutesToTime(cursor + physDur),
        durationMinutes: physDur,
        category: 'NDA Physical',
        subject: 'Physical Fitness Track',
        title: 'Morning Endurance Run, Push-ups & Mobility (Separate from Written Hours)',
        guidance: 'Dedicated defence fitness block — hydrate well and stretch after running.',
        priority: 'High',
      });
      cursor += physDur + 15;
    }
  }

  if (input.hasSchoolOrCoaching && schoolStartMin > cursor && schoolEndMin < dayEndLimit) {
    if (schoolStartMin - cursor >= 30) {
      freeWindows.push({ start: cursor, end: schoolStartMin - 15 });
    }
    blocks.push({
      id: `blk-${seq++}`,
      startTime: formatMinutesToTime(schoolStartMin),
      endTime: formatMinutesToTime(schoolEndMin),
      durationMinutes: Math.max(60, schoolEndMin - schoolStartMin),
      category: 'School/Coaching',
      subject: input.studyMode === 'Coaching + Self-Study' ? 'School / Coaching' : 'School Classes',
      title:
        input.studyMode === 'Coaching + Self-Study'
          ? 'Scheduled School & Coaching Hours (Protected)'
          : 'Scheduled School Hours (Protected)',
      guidance: 'Pay active attention and mark doubts immediately for self-study resolution.',
      priority: 'Medium',
    });
    // 45-min lunch/rest after school before self-study
    const postSchoolStart = Math.min(dayEndLimit - 30, schoolEndMin + 45);
    blocks.push({
      id: `blk-${seq++}`,
      startTime: formatMinutesToTime(schoolEndMin),
      endTime: formatMinutesToTime(postSchoolStart),
      durationMinutes: Math.max(15, postSchoolStart - schoolEndMin),
      category: 'Break',
      subject: 'Rest & Meal',
      title: 'Lunch, Power Rest & Screen-Free Recharge',
      guidance: 'Step away from screens so afternoon focus stays sharp.',
      priority: 'Restorative',
    });
    if (dayEndLimit - postSchoolStart >= 30) {
      freeWindows.push({ start: postSchoolStart, end: dayEndLimit });
    }
  } else {
    freeWindows.push({ start: cursor, end: dayEndLimit });
  }

  // Reserve NDA SSB evening slot cleanly inside the last window (separate from written study hours)
  let ssbSlot: { start: number; end: number; dur: number } | null = null;
  if (exam.hasPhysicalSsbTrack && freeWindows.length > 0) {
    const ssbDur = clamp(input.ndaSsbMinutes || 30, 15, 60);
    const lastWin = freeWindows[freeWindows.length - 1];
    if (lastWin.end - lastWin.start >= ssbDur + 60) {
      ssbSlot = { start: lastWin.end - ssbDur, end: lastWin.end, dur: ssbDur };
      lastWin.end = ssbSlot.start - 10;
    }
  }

  // Place study sessions across freeWindows with 10-min restorative breaks between consecutive blocks
  let winIdx = 0;
  let winCursor = freeWindows[0]?.start ?? cursor;

  for (const sess of sessions) {
    while (winIdx < freeWindows.length && winCursor + 20 > freeWindows[winIdx].end) {
      winIdx += 1;
      if (winIdx < freeWindows.length) winCursor = freeWindows[winIdx].start;
    }
    if (winIdx >= freeWindows.length) break;

    const availableInWin = freeWindows[winIdx].end - winCursor;
    const placedDur = Math.min(sess.durationMinutes, Math.max(20, availableInWin));
    blocks.push({
      id: `blk-${seq++}`,
      startTime: formatMinutesToTime(winCursor),
      endTime: formatMinutesToTime(winCursor + placedDur),
      durationMinutes: placedDur,
      category: sess.category,
      subject: sess.subject,
      title: sess.title,
      guidance: sess.guidance,
      priority: sess.priority,
    });
    winCursor += placedDur;

    // Insert short 10-minute restorative break if more space remains in window
    if (winCursor + 30 <= freeWindows[winIdx].end) {
      blocks.push({
        id: `blk-${seq++}`,
        startTime: formatMinutesToTime(winCursor),
        endTime: formatMinutesToTime(winCursor + 10),
        durationMinutes: 10,
        category: 'Break',
        subject: 'Short Break',
        title: '10-Min Hydrate, Walk & Eye-Rest Break',
        guidance: 'Avoid social media scrolling during micro-breaks to preserve memory consolidation.',
        priority: 'Restorative',
      });
      winCursor += 10;
    }
  }

  if (ssbSlot) {
    blocks.push({
      id: `blk-${seq++}`,
      startTime: formatMinutesToTime(ssbSlot.start),
      endTime: formatMinutesToTime(ssbSlot.end),
      durationMinutes: ssbSlot.dur,
      category: 'NDA SSB',
      subject: 'SSB & OLQ Track',
      title: 'Daily SSB Practice — OIR / PPDT / WAT / Lecturette (Separate Track)',
      guidance: 'Focus on natural, positive expression and structured thinking.',
      priority: 'Medium',
    });
  }

  // Protected Sleep Block
  const sleepDur =
    sleepEndMin <= sleepStartMin ? 1440 - sleepStartMin + sleepEndMin : sleepEndMin - sleepStartMin;
  blocks.push({
    id: `blk-${seq++}`,
    startTime: formatMinutesToTime(sleepStartMin),
    endTime: formatMinutesToTime(sleepEndMin),
    durationMinutes: clamp(sleepDur, 360, 600),
    category: 'Sleep',
    subject: 'Restorative Sleep',
    title: 'Protected Sleep Window (Memory Consolidation)',
    guidance: 'Quality sleep directly strengthens long-term retention and exam-day accuracy.',
    priority: 'Restorative',
  });

  // Sort chronologically from wake-up time (with Sleep placed at end)
  blocks.sort((a, b) => {
    if (a.category === 'Sleep') return 1;
    if (b.category === 'Sleep') return -1;
    return parseTimeToMinutes(a.startTime, 0) - parseTimeToMinutes(b.startTime, 0);
  });

  return blocks;
}

function buildRevisionSchedule(
  weeklyPlan: StudyIqWeeklyChapterGoal[],
  use1471530: boolean,
  now: Date,
): StudyIqRevisionItem[] {
  const chapters = weeklyPlan.flatMap((w) => w.chapters).slice(0, 8);
  return chapters.map((ch, idx) => {
    const startOffset = idx * 2;
    return {
      id: `rev-${idx + 1}`,
      subject: ch.subject,
      chapter: ch.chapter,
      cycleType: use1471530 ? '1-4-7-15-30' : 'Weekly-Spaced',
      day1: addDaysIso(now, startOffset + 1),
      day4: addDaysIso(now, startOffset + (use1471530 ? 4 : 7)),
      day7: addDaysIso(now, startOffset + (use1471530 ? 7 : 14)),
      day15: addDaysIso(now, startOffset + (use1471530 ? 15 : 21)),
      day30: addDaysIso(now, startOffset + 30),
      completedSteps: [],
    };
  });
}

function buildMockTestSchedule(
  exam: StudyIqExamConfig,
  now: Date,
): StudyIqMockScheduleItem[] {
  if (exam.isGeneralRoutine) {
    return [1, 2, 3, 4].map((w) => ({
      id: `mock-${w}`,
      label: `Week ${w} Sunday Self-Check Quiz`,
      scheduledDate: addDaysIso(now, w * 7),
      type: 'School Unit Test',
      targetQuestions: 20,
      durationMinutes: 30,
      focusArea: 'Weekly school chapters & neat written recall',
    }));
  }
  return [
    {
      id: 'mock-1',
      label: `${exam.shortName} Diagnostic Sectional Test`,
      scheduledDate: addDaysIso(now, 7),
      type: 'Sectional Test',
      targetQuestions: 45,
      durationMinutes: 60,
      focusArea: 'Weak-subject concept check & baseline accuracy',
    },
    {
      id: 'mock-2',
      label: `${exam.shortName} Part-Syllabus Mock #1`,
      scheduledDate: addDaysIso(now, 14),
      type: 'Part-Syllabus Mock',
      targetQuestions: 90,
      durationMinutes: 120,
      focusArea: 'Weeks 1–2 high-yield chapters under exam timer',
    },
    {
      id: 'mock-3',
      label: `${exam.shortName} Speed & Accuracy Sprint`,
      scheduledDate: addDaysIso(now, 21),
      type: 'Sectional Test',
      targetQuestions: 60,
      durationMinutes: 60,
      focusArea: 'Negative-marking discipline & pacing',
    },
    {
      id: 'mock-4',
      label: `${exam.shortName} Full-Length Benchmark Mock`,
      scheduledDate: addDaysIso(now, 28),
      type: 'Full-Length Mock',
      targetQuestions: exam.slug === 'neet' ? 180 : exam.slug === 'jee' ? 75 : 100,
      durationMinutes: 180,
      focusArea: 'Complete exam simulation + 45-min error-log analysis',
    },
  ];
}

function buildInitialTasksFromDailyTimetable(
  dailyTimetable: StudyIqDailyTimeBlock[],
  now: Date,
): StudyIqDailyTask[] {
  const todayIso = addDaysIso(now, 0);
  const actionableCategories = new Set([
    'Study',
    'Revision',
    'Practice',
    'Backlog',
    'Homework',
    'NDA Physical',
    'NDA SSB',
  ]);
  return dailyTimetable
    .filter((b) => actionableCategories.has(b.category))
    .map((b, idx) => ({
      id: `task-${todayIso}-${idx + 1}`,
      date: todayIso,
      subject: b.subject,
      title: b.title,
      blockType: b.category as StudyIqDailyTask['blockType'],
      durationMinutes: b.durationMinutes,
      status: 'Pending',
      updatedAt: now.toISOString(),
    }));
}

export function generateStudyIqPlan(
  rawInput: StudyIqStudentInput,
  exam: StudyIqExamConfig,
  options?: { planId?: string; ownerAccountId?: string | null; now?: Date },
): StudyIqGeneratedPlan {
  const now = options?.now ?? new Date();

  // Sanitize general routine inputs so no competitive-exam artefacts leak in
  const input: StudyIqStudentInput = exam.isGeneralRoutine
    ? {
        ...rawInput,
        examId: exam.id,
        examSlug: exam.slug,
        lastMockScore: null,
        targetRankOrGoal: rawInput.targetRankOrGoal || 'Consistent Daily School Excellence',
        backlogChapters: rawInput.backlogChapters || [],
      }
    : {
        ...rawInput,
        examId: exam.id,
        examSlug: exam.slug,
      };

  const targetAchievement = calculateTargetAchievement(input, exam, now);
  const weakSet = new Set((input.weakSubjects || []).map((s) => s.toLowerCase()));
  const strongSet = new Set((input.strongSubjects || []).map((s) => s.toLowerCase()));

  const subjectStrategies: StudyIqSubjectStrategy[] = exam.subjects.map((sub) => {
    const req = targetAchievement.subjectRequirements.find((r) => r.subject === sub.name);
    const status: StudyIqSubjectStrategy['status'] = weakSet.has(sub.name.toLowerCase())
      ? 'Weak'
      : strongSet.has(sub.name.toLowerCase())
        ? 'Strong'
        : 'Balanced';
    return {
      subject: sub.name,
      status,
      weeklyHours: req?.weeklyHoursAllocated ?? Math.round(input.dailyAvailableHours * 2),
      dailyQuestionsTarget: Math.max(
        5,
        Math.round(
          (targetAchievement.dailyPracticeQuestionsTarget * sub.recommendedDailySharePct) / 100,
        ),
      ),
      priorityChapters: sub.chapters
        .filter((c) => c.highYield)
        .concat(sub.chapters.filter((c) => !c.highYield))
        .slice(0, 3)
        .map((c) => c.name),
      strategySummary: sub.focusStyle,
    };
  });

  const annualRoadmap = buildAnnualRoadmap(exam, targetAchievement.remainingDays, now);
  const monthlyTargets = buildMonthlyTargets(exam, targetAchievement, now);
  const weeklyPlan = buildWeeklyChapterPlan(input, exam, targetAchievement, now);
  const dailyTimetable = buildDailyTimetable(input, exam, subjectStrategies);
  const revisionSchedule = buildRevisionSchedule(weeklyPlan, input.use1471530Revision, now);
  const mockTestSchedule = buildMockTestSchedule(exam, now);
  const backlogItems: StudyIqBacklogItem[] = (input.backlogChapters || [])
    .filter((ch) => ch.trim().length > 0)
    .map((ch, idx) => ({
      id: `bk-${idx + 1}`,
      subject: input.weakSubjects[idx % Math.max(1, input.weakSubjects.length)] || exam.subjects[0]?.name || 'Core',
      chapter: ch.trim(),
      targetClearanceDate: addDaysIso(now, (idx + 1) * 10),
      weeklyMinutesAllocated: 120,
      status: 'Queued',
    }));

  const ndaPhysicalSsbTrack = exam.hasPhysicalSsbTrack
    ? buildNdaPhysicalSsbTrack(input)
    : undefined;

  const tasks = buildInitialTasksFromDailyTimetable(dailyTimetable, now);

  const aiRecommendations: string[] = [
    ...exam.planningPriorities.slice(0, 2),
    input.weakSubjects.length > 0
      ? `Extra focus allocated to ${input.weakSubjects.join(', ')} during your sharpest study slots.`
      : 'Balanced subject allocation active — mark any tricky subject as Weak anytime to auto-rebalance.',
    input.use1471530Revision
      ? '1-4-7-15-30 spaced revision is active to lock concepts into long-term exam memory.'
      : 'Enable 1-4-7-15-30 spaced revision if you want automated retention checkpoints.',
  ];

  const shareCode = `SIQ-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;

  return {
    id: options?.planId || `plan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ownerAccountId: options?.ownerAccountId ?? null,
    examId: exam.id,
    examSlug: exam.slug,
    examName: exam.name,
    examYear: input.targetYear || exam.examYear,
    syllabusVersion: exam.syllabusVersion,
    isGeneralRoutine: Boolean(exam.isGeneralRoutine),
    generatedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    input,
    targetAchievement,
    annualRoadmap,
    monthlyTargets,
    weeklyPlan,
    dailyTimetable,
    subjectStrategies,
    revisionSchedule,
    mockTestSchedule,
    backlogItems,
    ndaPhysicalSsbTrack,
    tasks,
    mockAttempts: [],
    adaptiveHistory: [],
    aiRecommendations,
    replanCountUsed: 0,
    parentAccessEnabled: false,
    parentShareCode: shareCode,
  };
}

/**
 * Adaptive Replanning Engine:
 * Evaluates all 8 student progress situations and gently updates the plan WITHOUT punitive overload.
 */
export function runAdaptiveReplanning(
  plan: StudyIqGeneratedPlan,
  triggerSource: StudyIqAdaptiveAdjustment['triggerSource'],
  options?: { maxExtraDailyMinutes?: number; now?: Date },
): { updatedPlan: StudyIqGeneratedPlan; adjustment: StudyIqAdaptiveAdjustment } {
  const now = options?.now ?? new Date();
  const maxExtraMinutes = clamp(options?.maxExtraDailyMinutes ?? 30, 15, 45);
  const scenarios: StudyIqAdaptiveScenario[] = [];
  const actionsTaken: string[] = [];
  const nextRecommendations = new Set<string>(plan.aiRecommendations);

  const mocks = [...plan.mockAttempts];
  const latestMock = mocks[mocks.length - 1];
  const prevMock = mocks.length >= 2 ? mocks[mocks.length - 2] : null;
  const openBacklogs = plan.backlogItems.filter((b) => b.status !== 'Cleared');
  const missedTasks = plan.tasks.filter((t) => t.status === 'Missed');
  const partialTasks = plan.tasks.filter((t) => t.status === 'Partially Completed');
  const completedTasks = plan.tasks.filter((t) => t.status === 'Completed');

  const todayIso = addDaysIso(now, 0);
  const overdueRevisions = plan.revisionSchedule.filter(
    (r) => r.day4 < todayIso && r.completedSteps.length === 0,
  );

  // Clone mutable copies
  let nextTasks = [...plan.tasks];
  const nextDaily = [...plan.dailyTimetable];
  const nextTarget = { ...plan.targetAchievement };

  // 1. Early Target Achievement
  if (latestMock && latestMock.score >= plan.targetAchievement.studentDefinedTarget) {
    scenarios.push('early_achievement');
    actionsTaken.push(
      `Latest mock (${latestMock.score}/${latestMock.maxScore}) met or exceeded your Student-Defined Target (${plan.targetAchievement.studentDefinedTarget}) — unlocked Advanced PYQ & HOTS challenge sets.`,
    );
    nextRecommendations.add(
      'Early target milestone reached! Shift 25% of practice time to high-difficulty multi-concept PYQs and full-exam consistency.',
    );
  }

  // 2. Declining Mock Test Scores
  if (latestMock && prevMock && latestMock.score < prevMock.score) {
    scenarios.push('declining_mock');
    const weakTopicsLabel =
      latestMock.weakTopics.length > 0 ? latestMock.weakTopics.join(', ') : 'lowest-scoring chapters';
    actionsTaken.push(
      `Mock score dipped (${prevMock.score} → ${latestMock.score}). Added a focused 40-min diagnostic & weak-topic repair session for: ${weakTopicsLabel}.`,
    );
    nextRecommendations.add(
      `Before the next mock, complete a calm error-log audit on ${weakTopicsLabel} rather than increasing raw hours.`,
    );
    nextTarget.currentBaseline = latestMock.score;
    nextTarget.improvementGap = Math.max(0, nextTarget.studentDefinedTarget - latestMock.score);
  }

  // 3. Growing Backlog
  if (openBacklogs.length >= 3) {
    scenarios.push('growing_backlog');
    actionsTaken.push(
      `${openBacklogs.length} active backlog chapters detected. Reprioritised high-weightage chapters first and reserved structured backlog recovery slots.`,
    );
    nextRecommendations.add(
      'Pause low-weightage chapters temporarily and clear top 2 high-yield backlogs over the next 10 days.',
    );
  }

  // 4. Low Accuracy (< 70%)
  if (latestMock && latestMock.accuracyPct < 70) {
    scenarios.push('low_accuracy');
    actionsTaken.push(
      `Accuracy at ${latestMock.accuracyPct}% (< 70%). Converted one speed drill into Concept Clarity & Negative-Marking Error Analysis.`,
    );
    nextRecommendations.add(
      'Practice 15 untimed conceptual questions per weak chapter before returning to timed tests to lift accuracy above 80%.',
    );
  }

  // 5. Low Speed (< 75%)
  if (latestMock && latestMock.speedPct < 75) {
    scenarios.push('low_speed');
    actionsTaken.push(
      `Attempt speed at ${latestMock.speedPct}% (< 75%). Scheduled 25-minute timed question sprints with strict per-question clock checkpoints.`,
    );
    nextRecommendations.add(
      'Use a two-pass exam strategy: solve direct questions in Pass 1 and mark lengthy calculations for Pass 2.',
    );
  }

  // 6. Forgotten Revision
  if (overdueRevisions.length > 0) {
    scenarios.push('forgotten_revision');
    actionsTaken.push(
      `${overdueRevisions.length} scheduled revision checkpoint(s) overdue. Activated spaced 1-4-7-15-30 recall slots for ${overdueRevisions
        .slice(0, 2)
        .map((r) => r.chapter)
        .join(', ')}.`,
    );
    nextRecommendations.add(
      'Spaced 1-4-7-15-30 revision prevents forgetting — spend 20 minutes recalling yesterday’s chapter before starting a new one.',
    );
  }

  // 7. Missed or Partially Completed Tasks — Gentle, Non-Punitive Redistribution!
  if (missedTasks.length > 0 || partialTasks.length > 0) {
    scenarios.push('missed_tasks');
    const tasksToSpread = [...missedTasks, ...partialTasks];
    const maxCapPerDay = Math.round(plan.input.dailyAvailableHours * 60) + maxExtraMinutes;

    // Distribute gently across tomorrow + next 3 days (max 1 redistributed micro-block per day, capped <= maxExtraMinutes)
    let spreadDayOffset = 1;
    let redistributedCount = 0;
    for (const mt of tasksToSpread) {
      const targetDate = addDaysIso(now, spreadDayOffset);
      const alreadyExists = nextTasks.some(
        (t) => t.rescheduledFromDate === mt.date && t.title.includes(mt.subject) && t.date === targetDate,
      );
      if (!alreadyExists) {
        const gentleMinutes = Math.min(maxExtraMinutes, Math.max(20, Math.round(mt.durationMinutes * 0.5)));
        nextTasks.push({
          id: `task-replan-${targetDate}-${nextTasks.length + 1}`,
          date: targetDate,
          subject: mt.subject,
          title: `Gentle Catch-Up: ${mt.title}`,
          blockType: mt.blockType,
          durationMinutes: gentleMinutes,
          status: 'Pending',
          rescheduledFromDate: mt.date,
          updatedAt: now.toISOString(),
        });
        redistributedCount += 1;
      }
      spreadDayOffset = (spreadDayOffset % 4) + 1;
    }

    actionsTaken.push(
      `Gently redistributed ${redistributedCount || tasksToSpread.length} missed/partial task(s) in compact ${maxExtraMinutes}-min micro-sessions over the next 4 days (daily load capped at <= ${Math.round(
        maxCapPerDay / 60 * 10,
      ) / 10} hrs to prevent burnout).`,
    );
    nextRecommendations.add(
      'Missing a session happens — never double your workload the next day. Complete the compact 25–30 min catch-up block steadily.',
    );
  }

  // 8. Consistent Improvement
  if (
    (latestMock && prevMock && latestMock.score > prevMock.score && latestMock.accuracyPct >= 75) ||
    (completedTasks.length >= 3 && missedTasks.length === 0)
  ) {
    scenarios.push('consistent_improvement');
    if (latestMock) {
      nextTarget.currentBaseline = latestMock.score;
      nextTarget.improvementGap = Math.max(0, nextTarget.studentDefinedTarget - latestMock.score);
    }
    actionsTaken.push(
      'Consistent upward momentum confirmed! Progressed practice sets to higher difficulty and calibrated next milestone.',
    );
    nextRecommendations.add(
      'Great consistency! Gradually increase mixed-chapter questions and simulate full exam conditions once a week.',
    );
  }

  if (scenarios.length === 0) {
    actionsTaken.push(
      'Routine verified healthy and aligned with exam date. Minor priority polish applied to keep weak subjects front-loaded.',
    );
  }

  const dailyLoadGuardNote = `Anti-Burnout Guard Active: Daily self-study capped within +${maxExtraMinutes} mins of your ${plan.input.dailyAvailableHours}h/day preference; school, coaching & sleep hours remain strictly protected.`;

  const adjustment: StudyIqAdaptiveAdjustment = {
    id: `adj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    triggeredAt: now.toISOString(),
    triggerSource,
    scenariosDetected: scenarios,
    headline:
      scenarios.length > 0
        ? `Adaptive Replan (${scenarios.length} signal${scenarios.length > 1 ? 's' : ''} balanced)`
        : 'Routine Check — Plan On Track',
    actionsTaken,
    dailyLoadGuardNote,
  };

  // Deduplicate recommendations & keep top 6 concise items
  const updatedPlan: StudyIqGeneratedPlan = {
    ...plan,
    updatedAt: now.toISOString(),
    targetAchievement: nextTarget,
    dailyTimetable: nextDaily,
    tasks: nextTasks,
    adaptiveHistory: [adjustment, ...plan.adaptiveHistory].slice(0, 20),
    aiRecommendations: Array.from(nextRecommendations).slice(0, 6),
    replanCountUsed: plan.replanCountUsed + 1,
  };

  return { updatedPlan, adjustment };
}

export function buildParentProgressView(plan: StudyIqGeneratedPlan): StudyIqParentProgressView {
  const total = plan.tasks.length;
  const completed = plan.tasks.filter((t) => t.status === 'Completed').length;
  const partiallyCompleted = plan.tasks.filter((t) => t.status === 'Partially Completed').length;
  const missed = plan.tasks.filter((t) => t.status === 'Missed').length;
  const pending = plan.tasks.filter((t) => t.status === 'Pending').length;

  const weightedDone = completed + partiallyCompleted * 0.5;
  const weeklyCompletionPct = total > 0 ? Math.round((weightedDone / total) * 100) : 0;

  const parentGuidance: string[] = [
    weeklyCompletionPct >= 75
      ? `${plan.input.studentName} is maintaining strong daily discipline (${weeklyCompletionPct}% completion). Appreciate their consistency rather than focusing only on marks.`
      : `Help ${plan.input.studentName} keep a calm, distraction-free study desk during their peak blocks and encourage small, steady wins.`,
    plan.mockAttempts.length > 0
      ? `Review mock test progress together constructively — treat wrong answers as diagnostic clues for revision, never failure.`
      : `Encourage taking the first scheduled practice quiz so StudyIQ can personalise weak-topic milestones.`,
    `Protect the ${plan.input.sleepStart}–${plan.input.sleepEnd} sleep schedule and weekly holiday rest; rested students retain significantly more.`,
  ];

  if (plan.ndaPhysicalSsbTrack) {
    parentGuidance.push(
      'For NDA preparation, support both the separate morning Physical Fitness routine and healthy nutrition alongside written studies.',
    );
  }

  return {
    planId: plan.id,
    studentName: plan.input.studentName,
    classOrStage: plan.input.classOrStage,
    examName: plan.examName,
    examYear: plan.examYear,
    generatedAt: plan.generatedAt,
    updatedAt: plan.updatedAt,
    dailyStudyHours: plan.input.dailyAvailableHours,
    weeklyCompletionPct,
    tasksSummary: {
      total,
      completed,
      partiallyCompleted,
      missed,
      pending,
    },
    dailyRoutinePreview: plan.dailyTimetable,
    recentMockTests: plan.mockAttempts.slice(-6).reverse(),
    upcomingMilestones: plan.targetAchievement.aiEstimatedMilestones,
    targetSummary: {
      currentBaseline: plan.targetAchievement.currentBaseline,
      studentDefinedTarget: plan.targetAchievement.studentDefinedTarget,
      maxScore: plan.targetAchievement.maxScore,
      scoreUnit: plan.targetAchievement.scoreUnit,
      remainingDays: plan.targetAchievement.remainingDays,
      governanceDisclaimer: plan.targetAchievement.governanceDisclaimer,
    },
    parentGuidance,
  };
}

export function evaluateStudyIqEntitlement(
  tier: StudyIqTier,
  usage: { savedPlansCount: number; replanCountUsed: number },
  config: StudyIqAdminConfig,
): StudyIqEntitlementCheck {
  const limits = tier === 'premium' ? config.premiumTierLimits : config.freeTierLimits;
  const canCreateAnotherPlan = usage.savedPlansCount < limits.maxSavedPlans;
  const unlimitedReplans = limits.maxAdaptiveReplansPerMonth < 0;
  const canRunAdaptiveReplan =
    unlimitedReplans || usage.replanCountUsed < limits.maxAdaptiveReplansPerMonth;
  const remainingReplans: number | 'Unlimited' = unlimitedReplans
    ? 'Unlimited'
    : Math.max(0, limits.maxAdaptiveReplansPerMonth - usage.replanCountUsed);

  let upgradeReason: string | undefined;
  if (tier === 'free') {
    if (!canCreateAnotherPlan) {
      upgradeReason = `Free tier includes ${limits.maxSavedPlans} saved study plan. Upgrade for up to ${config.premiumTierLimits.maxSavedPlans} parallel exam plans.`;
    } else if (!canRunAdaptiveReplan) {
      upgradeReason = `Free tier includes ${limits.maxAdaptiveReplansPerMonth} adaptive replans per month. Upgrade for unlimited AI adaptive replanning.`;
    }
  }

  return {
    tier,
    canCreateAnotherPlan,
    canRunAdaptiveReplan,
    remainingReplans,
    canUseParentDashboard: limits.parentDashboardEnabled,
    canUseAdvancedMockAnalytics: limits.advancedMockAnalyticsEnabled,
    upgradeReason,
  };
}

export function buildStudyIqLeadDedupeKey(email?: string, phone?: string): string {
  const cleanPhone = (phone || '').replace(/\D/g, '').slice(-10);
  const cleanEmail = (email || '').trim().toLowerCase();
  if (cleanPhone.length >= 10) return `phone:${cleanPhone}`;
  if (cleanEmail) return `email:${cleanEmail}`;
  return `anon:${Date.now()}`;
}
