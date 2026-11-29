import type {
  CounsellingCategoryId,
  HabitDailyLog,
  HabitProgramme,
  HabitType,
  N3cCapacityProfile,
  N3cCircumstancesProfile,
  N3cIndividualAssessment,
  N3cRelationshipReport,
  StressCheckInRecord,
} from '../types/counsellingAndHub';

export const N3C_ETHICAL_DISCLAIMER =
  'N3C (Nature/Characteristics, Capacity, Circumstances) is a structured self-awareness and counselling facilitation framework — NOT an automated compatibility verdict. It supports empathetic professional understanding and never decides whether a relationship will succeed or fail.';

export const SUBSTANCE_SAFETY_NOTICE =
  'Important Medical & Professional Notice: Online counselling alone cannot resolve severe substance dependence. For alcohol or nicotine dependence, NEVER attempt abrupt unsupervised cessation — alcohol withdrawal can be medically dangerous and requires supervised clinical evaluation. Contact a qualified addiction psychiatrist or physician immediately if experiencing withdrawal symptoms.';

export const CRISIS_SUPPORT_HELPLINES = [
  { name: 'Tele-MANAS (Govt. of India 24×7 Mental Health Helpline)', number: '14416 / 1-800-891-4416' },
  { name: 'KIRAN Mental Health Rehabilitation Helpline', number: '1800-599-0019' },
  { name: 'Emergency Medical / Crisis Response (India)', number: '112' },
];

export const COUNSELLING_CATEGORIES: Array<{
  id: CounsellingCategoryId;
  title: string;
  focusAreas: string;
  description: string;
  badge: string;
}> = [
  {
    id: 'stress_wellbeing',
    title: 'Stress & Emotional Wellbeing',
    focusAreas: 'Academic pressure, work stress, anxiety, overthinking, confidence',
    description:
      'Build emotional regulation, calm exam/workplace anxiety, improve sleep hygiene, and strengthen everyday confidence with non-diagnostic check-ins and guided counselling.',
    badge: 'Wellbeing',
  },
  {
    id: 'habit_transformation',
    title: 'Habit Transformation (Break the Loop)',
    focusAreas: 'Alcohol, smoking, excessive mobile use, gaming, social media scrolling, procrastination',
    description:
      'Confidential trigger mapping, realistic weekly targets, streak tracking, relapse prevention, and medical screening referrals where substance dependence is indicated.',
    badge: 'Break the Loop',
  },
  {
    id: 'relationship_n3c',
    title: 'Relationship Counselling (N3C Model)',
    focusAreas: 'Couples, family, parents and children, communication, trust and conflict',
    description:
      'Our signature assessment evaluating Characteristics, Capacity, and Circumstances independently — separating personal differences from external pressures with mutual consent.',
    badge: 'Signature N3C',
  },
  {
    id: 'student_counselling',
    title: 'Student Counselling',
    focusAreas: 'Concentration, motivation, discipline, career confusion, exam pressure',
    description:
      'Support for school and college learners navigating academic expectations, study discipline, focus blocks, and career clarity.',
    badge: 'Students',
  },
  {
    id: 'personality_development',
    title: 'Personality Development',
    focusAreas: 'Confidence, communication, emotional intelligence, decision-making',
    description:
      'Structured coaching in self-expression, interpersonal clarity, leadership habits, and thoughtful decision-making.',
    badge: 'Growth',
  },
  {
    id: 'life_direction',
    title: 'Life Direction',
    focusAreas: 'Goals, identity, self-awareness, personal growth and life planning',
    description:
      'Clarify long-term values, purpose, personal boundaries, and practical 90-day life-planning milestones.',
    badge: 'Clarity',
  },
];

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

export function computeCapacityAverage(cap: N3cCapacityProfile): number {
  return avg([
    cap.emotionalMaturity,
    cap.empathy,
    cap.activeListening,
    cap.conflictResolution,
    cap.patience,
    cap.responsibility,
    cap.willingnessToChange,
  ]);
}

export function computeCircumstancesPressureAverage(circ: N3cCircumstancesProfile): number {
  return avg([
    circ.familyInterference,
    circ.financialStress,
    circ.workPressure,
    circ.socialExpectations,
    circ.distanceOrTimeGap,
    circ.healthOrCaregivingLoad,
  ]);
}

function summarizePersonProfile(assessment: N3cIndividualAssessment) {
  const capAvg = computeCapacityAverage(assessment.capacity);
  const circAvg = computeCircumstancesPressureAverage(assessment.circumstances);
  const strengths: string[] = [];
  if (assessment.capacity.empathy >= 4) strengths.push('High Empathy');
  if (assessment.capacity.activeListening >= 4) strengths.push('Attentive Listening');
  if (assessment.capacity.willingnessToChange >= 4) strengths.push('Strong Willingness to Grow');
  if (assessment.capacity.responsibility >= 4) strengths.push('Accountability & Responsibility');
  if (assessment.capacity.patience >= 4) strengths.push('Patience Under Stress');
  if (strengths.length === 0) strengths.push('Self-Awareness & Openness to Counselling');

  return {
    name: assessment.personName,
    characteristicsSummary: `${assessment.characteristics.communicationStyle} communicator · ${assessment.characteristics.attachmentPattern} attachment · Values: ${(
      assessment.characteristics.coreValues || ['Respect', 'Trust']
    ).join(', ')}`,
    capacityAvg: capAvg,
    circumstancesPressureAvg: circAvg,
    topStrengths: strengths,
  };
}

/**
 * Generates a structured N3C Relationship Report (Individual or Mutual-Consent Paired).
 * Explicitly distinguishes Characteristics vs Capacity vs Circumstances and NEVER issues an automated pass/fail compatibility verdict.
 */
export function generateN3cRelationshipReport(
  primary: N3cIndividualAssessment,
  partner?: N3cIndividualAssessment | null,
): N3cRelationshipReport {
  const canPair = Boolean(
    partner && primary.partnerComparisonConsent && partner.partnerComparisonConsent,
  );
  const profA = summarizePersonProfile(primary);
  const profB = canPair && partner ? summarizePersonProfile(partner) : undefined;

  const avgCapacity = profB ? avg([profA.capacityAvg, profB.capacityAvg]) : profA.capacityAvg;
  const avgCircumstances = profB
    ? avg([profA.circumstancesPressureAvg, profB.circumstancesPressureAvg])
    : profA.circumstancesPressureAvg;

  const characteristicDifferences: string[] = [];
  if (canPair && partner) {
    if (primary.characteristics.communicationStyle !== partner.characteristics.communicationStyle) {
      characteristicDifferences.push(
        `Communication style contrast: ${primary.personName} leans ${primary.characteristics.communicationStyle} while ${partner.personName} leans ${partner.characteristics.communicationStyle}.`,
      );
    }
    if (primary.characteristics.attachmentPattern !== partner.characteristics.attachmentPattern) {
      characteristicDifferences.push(
        `Emotional rhythm difference: ${primary.characteristics.attachmentPattern} vs ${partner.characteristics.attachmentPattern} during disagreements.`,
      );
    }
    if (characteristicDifferences.length === 0) {
      characteristicDifferences.push(
        'Both individuals share closely aligned communication and attachment baselines; focus on maintaining transparent expectations.',
      );
    }
  } else {
    characteristicDifferences.push(
      `Personal communication preference: ${primary.characteristics.communicationStyle} with ${primary.characteristics.attachmentPattern} needs. (Invite partner with mutual consent to map paired contrasts.)`,
    );
  }

  const capacityGaps: string[] = [];
  const checkCap = (name: string, cap: N3cCapacityProfile) => {
    if (cap.activeListening <= 3) capacityGaps.push(`${name}: Strengthen uninterrupted active listening before responding.`);
    if (cap.conflictResolution <= 3) capacityGaps.push(`${name}: Practice structured de-escalation and time-out rules during heated moments.`);
    if (cap.patience <= 3) capacityGaps.push(`${name}: Build pause-and-breathe habits when feeling rushed or misunderstood.`);
    if (cap.empathy <= 3) capacityGaps.push(`${name}: Practice reflecting the other person’s emotion before offering solutions.`);
  };
  checkCap(primary.personName, primary.capacity);
  if (canPair && partner) checkCap(partner.personName, partner.capacity);
  if (capacityGaps.length === 0) {
    capacityGaps.push('Strong baseline relational capacity (empathy, listening & willingness to adapt are solid assets).');
  }

  const circumstantialPressures: string[] = [];
  const checkCirc = (circ: N3cCircumstancesProfile, label: string) => {
    if (circ.familyInterference >= 4) circumstantialPressures.push(`${label}: Elevated extended-family boundary pressure (${circ.familyInterference}/5).`);
    if (circ.financialStress >= 4) circumstantialPressures.push(`${label}: Significant financial strain affecting daily peace (${circ.financialStress}/5).`);
    if (circ.workPressure >= 4) circumstantialPressures.push(`${label}: Heavy work / academic schedule fatigue (${circ.workPressure}/5).`);
    if (circ.socialExpectations >= 4) circumstantialPressures.push(`${label}: External social comparison & expectations (${circ.socialExpectations}/5).`);
    if (circ.distanceOrTimeGap >= 4) circumstantialPressures.push(`${label}: Limited quality time or physical distance (${circ.distanceOrTimeGap}/5).`);
    if (circ.healthOrCaregivingLoad >= 4) circumstantialPressures.push(`${label}: Health or caregiving bandwidth strain (${circ.healthOrCaregivingLoad}/5).`);
  };
  checkCirc(primary.circumstances, primary.personName);
  if (canPair && partner) checkCirc(partner.circumstances, partner.personName);
  if (circumstantialPressures.length === 0) {
    circumstantialPressures.push('External circumstantial pressures are currently manageable (no severe acute stressors flagged).');
  }

  // Distinguish external circumstantial strain from characteristic/capacity friction!
  let primaryFrictionSource: N3cRelationshipReport['primaryFrictionSource'];
  if (avgCircumstances >= 3.5 && avgCapacity >= 3.5) {
    primaryFrictionSource = 'External Circumstances (High Capacity Present)';
  } else if (avgCapacity < 3.2) {
    primaryFrictionSource = 'Capacity Building Needed (Empathy & Conflict Skills)';
  } else if (characteristicDifferences.length > 0 && canPair) {
    primaryFrictionSource = 'Characteristic & Communication Differences';
  } else {
    primaryFrictionSource = 'Balanced — Preventive Relationship Strengthening';
  }

  const sharedStrengths = Array.from(
    new Set([
      ...profA.topStrengths,
      ...(profB ? profB.topStrengths : []),
      ...(avgCapacity >= 3.5 ? ['Genuine emotional capacity to work through challenges together'] : []),
    ]),
  );

  const mutualAdjustmentAreas: string[] =
    primaryFrictionSource === 'External Circumstances (High Capacity Present)'
      ? [
          'Protect the relationship from external stressors by framing finances/family pressure as a shared "us vs the stressor" team challenge.',
          'Set gentle, united boundaries around extended-family or workplace intrusion into protected personal time.',
        ]
      : [
          'Agree on a 20-minute calm-down pause whenever conflict tone rises, with a guaranteed return time.',
          'Clarify unspoken expectations weekly using "I feel / I need" statements instead of blame.',
        ];

  const communicationRecommendations = [
    'Use the 3-step reflection rule: repeat what you heard accurately before sharing your own perspective.',
    'Hold one distraction-free 30-minute weekly check-in focused solely on appreciation and upcoming pressures.',
    'Separate problem-solving conversations from emotional-listening conversations by asking: "Do you need listening or solutions right now?"',
  ];

  const thirtyDayImprovementPlan = [
    {
      week: 'Week 1 (Days 1–7)',
      focus: 'De-escalation & Shared Safety',
      jointExercise: 'Agree on a mutual pause signal and hold two 15-minute phone-free appreciation check-ins.',
      individualReflection: 'Journal 3 triggers that arise from external stress vs personal expectations.',
    },
    {
      week: 'Week 2 (Days 8–14)',
      focus: 'Understanding Characteristics Without Judgement',
      jointExercise: 'Share each person’s top 2 emotional needs and preferred way of receiving support during tough days.',
      individualReflection: 'Notice one moment where a difference in style was actually complementary rather than hostile.',
    },
    {
      week: 'Week 3 (Days 15–21)',
      focus: 'Addressing Circumstantial Pressures Together',
      jointExercise: 'Map top external stressors (time, finances, family boundaries) and co-design 2 practical weekly relief steps.',
      individualReflection: 'Identify one boundary you can communicate calmly and respectfully.',
    },
    {
      week: 'Week 4 (Days 22–30)',
      focus: 'Capacity Growth & Counsellor Review',
      jointExercise: 'Complete a 30-day review checklist together and prepare 3 questions for your follow-up counselling session.',
      individualReflection: 'Celebrate specific progress in patience, listening, and mutual trust.',
    },
  ];

  return {
    reportId: `n3c-rep-${primary.id}`,
    generatedAt: new Date().toISOString(),
    isPairedReport: canPair,
    individualA: profA,
    individualB: profB,
    primaryFrictionSource,
    sharedStrengths,
    characteristicDifferences,
    capacityGaps,
    circumstantialPressures,
    mutualAdjustmentAreas,
    communicationRecommendations,
    counsellorObservations:
      primary.counsellorObservations ||
      'Pending professional counsellor review. Book a Personal Counselling session so an assigned counsellor can contextualise these N3C observations with you.',
    thirtyDayImprovementPlan,
    ethicalDisclaimer: N3C_ETHICAL_DISCLAIMER,
  };
}

/**
 * Evaluates Habit Transformation baseline, dependence screening & medical withdrawal safety.
 */
export function buildHabitTransformationPlan(params: {
  userId: string;
  personName: string;
  habitType: HabitType;
  customHabitName?: string;
  frequencyPerWeek: number;
  dailyDurationOrQuantity: string;
  readinessScore: number;
  triggers: string[];
  consequencesNoted: string[];
}): HabitProgramme {
  const isSubstance = params.habitType === 'Alcohol' || params.habitType === 'Smoking';
  const highFreq = params.frequencyPerWeek >= 5;

  let dependenceRiskLevel: HabitProgramme['dependenceRiskLevel'] = 'Low';
  if (isSubstance && highFreq) {
    dependenceRiskLevel = 'High — Medical/Specialist Screening Recommended';
  } else if (isSubstance || params.frequencyPerWeek >= 6) {
    dependenceRiskLevel = 'Moderate';
  }

  const medicalSafetyWarning = isSubstance ? SUBSTANCE_SAFETY_NOTICE : undefined;

  const weeklyTargets =
    params.habitType === 'Alcohol'
      ? [
          'Consult a qualified physician/addiction specialist before making abrupt changes if daily drinking is established.',
          'Log exact drinking triggers, times, and emotional states daily without self-judgement.',
          'Introduce structured alcohol-free social alternatives & weekly counsellor check-ins.',
        ]
      : params.habitType === 'Smoking'
        ? [
            'Discuss safe nicotine-reduction options (e.g., medical NRT guidance) with a healthcare professional.',
            'Delay the first urge of the day by 20 minutes using deep breathing + hydration.',
            'Replace stress-break smoking triggers with a 5-minute walk and log urge ratings daily.',
          ]
        : params.habitType === 'Mobile Addiction' || params.habitType === 'Social Media Scrolling'
          ? [
              'Reduce passive scrolling by 25% this week using grayscale mode & app timers.',
              'Keep phone outside the bedroom 45 minutes before sleep.',
              'Replace morning unlock habit with a 10-minute focus routine.',
            ]
          : params.habitType === 'Gaming'
            ? [
                'Set a hard stop timer 60 minutes before sleep so rest and studies stay protected.',
                'Complete priority study/work tasks before opening any game session.',
                'Track weekly gaming hours & spending transparently in the daily log.',
              ]
            : [
                'Use the 10-minute starter rule: begin the avoided task for just 10 focused minutes.',
                'Break overwhelming goals into 2 visible micro-steps every morning.',
                'Review weekly progress with your counsellor and celebrate steady streaks.',
              ];

  const relapsePreventionPlan = [
    `Top identified triggers (${params.triggers.slice(0, 3).join(', ') || 'stress, boredom, late-night fatigue'}) → prepare an immediate 3-minute replacement habit (walk, cold water, call a trusted person).`,
    'Treat any slip as diagnostic feedback — log what happened within 24 hours rather than abandoning your streak.',
    'Schedule a brief weekly counsellor review to adjust targets realistically.',
  ];

  const nowIso = new Date().toISOString();
  return {
    id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: params.userId,
    personName: params.personName,
    habitType: params.habitType,
    customHabitName: params.customHabitName,
    baselineSummary: `${params.habitType === 'Other Custom Habit' && params.customHabitName ? params.customHabitName : params.habitType} · ${params.frequencyPerWeek} days/week (${params.dailyDurationOrQuantity || 'baseline recorded'}) · Readiness ${params.readinessScore}/10`,
    frequencyPerWeek: params.frequencyPerWeek,
    dailyDurationOrQuantity: params.dailyDurationOrQuantity,
    readinessScore: Math.max(1, Math.min(10, params.readinessScore)),
    triggers: params.triggers,
    consequencesNoted: params.consequencesNoted,
    dependenceRiskLevel,
    medicalSafetyWarning,
    weeklyTargets,
    relapsePreventionPlan,
    assignedCounsellorId: null,
    currentStreakDays: 0,
    bestStreakDays: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function recalculateHabitStreaks(logs: HabitDailyLog[]): {
  currentStreakDays: number;
  bestStreakDays: number;
} {
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  let best = 0;
  let running = 0;
  for (const l of sorted) {
    if (l.targetMet) {
      running += 1;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }
  return { currentStreakDays: running, bestStreakDays: best };
}

/**
 * Evaluates a non-diagnostic Stress & Emotional Wellbeing check-in with automatic escalation guidance.
 */
export function evaluateStressCheckIn(input: {
  userId: string;
  mood: StressCheckInRecord['mood'];
  stressScore: number;
  sleepHours: number;
  primaryStressors: string[];
  journalEntry: string;
  breathingExerciseCompleted: boolean;
}): StressCheckInRecord {
  const clampedStress = Math.max(1, Math.min(10, Math.round(input.stressScore)));
  const lowerJournal = (input.journalEntry || '').toLowerCase();
  const crisisKeywords = ['suicide', 'self harm', 'self-harm', 'end my life', 'hopeless', 'want to die'];
  const hasCrisisText = crisisKeywords.some((kw) => lowerJournal.includes(kw));
  const escalationGuidanceTriggered =
    hasCrisisText || clampedStress >= 8 || input.mood === 'Overwhelmed';

  const weeklyPlanSuggestions: string[] = [];
  if (escalationGuidanceTriggered) {
    weeklyPlanSuggestions.push(
      'High distress noticed — please consider speaking with a qualified counsellor promptly or calling Tele-MANAS (14416) for immediate 24×7 support.',
    );
  }
  if (input.sleepHours < 6.5) {
    weeklyPlanSuggestions.push(
      `Sleep logged at ${input.sleepHours}h — prioritise a screen-free wind-down 30 minutes earlier tonight to restore emotional bandwidth.`,
    );
  }
  weeklyPlanSuggestions.push(
    'Practice 4 cycles of Box Breathing (4s inhale · 4s hold · 4s exhale · 4s hold) before high-pressure study or work blocks.',
  );
  weeklyPlanSuggestions.push(
    'Write down 1 stressor you can act on today and 1 worry to consciously set aside until your weekly review.',
  );

  return {
    id: `stress-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    userId: input.userId,
    date: new Date().toISOString().slice(0, 10),
    mood: input.mood,
    stressScore: clampedStress,
    sleepHours: Math.max(0, Math.min(16, input.sleepHours)),
    primaryStressors: input.primaryStressors,
    journalEntry: input.journalEntry,
    breathingExerciseCompleted: input.breathingExerciseCompleted,
    escalationGuidanceTriggered,
    weeklyPlanSuggestions,
    createdAt: new Date().toISOString(),
  };
}
