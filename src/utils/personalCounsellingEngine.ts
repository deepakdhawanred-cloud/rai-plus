import type {
  CounsellingCategoryId,
  HabitDailyLog,
  HabitProgramme,
  HabitType,
  N3cAssessmentVersion,
  N3cCapacityProfile,
  N3cCircumstancesProfile,
  N3cDimensionKey,
  N3cIndividualAssessment,
  N3cInterpretationRulesConfig,
  N3cNeedsProfile,
  N3cPersonDimensionSummary,
  N3cQuestionItem,
  N3cRelationshipReport,
  N3cRelationshipServiceType,
  StressCheckInRecord,
} from '../types/counsellingAndHub';

export const N3C_FRAMEWORK_ATTRIBUTION =
  "N3C Relationship Framework (Needs · Circumstances · Characteristics · Capacity), associated with Professor Ka-Tat Tsang's Strategies and Skills Learning and Development (SSLD) approach — implemented with original, transparent, non-proprietary assessment prompts.";

export const N3C_ETHICAL_DISCLAIMER =
  'N3C (Needs, Circumstances, Characteristics, Capacity) is a structured self-awareness and professional counselling facilitation framework — NOT an automated compatibility verdict or clinical diagnosis. It never generates compatibility percentages, never labels couples compatible or incompatible, and never diagnoses mental disorders.';

export const SUBSTANCE_SAFETY_NOTICE =
  'Important Medical & Professional Notice: Online counselling alone cannot resolve severe substance dependence. For alcohol or nicotine dependence, NEVER attempt abrupt unsupervised cessation — alcohol withdrawal can be medically dangerous and requires supervised clinical evaluation. Contact a qualified addiction psychiatrist or physician immediately if experiencing withdrawal symptoms.';

export const CRISIS_SUPPORT_HELPLINES = [
  { name: 'Tele-MANAS (Govt. of India 24×7 Mental Health Helpline)', number: '14416 / 1-800-891-4416' },
  { name: 'Women & Domestic Abuse Helpline (India 24×7)', number: '181 / 1091' },
  { name: 'KIRAN Mental Health Rehabilitation Helpline', number: '1800-599-0019' },
  { name: 'Emergency Police / Medical / Crisis Response (India)', number: '112' },
];

export const N3C_FOUR_DIMENSIONS: Array<{
  key: N3cDimensionKey;
  letter: 'N' | 'C';
  title: string;
  coreQuestion: string;
  summary: string;
  accentClass: string;
  areas: Array<{ key: string; label: string; understand: string }>;
}> = [
  {
    key: 'needs',
    letter: 'N',
    title: 'Needs',
    coreQuestion: 'What does a person need to feel valued, secure, understood and fulfilled?',
    summary: 'Understand what each person expects and requires from the relationship.',
    accentClass: 'rose',
    areas: [
      { key: 'emotionalNeeds', label: 'Emotional Needs', understand: 'Love, affection, reassurance, appreciation' },
      { key: 'securityNeeds', label: 'Security & Trust', understand: 'Trust, stability, commitment and emotional safety' },
      { key: 'communicationNeeds', label: 'Communication', understand: 'Listening, sharing, openness' },
      { key: 'personalSpace', label: 'Personal Space', understand: 'Independence, privacy and freedom' },
      { key: 'practicalNeeds', label: 'Practical Support', understand: 'Financial support, shared responsibilities and cooperation' },
      { key: 'intimacyNeeds', label: 'Intimacy', understand: 'Emotional and physical closeness' },
      { key: 'recognition', label: 'Recognition & Appreciation', understand: 'Respect, appreciation and acknowledgement' },
      { key: 'futureExpectations', label: 'Future Expectations', understand: 'Marriage, children, lifestyle and shared goals' },
    ],
  },
  {
    key: 'circumstances',
    letter: 'C',
    title: 'Circumstances',
    coreQuestion: 'What life situations and external conditions influence the relationship?',
    summary: 'Understand the external conditions and pressures surrounding the relationship.',
    accentClass: 'amber',
    areas: [
      { key: 'familyInterference', label: 'Family Environment', understand: 'Family expectations and interference' },
      { key: 'financialStress', label: 'Financial Conditions', understand: 'Income, debt, financial responsibilities' },
      { key: 'workPressure', label: 'Professional Responsibilities', understand: 'Job pressure, business, working hours' },
      { key: 'socialExpectations', label: 'Social & Cultural Environment', understand: 'Culture, friends and social expectations' },
      { key: 'distanceOrTimeGap', label: 'Living Arrangements', understand: 'Joint family, nuclear family, physical distance' },
      { key: 'healthOrCaregivingLoad', label: 'Health', understand: 'Physical and emotional wellbeing / caregiving load' },
      { key: 'lifeTransitions', label: 'Life Transitions', understand: 'Marriage, parenthood, relocation' },
      { key: 'externalStressors', label: 'External Stressors', understand: 'Unexpected situations and outside conflicts' },
    ],
  },
  {
    key: 'characteristics',
    letter: 'C',
    title: 'Characteristics',
    coreQuestion: 'What personal traits, values, habits and behavioural tendencies shape interactions?',
    summary: 'Understand the personality, temperament, values and behavioural patterns of each person.',
    accentClass: 'blue',
    areas: [
      { key: 'temperament', label: 'Temperament', understand: 'Calm, reactive, expressive, reserved' },
      { key: 'personality', label: 'Personality', understand: 'Introversion, extroversion and individual traits' },
      { key: 'coreValues', label: 'Personal Values', understand: 'Honesty, loyalty, family, ambition' },
      { key: 'communicationStyle', label: 'Communication Style', understand: 'Direct, passive, assertive, reflective, avoidant' },
      { key: 'emotionalExpression', label: 'Emotional Expression', understand: 'How emotions are felt and communicated' },
      { key: 'conflictBehaviour', label: 'Conflict Behaviour', understand: 'Withdrawal, confrontation, compromise, appeasing' },
      { key: 'habitsSummary', label: 'Habits', understand: 'Daily routines and lifestyle rhythms' },
      { key: 'expectations', label: 'Expectations & Attitudes', understand: 'Attitudes towards roles and responsibilities' },
    ],
  },
  {
    key: 'capacity',
    letter: 'C',
    title: 'Capacity',
    coreQuestion: 'What ability, resources, energy and emotional bandwidth does each person have to meet needs and manage circumstances?',
    summary: 'Understand what each individual is realistically able and willing to contribute right now.',
    accentClass: 'emerald',
    areas: [
      { key: 'emotionalMaturity', label: 'Emotional Capacity', understand: 'Ability to regulate emotions' },
      { key: 'empathy', label: 'Empathy', understand: 'Ability to understand another person’s inner world' },
      { key: 'activeListening', label: 'Communication Capacity', understand: 'Ability to listen deeply and express needs' },
      { key: 'adaptability', label: 'Adaptability', understand: 'Ability to adjust to changing circumstances' },
      { key: 'conflictResolution', label: 'Conflict Resolution', understand: 'Ability to resolve disagreements constructively' },
      { key: 'timeAvailability', label: 'Time Availability', understand: 'Realistic time and energy available for the relationship' },
      { key: 'financialCapacity', label: 'Financial Resources', understand: 'Available financial bandwidth and stability' },
      { key: 'willingnessToChange', label: 'Commitment & Adjustment Capacity', understand: 'Willingness and ability to sustain effort' },
    ],
  },
];

export const N3C_WHO_SHOULD_USE: string[] = [
  'Married couples seeking deeper mutual understanding beyond recurring arguments',
  'Couples planning marriage (pre-marital alignment across Needs, Circumstances, Characteristics & Capacity)',
  'Partners experiencing recurring conflicts, communication fatigue, or unspoken expectations',
  'Individuals seeking personal relationship clarity before or during a major life decision',
  'People navigating family, in-law, parent–child, and interpersonal boundary difficulties',
];

export const N3C_COUNSELLING_SERVICES: Array<{
  type: N3cRelationshipServiceType;
  tagline: string;
  focus: string;
}> = [
  { type: 'Individual Relationship Counselling', tagline: 'Clarity & personal insight', focus: 'Explore your own N3C profile, emotional needs, boundaries, and realistic bandwidth privately.' },
  { type: 'Couple Counselling', tagline: 'Mutual-consent 4D comparison', focus: 'Move beyond blame by comparing Needs, Circumstances, Characteristics, and Capacity with a counsellor.' },
  { type: 'Pre-Marital Counselling', tagline: 'Build shared foundations early', focus: 'Align future expectations, family living arrangements, financial habits, and communication styles before marriage.' },
  { type: 'Married-Life Counselling', tagline: 'Navigate evolving life stages', focus: 'Rebalance parenthood, career pressures, joint/nuclear family dynamics, and emotional closeness.' },
  { type: 'Family Relationship Counselling', tagline: 'Intergenerational understanding', focus: 'Separate personal characteristics from family expectations and build respectful household boundaries.' },
  { type: 'Communication Improvement', tagline: 'From reactivity to reflection', focus: 'Bridge direct, passive, assertive, and avoidant styles with practical SSLD listening & expression skills.' },
  { type: 'Conflict Resolution', tagline: 'Structured de-escalation', focus: 'Identify recurring conflict triggers, separate external stressors from personal intent, and build sustainable repair habits.' },
];

export const DEFAULT_N3C_VERSIONS: N3cAssessmentVersion[] = [
  {
    id: 'n3c-ver-2-0',
    code: 'N3C-4D-v2.0',
    title: 'Four-Dimensional N3C Relationship Assessment (SSLD-Aligned)',
    description:
      'Complete 4-dimension (Needs, Circumstances, Characteristics, Capacity) 32-area structured self-reflection and mutual-consent couple comparison instrument.',
    active: true,
    publishedAt: '2026-11-29T00:00:00.000Z',
    publishedBy: 'Head of Personal Counselling & N3C Services',
  },
];

export const DEFAULT_N3C_INTERPRETATION_RULES: N3cInterpretationRulesConfig = {
  id: 'n3c-rules-v2',
  versionId: 'n3c-ver-2-0',
  highNeedThreshold: 4,
  unmetNeedGapThreshold: 2,
  highCircumstancePressureThreshold: 4,
  lowCapacityThreshold: 3,
  strongCapacityThreshold: 4,
  forbidCompatibilityPercentage: true,
  forbidClinicalDiagnosis: true,
  requireMutualConsentForPairing: true,
  autoEscalateSafeguardingConcerns: true,
  updatedAt: '2026-11-29T00:00:00.000Z',
  updatedBy: 'Head of Personal Counselling & N3C Services',
};

export const DEFAULT_N3C_QUESTIONS: N3cQuestionItem[] = N3C_FOUR_DIMENSIONS.flatMap((dim, dimIdx) =>
  dim.areas.map((area, areaIdx) => ({
    id: `n3c-q-${dim.key}-${area.key}`,
    dimension: dim.key,
    areaKey: area.key,
    areaLabel: area.label,
    prompt:
      dim.key === 'needs'
        ? `How strongly do you currently need ${area.label.toLowerCase()} (${area.understand}) to feel valued and fulfilled in this relationship?`
        : dim.key === 'circumstances'
          ? `How much external pressure or influence is ${area.label.toLowerCase()} (${area.understand}) currently placing on your relationship?`
          : dim.key === 'characteristics'
            ? `How would you describe your natural pattern regarding ${area.label.toLowerCase()} (${area.understand})?`
            : `What is your current realistic capacity and bandwidth for ${area.label.toLowerCase()} (${area.understand})?`,
    reflectionHint: area.understand,
    scaleType: dim.key === 'characteristics' ? 'choice' : 'likert_1_5',
    versionId: 'n3c-ver-2-0',
    orderIndex: dimIdx * 10 + areaIdx + 1,
    active: true,
  })),
);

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
    title: 'Relationship Counselling (4D N3C Model)',
    focusAreas: 'Needs · Circumstances · Characteristics · Capacity (Couples, Pre-Marital, Married & Family)',
    description:
      'Our signature SSLD-aligned 4-dimensional relationship framework examining Needs, Circumstances, Characteristics, and Capacity together — never reducing people to compatibility scores.',
    badge: 'Signature 4D N3C',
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

export function makeDefaultNeedsProfile(overrides: Partial<N3cNeedsProfile> = {}): N3cNeedsProfile {
  return {
    emotionalNeeds: 4,
    securityNeeds: 4,
    communicationNeeds: 4,
    personalSpace: 3,
    practicalNeeds: 3,
    intimacyNeeds: 4,
    recognition: 4,
    futureExpectations: 4,
    topUnmetNeedsText: '',
    ...overrides,
  };
}

/**
 * Ensures legacy 3-dimensional or partial N3C assessments safely hydrate all 4 dimensions & 32 areas.
 */
export function normalizeN3cAssessment(raw: N3cIndividualAssessment): N3cIndividualAssessment {
  const needs = makeDefaultNeedsProfile(raw.needs || {});
  const circumstances: N3cCircumstancesProfile = {
    familyInterference: Number(raw.circumstances?.familyInterference) || 3,
    financialStress: Number(raw.circumstances?.financialStress) || 3,
    workPressure: Number(raw.circumstances?.workPressure) || 3,
    socialExpectations: Number(raw.circumstances?.socialExpectations) || 2,
    distanceOrTimeGap: Number(raw.circumstances?.distanceOrTimeGap) || 2,
    healthOrCaregivingLoad: Number(raw.circumstances?.healthOrCaregivingLoad) || 2,
    lifeTransitions: Number(raw.circumstances?.lifeTransitions) || 2,
    externalStressors: Number(raw.circumstances?.externalStressors) || 2,
    livingArrangementType: raw.circumstances?.livingArrangementType || 'Nuclear',
    lifeStageNotes: String(raw.circumstances?.lifeStageNotes || ''),
  };
  const characteristics = {
    communicationStyle: raw.characteristics?.communicationStyle || 'Reflective',
    attachmentPattern: raw.characteristics?.attachmentPattern || 'Secure',
    coreValues:
      Array.isArray(raw.characteristics?.coreValues) && raw.characteristics.coreValues.length > 0
        ? raw.characteristics.coreValues
        : ['Respect', 'Honesty', 'Commitment'],
    temperament: raw.characteristics?.temperament || 'Calm and thoughtful',
    personality: raw.characteristics?.personality || 'Ambivert',
    emotionalExpression: raw.characteristics?.emotionalExpression || 'Measured & Reflective',
    conflictBehaviour: raw.characteristics?.conflictBehaviour || 'Calm Compromise',
    habitsSummary: raw.characteristics?.habitsSummary || 'Structured weekday schedule',
    emotionalNeeds: raw.characteristics?.emotionalNeeds || ['Being heard', 'Appreciation'],
    expectations: raw.characteristics?.expectations || 'Mutual respect and shared partnership',
  };
  const capacity: N3cCapacityProfile = {
    emotionalMaturity: Number(raw.capacity?.emotionalMaturity) || 4,
    empathy: Number(raw.capacity?.empathy) || 4,
    activeListening: Number(raw.capacity?.activeListening) || 3,
    adaptability: Number(raw.capacity?.adaptability) || 4,
    conflictResolution: Number(raw.capacity?.conflictResolution) || 3,
    timeAvailability: Number(raw.capacity?.timeAvailability) || 3,
    financialCapacity: Number(raw.capacity?.financialCapacity) || 4,
    patience: Number(raw.capacity?.patience) || 3,
    responsibility: Number(raw.capacity?.responsibility) || 4,
    willingnessToChange: Number(raw.capacity?.willingnessToChange) || 4,
  };
  return {
    ...raw,
    assessmentMode: raw.assessmentMode || (raw.pairedWithAssessmentId ? 'couple' : 'individual'),
    assessmentVersionId: raw.assessmentVersionId || 'n3c-ver-2-0',
    needs,
    circumstances,
    characteristics,
    capacity,
  };
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

export function computeNeedsAverage(needs: N3cNeedsProfile): number {
  return avg([
    needs.emotionalNeeds,
    needs.securityNeeds,
    needs.communicationNeeds,
    needs.personalSpace,
    needs.practicalNeeds,
    needs.intimacyNeeds,
    needs.recognition,
    needs.futureExpectations,
  ]);
}

export function computeCapacityAverage(cap: N3cCapacityProfile): number {
  return avg([
    cap.emotionalMaturity,
    cap.empathy,
    cap.activeListening,
    cap.adaptability ?? 4,
    cap.conflictResolution,
    cap.timeAvailability ?? 3,
    cap.financialCapacity ?? 4,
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
    circ.lifeTransitions ?? 2,
    circ.externalStressors ?? 2,
  ]);
}

function extractTopNeeds(needs: N3cNeedsProfile, threshold = 4): string[] {
  const map: Array<[string, number]> = [
    ['Emotional Reassurance & Affection', needs.emotionalNeeds],
    ['Security, Trust & Stability', needs.securityNeeds],
    ['Frequent Open Communication', needs.communicationNeeds],
    ['Personal Space & Independence', needs.personalSpace],
    ['Practical Support & Cooperation', needs.practicalNeeds],
    ['Emotional & Physical Intimacy', needs.intimacyNeeds],
    ['Recognition & Appreciation', needs.recognition],
    ['Shared Future & Life Goals', needs.futureExpectations],
  ];
  const high = map.filter(([, v]) => v >= threshold).map(([label]) => label);
  return high.length > 0 ? high : ['Balanced Everyday Connection & Respect'];
}

function summarizePersonProfile(
  rawAssessment: N3cIndividualAssessment,
  rules: N3cInterpretationRulesConfig,
): N3cPersonDimensionSummary {
  const assessment = normalizeN3cAssessment(rawAssessment);
  const needs = assessment.needs!;
  const needsAvg = computeNeedsAverage(needs);
  const capAvg = computeCapacityAverage(assessment.capacity);
  const circAvg = computeCircumstancesPressureAverage(assessment.circumstances);
  const topNeeds = extractTopNeeds(needs, rules.highNeedThreshold);

  const strengths: string[] = [];
  if (assessment.capacity.empathy >= rules.strongCapacityThreshold) strengths.push('High Empathy');
  if (assessment.capacity.activeListening >= rules.strongCapacityThreshold) strengths.push('Strong Communication Capacity');
  if ((assessment.capacity.adaptability ?? 4) >= rules.strongCapacityThreshold) strengths.push('High Adaptability');
  if (assessment.capacity.willingnessToChange >= rules.strongCapacityThreshold) strengths.push('Strong Commitment to Adjustment');
  if (assessment.capacity.responsibility >= rules.strongCapacityThreshold) strengths.push('Accountability & Reliability');
  if (assessment.capacity.emotionalMaturity >= rules.strongCapacityThreshold) strengths.push('Emotional Regulation');
  if (strengths.length === 0) strengths.push('Self-Awareness & Willingness to Reflect');

  return {
    name: assessment.personName,
    needsSummary: `Top needs: ${topNeeds.slice(0, 3).join(', ')}${needs.topUnmetNeedsText ? ` · Unmet note: ${needs.topUnmetNeedsText}` : ''}`,
    topNeeds,
    needsAvg,
    circumstancesSummary: `${assessment.circumstances.livingArrangementType || 'Nuclear'} living context · External load ${circAvg}/5${assessment.circumstances.lifeStageNotes ? ` (${assessment.circumstances.lifeStageNotes})` : ''}`,
    circumstancesPressureAvg: circAvg,
    characteristicsSummary: `${assessment.characteristics.communicationStyle} style · ${assessment.characteristics.personality || 'Ambivert'} · Conflict: ${assessment.characteristics.conflictBehaviour || 'Calm Compromise'} · Values: ${assessment.characteristics.coreValues.join(', ')}`,
    capacitySummary: `Overall relational bandwidth ${capAvg}/5 · Time availability ${assessment.capacity.timeAvailability ?? 3}/5 · Commitment ${assessment.capacity.willingnessToChange}/5`,
    capacityAvg: capAvg,
    topStrengths: strengths,
  };
}

/**
 * Illustrative SSLD N3C Scenario (Partner A frequent emotional communication vs Partner B personal space
 * under heavy work & family responsibilities) — demonstrates why N3C never labels couples "incompatible".
 */
export const N3C_ILLUSTRATIVE_SCENARIO = {
  title: 'Illustrative N3C Case: Emotional Connection vs. Personal Space Under Life Pressures',
  partnerA: {
    personName: 'Partner A (Aarav)',
    needs: makeDefaultNeedsProfile({
      emotionalNeeds: 5,
      communicationNeeds: 5,
      personalSpace: 2,
      securityNeeds: 4,
      recognition: 4,
      topUnmetNeedsText: 'Needs frequent daily emotional check-ins and verbal reassurance.',
    }),
    circumstances: {
      familyInterference: 2,
      financialStress: 3,
      workPressure: 5,
      socialExpectations: 3,
      distanceOrTimeGap: 4,
      healthOrCaregivingLoad: 2,
      lifeTransitions: 3,
      externalStressors: 3,
      livingArrangementType: 'Nuclear' as const,
      lifeStageNotes: 'Demanding professional career with long office hours.',
    },
    characteristics: {
      communicationStyle: 'Expressive' as const,
      attachmentPattern: 'Anxious / Reassurance-Seeking' as const,
      coreValues: ['Closeness', 'Honesty', 'Ambition'],
      temperament: 'Expressive and warm',
      personality: 'Extroverted' as const,
      emotionalExpression: 'Open & Expressive' as const,
      conflictBehaviour: 'Direct Confrontation' as const,
      habitsSummary: 'Seeks conversation immediately after returning from work',
      emotionalNeeds: ['Frequent emotional communication', 'Reassurance'],
      expectations: 'Shared daily debriefs and visible affection',
    },
    capacity: {
      emotionalMaturity: 4,
      empathy: 4,
      activeListening: 4,
      adaptability: 4,
      conflictResolution: 3,
      timeAvailability: 2,
      financialCapacity: 4,
      patience: 3,
      responsibility: 4,
      willingnessToChange: 5,
    },
  },
  partnerB: {
    personName: 'Partner B (Meera)',
    needs: makeDefaultNeedsProfile({
      emotionalNeeds: 3,
      communicationNeeds: 3,
      personalSpace: 5,
      practicalNeeds: 4,
      recognition: 4,
      topUnmetNeedsText: 'Values quiet personal space and practical sharing of household/family responsibilities.',
    }),
    circumstances: {
      familyInterference: 5,
      financialStress: 3,
      workPressure: 3,
      socialExpectations: 4,
      distanceOrTimeGap: 3,
      healthOrCaregivingLoad: 4,
      lifeTransitions: 3,
      externalStressors: 4,
      livingArrangementType: 'Joint Family' as const,
      lifeStageNotes: 'Significant daily family and caregiving responsibilities.',
    },
    characteristics: {
      communicationStyle: 'Reflective' as const,
      attachmentPattern: 'Independent / Space-Seeking' as const,
      coreValues: ['Stability', 'Family Duty', 'Peace'],
      temperament: 'Calm and reserved',
      personality: 'Introverted' as const,
      emotionalExpression: 'Reserved / Internalising' as const,
      conflictBehaviour: 'Withdrawal / Silence' as const,
      habitsSummary: 'Recharges through quiet alone time after caregiving duties',
      emotionalNeeds: ['Personal space', 'Respect and acknowledgement'],
      expectations: 'Calm, unhurried conversations after decompression',
    },
    capacity: {
      emotionalMaturity: 4,
      empathy: 5,
      activeListening: 4,
      adaptability: 4,
      conflictResolution: 4,
      timeAvailability: 2,
      financialCapacity: 3,
      patience: 4,
      responsibility: 5,
      willingnessToChange: 4,
    },
  },
};

/**
 * Generates a full 4-Dimensional N3C Relationship Dynamics Report (Individual or Mutual-Consent Paired).
 * - Evaluates Needs, Circumstances, Characteristics, and Capacity together.
 * - Explicitly distinguishes Self-Reported Information, System-Generated Observations, and Professional Conclusions.
 * - NEVER outputs a compatibility percentage, pass/fail verdict, or mental disorder diagnosis.
 */
export function generateN3cRelationshipReport(
  rawPrimary: N3cIndividualAssessment,
  rawPartner?: N3cIndividualAssessment | null,
  rules: N3cInterpretationRulesConfig = DEFAULT_N3C_INTERPRETATION_RULES,
): N3cRelationshipReport {
  const primary = normalizeN3cAssessment(rawPrimary);
  const partner = rawPartner ? normalizeN3cAssessment(rawPartner) : null;

  const canPair = Boolean(
    partner &&
      primary.partnerComparisonConsent &&
      !primary.partnerConsentWithdrawnAt &&
      partner.partnerComparisonConsent &&
      !partner.partnerConsentWithdrawnAt,
  );

  const profA = summarizePersonProfile(primary, rules);
  const profB = canPair && partner ? summarizePersonProfile(partner, rules) : undefined;

  const safeguardingTriggered = Boolean(
    primary.safeguarding?.coercionOrAbuseConcern ||
      primary.safeguarding?.feelsSafeInRelationship === false ||
      (canPair &&
        (partner?.safeguarding?.coercionOrAbuseConcern ||
          partner?.safeguarding?.feelsSafeInRelationship === false)),
  );

  const avgCapacity = profB ? avg([profA.capacityAvg, profB.capacityAvg]) : profA.capacityAvg;
  const avgCircumstances = profB
    ? avg([profA.circumstancesPressureAvg, profB.circumstancesPressureAvg])
    : profA.circumstancesPressureAvg;

  // 1. NEEDS COMPARISON (Fulfilled, Unmet, Conflicting + SSLD Need ≠ Capacity insight)
  const fulfilledNeeds: string[] = [];
  const unmetNeeds: string[] = [];
  const conflictingNeeds: string[] = [];
  const needsA = primary.needs!;
  const needsB = canPair && partner ? partner.needs! : null;

  if (needsA.topUnmetNeedsText) {
    unmetNeeds.push(`${primary.personName} (Self-Reported): ${needsA.topUnmetNeedsText}`);
  }
  if (needsB?.topUnmetNeedsText && partner) {
    unmetNeeds.push(`${partner.personName} (Self-Reported): ${needsB.topUnmetNeedsText}`);
  }

  if (canPair && partner && needsB) {
    if (needsA.securityNeeds >= rules.highNeedThreshold && needsB.securityNeeds >= rules.highNeedThreshold) {
      fulfilledNeeds.push('Shared high value placed on trust, stability, and long-term security.');
    }
    if (needsA.recognition >= rules.highNeedThreshold && needsB.recognition >= rules.highNeedThreshold) {
      fulfilledNeeds.push('Mutual desire for respect, appreciation, and visible acknowledgement.');
    }
    if (Math.abs(needsA.communicationNeeds - needsB.communicationNeeds) >= rules.unmetNeedGapThreshold) {
      conflictingNeeds.push(
        `Communication frequency contrast: ${primary.personName} rates communication needs ${needsA.communicationNeeds}/5 while ${partner.personName} rates ${needsB.communicationNeeds}/5.`,
      );
    }
    if (Math.abs(needsA.personalSpace - needsB.personalSpace) >= rules.unmetNeedGapThreshold) {
      conflictingNeeds.push(
        `Closeness vs. Personal Space rhythm: ${primary.personName} rates personal space ${needsA.personalSpace}/5 while ${partner.personName} rates ${needsB.personalSpace}/5 — requires structured decompression & connection agreements rather than assuming disinterest.`,
      );
    }
    if (Math.abs(needsA.emotionalNeeds - needsB.emotionalNeeds) >= rules.unmetNeedGapThreshold) {
      conflictingNeeds.push(
        `Emotional expression intensity gap: ${primary.personName} (${needsA.emotionalNeeds}/5) vs. ${partner.personName} (${needsB.emotionalNeeds}/5).`,
      );
    }
    if (Math.abs(needsA.futureExpectations - needsB.futureExpectations) >= rules.unmetNeedGapThreshold) {
      conflictingNeeds.push(
        `Future expectations pacing difference (${primary.personName} ${needsA.futureExpectations}/5 vs. ${partner.personName} ${needsB.futureExpectations}/5) — recommended for structured counselling alignment.`,
      );
    }
    // Check Need vs Partner's Current Time / Emotional Capacity
    if (needsA.emotionalNeeds >= 4 && (partner.capacity.timeAvailability ?? 3) <= rules.lowCapacityThreshold) {
      unmetNeeds.push(
        `${primary.personName} has a strong need for emotional connection (${needsA.emotionalNeeds}/5), while ${partner.personName}'s current time bandwidth is strained (${partner.capacity.timeAvailability ?? 3}/5).`,
      );
    }
    if (needsB.emotionalNeeds >= 4 && (primary.capacity.timeAvailability ?? 3) <= rules.lowCapacityThreshold) {
      unmetNeeds.push(
        `${partner.personName} has a strong need for emotional connection (${needsB.emotionalNeeds}/5), while ${primary.personName}'s current time bandwidth is strained (${primary.capacity.timeAvailability ?? 3}/5).`,
      );
    }
  } else {
    if (needsA.emotionalNeeds >= 4 && (primary.capacity.timeAvailability ?? 3) <= rules.lowCapacityThreshold) {
      unmetNeeds.push(
        `High emotional connection need (${needsA.emotionalNeeds}/5) alongside constrained daily time bandwidth (${primary.capacity.timeAvailability ?? 3}/5).`,
      );
    }
    if (needsA.personalSpace >= 4 && needsA.communicationNeeds >= 4) {
      conflictingNeeds.push(
        'Dual internal priority: balancing high openness/communication with equally strong personal space & independence.',
      );
    }
  }

  if (fulfilledNeeds.length === 0) {
    fulfilledNeeds.push('Baseline clarity on core personal relationship needs provides a constructive foundation for counselling.');
  }
  if (unmetNeeds.length === 0) {
    unmetNeeds.push('No severe acute unmet-need gaps self-reported; continue proactive weekly check-ins as life stages evolve.');
  }
  if (conflictingNeeds.length === 0) {
    conflictingNeeds.push('Core need priorities are broadly aligned across measured dimensions.');
  }

  const needVsCapacityInsight =
    'SSLD Core Principle: Someone may genuinely need emotional support while currently lacking the time, energy, or emotional bandwidth to provide the same level of support to their partner. This is NOT automatically a lack of love or commitment — circumstances and available capacities must always be understood alongside needs.';

  // 2. CIRCUMSTANCES ANALYSIS (All 8 Areas)
  const circumstantialPressures: string[] = [];
  const checkCirc = (circ: N3cCircumstancesProfile, label: string) => {
    const th = rules.highCircumstancePressureThreshold;
    if (circ.familyInterference >= th) circumstantialPressures.push(`${label}: Family environment & boundary pressure (${circ.familyInterference}/5).`);
    if (circ.financialStress >= th) circumstantialPressures.push(`${label}: Financial responsibilities / strain (${circ.financialStress}/5).`);
    if (circ.workPressure >= th) circumstantialPressures.push(`${label}: Demanding professional life & working hours (${circ.workPressure}/5).`);
    if (circ.socialExpectations >= th) circumstantialPressures.push(`${label}: Social & cultural expectations pressure (${circ.socialExpectations}/5).`);
    if (circ.distanceOrTimeGap >= th) circumstantialPressures.push(`${label}: Living arrangement / distance / quality-time constraint (${circ.distanceOrTimeGap}/5 · ${circ.livingArrangementType || 'Nuclear'}).`);
    if (circ.healthOrCaregivingLoad >= th) circumstantialPressures.push(`${label}: Health or caregiving bandwidth load (${circ.healthOrCaregivingLoad}/5).`);
    if ((circ.lifeTransitions ?? 2) >= th) circumstantialPressures.push(`${label}: Active life transition stress (${circ.lifeTransitions}/5 — marriage, parenthood, or relocation).`);
    if ((circ.externalStressors ?? 2) >= th) circumstantialPressures.push(`${label}: Acute external stressors or outside conflicts (${circ.externalStressors}/5).`);
  };
  checkCirc(primary.circumstances, primary.personName);
  if (canPair && partner) checkCirc(partner.circumstances, partner.personName);
  if (circumstantialPressures.length === 0) {
    circumstantialPressures.push('External circumstantial pressures are currently manageable across all 8 environmental domains.');
  }

  // 3. CHARACTERISTICS COMPARISON (All 8 Areas)
  const characteristicDifferences: string[] = [];
  if (canPair && partner) {
    if (primary.characteristics.communicationStyle !== partner.characteristics.communicationStyle) {
      characteristicDifferences.push(
        `Communication style contrast: ${primary.personName} leans ${primary.characteristics.communicationStyle} while ${partner.personName} leans ${partner.characteristics.communicationStyle}.`,
      );
    }
    if (primary.characteristics.conflictBehaviour !== partner.characteristics.conflictBehaviour) {
      characteristicDifferences.push(
        `Conflict behaviour pattern: ${primary.personName} tends toward ${primary.characteristics.conflictBehaviour} whereas ${partner.personName} tends toward ${partner.characteristics.conflictBehaviour}.`,
      );
    }
    if (primary.characteristics.emotionalExpression !== partner.characteristics.emotionalExpression) {
      characteristicDifferences.push(
        `Emotional expression contrast: ${primary.personName} is ${primary.characteristics.emotionalExpression} while ${partner.personName} is ${partner.characteristics.emotionalExpression}.`,
      );
    }
    if (primary.characteristics.attachmentPattern !== partner.characteristics.attachmentPattern) {
      characteristicDifferences.push(
        `Attachment & reassurance rhythm: ${primary.characteristics.attachmentPattern} vs. ${partner.characteristics.attachmentPattern}.`,
      );
    }
    if (characteristicDifferences.length === 0) {
      characteristicDifferences.push(
        'Both individuals share closely aligned communication, conflict, and temperament styles; focus on keeping habits and expectations explicit.',
      );
    }
  } else {
    characteristicDifferences.push(
      `Personal style: ${primary.characteristics.communicationStyle} communication, ${primary.characteristics.personality || 'Ambivert'} temperament, ${primary.characteristics.conflictBehaviour || 'Calm Compromise'} in conflict. (Invite partner with mutual consent to compare paired patterns.)`,
    );
  }

  // 4. CAPACITY ANALYSIS (All 8 Areas)
  const availableCapacities: string[] = [];
  const capacityGaps: string[] = [];
  const checkCap = (name: string, cap: N3cCapacityProfile) => {
    if (cap.empathy >= rules.strongCapacityThreshold) availableCapacities.push(`${name}: Strong empathy (${cap.empathy}/5).`);
    if (cap.willingnessToChange >= rules.strongCapacityThreshold) availableCapacities.push(`${name}: High commitment & willingness to make realistic adjustments (${cap.willingnessToChange}/5).`);
    if ((cap.adaptability ?? 4) >= rules.strongCapacityThreshold) availableCapacities.push(`${name}: Solid adaptability to changing life circumstances (${cap.adaptability ?? 4}/5).`);

    if (cap.emotionalMaturity <= rules.lowCapacityThreshold) capacityGaps.push(`${name}: Build emotional self-regulation tools during high-stress conversations.`);
    if (cap.empathy <= rules.lowCapacityThreshold) capacityGaps.push(`${name}: Practice reflective perspective-taking before offering advice.`);
    if (cap.activeListening <= rules.lowCapacityThreshold) capacityGaps.push(`${name}: Strengthen uninterrupted active listening & clear need-expression.`);
    if ((cap.adaptability ?? 4) <= rules.lowCapacityThreshold) capacityGaps.push(`${name}: Practice flexible adjustment when external routines shift.`);
    if (cap.conflictResolution <= rules.lowCapacityThreshold) capacityGaps.push(`${name}: Adopt structured de-escalation and agreed cool-down pauses.`);
    if ((cap.timeAvailability ?? 3) <= rules.lowCapacityThreshold) capacityGaps.push(`${name}: Time bandwidth constraint (${cap.timeAvailability ?? 3}/5) — protect realistic micro-rituals rather than over-promising hours.`);
    if ((cap.financialCapacity ?? 4) <= rules.lowCapacityThreshold) capacityGaps.push(`${name}: Financial resource constraint (${cap.financialCapacity ?? 4}/5) — co-create transparent budget boundaries.`);
  };
  checkCap(primary.personName, primary.capacity);
  if (canPair && partner) checkCap(partner.personName, partner.capacity);
  if (availableCapacities.length === 0) {
    availableCapacities.push('Active willingness to engage in structured self-reflection and guided counselling.');
  }
  if (capacityGaps.length === 0) {
    capacityGaps.push('Strong relational capacity across emotional regulation, empathy, listening, adaptability, and commitment.');
  }

  // Primary Dynamics Synthesis (Non-Diagnostic, Never Compatibility %)
  let primaryFrictionSource: N3cRelationshipReport['primaryFrictionSource'];
  if (safeguardingTriggered) {
    primaryFrictionSource = 'Safeguarding Priority — Individual Safety First';
  } else if (avgCircumstances >= 3.5 && avgCapacity >= 3.5) {
    primaryFrictionSource = 'External Circumstances (High Capacity Present)';
  } else if (
    (primary.capacity.timeAvailability ?? 3) <= rules.lowCapacityThreshold ||
    (canPair && (partner?.capacity.timeAvailability ?? 3) <= rules.lowCapacityThreshold)
  ) {
    primaryFrictionSource = 'Need vs Current Capacity Bandwidth Gap';
  } else if (conflictingNeeds.length > 0 && canPair && conflictingNeeds[0].includes(':')) {
    primaryFrictionSource = 'Unmet or Competing Relationship Needs';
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
      ...(avgCapacity >= 3.5 ? ['Genuine relational capacity to navigate adjustments together'] : []),
    ]),
  );

  const conflictTriggers: string[] = [];
  if (conflictingNeeds.some((c) => c.toLowerCase().includes('personal space'))) {
    conflictTriggers.push('Pursue–Withdraw cycle: one person seeking immediate emotional reassurance while the other needs quiet decompression time.');
  }
  if (avgCircumstances >= 3.5) {
    conflictTriggers.push('Stress spillover: bringing exhaustion from work hours, finances, or extended-family pressure directly into evening conversations.');
  }
  if (characteristicDifferences.some((d) => d.toLowerCase().includes('conflict behaviour'))) {
    conflictTriggers.push('Mismatched conflict rhythms (e.g., direct confrontation meeting silence/withdrawal) misinterpreted as hostility or indifference.');
  }
  if (conflictTriggers.length === 0) {
    conflictTriggers.push('Unspoken everyday expectations around chores, schedules, or appreciation accumulating without weekly check-ins.');
  }

  const mutualAdjustmentAreas: string[] =
    primaryFrictionSource === 'External Circumstances (High Capacity Present)'
      ? [
          'Frame external pressures (work hours, finances, family expectations) as an "us vs. the circumstance" team problem rather than personal blame.',
          'Set gentle, united boundaries around extended-family or workplace intrusion into protected personal time.',
          'Design realistic 15-minute daily connection micro-rituals that fit current capacity instead of expecting unavailable hours.',
        ]
      : [
          'Translate unspoken expectations into explicit, specific requests ("I need 20 minutes to decompress after work, then I am fully present for a 20-minute talk").',
          'Agree on a non-punitive cool-down signal with a guaranteed return time whenever conflict tone escalates.',
          'Revisit Needs and Capacity monthly so adjustments stay realistic as circumstances shift.',
        ];

  const communicationRecommendations = [
    'Use the SSLD 3-step reflection rule: paraphrase the other person’s underlying need accurately before stating your own viewpoint.',
    'Ask explicitly before difficult talks: "Do you need empathetic listening, space to recharge, or practical problem-solving right now?"',
    'Hold one distraction-free 30-minute weekly N3C check-in covering appreciation, upcoming circumstantial pressures, and one realistic adjustment.',
  ];

  const counsellingRecommendations = safeguardingTriggered
    ? [
        'PRIORITY SAFEGUARDING: Pause joint couple counselling immediately. Prioritise private, individual safety-first counselling and emergency support resources.',
        'Connect confidentially with a qualified safeguarding-trained counsellor or national 24×7 helplines (181 / 112 / 14416).',
      ]
    : [
        canPair
          ? 'Schedule a 60-minute Counsellor-Facilitated N3C Couple Review Session to explore Needs vs. Capacity differences in a neutral space.'
          : 'Schedule a 45-minute Individual N3C Exploration Session (and optionally invite your partner with mutual consent when ready).',
        'Co-create a practical SSLD skill-building plan focusing on communication style translation and sustainable circumstantial boundaries.',
        'Plan a 30-day and 90-day N3C reassessment to observe shifts in circumstances, needs, and relational capacity over time.',
      ];

  const thirtyDayImprovementPlan = [
    {
      week: 'Week 1 (Days 1–7)',
      focus: 'Mapping Needs Without Blame (N)',
      jointExercise: 'Each person shares their top 2 emotional/practical needs using concrete, non-critical language.',
      individualReflection: 'Notice which recurring frustration is actually an unspoken need rather than an attack.',
    },
    {
      week: 'Week 2 (Days 8–14)',
      focus: 'Separating Circumstances From Character (C₁)',
      jointExercise: 'List top external stressors (work, finances, family duties) on paper and design 2 realistic pressure-relief boundaries.',
      individualReflection: 'Distinguish one moment of partner fatigue caused by circumstances from lack of care.',
    },
    {
      week: 'Week 3 (Days 15–21)',
      focus: 'Translating Characteristics & Conflict Styles (C₂)',
      jointExercise: 'Create a shared decompression + return-to-talk agreement that respects both expressive and reflective rhythms.',
      individualReflection: 'Observe how your natural conflict behaviour feels from your partner’s perspective.',
    },
    {
      week: 'Week 4 (Days 22–30)',
      focus: 'Honouring Capacity & Counsellor Follow-Up (C₃)',
      jointExercise: 'Review realistic weekly bandwidth together and bring 3 insights to your scheduled N3C follow-up counselling session.',
      individualReflection: 'Acknowledge concrete growth in empathy, adaptability, and sustainable effort.',
    },
  ];

  const followUpAssessmentSchedule =
    primary.followUpSchedule && primary.followUpSchedule.length > 0
      ? primary.followUpSchedule.map((f, idx) => ({
          checkpoint: `Follow-Up #${idx + 1} (${f.status})`,
          timeframe: f.scheduledDate,
          reassessFocus: `${f.focusDimension === 'all_four' ? 'All 4 N3C Dimensions' : f.focusDimension.toUpperCase()} — ${f.goalSummary}`,
        }))
      : [
          { checkpoint: 'Checkpoint 1 — Initial Counsellor Debrief', timeframe: 'Within 7 days', reassessFocus: 'Validate self-reported N3C profile with professional interview observations' },
          { checkpoint: 'Checkpoint 2 — 30-Day Adjustment Review', timeframe: 'Day 30', reassessFocus: 'Reassess Needs fulfilment, communication habits & circumstantial boundary relief' },
          { checkpoint: 'Checkpoint 3 — 90-Day N3C Reassessment', timeframe: 'Day 90', reassessFocus: 'Full 4-dimension re-evaluation of Needs, Circumstances, Characteristics & Capacity' },
        ];

  return {
    reportId: `n3c-rep-${primary.id}`,
    generatedAt: new Date().toISOString(),
    frameworkAttribution: N3C_FRAMEWORK_ATTRIBUTION,
    assessmentMode: primary.assessmentMode || (canPair ? 'couple' : 'individual'),
    isPairedReport: canPair,
    mutualConsentVerified: canPair,
    safeguardingEscalation: {
      triggered: safeguardingTriggered,
      jointSessionPaused: safeguardingTriggered,
      message: safeguardingTriggered
        ? 'Safety concern flagged: Joint couple sessions are paused by protocol. Please access confidential individual safety support or call 181 / 112 / 14416 immediately.'
        : 'No immediate safeguarding or coercion risk self-reported. Standard confidentiality & consent protocols active.',
      helplines: CRISIS_SUPPORT_HELPLINES,
    },
    attributionLegend: {
      selfReported: 'Individual A & B dimension profiles reflect each person’s confidential self-reported ratings and notes.',
      systemGenerated: 'Needs Comparison, Circumstances Analysis, Characteristics Comparison, Capacity Analysis, and Conflict Triggers are explainable system-generated observations — never compatibility percentages.',
      professionalConclusion: 'Counsellor Observations & Intervention Plan represent qualified professional clinical/counselling judgement after human review.',
    },
    individualA: profA,
    individualB: profB,
    primaryFrictionSource,
    needsComparison: {
      fulfilledNeeds,
      unmetNeeds,
      conflictingNeeds,
      needVsCapacityInsight,
    },
    circumstantialPressures,
    characteristicDifferences,
    capacityAnalysis: {
      availableCapacities,
      capacityGaps,
      realisticLimitationsNote:
        'Capacity fluctuates with sleep, work hours, caregiving duties, and health. Sustainable relationship plans work with current realistic capacity while gently building skills.',
    },
    capacityGaps,
    sharedStrengths,
    conflictTriggers,
    mutualAdjustmentAreas,
    communicationRecommendations,
    counsellingRecommendations,
    counsellorObservations:
      primary.counsellorObservations ||
      'Pending professional counsellor review. Book a Personal Counselling session so an assigned counsellor can add interview insights and tailor your intervention plan.',
    counsellorInterventionPlan: primary.counsellorInterventionPlan,
    thirtyDayImprovementPlan,
    followUpAssessmentSchedule,
    ethicalDisclaimer: N3C_ETHICAL_DISCLAIMER,
  };
}

/**
 * Generates a clean, self-contained printable/downloadable HTML document for any N3C Relationship Dynamics Report.
 */
export function buildN3cDownloadableReportHtml(report: N3cRelationshipReport): string {
  const esc = (s: string) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const listHtml = (items: string[]) =>
    `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>N3C Relationship Dynamics Report — ${esc(report.individualA.name)}${report.individualB ? ` & ${esc(report.individualB.name)}` : ''}</title>
<style>
  body { font-family: system-ui, -apple-system, Segoe UI, sans-serif; color: #0f172a; max-width: 900px; margin: 24px auto; padding: 0 20px; line-height: 1.55; }
  header { background: #142B46; color: #fff; padding: 24px; border-radius: 14px; }
  header h1 { margin: 0 0 6px; font-size: 22px; }
  .badge { display: inline-block; background: #D6B66D; color: #142B46; font-weight: 800; font-size: 11px; padding: 3px 10px; border-radius: 999px; margin-bottom: 8px; }
  .card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 16px 20px; margin: 16px 0; background: #fff; }
  .card h2 { margin: 0 0 8px; font-size: 15px; color: #142B46; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; }
  .notice { background: #fffbeb; border: 1px solid #f59e0b; padding: 12px 16px; border-radius: 10px; font-size: 12px; margin: 14px 0; }
  .tag { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }
  ul { margin: 6px 0; padding-left: 20px; font-size: 13px; }
  li { margin: 4px 0; }
  @media print { body { margin: 0; } }
</style>
</head>
<body>
  <header>
    <div class="badge">THE COUNSELLOR · 4-DIMENSIONAL N3C RELATIONSHIP DYNAMICS REPORT</div>
    <h1>${esc(report.individualA.name)}${report.individualB ? ` &amp; ${esc(report.individualB.name)}` : ' — Individual N3C Profile'}</h1>
    <div style="font-size:12px;opacity:.9;">Report ID: ${esc(report.reportId)} · Generated: ${esc(report.generatedAt.slice(0, 10))} · Mode: ${esc(report.isPairedReport ? 'Mutual-Consent Paired Couple Analysis' : 'Individual Assessment')}</div>
    <div style="font-size:11px;opacity:.8;margin-top:6px;">${esc(report.frameworkAttribution)}</div>
  </header>

  <div class="notice"><strong>Ethical &amp; Non-Diagnostic Notice:</strong> ${esc(report.ethicalDisclaimer)}</div>

  ${report.safeguardingEscalation.triggered ? `<div class="notice" style="background:#fef2f2;border-color:#dc2626;color:#7f1d1d;"><strong>SAFEGUARDING ESCALATION:</strong> ${esc(report.safeguardingEscalation.message)}</div>` : ''}

  <div class="card">
    <div class="tag">Self-Reported Profiles (Needs · Circumstances · Characteristics · Capacity)</div>
    <h2>1. Individual 4-Dimensional N3C Profile${report.individualB ? 's' : ''}</h2>
    <div class="grid">
      <div>
        <strong>${esc(report.individualA.name)}</strong>
        <ul>
          <li><strong>Needs (${report.individualA.needsAvg}/5):</strong> ${esc(report.individualA.needsSummary)}</li>
          <li><strong>Circumstances (${report.individualA.circumstancesPressureAvg}/5 load):</strong> ${esc(report.individualA.circumstancesSummary)}</li>
          <li><strong>Characteristics:</strong> ${esc(report.individualA.characteristicsSummary)}</li>
          <li><strong>Capacity (${report.individualA.capacityAvg}/5):</strong> ${esc(report.individualA.capacitySummary)}</li>
        </ul>
      </div>
      ${report.individualB ? `<div>
        <strong>${esc(report.individualB.name)}</strong>
        <ul>
          <li><strong>Needs (${report.individualB.needsAvg}/5):</strong> ${esc(report.individualB.needsSummary)}</li>
          <li><strong>Circumstances (${report.individualB.circumstancesPressureAvg}/5 load):</strong> ${esc(report.individualB.circumstancesSummary)}</li>
          <li><strong>Characteristics:</strong> ${esc(report.individualB.characteristicsSummary)}</li>
          <li><strong>Capacity (${report.individualB.capacityAvg}/5):</strong> ${esc(report.individualB.capacitySummary)}</li>
        </ul>
      </div>` : ''}
    </div>
  </div>

  <div class="card">
    <div class="tag">System-Generated Explainable Observations</div>
    <h2>2. Primary Dynamics Focus: ${esc(report.primaryFrictionSource)}</h2>
    <p style="font-size:13px;"><strong>SSLD Distinction:</strong> ${esc(report.needsComparison.needVsCapacityInsight)}</p>
    <div class="grid">
      <div><strong>Needs — Fulfilled</strong>${listHtml(report.needsComparison.fulfilledNeeds)}</div>
      <div><strong>Needs — Unmet</strong>${listHtml(report.needsComparison.unmetNeeds)}</div>
      <div><strong>Needs — Competing / Contrasting</strong>${listHtml(report.needsComparison.conflictingNeeds)}</div>
    </div>
  </div>

  <div class="grid">
    <div class="card"><h2>3. Circumstances Analysis</h2>${listHtml(report.circumstantialPressures)}</div>
    <div class="card"><h2>4. Characteristics Comparison</h2>${listHtml(report.characteristicDifferences)}</div>
    <div class="card"><h2>5. Capacity Analysis</h2><strong>Available Strengths:</strong>${listHtml(report.capacityAnalysis.availableCapacities)}<strong>Bandwidth / Skill Gaps:</strong>${listHtml(report.capacityAnalysis.capacityGaps)}</div>
    <div class="card"><h2>6. Shared Strengths &amp; Conflict Triggers</h2><strong>Strengths:</strong>${listHtml(report.sharedStrengths)}<strong>Conflict Triggers:</strong>${listHtml(report.conflictTriggers)}</div>
  </div>

  <div class="card">
    <h2>7. Mutual Adjustment Opportunities &amp; Counselling Recommendations</h2>
    <strong>Adjustment Opportunities:</strong>${listHtml(report.mutualAdjustmentAreas)}
    <strong>Counselling Recommendations:</strong>${listHtml(report.counsellingRecommendations)}
  </div>

  <div class="card">
    <div class="tag">Professional Counsellor Review</div>
    <h2>8. Professional Observations &amp; Personalised Intervention Plan</h2>
    <p style="font-size:13px;">${esc(report.counsellorObservations)}</p>
    ${report.counsellorInterventionPlan ? `<p style="font-size:13px;"><strong>Intervention Plan:</strong> ${esc(report.counsellorInterventionPlan)}</p>` : ''}
  </div>

  <div class="card">
    <h2>9. 4-Week Personalised Action Plan &amp; Follow-Up Assessment Schedule</h2>
    ${report.thirtyDayImprovementPlan.map((w) => `<p style="font-size:13px;"><strong>${esc(w.week)} — ${esc(w.focus)}:</strong> Joint: ${esc(w.jointExercise)} | Individual: ${esc(w.individualReflection)}</p>`).join('')}
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:12px 0;" />
    <strong>Follow-Up Schedule:</strong>
    ${listHtml(report.followUpAssessmentSchedule.map((f) => `${f.checkpoint} (${f.timeframe}): ${f.reassessFocus}`))}
  </div>
</body>
</html>`;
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
