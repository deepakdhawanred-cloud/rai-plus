// ============================================================================
// The Counsellor / Rai Plus — Native Web DMIT (Dermatoglyphics Multiple
// Intelligence Test) Scoring & Life Time Report Generation Engine
//
// DPDP & Privacy-First Design:
// Stores ONLY dermatoglyphic pattern codes, ridge counts (RC), and ATD angles.
// Raw biometric fingerprint images are NEVER stored or required.
// ============================================================================

export type FingerKey =
  | 'L1'
  | 'L2'
  | 'L3'
  | 'L4'
  | 'L5'
  | 'R1'
  | 'R2'
  | 'R3'
  | 'R4'
  | 'R5';

export type DmitPatternCode =
  | 'W1' // Target / Concentric Whorl (Cognitive)
  | 'W2' // Spiral Whorl (Cognitive)
  | 'W3' // Elongated Whorl (Cognitive)
  | 'W3.2' // Composite / Double Loop Whorl (Integrated)
  | 'W4' // Imploding Whorl (Cognitive)
  | 'W4.2' // Central Pocket / Peacock Eye Whorl (Cognitive)
  | 'UL' // Ulnar Loop (Affective)
  | 'RL' // Radial Loop (Critical)
  | 'AS' // Simple Arch (Reflective)
  | 'AT'; // Tented Arch (Reflective)

export type DiscBirdId = 'eagle' | 'peacock' | 'dove' | 'owl';

export type AcquiringStyleId =
  | 'cognitive'
  | 'affective'
  | 'critical'
  | 'reflective'
  | 'integrated';

export interface FingerInput {
  pattern: DmitPatternCode;
  ridgeCount: number; // 0 to 45 typical ridge count
}

export interface DmitClientProfile {
  fullName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  email: string;
  address: string;
  studentId?: string;
  classSection?: string;
  reportDate: string;
  counsellorName: string;
  centerName: string;
  centerAddress: string;
  counsellorRemarks: string;
}

export interface DmitAssessmentInput {
  profile: DmitClientProfile;
  fingers: Record<FingerKey, FingerInput>;
  atdLeftDeg: number;
  atdRightDeg: number;
  guardianConsentConfirmed: boolean;
}

export interface DmitPatternSpec {
  code: DmitPatternCode;
  label: string;
  family: AcquiringStyleId;
  birdAffinity: DiscBirdId;
  shortDesc: string;
}

export const DMIT_PATTERNS: DmitPatternSpec[] = [
  { code: 'W1', label: 'W1 · Target / Concentric Whorl', family: 'cognitive', birdAffinity: 'eagle', shortDesc: 'Goal-focused, strong self-belief' },
  { code: 'W2', label: 'W2 · Spiral Whorl', family: 'cognitive', birdAffinity: 'eagle', shortDesc: 'Self-driven, perfection-oriented' },
  { code: 'W3', label: 'W3 · Elongated Whorl', family: 'cognitive', birdAffinity: 'owl', shortDesc: 'Analytical, cautious, methodical' },
  { code: 'W3.2', label: 'W3.2 · Composite / Double Loop', family: 'integrated', birdAffinity: 'owl', shortDesc: 'Multi-perspective, analytical integration' },
  { code: 'W4', label: 'W4 · Imploding Whorl', family: 'cognitive', birdAffinity: 'owl', shortDesc: 'Detail-focused, systematic thinker' },
  { code: 'W4.2', label: 'W4.2 · Central Pocket / Peacock Eye', family: 'cognitive', birdAffinity: 'peacock', shortDesc: 'Aesthetic, sharp observation & charm' },
  { code: 'UL', label: 'UL · Ulnar Loop', family: 'affective', birdAffinity: 'dove', shortDesc: 'Empathetic, adaptable, team-oriented' },
  { code: 'RL', label: 'RL · Radial Loop', family: 'critical', birdAffinity: 'peacock', shortDesc: 'Out-of-the-box, independent, questioning' },
  { code: 'AS', label: 'AS · Simple Arch', family: 'reflective', birdAffinity: 'dove', shortDesc: 'High plasticity, step-by-step learner' },
  { code: 'AT', label: 'AT · Tented Arch', family: 'reflective', birdAffinity: 'peacock', shortDesc: 'Enthusiastic sponge learner, creative' },
];

export const FINGER_META: Array<{
  key: FingerKey;
  hand: 'Left' | 'Right';
  brainHemisphere: 'Right Brain' | 'Left Brain';
  lobeName: string;
  lobeGroup: 'Prefrontal' | 'Frontal' | 'Parietal' | 'Temporal' | 'Occipital';
  fingerName: string;
  functions: string;
}> = [
  {
    key: 'R1',
    hand: 'Right',
    brainHemisphere: 'Left Brain',
    lobeName: 'R1 Left Prefrontal',
    lobeGroup: 'Prefrontal',
    fingerName: 'Right Thumb',
    functions: 'Rational Thinking, Planning, Co-ordinating, Controlling, Executing, Behavior, Self Achievement',
  },
  {
    key: 'R2',
    hand: 'Right',
    brainHemisphere: 'Left Brain',
    lobeName: 'R2 Left Frontal Lobe',
    lobeGroup: 'Frontal',
    fingerName: 'Right Index',
    functions: 'Logical Reasoning, Computation Process, Analysis, Conceptual Understanding, Numeric, Grammar & Linguistic',
  },
  {
    key: 'R3',
    hand: 'Right',
    brainHemisphere: 'Left Brain',
    lobeName: 'R3 Left Parietal Lobe',
    lobeGroup: 'Parietal',
    fingerName: 'Right Middle',
    functions: 'Fine Motor Skills, Finger Movements, Action Identification, Control of Hands & Gesture, Eye-Hand Co-ordination',
  },
  {
    key: 'R4',
    hand: 'Right',
    brainHemisphere: 'Left Brain',
    lobeName: 'R4 Left Temporal Lobe',
    lobeGroup: 'Temporal',
    fingerName: 'Right Ring',
    functions: 'Language Ability, Language Understanding, Identification, Memory Ability, Audio Processing',
  },
  {
    key: 'R5',
    hand: 'Right',
    brainHemisphere: 'Left Brain',
    lobeName: 'R5 Left Occipital Lobe',
    lobeGroup: 'Occipital',
    fingerName: 'Right Little',
    functions: 'Visual Identification, Reading, Interpretation, Observation',
  },
  {
    key: 'L1',
    hand: 'Left',
    brainHemisphere: 'Right Brain',
    lobeName: 'L1 Right Prefrontal',
    lobeGroup: 'Prefrontal',
    fingerName: 'Left Thumb',
    functions: 'Leadership, Interpersonal, Creativity, Goal, Visualisation, Determination, Self Esteem, Intuition',
  },
  {
    key: 'L2',
    hand: 'Left',
    brainHemisphere: 'Right Brain',
    lobeName: 'L2 Right Frontal Lobe',
    lobeGroup: 'Frontal',
    fingerName: 'Left Index',
    functions: '3-D Imagination, Idea Formation, Visualisation, Visual and Spatial Ability',
  },
  {
    key: 'L3',
    hand: 'Left',
    brainHemisphere: 'Right Brain',
    lobeName: 'L3 Right Parietal Lobe',
    lobeGroup: 'Parietal',
    fingerName: 'Left Middle',
    functions: 'Gross Motor Skills, Body Movement, Sports, Dance, Swimming, Jogging, Outdoor Activities, Balancing Body',
  },
  {
    key: 'L4',
    hand: 'Left',
    brainHemisphere: 'Right Brain',
    lobeName: 'L4 Right Temporal Lobe',
    lobeGroup: 'Temporal',
    fingerName: 'Left Ring',
    functions: 'Music, Emotions, Feelings, Tone Recognition, Pitch Appreciation',
  },
  {
    key: 'L5',
    hand: 'Left',
    brainHemisphere: 'Right Brain',
    lobeName: 'L5 Right Occipital Lobe',
    lobeGroup: 'Occipital',
    fingerName: 'Left Little',
    functions: 'Visualization, Visual Appreciation, Art, Aesthetic Recognition',
  },
];

export interface BirdProfileContent {
  id: DiscBirdId;
  name: string;
  discCode: 'D' | 'I' | 'S' | 'C';
  discTrait: string;
  tagline: string;
  shortSummary: string;
  typicalBehaviour: string[];
  extremeBehaviour: string[];
  turnsOn: string;
  turnsOff: string;
  loves: string;
  hates: string;
  motivatedBy: string;
  prefersTo: string;
  watchOutFor: string[];
  successTips: string[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  compatibility: Record<
    DiscBirdId,
    { dynamic: string; tips: string }
  >;
}

export const DISC_BIRD_PROFILES: Record<DiscBirdId, BirdProfileContent> = {
  eagle: {
    id: 'eagle',
    name: 'EAGLE',
    discCode: 'D',
    discTrait: 'DOMINANT',
    tagline: 'DECISIVE & GOAL-DRIVEN',
    shortSummary:
      'Eagles are dominant, task-oriented achievers with a sharp eye on targets and opportunities. Stimulated by challenges, they are decisive, direct, and natural go-getters.',
    typicalBehaviour: [
      'Direct, action-oriented, and focused on bottom-line results.',
      'Enjoys tough challenges, authority, and setting bold targets.',
      'Makes quick decisions and takes ownership in crises.',
      'Confident, competitive, and energized by winning milestones.',
    ],
    extremeBehaviour: [
      'Can appear blunt, impatient, or overly forceful under stress.',
      'May overlook subtle details or teammates’ emotional reactions.',
      'Dislikes slow bureaucracy and excessive consensus building.',
    ],
    turnsOn: 'Clear authority, measurable goals, fast execution, respect for competence, and autonomy to lead.',
    turnsOff: 'Indecisiveness, rambling explanations, micromanagement, and low ambition.',
    loves: 'Targets, speed, authority, winning challenges, concise facts, direct feedback, independence.',
    hates: 'Excuses, slow pace, indecisive meetings, loss of control, repetitive micromanagement.',
    motivatedBy: 'Leadership challenges, tangible achievements, recognition for results, and freedom to execute.',
    prefersTo: 'Take charge of projects, set aggressive timelines, solve tough obstacles, and delegate routine details.',
    watchOutFor: [
      'Slow down occasionally to listen actively to teammates’ ideas.',
      'Verify critical details before committing to irreversible decisions.',
      'Balance task urgency with empathy and relationship care.',
    ],
    successTips: [
      'Pair your speed with an analytical checklist or trusted advisor.',
      'Explain the "why" behind decisions so teams rally behind your vision.',
      'Channel competitiveness into elevating the entire team’s standards.',
    ],
    swot: {
      strengths: ['Decisive leadership', 'High goal focus', 'Courage under pressure', 'Fast problem solver'],
      weaknesses: ['Impatience with details', 'Can sound overly blunt', 'Dislikes routine'],
      opportunities: ['Entrepreneurship & CEO tracks', 'Turnaround leadership', 'Defence / Civil command'],
      threats: ['Burnout from over-driving', 'Friction with sensitive teammates'],
    },
    compatibility: {
      eagle: {
        dynamic: 'Two Eagles create unstoppable momentum on shared goals, provided roles and decision boundaries are clearly split.',
        tips: 'Agree upfront on who owns which domain; compete against external goals rather than each other.',
      },
      peacock: {
        dynamic: 'High-energy duo: Eagle supplies strategic drive while Peacock brings warmth, charm, and big creative ideas.',
        tips: 'Appreciate Peacock’s social flair and keep conversations upbeat while gently anchoring timelines.',
      },
      dove: {
        dynamic: 'Complementary balance: Eagle drives direction while Dove ensures stability, loyalty, and team harmony.',
        tips: 'Soften your delivery tone, give Dove time to process changes, and express appreciation openly.',
      },
      owl: {
        dynamic: 'Employer’s dream pairing: both are task-focused; Eagle drives speed while Owl guarantees precision and quality.',
        tips: 'Give Owl written facts and reasonable time to validate details before demanding final sign-off.',
      },
    },
  },
  peacock: {
    id: 'peacock',
    name: 'PEACOCK',
    discCode: 'I',
    discTrait: 'INFLUENTIAL',
    tagline: 'EXPRESSIVE & INSPIRING',
    shortSummary:
      'Peacocks are enthusiastic, persuasive communicators who thrive around people, storytelling, and creative visibility. Optimistic and inspiring, they energize every room.',
    typicalBehaviour: [
      'Warm, expressive, optimistic, and naturally persuasive.',
      'Builds rapport effortlessly and thrives in collaborative, lively settings.',
      'Generates fresh creative ideas and inspires teams during setbacks.',
      'Enjoys public speaking, mentoring, networking, and recognition.',
    ],
    extremeBehaviour: [
      'Can over-commit or talk past critical details when excited.',
      'May struggle with monotonous solitary paperwork or rigid routines.',
      'Sensitive to social rejection or cold, overly critical environments.',
    ],
    turnsOn: 'Appreciation, creative freedom, lively teamwork, public recognition, and inspiring big-picture visions.',
    turnsOff: 'Rigid isolation, overly blunt criticism, monotonous spreadsheets, and negative skepticism.',
    loves: 'Brainstorming, recognition, storytelling, friendly collaboration, variety, celebration of wins.',
    hates: 'Boring routine, isolation, harsh fault-finding, feeling ignored, rigid micro-rules.',
    motivatedBy: 'Social impact, creative expression, positive encouragement, and opportunities to inspire others.',
    prefersTo: 'Collaborate in energetic teams, pitch bold ideas, motivate people, and explore novel approaches.',
    watchOutFor: [
      'Write down commitments and deadlines immediately so promises stay solid.',
      'Pause to listen deeply before jumping to the next exciting idea.',
      'Use simple daily checklists to anchor follow-through.',
    ],
    successTips: [
      'Pair your charisma with 15-minute daily planning blocks.',
      'Channel storytelling into leadership, media, teaching, or entrepreneurship.',
      'Partner with detail-oriented teammates to scale your creative vision.',
    ],
    swot: {
      strengths: ['Charismatic communication', 'High creativity & optimism', 'Natural networker', 'Inspires teams'],
      weaknesses: ['Time-management drift', 'Can overlook fine print', 'Dislikes repetitive follow-up'],
      opportunities: ['Media, PR & Branding', 'Leadership & Coaching', 'Design & Creative Innovation'],
      threats: ['Scattered focus across too many projects', 'Over-relying on approval'],
    },
    compatibility: {
      eagle: {
        dynamic: 'Dynamic powerhouse: Eagle keeps execution sharp while Peacock builds morale and stakeholder buy-in.',
        tips: 'Keep updates concise and outcome-focused; respect Eagle’s deadlines.',
      },
      peacock: {
        dynamic: 'Fun, creative, and deeply supportive — just watch that brainstorming turns into scheduled action!',
        tips: 'Set clear action owners and calendar reminders at the end of every exciting discussion.',
      },
      dove: {
        dynamic: 'Warm, caring, people-first partnership built on kindness, trust, and mutual encouragement.',
        tips: 'Slow your pace slightly so Dove feels heard, and follow through consistently on promises.',
      },
      owl: {
        dynamic: 'Strong complementary pair: Owl brings structure and precision while Peacock brings warmth and flexibility.',
        tips: 'Present ideas with organized facts and give Owl quiet space to review before deciding.',
      },
    },
  },
  dove: {
    id: 'dove',
    name: 'DOVE',
    discCode: 'S',
    discTrait: 'STEADY',
    tagline: 'HARMONIOUS & DEPENDABLE',
    shortSummary:
      'Doves are people-oriented, loyal, empathetic, and extraordinarily steady team players. Relationships and trust come first, making them beloved anchors in families and teams.',
    typicalBehaviour: [
      'Calm, patient, compassionate, and deeply loyal to family and team.',
      'Excellent listener who resolves conflict with empathy and diplomacy.',
      'Steady, reliable, and diligent once clear expectations are established.',
      'Creates psychologically safe, harmonious environments.',
    ],
    extremeBehaviour: [
      'May avoid necessary confrontation or hesitate to say "no".',
      'Can feel stressed by sudden, unexplained changes or aggressive pressure.',
      'Sometimes prioritizes others’ comfort over personal ambition.',
    ],
    turnsOn: 'Sincere appreciation, stable routines, collaborative teamwork, clear expectations, and warm relationships.',
    turnsOff: 'Sudden chaos, public confrontation, harsh criticism, and selfish or disloyal behaviour.',
    loves: 'Harmony, loyalty, helping others grow, steady progress, family warmth, honest teamwork.',
    hates: 'Aggression, abrupt unannounced changes, conflict, betrayal of trust, high-pressure ultimatums.',
    motivatedBy: 'Meaningful service, loyal relationships, security, sincere gratitude, and steady mastery.',
    prefersTo: 'Work in cooperative teams, follow clear milestones, support people empathetically, and build lasting trust.',
    watchOutFor: [
      'Practice polite, firm assertiveness when your workload is full.',
      'Embrace gradual change as a growth opportunity rather than a threat.',
      'Voice your own valuable ideas earlier in group discussions.',
    ],
    successTips: [
      'Your consistency beats bursts of raw talent over a 10-year horizon.',
      'Break big unfamiliar transitions into small, calm daily steps.',
      'Leverage your high empathy in healthcare, counselling, education, HR, or diplomacy.',
    ],
    swot: {
      strengths: ['Deep empathy & patience', 'Unshakeable loyalty', 'Calm under friction', 'Dependable execution'],
      weaknesses: ['Hesitant in conflict', 'Slow to embrace abrupt change', 'May under-sell achievements'],
      opportunities: ['Counselling, Teaching & HR', 'Healthcare & Service Leadership', 'Long-term client stewardship'],
      threats: ['Being taken for granted', 'Missed opportunities from playing too safe'],
    },
    compatibility: {
      eagle: {
        dynamic: 'Eagle protects and drives goals while Dove keeps morale and relationships thriving.',
        tips: 'Don’t take Eagle’s direct tone personally; speak concisely and stand firm on realistic timelines.',
      },
      peacock: {
        dynamic: 'Joyful, affectionate bond where Peacock brings spark and Dove provides steady grounded warmth.',
        tips: 'Enjoy Peacock’s enthusiasm while gently helping turn fun plans into steady routines.',
      },
      dove: {
        dynamic: 'Peaceful, loyal, and deeply understanding — remember to set clear deadlines so decisions don’t stall.',
        tips: 'Encourage each other to take bold, constructive leaps together.',
      },
      owl: {
        dynamic: 'Calm, respectful, methodical partnership — Owl provides analytical decisiveness and Dove brings warmth.',
        tips: 'Let Owl lead technical trade-offs while Dove nurtures people alignment and emotional care.',
      },
    },
  },
  owl: {
    id: 'owl',
    name: 'OWL',
    discCode: 'C',
    discTrait: 'COMPLIANT',
    tagline: 'ANALYTICAL',
    shortSummary:
      'Owls are logical, methodical, detail-oriented thinkers who value accuracy, structure, and excellence. Naturally curious problem solvers, they minimize risk through careful planning.',
    typicalBehaviour: [
      'Naturally curious, logical, thorough, and committed to high quality and accuracy.',
      'Prefers structured plans, verified facts, and clear step-by-step systems.',
      'Well-organised, punctual, hardworking, responsible, and reliable.',
      'Thinks things through carefully to minimize risks and avoid errors.',
    ],
    extremeBehaviour: [
      'Can become overly perfectionist, cautious, or slow to decide when data feels incomplete.',
      'May seem reserved, rule-bound, or critical when standards slip.',
      'Prefers facts over unstructured emotional displays.',
    ],
    turnsOn:
      'Quality results, precision, structured environments, logical step-by-step plans, and sufficient time to analyze thoroughly.',
    turnsOff:
      'Disorganisation, vague expectations, rushed shortcuts, poor quality standards, and unreliable information.',
    loves:
      'Being methodical, planning in detail, logical analysis, accurate records, quiet focus, clear instructions, professionalism, and excellence.',
    hates:
      'Low standards, being rushed, untidiness, vagueness, inaccurate information, shortcuts, and disorganized environments.',
    motivatedBy:
      'Sufficient time to finish and verify work, peaceful focus, organized quality systems, and mastery of complex problems.',
    prefersTo:
      'Work with tested systems, double-check data, analyze all options before deciding, and persuade through logical reasoning.',
    watchOutFor: [
      'Do not focus so much on micro-details that you lose sight of the Big Picture.',
      'Avoid over-planning to the point of missing timely execution.',
      'Remember that 80% ready and launched beats 100% perfected too late.',
    ],
    successTips: [
      'Keep your Big Picture life goal visible while working through details.',
      'Step outside your comfort zone in small calculated experiments.',
      'Use your analytical strength to learn from setbacks rapidly rather than fearing mistakes.',
    ],
    swot: {
      strengths: ['Analytical style & observation', 'Thorough & accurate', 'Logical problem solver', 'Conscientious & even-tempered'],
      weaknesses: ['Takes longer to decide', 'Dual thoughts / over-analysis', 'Prefers not to verbalise feelings'],
      opportunities: ['Quality & Compliance leadership', 'Research, Engineering & Strategy', 'Rational systems architect'],
      threats: ['Analysis paralysis', 'Doing the job right rather than doing the right job'],
    },
    compatibility: {
      eagle: {
        dynamic: 'Both are task-oriented ("get work done"), making Owl + Eagle an employer’s delight. Balance Owl’s caution with Eagle’s speed.',
        tips: 'Be assertive, align on deadlines/budgets, and keep Eagle updated with clear milestone facts.',
      },
      peacock: {
        dynamic: 'Complementary strengths: Owl helps Peacock stay organized and focused, while Peacock encourages Owl to be flexible and take creative leaps.',
        tips: 'Appreciate Peacock’s warmth and humor while gently guiding timelines and objective details.',
      },
      dove: {
        dynamic: 'Respectful, calm, and cooperative — pair Owl’s analytical clarity with Dove’s emotional intelligence.',
        tips: 'Give Dove patience, warmth, and generous lead time while taking initiative on tough decisions.',
      },
      owl: {
        dynamic: 'High-precision duo that collaborates smoothly until technical viewpoints clash.',
        tips: 'Stay open to alternative logical paths, avoid over-analyzing, and agree when 80% clarity is enough to act.',
      },
    },
  },
};

export interface MiDetailResult {
  id:
    | 'intrapersonal'
    | 'interpersonal'
    | 'logical'
    | 'linguistic'
    | 'naturalist'
    | 'visual'
    | 'kinesthetic'
    | 'musical';
  name: string;
  shortLabel: string;
  pct: number;
  rank: number;
  subBars: Array<{ label: string; pct: number }>;
  intro: string;
  characteristics: string[];
  careers: string;
  personalities: string;
  remedies: string[];
}

export interface CareerCategoryResult {
  category: string;
  scorePct: number;
  options: Array<{ title: string; stars: 1 | 2 | 3 | 4 | 5 }>;
}

export interface DmitComputedReport {
  trc: number;
  trcBand: {
    label: 'Adequate (upto 140)' | 'Normal (141-180)' | 'High (181-200)' | 'Excellent (Above 200)';
    tierKey: 'adequate' | 'normal' | 'high' | 'excellent';
    description: string;
  };
  brainDominance: {
    leftPct: number;
    rightPct: number;
    dominant: 'Left Brain' | 'Right Brain' | 'Balanced Whole Brain';
  };
  fiveLobes: {
    prefrontal: number;
    frontal: number;
    parietal: number;
    temporal: number;
    occipital: number;
  };
  splitLobes: Array<{
    key: FingerKey;
    hand: 'Left' | 'Right';
    brainHemisphere: 'Left Brain' | 'Right Brain';
    lobeName: string;
    pattern: DmitPatternCode;
    ridgeCount: number;
    pct: number;
    band: 'Strong' | 'Good' | 'Average' | 'Weak';
    functions: string;
  }>;
  atd: {
    leftDeg: number;
    rightDeg: number;
    avgDeg: number;
    bandKey: 'very_high' | 'high' | 'quick' | 'slow';
    bandTitle: string;
    degreeRange: string;
    summary: string;
    characteristics: string[];
    recommendations: string[];
  };
  acquiringMethods: Array<{
    id: AcquiringStyleId;
    title: string;
    patternLabel: string;
    pct: number;
    traits: string[];
    guidingMethods: string[];
  }>;
  vak: {
    visualPct: number;
    auditoryPct: number;
    kinestheticPct: number;
    dominant: 'Visual' | 'Auditory' | 'Kinesthetic';
  };
  quotients: {
    iq: number;
    eq: number;
    aq: number;
    cq: number;
  };
  multipleIntelligences: MiDetailResult[];
  mackenzie: {
    analyticalPct: number;
    interactivePct: number;
    introspectivePct: number;
  };
  riasec: {
    topCode: string;
    dimensions: Array<{
      code: 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
      name: string;
      archetype: string;
      totalPct: number;
      factors: [
        { label: string; pct: number },
        { label: string; pct: number },
      ];
    }>;
  };
  activities: Array<{ name: string; pct: number }>;
  careerCategories: CareerCategoryResult[];
  streamSelection: {
    sciencePct: number;
    commercePct: number;
    artsPct: number;
    recommended: 'Science' | 'Commerce' | 'Arts';
  };
  personality: {
    primaryBird: DiscBirdId;
    secondaryBird: DiscBirdId;
    primaryProfile: BirdProfileContent;
    secondaryProfile: BirdProfileContent;
  };
  leadership: {
    objectDrivenPct: number;
    conceptDrivenPct: number;
    taskOrientedPct: number;
    relationshipOrientedPct: number;
  };
  thoughtProcess: {
    actionPct: number;
    thinkingPct: number;
    tactilePct: number;
    auditoryPct: number;
    visualPct: number;
  };
  makingSense: {
    tastePct: number;
    smellPct: number;
    touchPct: number;
    listenPct: number;
    seePct: number;
  };
  ethicalDisclaimer: string;
}

export interface DmitReportRecord {
  id: string;
  schoolId: string;
  createdByUserId: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  input: DmitAssessmentInput;
  report: DmitComputedReport;
}

export const DMIT_ETHICAL_DISCLAIMER =
  'The results in this DMIT Life Time Report are generated solely from dermatoglyphic pattern codes, ridge counts, and ATD angles submitted with the consent of the candidate (or parent/guardian for minors). Raw fingerprint images are NOT stored in Rai Plus. This report is an informational self-reflection and educational guidance tool—not a medical, psychiatric, or clinical IQ diagnosis—and does not guarantee academic or career outcomes. Always pair these insights with personal observation, academic effort, and qualified counsellor guidance.';

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function normalizeTo100(values: number[]): number[] {
  const safe = values.map((v) => Math.max(0.01, Number.isFinite(v) ? v : 0.01));
  const sum = safe.reduce((a, b) => a + b, 0);
  const raw = safe.map((v) => r2((v / sum) * 100));
  const diff = r2(100 - raw.reduce((a, b) => a + b, 0));
  if (raw.length > 0 && Math.abs(diff) <= 0.1) {
    raw[0] = r2(raw[0] + diff);
  }
  return raw;
}

function scoreToStars(scorePct: number): 1 | 2 | 3 | 4 | 5 {
  if (scorePct >= 82) return 5;
  if (scorePct >= 68) return 4;
  if (scorePct >= 54) return 3;
  if (scorePct >= 40) return 2;
  return 1;
}

function getPatternSpec(code: DmitPatternCode): DmitPatternSpec {
  return DMIT_PATTERNS.find((p) => p.code === code) || DMIT_PATTERNS[0];
}

const MI_STATIC_CONTENT: Record<
  MiDetailResult['id'],
  {
    name: string;
    shortLabel: string;
    intro: string;
    characteristics: string[];
    careers: string;
    personalities: string;
    remedies: string[];
  }
> = {
  intrapersonal: {
    name: 'INTRAPERSONAL INTELLIGENCE',
    shortLabel: 'Intra',
    intro:
      'This area has to do with introspective and self-reflective capacities. Individuals strong here are highly self-aware and naturally assess their own strengths, emotions, goals, and motivations to create a clear personal path.',
    characteristics: [
      'Self-reflection and mindfulness.',
      'Excellent self-planners and strong at personal goal setting.',
      'Comfortable working independently and thinking deeply.',
      'Clear understanding of personal strengths and areas to grow.',
    ],
    careers:
      'Psychologist, Counsellor, Entrepreneur, Researcher, Author, Philosopher, Mentor, Strategy Leader, Organization Founder, Executive Coach',
    personalities: 'Sigmund Freud, Dalai Lama, Steve Jobs, Plato, Aristotle, JRD Tata',
    remedies: [
      'Keep a structured 10-minute evening reflection journal tracking daily wins and lessons.',
      'Set clear 90-day personal goals with measurable weekly check-ins.',
      'Build a quiet study corner for deep uninterrupted thinking.',
      'Read biographies and self-mastery books to sharpen independent judgment.',
    ],
  },
  interpersonal: {
    name: 'INTER-PERSONAL INTELLIGENCE',
    shortLabel: 'Inter',
    intro:
      'This area relates to understanding and collaborating with others. Individuals strong here are sensitive to others’ moods, feelings, and motivations, enabling them to inspire teams, mediate conflicts, and communicate effectively.',
    characteristics: [
      'Demonstrates genuine empathy and emotional understanding.',
      'Admired by peers and displays natural collaborative leadership.',
      'Works cooperatively and mediates team friction smoothly.',
      'Good at organizing people, discussions, and group initiatives.',
    ],
    careers:
      'Teachers, Administrators, Politicians, HR Leaders, Public Relations, Diplomats, Counsellors, Consultants, Social Directors, Management Leaders',
    personalities: 'Mahatma Gandhi, Mother Teresa, Martin Luther King Jr., Oprah Winfrey, Nelson Mandela',
    remedies: [
      'Participate in debate clubs, student councils, or community volunteering teams.',
      'Practice active listening during family and classroom group discussions.',
      'Take collaborative leadership roles in group projects and school events.',
      'Mentor a younger student to strengthen empathy and communication.',
    ],
  },
  linguistic: {
    name: 'LINGUISTIC INTELLIGENCE',
    shortLabel: 'Language',
    intro:
      'Verbal-linguistic intelligence involves sensitivity to spoken and written words. People strong here excel at reading, writing, storytelling, debating, explaining concepts clearly, and learning languages quickly.',
    characteristics: [
      'Sensitive to the meaning, rhythm, order, and nuance of words.',
      'Likes to explain, persuade, and teach through clear speech or writing.',
      'Enjoys reading, storytelling, word games, and debates.',
      'Strong verbal memory for names, dates, and spoken explanations.',
    ],
    careers:
      'Writers, Lawyers, Journalists, Anchors, Teachers, Editors, Translators, Speech Pathologists, PR Consultants, Motivational Speakers, Civil Services',
    personalities: 'William Shakespeare, Rabindranath Tagore, Robert Frost, J.K. Rowling, Munshi Premchand',
    remedies: [
      'Write 200–250 words daily in a journal, blog, or summary notebook.',
      'Join a debate, elocution, or Toastmasters-style speaking club.',
      'Play word puzzles (crosswords, Scrabble, vocabulary sprints) weekly.',
      'Read high-quality books, editorials, and biographies regularly.',
    ],
  },
  logical: {
    name: 'LOGICAL AND MATHEMATICAL INTELLIGENCE',
    shortLabel: 'Logical',
    intro:
      'This domain governs logical, abstract, inductive, and deductive reasoning, numbers, patterns, and scientific investigation. It powers mathematics, coding, engineering, finance, and structured problem solving.',
    characteristics: [
      'Handles multi-step chains of logical reasoning comfortably.',
      'Asks "why" and "how" to uncover root causes and systems.',
      'Quick to spot numerical patterns, formulas, and equivalencies.',
      'Enjoys strategy board games, coding logic, and rule-based puzzles.',
    ],
    careers:
      'Engineer, Doctor, Data Scientist, Mathematician, Chartered Accountant, Actuary, Software Architect, Economist, Statistician, Financial Analyst, Judge',
    personalities: 'Albert Einstein, Isaac Newton, Srinivasa Ramanujan, Stephen Hawking, Warren Buffett, Bill Gates',
    remedies: [
      'Practice 15 minutes of mental math, Sudoku, Chess, or Olympiad logic puzzles daily.',
      'Learn structured programming (Python, Scratch, or spreadsheet formulas).',
      'Break multi-step math and science problems into visual step-by-step flowcharts.',
      'Discuss real-world numbers—budgets, statistics, and science news—at home.',
    ],
  },
  visual: {
    name: 'VISUAL / SPATIAL INTELLIGENCE',
    shortLabel: 'Visual',
    intro:
      'This area governs vision, spatial judgment, mental imagery, and aesthetic design. People strong here excel at visualizing 3D models, reading maps and diagrams, sketching, and translating ideas into visual forms.',
    characteristics: [
      'Creates vivid mental images and thinks naturally in pictures.',
      'Strong sense of direction, spatial balance, and 3D layout.',
      'Learns rapidly from mind maps, flowcharts, and visual diagrams.',
      'Enjoys sketching, photography, architecture, or creative design.',
    ],
    careers:
      'Architect, Graphic/UI-UX Designer, Fashion Designer, Pilot, Surgeon, Animator, Cinematographer, Urban Planner, Interior Designer, Photographer',
    personalities: 'Leonardo da Vinci, Pablo Picasso, Frank Lloyd Wright, M.F. Husain, Manish Malhotra',
    remedies: [
      'Convert dense textbook chapters into colorful mind maps and flowcharts.',
      'Practice 3D geometry puzzles, sketching, photography, or digital design tools.',
      'Use visual flashcards and labelled diagrams for science and history revision.',
      'Explore CAD, Canva, or architectural drawing hobbies.',
    ],
  },
  kinesthetic: {
    name: 'BODILY-KINESTHETIC INTELLIGENCE',
    shortLabel: 'Kinesthetic',
    intro:
      'This area involves physical coordination, movement, hands-on crafting, and muscle memory. Learners strong here grasp concepts best by physically performing experiments, building models, sports, or active practice.',
    characteristics: [
      'Fine-tuned gross and fine motor coordination and physical agility.',
      'Learns fastest by doing—labs, models, role-play, and hands-on projects.',
      'High physical energy; prefers active movement over passive sitting.',
      'Strong mind-body awareness in sports, dance, crafts, or mechanics.',
    ],
    careers:
      'Athlete, Defence Officer, Surgeon, Physiotherapist, Choreographer, Actor, Mechanical/Robotics Engineer, Chef, Sports Coach, Martial Arts Trainer',
    personalities: 'Sachin Tendulkar, Milkha Singh, Neeraj Chopra, Michael Jordan, David Beckham',
    remedies: [
      'Study in active 25-minute bursts paired with brief movement or lab demonstrations.',
      'Build hands-on science kits, robotics projects, or physical study flashcards.',
      'Enroll in a structured sport, martial art, yoga, or dance discipline.',
      'Use gesture-based and practical real-world examples when revising abstract topics.',
    ],
  },
  musical: {
    name: 'MUSICAL INTELLIGENCE',
    shortLabel: 'Musical',
    intro:
      'Musical-rhythmic intelligence reflects heightened sensitivity to pitch, tone, rhythm, and auditory patterns. Learners strong here remember spoken explanations, audio lessons, and rhythmic mnemonics effortlessly.',
    characteristics: [
      'Perceives subtle pitch, tone, voice modulation, and rhythmic patterns.',
      'Well-developed auditory discrimination and recall of spoken content.',
      'Remembers melodies, rhymes, and audio lectures easily.',
      'Often learns well using acoustic mnemonics or calm instrumental focus music.',
    ],
    careers:
      'Music Composer, Acoustic Engineer, Sound Designer, Singer, Music Therapist, Radio/Podcast Producer, Film Score Director, Music Educator',
    personalities: 'A.R. Rahman, Lata Mangeshkar, Kishore Kumar, Wolfgang Mozart, Pandit Ravi Shankar',
    remedies: [
      'Record key revision summaries as voice notes and replay them during walks.',
      'Turn formulas and historical timelines into rhythmic mnemonics or chants.',
      'Learn a musical instrument or vocal rhythm training to sharpen auditory focus.',
      'Use calm instrumental music for sustained concentration during math/art practice.',
    ],
  },
  naturalist: {
    name: 'NATURALISTIC INTELLIGENCE',
    shortLabel: 'Naturalist',
    intro:
      'Naturalistic intelligence involves keen observation, classification, and appreciation of living systems, environments, and natural patterns. It supports biology, ecology, medicine, agriculture, and field research.',
    characteristics: [
      'Keen sensory observation of environments, patterns, and living organisms.',
      'Naturally classifies, compares, and categorizes complex details.',
      'Strong curiosity about nature, animals, weather, and earth sciences.',
      'Thrives in outdoor field observation, biology labs, and conservation work.',
    ],
    careers:
      'Biotechnologist, Veterinarian, Environmental Scientist, Forest Officer (IFS), Botanist, Archaeologist, Geologist, Chef, Wildlife Documentary Producer',
    personalities: 'Charles Darwin, Dr. M.S. Swaminathan, E.O. Wilson, Medha Patkar, Salim Ali',
    remedies: [
      'Maintain a nature or science observation journal categorizing patterns and specimens.',
      'Visit botanical gardens, science museums, planetariums, or eco-parks.',
      'Connect classroom science concepts to real outdoor ecosystems and gardening.',
      'Practice taxonomic mind-mapping to organize biology, geography, and chemistry.',
    ],
  },
};

export function computeDmitReport(input: DmitAssessmentInput): DmitComputedReport {
  const f = input.fingers;

  // 1. TRC & 10-Finger Normalized Shares (Exact contralateral mapping as in Sample PDF p.13-14)
  const rcMap: Record<FingerKey, number> = {
    R1: Math.max(1, Number(f.R1.ridgeCount) || 1),
    R2: Math.max(1, Number(f.R2.ridgeCount) || 1),
    R3: Math.max(1, Number(f.R3.ridgeCount) || 1),
    R4: Math.max(1, Number(f.R4.ridgeCount) || 1),
    R5: Math.max(1, Number(f.R5.ridgeCount) || 1),
    L1: Math.max(1, Number(f.L1.ridgeCount) || 1),
    L2: Math.max(1, Number(f.L2.ridgeCount) || 1),
    L3: Math.max(1, Number(f.L3.ridgeCount) || 1),
    L4: Math.max(1, Number(f.L4.ridgeCount) || 1),
    L5: Math.max(1, Number(f.L5.ridgeCount) || 1),
  };

  const trcRaw = Object.values(rcMap).reduce((sum, v) => sum + v, 0);
  const trc = Math.round(trcRaw);

  const trcBand: DmitComputedReport['trcBand'] =
    trc > 200
      ? {
          label: 'Excellent (Above 200)',
          tierKey: 'excellent',
          description:
            'Signifies excellent inborn learning potential with strong absorption capacity, concentration, versatility across multiple subjects, and readiness for complex multi-faceted careers.',
        }
      : trc >= 181
        ? {
            label: 'High (181-200)',
            tierKey: 'high',
            description:
              'Signifies enhanced learning potential with strong focus and capacity to master multiple academic disciplines and challenging professional skills.',
          }
        : trc >= 141
          ? {
              label: 'Normal (141-180)',
              tierKey: 'normal',
              description:
                'Signifies good balanced learning potential. With structured study routines and consistent practice, achieves strong proficiency across chosen career fields.',
            }
          : {
              label: 'Adequate (upto 140)',
              tierKey: 'adequate',
              description:
                'Signifies steady foundational capacity that thrives best with step-by-step teaching, spaced repetition, and focused mastery of one skill block at a time.',
            };

  const pct = (k: FingerKey) => r2((rcMap[k] / trcRaw) * 100);

  const splitLobes = FINGER_META.map((meta) => {
    const p = pct(meta.key);
    const band: 'Strong' | 'Good' | 'Average' | 'Weak' =
      p >= 13 ? 'Strong' : p >= 10 ? 'Good' : p >= 7 ? 'Average' : 'Weak';
    return {
      key: meta.key,
      hand: meta.hand,
      brainHemisphere: meta.brainHemisphere,
      lobeName: meta.lobeName,
      pattern: f[meta.key].pattern,
      ridgeCount: rcMap[meta.key],
      pct: p,
      band,
      functions: meta.functions,
    };
  });

  // 2. Left vs Right Brain Dominance
  const leftSum = rcMap.R1 + rcMap.R2 + rcMap.R3 + rcMap.R4 + rcMap.R5;
  const rightSum = rcMap.L1 + rcMap.L2 + rcMap.L3 + rcMap.L4 + rcMap.L5;
  const leftPct = r2((leftSum / trcRaw) * 100);
  const rightPct = r2(100 - leftPct);
  const dominantBrain =
    Math.abs(leftPct - rightPct) <= 2.5
      ? 'Balanced Whole Brain'
      : leftPct > rightPct
        ? 'Left Brain'
        : 'Right Brain';

  // 3. Five Brain Lobes %
  const prefrontal = r2(((rcMap.R1 + rcMap.L1) / trcRaw) * 100);
  const frontal = r2(((rcMap.R2 + rcMap.L2) / trcRaw) * 100);
  const parietal = r2(((rcMap.R3 + rcMap.L3) / trcRaw) * 100);
  const temporal = r2(((rcMap.R4 + rcMap.L4) / trcRaw) * 100);
  const occipital = r2(100 - prefrontal - frontal - parietal - temporal);

  // 4. ATD Learning Sensitivity
  const atdLeftDeg = r2(Math.max(20, Math.min(70, Number(input.atdLeftDeg) || 38)));
  const atdRightDeg = r2(Math.max(20, Math.min(70, Number(input.atdRightDeg) || 38)));
  const avgDeg = r2((atdLeftDeg + atdRightDeg) / 2);

  const atd: DmitComputedReport['atd'] =
    avgDeg < 35
      ? {
          leftDeg: atdLeftDeg,
          rightDeg: atdRightDeg,
          avgDeg,
          bandKey: 'very_high',
          bandTitle: 'VERY HIGH PERCEPTION',
          degreeRange: 'Below 35 Degree',
          summary:
            'Exceptional neuro-muscular reflex speed and agile eye-hand coordination. Picks up cues rapidly and demonstrates natural athletic and quick-response learning agility.',
          characteristics: [
            'Fast in converting thoughts & ideas into immediate action.',
            'Sharp observational skills and rapid reflex execution.',
            'High fine and gross motor coordination.',
            'Fast learner with high physical & mental energy.',
          ],
          recommendations: [
            'Practice calm deep-breathing pauses when facing tricky setbacks.',
            'Build emotional intelligence (EQ) and patience alongside rapid speed.',
            'Channel high kinetic energy into structured sports or competitive disciplines.',
          ],
        }
      : avgDeg <= 40
        ? {
            leftDeg: atdLeftDeg,
            rightDeg: atdRightDeg,
            avgDeg,
            bandKey: 'high',
            bandTitle: 'HIGH PERCEPTION',
            degreeRange: '35-40 Degree',
            summary:
              'Strong learning responsiveness with agile comprehension, good eye-hand coordination, and healthy physical coordination.',
            characteristics: [
              'Agile sensory response and flexible practical action.',
              'Relatively fast in grasping new academic and skill concepts.',
              'Strong muscle coordination and steady task performance.',
              'Good comprehension across multi-step topics.',
            ],
            recommendations: [
              'Leverage your top Multiple Intelligences for deep domain mastery.',
              'Reinforce emotional articulation and confidence under exam pressure.',
              'Maintain regular sports or fitness hobbies to keep energy sharp.',
            ],
          }
        : avgDeg <= 45
          ? {
              leftDeg: atdLeftDeg,
              rightDeg: atdRightDeg,
              avgDeg,
              bandKey: 'quick',
              bandTitle: 'QUICK PERCEPTION',
              degreeRange: '40-45 Degree',
              summary:
                'Balanced everyday learning pace—learns reliably through structured step-by-step practice and clear goal setting.',
              characteristics: [
                'Normal, steady learning speed and calm response rhythm.',
                'Step-by-step learner who consolidates best through practice.',
                'Performs strongly when given clear study targets and schedules.',
              ],
              recommendations: [
                'Include regular physical exercise (swimming, running, badminton, yoga).',
                'Set clear personal study goals to activate strong self-motivation.',
                'Allow structured practice blocks rather than last-minute cramming.',
              ],
            }
          : {
              leftDeg: atdLeftDeg,
              rightDeg: atdRightDeg,
              avgDeg,
              bandKey: 'slow',
              bandTitle: 'METHODICAL / STEP-BY-STEP PERCEPTION',
              degreeRange: 'Above 45 Degree',
              summary:
                'Methodical, deliberate processor—does not indicate lower intelligence, simply benefits from calm step-by-step instructions and unhurried practice time.',
              characteristics: [
                'Takes deliberate time to observe and absorb multi-step instructions.',
                'Prefers calm single-step explanations over rapid verbal overload.',
                'Builds rock-solid long-term retention once concepts are practiced thoroughly.',
              ],
              recommendations: [
                'Break complex chapters into short, sequential checklists with visual aids.',
                'Give extra unhurried practice time and positive encouragement.',
                'Build daily light mobility routines (walking, yoga) to keep focus energized.',
              ],
            };

  // 5. Learning Communication & Acquiring Method (from 10-finger pattern family counts)
  const familyCounts: Record<AcquiringStyleId, number> = {
    cognitive: 0,
    affective: 0,
    critical: 0,
    reflective: 0,
    integrated: 0,
  };
  (Object.keys(f) as FingerKey[]).forEach((k) => {
    const spec = getPatternSpec(f[k].pattern);
    familyCounts[spec.family] += 1;
  });

  const acquiringMethods: DmitComputedReport['acquiringMethods'] = [
    {
      id: 'cognitive',
      title: 'COGNITIVE LEARNER',
      patternLabel: 'WHORL TYPE',
      pct: r2((familyCounts.cognitive / 10) * 100),
      traits: [
        'Prefers self-discovery and logical understanding in the pursuit of knowledge.',
        'Takes personal initiative to find answers and verify facts.',
        'Self-motivated with strong personal conviction and high self-respect.',
        'Needs space and respect in communication—dislikes spoon-feeding.',
      ],
      guidingMethods: [
        'Motivate with the logical "why" behind each study target.',
        'Allow self-discovery of mistakes instead of harsh criticism.',
        'Give ownership over study schedules and milestone tracking.',
      ],
    },
    {
      id: 'affective',
      title: 'AFFECTIVE LEARNER',
      patternLabel: 'ULNAR LOOP',
      pct: r2((familyCounts.affective / 10) * 100),
      traits: [
        'Learns rapidly through positive environment, mentoring, and worked examples.',
        'Sociable, cooperative, and high acceptance in collaborative classrooms.',
        'Quiet achiever who thrives on warm encouragement and peer energy.',
      ],
      guidingMethods: [
        'Provide organized examples and supportive mentorship.',
        'Use regular positive reinforcement to fuel motivation.',
        'Curate a focused, uplifting peer study environment.',
      ],
    },
    {
      id: 'critical',
      title: 'CRITICAL LEARNER',
      patternLabel: 'RADIAL LOOP',
      pct: r2((familyCounts.critical / 10) * 100),
      traits: [
        'Creative, independent thinker who loves intellectual challenges.',
        'Questions conventional norms and spots original angles quickly.',
        'Thrives when setting unique standards and solving tough puzzles.',
      ],
      guidingMethods: [
        'Engage with challenge-based coaching and Socratic questioning.',
        'Use progressive milestone levels and self-managed goals.',
        'Encourage constructive debate and independent projects.',
      ],
    },
    {
      id: 'reflective',
      title: 'REFLECTIVE LEARNER',
      patternLabel: 'ARCH TYPE',
      pct: r2((familyCounts.reflective / 10) * 100),
      traits: [
        'Open-minded, absorbs concepts like a sponge with high neural plasticity.',
        'Learns best with clear structured guidance and consistent 1-on-1 reminders.',
      ],
      guidingMethods: [
        'Establish clear daily routines with encouraging milestone rewards.',
        'Provide calm 1-on-1 scaffolding before transitioning to independent tests.',
      ],
    },
    {
      id: 'integrated',
      title: 'INTEGRATED LEARNER',
      patternLabel: 'COMPOSITE WHORL',
      pct: r2((familyCounts.integrated / 10) * 100),
      traits: [
        'Compound learning style combining analytical reasoning with multi-angle synthesis.',
        'Wide curiosity across diverse fields; autonomous once a clear goal is set.',
        'Benefits from structured focus habits to avoid scattering energy.',
      ],
      guidingMethods: [
        'Co-set clear priority goals so curiosity converts into finished outcomes.',
        'Use mindfulness or short breathing focus drills to deepen concentration.',
      ],
    },
  ];

  // 6. VAK Preferred Learning Style (Exact PDF Formula: Occipital / Temporal / Parietal normalized)
  const vakSum = Math.max(0.01, occipital + temporal + parietal);
  const visualPct = r2((occipital / vakSum) * 100);
  const auditoryPct = r2((temporal / vakSum) * 100);
  const kinestheticPct = r2(100 - visualPct - auditoryPct);
  const dominantVak: 'Visual' | 'Auditory' | 'Kinesthetic' =
    auditoryPct >= visualPct && auditoryPct >= kinestheticPct
      ? 'Auditory'
      : kinestheticPct >= visualPct
        ? 'Kinesthetic'
        : 'Visual';

  // 7. Multiple Quotients (IQ, EQ, AQ, CQ)
  const rawIq = rcMap.R2 * 1.15 + rcMap.R4 * 0.55 + rcMap.R5 * 0.45;
  const rawEq = rcMap.L1 * 1.1 + rcMap.R1 * 0.65 + rcMap.L4 * 0.85;
  const rawAq = rcMap.R1 * 0.85 + rcMap.R3 * 0.75 + rcMap.L3 * 0.65;
  const rawCq = rcMap.L2 * 1.1 + rcMap.L5 * 0.75 + rcMap.L1 * 0.45;
  const [iq, eq, aq, cq] = normalizeTo100([rawIq, rawEq, rawAq, rawCq]);

  // 8. Eight Multiple Intelligences (Howard Gardner) mapped directly from 10 split lobes
  const rawMi: Record<MiDetailResult['id'], number> = {
    intrapersonal: rcMap.R1 * 1.05 + rcMap.L1 * 0.25,
    interpersonal: rcMap.L1 * 1.05 + rcMap.R4 * 0.15,
    logical: rcMap.R2 * 1.25,
    linguistic: rcMap.R4 * 1.05 + rcMap.R5 * 0.25,
    naturalist: rcMap.R5 * 0.65 + rcMap.L5 * 0.55,
    visual: rcMap.L2 * 0.65 + rcMap.L5 * 0.6,
    kinesthetic: rcMap.R3 * 0.65 + rcMap.L3 * 0.6,
    musical: rcMap.L4 * 1.15 + rcMap.R4 * 0.1,
  };

  const miKeys: MiDetailResult['id'][] = [
    'interpersonal',
    'visual',
    'kinesthetic',
    'musical',
    'intrapersonal',
    'logical',
    'linguistic',
    'naturalist',
  ];
  const miNorm = normalizeTo100(miKeys.map((k) => rawMi[k]));
  const miPctMap = Object.fromEntries(miKeys.map((k, i) => [k, miNorm[i]])) as Record<
    MiDetailResult['id'],
    number
  >;

  const sortedMiKeys = [...miKeys].sort((a, b) => miPctMap[b] - miPctMap[a]);
  const rankMap = Object.fromEntries(sortedMiKeys.map((k, idx) => [k, idx + 1])) as Record<
    MiDetailResult['id'],
    number
  >;

  const subBarMap: Record<MiDetailResult['id'], Array<{ label: string; pct: number }>> = {
    linguistic: (() => {
      const [a, b, c] = normalizeTo100([rcMap.R4 * 0.95, rcMap.R4 * 1.02, rcMap.R5 * 1.15]);
      return [
        { label: 'Non Verbal Communication', pct: a },
        { label: 'Verbal Memory & Language Comprehension', pct: b },
        { label: 'Visual Aspect of Writing', pct: c },
      ];
    })(),
    logical: (() => {
      const [a, b, c] = normalizeTo100([rcMap.R2 * 1.05, rcMap.R2 * 0.88, rcMap.L2 * 0.72]);
      return [
        { label: 'Problem Solving & Abstract Thinking', pct: a },
        { label: 'Numerical Skills', pct: b },
        { label: 'Complex Visual Spatial Problems', pct: c },
      ];
    })(),
    visual: (() => {
      const [a, b] = normalizeTo100([rcMap.L2, rcMap.L5]);
      return [
        { label: '3-D Space Processing', pct: a },
        { label: 'Visual Processing & Spatial Relations', pct: b },
      ];
    })(),
    musical: (() => {
      const [a, b] = normalizeTo100([rcMap.R4, rcMap.L4]);
      return [
        { label: 'Voice Tone & Pitch Modulation', pct: a },
        { label: 'Process, Recognition & Perception of Auditory Stimuli', pct: b },
      ];
    })(),
    intrapersonal: (() => {
      const [a, b] = normalizeTo100([rcMap.R1, rcMap.L1 * 1.12]);
      return [
        { label: 'Initiative, Planning, Judgement & Reasoning', pct: a },
        { label: 'Motivation & Emotional Self-Awareness', pct: b },
      ];
    })(),
    interpersonal: (() => {
      const [a, b] = normalizeTo100([rcMap.L1, rcMap.R4 * 0.88]);
      return [
        { label: 'Social Behaviour & Communication', pct: a },
        { label: 'Empathy, Memory Formation & Motivation', pct: b },
      ];
    })(),
    kinesthetic: (() => {
      const [a, b] = normalizeTo100([rcMap.L3, rcMap.R3]);
      return [
        { label: 'Fine Motor Movements & Spatial Orientation', pct: a },
        { label: 'Sensory Integration & Gross Motor Agility', pct: b },
      ];
    })(),
    naturalist: (() => {
      const [a, b] = normalizeTo100([rcMap.R5, rcMap.L5]);
      return [
        { label: 'Environmental Observation & Patterning', pct: a },
        { label: 'Sensory Classification & Ecological Awareness', pct: b },
      ];
    })(),
  };

  const multipleIntelligences: MiDetailResult[] = miKeys.map((id) => ({
    id,
    ...MI_STATIC_CONTENT[id],
    pct: miPctMap[id],
    rank: rankMap[id],
    subBars: subBarMap[id],
  }));

  // 9. Mackenzie's 3-Domain Theory (Analytical / Interactive / Introspective)
  const [analyticalPct, interactivePct, introspectivePct] = normalizeTo100([
    miPctMap.logical + miPctMap.musical + miPctMap.naturalist,
    miPctMap.linguistic + miPctMap.interpersonal + miPctMap.kinesthetic,
    miPctMap.intrapersonal + miPctMap.visual,
  ]);

  // 10. 12-Factor RIASEC Holland Code Model
  const rawRiasecFactors = [
    rcMap.L3 * 0.8, // R1 Physical & Outdoor
    rcMap.R3 * 0.82, // R2 Hands-on, tool-oriented
    rcMap.R2 * 1.15, // I1 Research & Curiosity
    rcMap.R2 * 1.05, // I2 Science & Tech
    rcMap.L5 * 0.8, // A1 Aesthetic sense
    rcMap.L2 * 0.95, // A2 Creative & Design
    rcMap.R4 * 1.12, // S1 Conveying & Understanding
    rcMap.L1 * 1.15, // S2 Personal relationships
    rcMap.R1 * 0.82, // E1 Taking action / projects
    rcMap.L1 * 0.82, // E2 Leading & Managing
    rcMap.R1 * 0.68, // C1 Planning & Structuring
    rcMap.R2 * 0.8, // C2 Processing data & figures
  ];
  const rNorm = normalizeTo100(rawRiasecFactors);
  const riasecDims: DmitComputedReport['riasec']['dimensions'] = [
    {
      code: 'R',
      name: 'REALISTIC',
      archetype: 'The DOERS',
      totalPct: r2(rNorm[0] + rNorm[1]),
      factors: [
        { label: 'Physical & Outdoor activities', pct: rNorm[0] },
        { label: 'Hands-on, tool-oriented knowledge', pct: rNorm[1] },
      ],
    },
    {
      code: 'I',
      name: 'INVESTIGATIVE',
      archetype: 'The THINKERS',
      totalPct: r2(rNorm[2] + rNorm[3]),
      factors: [
        { label: 'Research, Intellectual curiosity & Learning', pct: rNorm[2] },
        { label: 'Science & Technology', pct: rNorm[3] },
      ],
    },
    {
      code: 'A',
      name: 'ARTISTIC',
      archetype: 'The CREATORS',
      totalPct: r2(rNorm[4] + rNorm[5]),
      factors: [
        { label: 'Aesthetic sense & expression', pct: rNorm[4] },
        { label: 'Feeling, Passion, Creative & Design', pct: rNorm[5] },
      ],
    },
    {
      code: 'S',
      name: 'SOCIAL',
      archetype: 'The HELPERS',
      totalPct: r2(rNorm[6] + rNorm[7]),
      factors: [
        { label: 'Conveying, Understanding others', pct: rNorm[6] },
        { label: 'Personal relationships', pct: rNorm[7] },
      ],
    },
    {
      code: 'E',
      name: 'ENTERPRISING',
      archetype: 'The DECISION MAKERS',
      totalPct: r2(rNorm[8] + rNorm[9]),
      factors: [
        { label: 'Taking action, Undertaking projects', pct: rNorm[8] },
        { label: 'Leading, Managing', pct: rNorm[9] },
      ],
    },
    {
      code: 'C',
      name: 'CONVENTIONAL',
      archetype: 'The ORGANIZERS',
      totalPct: r2(rNorm[10] + rNorm[11]),
      factors: [
        { label: 'Planning, Structuring', pct: rNorm[10] },
        { label: 'Processing data & figures', pct: rNorm[11] },
      ],
    },
  ];
  const topCode = [...riasecDims]
    .sort((a, b) => b.totalPct - a.totalPct)
    .slice(0, 3)
    .map((d) => d.code)
    .join('-');

  // 11. 15 Activities Driven by Multiple Intelligence
  const activitySpecs: Array<{ name: string; w: number }> = [
    { name: 'Yoga', w: miPctMap.intrapersonal * 0.55 + miPctMap.kinesthetic * 0.45 },
    { name: 'Trekking', w: miPctMap.naturalist * 0.55 + miPctMap.kinesthetic * 0.45 },
    { name: 'Sports', w: miPctMap.kinesthetic * 0.75 + miPctMap.interpersonal * 0.25 },
    { name: 'Quiz', w: miPctMap.logical * 0.5 + miPctMap.linguistic * 0.5 },
    { name: 'Photography', w: miPctMap.visual * 0.65 + miPctMap.naturalist * 0.35 },
    { name: 'Music', w: miPctMap.musical * 0.8 + miPctMap.intrapersonal * 0.2 },
    { name: 'Dramatic', w: miPctMap.linguistic * 0.4 + miPctMap.interpersonal * 0.35 + miPctMap.kinesthetic * 0.25 },
    { name: 'Dance', w: miPctMap.kinesthetic * 0.55 + miPctMap.musical * 0.45 },
    { name: 'Drawing / Painting', w: miPctMap.visual * 0.8 + miPctMap.intrapersonal * 0.2 },
    { name: 'Calligraphy', w: miPctMap.visual * 0.5 + miPctMap.kinesthetic * 0.5 },
    { name: 'Cookery', w: miPctMap.naturalist * 0.5 + miPctMap.kinesthetic * 0.5 },
    { name: 'Chess', w: miPctMap.logical * 0.8 + miPctMap.visual * 0.2 },
    { name: 'Bird Watching', w: miPctMap.naturalist * 0.7 + miPctMap.visual * 0.3 },
    { name: 'Aerobics', w: miPctMap.kinesthetic * 0.7 + miPctMap.musical * 0.3 },
    { name: 'Art & Craft', w: miPctMap.visual * 0.6 + miPctMap.kinesthetic * 0.4 },
  ];
  const actMax = Math.max(...activitySpecs.map((a) => a.w), 1);
  const activities = activitySpecs.map((a) => ({
    name: a.name,
    pct: r2(Math.min(14, Math.max(5.5, (a.w / actMax) * 11.4))),
  }));

  // 12. 16 Career Categories with 1–5★ Star Ratings (Matching Pages 33–41 of Sample PDF)
  const miScore = (id: MiDetailResult['id']) => Math.min(100, (miPctMap[id] / 16) * 100);
  const blend = (weights: Partial<Record<MiDetailResult['id'], number>>) => {
    let total = 0;
    let wSum = 0;
    (Object.entries(weights) as Array<[MiDetailResult['id'], number]>).forEach(([k, w]) => {
      total += miScore(k) * w;
      wSum += w;
    });
    return r2(wSum > 0 ? total / wSum : 50);
  };

  const careerBlueprints: Array<{
    category: string;
    options: Array<{ title: string; weights: Partial<Record<MiDetailResult['id'], number>> }>;
  }> = [
    {
      category: 'Medical',
      options: [
        { title: 'Doctor', weights: { logical: 0.45, naturalist: 0.35, interpersonal: 0.2 } },
        { title: 'Pharmacist', weights: { logical: 0.6, naturalist: 0.4 } },
        { title: 'Nutritionist', weights: { naturalist: 0.5, logical: 0.3, interpersonal: 0.2 } },
        { title: 'Drug Officer', weights: { logical: 0.5, intrapersonal: 0.3, naturalist: 0.2 } },
        { title: 'Medical Officer', weights: { logical: 0.45, interpersonal: 0.3, naturalist: 0.25 } },
        { title: 'Surgeon', weights: { kinesthetic: 0.4, logical: 0.4, visual: 0.2 } },
        { title: 'Chemist', weights: { logical: 0.65, naturalist: 0.35 } },
        { title: 'Food Inspector', weights: { naturalist: 0.55, logical: 0.45 } },
      ],
    },
    {
      category: 'Engineering',
      options: [
        { title: 'Chemical Engineering', weights: { logical: 0.6, naturalist: 0.4 } },
        { title: 'Mechanical Engineering', weights: { logical: 0.5, kinesthetic: 0.3, visual: 0.2 } },
        { title: 'Electronics Engineering', weights: { logical: 0.55, visual: 0.25, kinesthetic: 0.2 } },
        { title: 'Computer Engineering', weights: { logical: 0.65, visual: 0.2, intrapersonal: 0.15 } },
        { title: 'Electrical Engineering', weights: { logical: 0.6, kinesthetic: 0.2, visual: 0.2 } },
        { title: 'Production Engineering', weights: { logical: 0.45, kinesthetic: 0.35, intrapersonal: 0.2 } },
        { title: 'Aviation Engineering', weights: { visual: 0.4, logical: 0.4, kinesthetic: 0.2 } },
        { title: 'Sound Engineering', weights: { musical: 0.55, logical: 0.45 } },
      ],
    },
    {
      category: 'Music',
      options: [
        { title: 'Music Teacher', weights: { musical: 0.55, interpersonal: 0.25, linguistic: 0.2 } },
        { title: 'Music Composer', weights: { musical: 0.6, intrapersonal: 0.4 } },
        { title: 'Music Director', weights: { musical: 0.5, intrapersonal: 0.3, interpersonal: 0.2 } },
        { title: 'Singer', weights: { musical: 0.7, linguistic: 0.3 } },
        { title: 'Musical Instrument Artist', weights: { musical: 0.55, kinesthetic: 0.45 } },
        { title: 'Piano / Guitar Artist', weights: { musical: 0.55, kinesthetic: 0.45 } },
        { title: 'Choreographer', weights: { kinesthetic: 0.55, musical: 0.45 } },
        { title: 'Dancer', weights: { kinesthetic: 0.65, musical: 0.35 } },
      ],
    },
    {
      category: 'Life Science',
      options: [
        { title: 'Biology Teacher', weights: { naturalist: 0.45, linguistic: 0.35, interpersonal: 0.2 } },
        { title: 'Pathology Researcher', weights: { naturalist: 0.5, logical: 0.5 } },
        { title: 'Biotechnology Researcher', weights: { naturalist: 0.45, logical: 0.35, intrapersonal: 0.2 } },
        { title: 'Veterinary Doctor', weights: { naturalist: 0.55, kinesthetic: 0.25, logical: 0.2 } },
        { title: 'Botany Professor', weights: { naturalist: 0.5, linguistic: 0.3, intrapersonal: 0.2 } },
        { title: 'Animal & Plant Researcher', weights: { naturalist: 0.65, logical: 0.35 } },
      ],
    },
    {
      category: 'Designing',
      options: [
        { title: 'Fashion Designer', weights: { visual: 0.55, intrapersonal: 0.25, kinesthetic: 0.2 } },
        { title: 'Map / Spatial Designer', weights: { visual: 0.6, logical: 0.4 } },
        { title: 'Architect', weights: { visual: 0.6, logical: 0.25, kinesthetic: 0.15 } },
        { title: 'Interior Designer', weights: { visual: 0.55, interpersonal: 0.25, intrapersonal: 0.2 } },
        { title: 'Web / UI-UX Designer', weights: { visual: 0.5, logical: 0.3, intrapersonal: 0.2 } },
        { title: 'Automobile Designer', weights: { visual: 0.55, kinesthetic: 0.3, logical: 0.15 } },
        { title: 'Software Developer', weights: { logical: 0.65, visual: 0.2, intrapersonal: 0.15 } },
        { title: 'Wedding / Event Planner', weights: { interpersonal: 0.45, visual: 0.35, intrapersonal: 0.2 } },
      ],
    },
    {
      category: 'Weather & Environment Science',
      options: [
        { title: 'Geography Professor', weights: { naturalist: 0.45, linguistic: 0.35, visual: 0.2 } },
        { title: 'Geo-science Specialist', weights: { naturalist: 0.55, logical: 0.45 } },
        { title: 'Environment Researcher', weights: { naturalist: 0.6, logical: 0.4 } },
        { title: 'Archaeologist', weights: { naturalist: 0.45, visual: 0.35, intrapersonal: 0.2 } },
        { title: 'Soil & Water Researcher', weights: { naturalist: 0.6, logical: 0.4 } },
        { title: 'Forest Officer (IFS)', weights: { naturalist: 0.45, kinesthetic: 0.3, intrapersonal: 0.25 } },
      ],
    },
    {
      category: 'Banking & Finance',
      options: [
        { title: 'Chartered Accountant (CA)', weights: { logical: 0.7, intrapersonal: 0.3 } },
        { title: 'Financial Planner', weights: { logical: 0.55, interpersonal: 0.25, intrapersonal: 0.2 } },
        { title: 'Mutual Fund / Insurance Advisor', weights: { interpersonal: 0.45, logical: 0.35, linguistic: 0.2 } },
        { title: 'Tax Consultant', weights: { logical: 0.55, linguistic: 0.25, intrapersonal: 0.2 } },
        { title: 'Investment Banker', weights: { logical: 0.5, intrapersonal: 0.3, interpersonal: 0.2 } },
        { title: 'Wealth Manager', weights: { interpersonal: 0.4, intrapersonal: 0.35, logical: 0.25 } },
      ],
    },
    {
      category: 'Mass & Media Communication',
      options: [
        { title: 'Language Expert', weights: { linguistic: 0.7, intrapersonal: 0.3 } },
        { title: 'News Reader / Anchor', weights: { linguistic: 0.55, interpersonal: 0.3, musical: 0.15 } },
        { title: 'Radio Jockey / Podcaster', weights: { linguistic: 0.5, musical: 0.25, interpersonal: 0.25 } },
        { title: 'Writer / Author', weights: { linguistic: 0.6, intrapersonal: 0.4 } },
        { title: 'Journalist', weights: { linguistic: 0.55, interpersonal: 0.3, intrapersonal: 0.15 } },
        { title: 'Public Relations Officer', weights: { interpersonal: 0.5, linguistic: 0.35, intrapersonal: 0.15 } },
      ],
    },
    {
      category: 'Literature',
      options: [
        { title: 'Hindi / English Teacher', weights: { linguistic: 0.6, interpersonal: 0.25, intrapersonal: 0.15 } },
        { title: 'Poet', weights: { linguistic: 0.55, intrapersonal: 0.3, musical: 0.15 } },
        { title: 'Philosopher', weights: { intrapersonal: 0.6, linguistic: 0.4 } },
        { title: 'Grammar & Editorial Expert', weights: { linguistic: 0.65, logical: 0.35 } },
      ],
    },
    {
      category: 'Mathematics & Analyst',
      options: [
        { title: 'Mathematician', weights: { logical: 0.8, intrapersonal: 0.2 } },
        { title: 'Physicist', weights: { logical: 0.7, visual: 0.3 } },
        { title: 'Business Analyst', weights: { logical: 0.45, intrapersonal: 0.3, interpersonal: 0.25 } },
        { title: 'Statistician / Actuary', weights: { logical: 0.75, intrapersonal: 0.25 } },
        { title: 'Economist', weights: { logical: 0.6, linguistic: 0.2, intrapersonal: 0.2 } },
        { title: 'Company Secretary (CS)', weights: { linguistic: 0.45, logical: 0.35, intrapersonal: 0.2 } },
      ],
    },
    {
      category: 'Management',
      options: [
        { title: 'HR Management', weights: { interpersonal: 0.55, intrapersonal: 0.25, linguistic: 0.2 } },
        { title: 'Marketing Management', weights: { interpersonal: 0.4, visual: 0.3, linguistic: 0.3 } },
        { title: 'Business Management (MBA)', weights: { intrapersonal: 0.4, interpersonal: 0.35, logical: 0.25 } },
        { title: 'Operations / Production Mgmt', weights: { logical: 0.4, kinesthetic: 0.3, intrapersonal: 0.3 } },
        { title: 'Tourism & Hospitality Mgmt', weights: { interpersonal: 0.45, linguistic: 0.3, naturalist: 0.25 } },
        { title: 'Sales Leadership', weights: { interpersonal: 0.5, linguistic: 0.3, intrapersonal: 0.2 } },
      ],
    },
    {
      category: 'Public & Political Affairs',
      options: [
        { title: 'Public Leader / Politician', weights: { interpersonal: 0.5, linguistic: 0.3, intrapersonal: 0.2 } },
        { title: 'IAS / IPS Civil Services', weights: { intrapersonal: 0.35, linguistic: 0.3, logical: 0.2, interpersonal: 0.15 } },
        { title: 'Lawyer / Advocate', weights: { linguistic: 0.55, intrapersonal: 0.25, logical: 0.2 } },
        { title: 'Professor / Educator', weights: { linguistic: 0.45, interpersonal: 0.35, intrapersonal: 0.2 } },
        { title: 'Judge / Judicial Services', weights: { intrapersonal: 0.4, linguistic: 0.35, logical: 0.25 } },
        { title: 'Administrator / Counsellor', weights: { interpersonal: 0.45, intrapersonal: 0.35, linguistic: 0.2 } },
      ],
    },
    {
      category: 'Psychology',
      options: [
        { title: 'Psychologist', weights: { intrapersonal: 0.5, interpersonal: 0.35, linguistic: 0.15 } },
        { title: 'Marriage / Family Counsellor', weights: { interpersonal: 0.5, intrapersonal: 0.35, linguistic: 0.15 } },
        { title: 'Career Counsellor', weights: { interpersonal: 0.45, intrapersonal: 0.35, linguistic: 0.2 } },
        { title: 'Parenting Counsellor', weights: { interpersonal: 0.5, intrapersonal: 0.3, linguistic: 0.2 } },
        { title: 'Mediator / Coach', weights: { interpersonal: 0.45, linguistic: 0.3, intrapersonal: 0.25 } },
        { title: 'Mindfulness / Spiritual Guide', weights: { intrapersonal: 0.6, interpersonal: 0.25, linguistic: 0.15 } },
      ],
    },
    {
      category: 'Foreign Language',
      options: [
        { title: 'Translator / Interpreter', weights: { linguistic: 0.65, musical: 0.2, interpersonal: 0.15 } },
        { title: 'Language Teacher / Trainer', weights: { linguistic: 0.55, interpersonal: 0.3, intrapersonal: 0.15 } },
        { title: 'Motivational Speaker', weights: { linguistic: 0.45, interpersonal: 0.35, intrapersonal: 0.2 } },
        { title: 'Speech Therapist', weights: { linguistic: 0.45, interpersonal: 0.3, logical: 0.25 } },
      ],
    },
    {
      category: 'Sports',
      options: [
        { title: 'Cricket / Team Sports', weights: { kinesthetic: 0.6, interpersonal: 0.25, visual: 0.15 } },
        { title: 'Tennis / Badminton', weights: { kinesthetic: 0.6, visual: 0.25, intrapersonal: 0.15 } },
        { title: 'Swimming / Athletics', weights: { kinesthetic: 0.65, intrapersonal: 0.35 } },
        { title: 'Snooker / Shooting / Precision', weights: { visual: 0.45, kinesthetic: 0.35, intrapersonal: 0.2 } },
      ],
    },
    {
      category: 'Defense',
      options: [
        { title: 'Indian Army (NDA / CDS)', weights: { kinesthetic: 0.4, intrapersonal: 0.3, interpersonal: 0.3 } },
        { title: 'Indian Air Force (AFCAT / NDA)', weights: { visual: 0.4, logical: 0.35, kinesthetic: 0.25 } },
        { title: 'Indian Navy', weights: { logical: 0.35, kinesthetic: 0.35, visual: 0.3 } },
        { title: 'Police / CAPF / Disaster Response', weights: { kinesthetic: 0.4, interpersonal: 0.35, intrapersonal: 0.25 } },
      ],
    },
  ];

  const careerCategories: CareerCategoryResult[] = careerBlueprints.map((cat) => {
    const scoredOptions = cat.options.map((o) => {
      const s = blend(o.weights);
      return { title: o.title, score: s, stars: scoreToStars(s) };
    });
    const avgCat = r2(
      scoredOptions.reduce((sum, x) => sum + x.score, 0) / Math.max(1, scoredOptions.length),
    );
    return {
      category: cat.category,
      scorePct: avgCat,
      options: scoredOptions.map(({ title, stars }) => ({ title, stars })),
    };
  });

  // 13. Stream Selection (Science / Commerce / Arts)
  const [sciencePct, commercePct, artsPct] = normalizeTo100([
    miPctMap.logical * 1.15 + miPctMap.naturalist * 0.9 + miPctMap.visual * 0.85,
    miPctMap.intrapersonal * 0.95 + miPctMap.interpersonal * 0.95 + miPctMap.logical * 0.85,
    miPctMap.linguistic * 1.05 + miPctMap.musical * 0.85 + miPctMap.visual * 0.8,
  ]);
  const recommendedStream: 'Science' | 'Commerce' | 'Arts' =
    sciencePct >= commercePct && sciencePct >= artsPct
      ? 'Science'
      : commercePct >= artsPct
        ? 'Commerce'
        : 'Arts';

  // 14. DISC Bird Personality Profiling (from R1 & L1 primary thumb patterns + dominant family)
  const r1Bird = getPatternSpec(f.R1.pattern).birdAffinity;
  const l1Bird = getPatternSpec(f.L1.pattern).birdAffinity;
  const primaryBird: DiscBirdId = rcMap.R1 >= rcMap.L1 ? r1Bird : l1Bird;
  const secondaryBird: DiscBirdId = rcMap.R1 >= rcMap.L1 ? l1Bird : r1Bird;

  // 15. Leadership Style (Object vs Concept Driven + Task vs Relationship Oriented)
  const [objectDrivenPct, conceptDrivenPct] = normalizeTo100([
    rcMap.R1 * 1.1 + rcMap.R3 * 0.6,
    rcMap.L2 * 0.9 + rcMap.L5 * 0.55,
  ]);
  const [taskOrientedPct, relationshipOrientedPct] = normalizeTo100([
    rcMap.R1 * 0.65 + rcMap.R2 * 0.95 + rcMap.R3 * 0.45,
    rcMap.L1 * 1.1 + rcMap.L4 * 0.85 + rcMap.R4 * 0.65,
  ]);

  // 16. Thought Process (Exact rounded 5-Lobe percentages as on Page 47)
  const actionPct = Math.round(prefrontal);
  const thinkingPct = Math.round(frontal);
  const tactilePct = Math.round(parietal);
  const auditoryTpPct = Math.round(temporal);
  const visualTpPct = Math.max(1, 100 - actionPct - thinkingPct - tactilePct - auditoryTpPct);

  // 17. Making Sense (5 Senses — Page 49)
  const [tastePct, smellPct, touchPct, listenPct, seePct] = normalizeTo100([
    rcMap.R2 * 0.4 + rcMap.L4 * 0.6 + 10,
    rcMap.L1 * 0.65 + rcMap.R1 * 0.55 + 10,
    rcMap.R3 * 0.5 + rcMap.L3 * 0.5 + 10,
    rcMap.R4 * 0.55 + rcMap.L4 * 0.45 + 10,
    rcMap.R5 * 0.5 + rcMap.L5 * 0.5 + 10,
  ]);

  return {
    trc,
    trcBand,
    brainDominance: { leftPct, rightPct, dominant: dominantBrain },
    fiveLobes: { prefrontal, frontal, parietal, temporal, occipital },
    splitLobes,
    atd,
    acquiringMethods,
    vak: { visualPct, auditoryPct, kinestheticPct, dominant: dominantVak },
    quotients: { iq, eq, aq, cq },
    multipleIntelligences,
    mackenzie: { analyticalPct, interactivePct, introspectivePct },
    riasec: { topCode, dimensions: riasecDims },
    activities,
    careerCategories,
    streamSelection: {
      sciencePct,
      commercePct,
      artsPct,
      recommended: recommendedStream,
    },
    personality: {
      primaryBird,
      secondaryBird,
      primaryProfile: DISC_BIRD_PROFILES[primaryBird],
      secondaryProfile: DISC_BIRD_PROFILES[secondaryBird],
    },
    leadership: {
      objectDrivenPct,
      conceptDrivenPct,
      taskOrientedPct,
      relationshipOrientedPct,
    },
    thoughtProcess: {
      actionPct,
      thinkingPct,
      tactilePct,
      auditoryPct: auditoryTpPct,
      visualPct: visualTpPct,
    },
    makingSense: {
      tastePct,
      smellPct,
      touchPct,
      listenPct,
      seePct,
    },
    ethicalDisclaimer: DMIT_ETHICAL_DISCLAIMER,
  };
}

/** Exact demo calibration matching Jayant Kumar's sample report from The Counsellor PDF */
export const SAMPLE_DMIT_INPUT: DmitAssessmentInput = {
  profile: {
    fullName: 'Jayant Kumar',
    fatherName: 'Jitender',
    motherName: 'Sanju',
    dob: '2006-12-29',
    gender: 'Male',
    mobile: '9992023224',
    email: 'jayant.sample@thecounsellor.ai',
    address: 'Jhajjar, Haryana',
    classSection: '12-A',
    reportDate: new Date().toISOString().slice(0, 10),
    counsellorName: 'Deepak Dhawan',
    centerName: 'The Counsellor · Rai Plus',
    centerAddress: 'Dhawan Roadway Service, Near R.E.D School, Gwalison Road, Jhajjar 124103',
    counsellorRemarks:
      'Strong intrapersonal awareness, linguistic clarity, and analytical Owl precision. Focus on timed execution drills to complement your thorough planning style.',
  },
  fingers: {
    R1: { pattern: 'W3.2', ridgeCount: 30.4 },
    R2: { pattern: 'W1', ridgeCount: 15.05 },
    R3: { pattern: 'W4.2', ridgeCount: 25.85 },
    R4: { pattern: 'W4', ridgeCount: 28.22 },
    R5: { pattern: 'W1', ridgeCount: 21.15 },
    L1: { pattern: 'W3', ridgeCount: 25.78 },
    L2: { pattern: 'W4', ridgeCount: 24.05 },
    L3: { pattern: 'W4.2', ridgeCount: 23.5 },
    L4: { pattern: 'W1', ridgeCount: 22.5 },
    L5: { pattern: 'W4.2', ridgeCount: 23.5 },
  },
  atdLeftDeg: 36,
  atdRightDeg: 38,
  guardianConsentConfirmed: true,
};
