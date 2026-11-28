export type BoardClassSection = '10-A' | '12-Science' | '12-Commerce' | '12-Arts';
export type PreBoardCycleId = 'pb1_dec' | 'pb2_jan';
export type RevisionTaskStatus = 'Not Started' | 'In Progress' | 'Revised & Tested';

export interface BoardPreboardWindow {
  id: PreBoardCycleId;
  label: string;
  revisionStart: string; // YYYY-MM-DD
  revisionEnd: string;   // YYYY-MM-DD
  examStart: string;     // YYYY-MM-DD
  examEnd: string;       // YYYY-MM-DD
  goalSummary: string;
}

export const VIS_BOARD_PREBOARD_WINDOWS: BoardPreboardWindow[] = [
  {
    id: 'pb1_dec',
    label: 'Pre-Board 1 (Last Week of December)',
    revisionStart: '2026-12-01',
    revisionEnd: '2026-12-22',
    examStart: '2026-12-23',
    examEnd: '2026-12-31',
    goalSummary: '100% Complete HBSE Syllabus Revision (Cycle 1) + Sample Paper Drills before Pre-Board 1.',
  },
  {
    id: 'pb2_jan',
    label: 'Pre-Board 2 (January Board Readiness)',
    revisionStart: '2027-01-01',
    revisionEnd: '2027-01-17',
    examStart: '2027-01-18',
    examEnd: '2027-01-28',
    goalSummary: 'Post-PB1 Error Analysis + Full Syllabus Second Revision (Cycle 2) + Timed 80-Mark Mock Papers before Pre-Board 2.',
  },
];

export interface BoardSyllabusChapterTask {
  id: string;
  classSection: BoardClassSection;
  subject: string;
  chapterTitle: string;
  teacherName: string;
  pb1TargetDate: string; // YYYY-MM-DD (on or before 2026-12-22)
  pb2TargetDate: string; // YYYY-MM-DD (on or before 2027-01-17)
  pb1StaffStatus: RevisionTaskStatus;
  pb2StaffStatus: RevisionTaskStatus;
  mockPaperAssigned: boolean;
  notes?: string;
}

export interface StudentPreboardProgressRecord {
  studentId: string;
  classSection: BoardClassSection;
  pb1CompletedTaskIds: string[];
  pb2CompletedTaskIds: string[];
  pb1MockScorePct?: number;
  pb2MockScorePct?: number;
  weakTopicsNote?: string;
  updatedAt: string;
}

export interface BoardPreboardPlanState {
  schoolId: string;
  session: string;
  board: string;
  windows: BoardPreboardWindow[];
  tasks: BoardSyllabusChapterTask[];
  studentProgress: Record<string, StudentPreboardProgressRecord>;
  updatedAt: string;
  updatedBy: string;
}

const DEFAULT_BOARD_SYLLABUS_SEED: Array<{
  classSection: BoardClassSection;
  subject: string;
  teacherName: string;
  chapters: string[];
}> = [
  // Class 10-A (HBSE)
  {
    classSection: '10-A',
    subject: 'Mathematics',
    teacherName: 'Praveen Kumar Kaushik',
    chapters: [
      'Real Numbers, Polynomials & Linear Equations',
      'Quadratic Equations & Arithmetic Progressions',
      'Triangles, Coordinate Geometry & Circles',
      'Introduction to Trigonometry & Applications',
      'Areas Related to Circles, Surface Areas & Volumes',
      'Statistics, Probability & Full HBSE 80-Mark Sample Papers',
    ],
  },
  {
    classSection: '10-A',
    subject: 'Science',
    teacherName: 'Pooja Dhillon',
    chapters: [
      'Chemical Reactions, Acids/Bases, Metals & Carbon Compounds',
      'Life Processes & Control and Coordination',
      'How Do Organisms Reproduce?, Heredity & Our Environment',
      'Light: Reflection & Refraction + Human Eye',
      'Electricity, Magnetic Effects & Full Practical + Mock Paper',
    ],
  },
  {
    classSection: '10-A',
    subject: 'Social Science',
    teacherName: 'Sunita Devi Ahlawat',
    chapters: [
      'HBSE History: Sarasvati Sindhu, Ancient Civilizations & Colonialism',
      'HBSE History: Medieval Society, Freedom Movement & Print Culture',
      'Geography: Resources, Water, Agriculture, Minerals & Industries',
      'Civics: Power Sharing, Federalism, Democracy & Political Parties',
      'Economics: Development, Sectors, Money, Globalization & Map Work',
    ],
  },
  {
    classSection: '10-A',
    subject: 'English',
    teacherName: 'Neelam',
    chapters: [
      'First Flight Prose & Poetry (Complete Revision)',
      'Footprints Without Feet Supplementary Reader',
      'Unseen Passages, Grammar & Formal Letter/Analytical Writing',
    ],
  },
  {
    classSection: '10-A',
    subject: 'Hindi',
    teacherName: 'Sushma',
    chapters: [
      'Kshitij Kavya & Gadya Khand Complete Revision',
      'Kritika Chapters, Vyakaran & Lekhan Kaushal',
    ],
  },

  // Class 12-Science (HBSE)
  {
    classSection: '12-Science',
    subject: 'Physics',
    teacherName: 'PGT Physics',
    chapters: [
      'Electrostatics, Current Electricity & Moving Charges',
      'Electromagnetic Induction, AC & EM Waves',
      'Ray Optics, Wave Optics & Dual Nature of Radiation',
      'Atoms, Nuclei, Semiconductors & HBSE Numericals Drill',
    ],
  },
  {
    classSection: '12-Science',
    subject: 'Chemistry',
    teacherName: 'PGT Chemistry',
    chapters: [
      'Solutions, Electrochemistry & Chemical Kinetics',
      'd & f Block Elements + Coordination Compounds',
      'Haloalkanes, Alcohols, Aldehydes, Amines & Biomolecules',
    ],
  },
  {
    classSection: '12-Science',
    subject: 'Mathematics / Biology',
    teacherName: 'PGT Maths / Bio',
    chapters: [
      'Relations, Matrices, Determinants, Continuity & Derivatives',
      'Integrals, Differential Equations, Vectors, 3D & Probability',
      'Reproduction, Genetics, Biotechnology & Ecology (PCB Track)',
    ],
  },

  // Class 12-Commerce (HBSE)
  {
    classSection: '12-Commerce',
    subject: 'Accountancy',
    teacherName: 'PGT Commerce',
    chapters: [
      'Partnership Fundamentals, Admission, Retirement & Dissolution',
      'Accounting for Share Capital & Debentures',
      'Financial Statement Analysis, Ratios & Cash Flow Statement',
    ],
  },
  {
    classSection: '12-Commerce',
    subject: 'Business Studies',
    teacherName: 'PGT Commerce',
    chapters: [
      'Principles of Management, Planning, Organising & Staffing',
      'Directing, Controlling, Financial Management & Marketing',
    ],
  },
  {
    classSection: '12-Commerce',
    subject: 'Economics',
    teacherName: 'PGT Economics',
    chapters: [
      'National Income, Money & Banking, Income Determination & Budget',
      'Indian Economic Development (1947–Present) & Case Studies',
    ],
  },

  // Class 12-Arts (HBSE — aligned directly with uploaded VIS Class XII Political Science HBSE Planner!)
  {
    classSection: '12-Arts',
    subject: 'Political Science',
    teacherName: 'Radha',
    chapters: [
      'End of Bipolarity, Contemporary Centres of Power, South Asia & UN',
      'Security, Environment, Globalisation & External Relations',
      'Challenges of Nation Building, One-Party Dominance & Planned Dev',
      'Crisis of Democratic Order, Regional Aspirations & Recent Indian Politics',
    ],
  },
  {
    classSection: '12-Arts',
    subject: 'Geography & History',
    teacherName: 'PGT Humanities',
    chapters: [
      'Human Geography Fundamentals & India People/Economy + Map Work',
      'Indian History Themes I–III + Source-Based HBSE Questions',
    ],
  },
  {
    classSection: '12-Arts',
    subject: 'English Core',
    teacherName: 'Neelam',
    chapters: [
      'Flamingo Prose & Poetry + Vistas Complete Revision',
      'Reading Comprehension, Notice, Invitations, Reports & Articles',
    ],
  },
];

export function createInitialBoardPreboardPlan(schoolId: string): BoardPreboardPlanState {
  const tasks: BoardSyllabusChapterTask[] = [];
  for (const group of DEFAULT_BOARD_SYLLABUS_SEED) {
    const total = group.chapters.length;
    group.chapters.forEach((chapterTitle, idx) => {
      // Spread PB1 revision dates cleanly from 2 Dec -> 21 Dec (before Dec 23 Pre-Board 1)
      const pb1Day = Math.min(21, 2 + Math.round(((idx + 1) / total) * 19));
      // Spread PB2 revision dates cleanly from 2 Jan -> 16 Jan (before Jan 18 Pre-Board 2)
      const pb2Day = Math.min(16, 2 + Math.round(((idx + 1) / total) * 14));
      tasks.push({
        id: `bpb-${group.classSection.toLowerCase().replace(/[^a-z0-9]/g, '')}-${group.subject.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6)}-${idx + 1}`,
        classSection: group.classSection,
        subject: group.subject,
        chapterTitle,
        teacherName: group.teacherName,
        pb1TargetDate: `2026-12-${String(pb1Day).padStart(2, '0')}`,
        pb2TargetDate: `2027-01-${String(pb2Day).padStart(2, '0')}`,
        pb1StaffStatus: idx === 0 ? 'In Progress' : 'Not Started',
        pb2StaffStatus: 'Not Started',
        mockPaperAssigned: idx === total - 1,
      });
    });
  }

  return {
    schoolId,
    session: '2026-27',
    board: 'HBSE',
    windows: VIS_BOARD_PREBOARD_WINDOWS,
    tasks,
    studentProgress: {},
    updatedAt: new Date().toISOString(),
    updatedBy: 'VIS Academic Cell (Class 10 & 12 Board Mission)',
  };
}

export function computeBoardReadinessMetrics(
  plan: BoardPreboardPlanState,
  classSection: BoardClassSection,
): {
  totalChapters: number;
  pb1StaffDone: number;
  pb1StaffPct: number;
  pb2StaffDone: number;
  pb2StaffPct: number;
  subjects: Array<{
    subject: string;
    total: number;
    pb1Done: number;
    pb2Done: number;
    pb1Pct: number;
    pb2Pct: number;
  }>;
} {
  const clsTasks = plan.tasks.filter((t) => t.classSection === classSection);
  const totalChapters = clsTasks.length;
  const pb1StaffDone = clsTasks.filter((t) => t.pb1StaffStatus === 'Revised & Tested').length;
  const pb2StaffDone = clsTasks.filter((t) => t.pb2StaffStatus === 'Revised & Tested').length;

  const bySub = new Map<string, BoardSyllabusChapterTask[]>();
  for (const t of clsTasks) {
    if (!bySub.has(t.subject)) bySub.set(t.subject, []);
    bySub.get(t.subject)!.push(t);
  }

  const subjects = Array.from(bySub.entries()).map(([subject, list]) => {
    const pb1Done = list.filter((x) => x.pb1StaffStatus === 'Revised & Tested').length;
    const pb2Done = list.filter((x) => x.pb2StaffStatus === 'Revised & Tested').length;
    return {
      subject,
      total: list.length,
      pb1Done,
      pb2Done,
      pb1Pct: list.length > 0 ? Math.round((pb1Done / list.length) * 100) : 0,
      pb2Pct: list.length > 0 ? Math.round((pb2Done / list.length) * 100) : 0,
    };
  });

  return {
    totalChapters,
    pb1StaffDone,
    pb1StaffPct: totalChapters > 0 ? Math.round((pb1StaffDone / totalChapters) * 100) : 0,
    pb2StaffDone,
    pb2StaffPct: totalChapters > 0 ? Math.round((pb2StaffDone / totalChapters) * 100) : 0,
    subjects,
  };
}
