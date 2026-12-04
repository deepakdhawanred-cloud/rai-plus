import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckSquare, Printer, RotateCcw, Square } from 'lucide-react';
import type {
  AcademicMonthKey,
  DevelopmentalRemedialAssignment,
  ExamMark,
  HomeVisitRecord,
  LearnersScoreBreakdown,
  MonthlyAttendanceSummary,
  MonthlyNumeracyReport,
  MonthlyReadingReport,
  School,
  StudentRecord,
} from '../types';
import { computeGrade } from '../utils/marksReportCardEngine';
import { RAI_PLUS_LOGO_URL } from '../utils/transportEngine';

export interface StudentGrowthPortfolio360ViewProps {
  school: School;
  student: StudentRecord;
  examMarks: ExamMark[];
  readingReports?: MonthlyReadingReport[];
  numeracyReports?: MonthlyNumeracyReport[];
  monthlyAttendance?: MonthlyAttendanceSummary[];
  remedialAssignments?: DevelopmentalRemedialAssignment[];
  homeVisitRecords?: HomeVisitRecord[];
  breakdown?: LearnersScoreBreakdown;
  readOnly?: boolean;
}

const ACADEMIC_MONTHS: { key: AcademicMonthKey; label: string }[] = [
  { key: 'July', label: 'JULY' },
  { key: 'August', label: 'AUG' },
  { key: 'September', label: 'SEP' },
  { key: 'October', label: 'OCT' },
  { key: 'November', label: 'NOV' },
  { key: 'December', label: 'DEC' },
  { key: 'January', label: 'JAN' },
  { key: 'February', label: 'FEB' },
  { key: 'March', label: 'MAR' },
];

const CORE_SUBJECTS = [
  'ENGLISH',
  'HINDI',
  'MATHEMATICS',
  'SCIENCE',
  'SOCIAL SCIENCE',
  'COMPUTER',
  'SANSKRIT',
];

const MULTIPLE_INTELLIGENCES = [
  'Linguistic',
  'Logical-Mathematical',
  'Visual-Spatial',
  'Musical',
  'Bodily-Kinesthetic',
  'Interpersonal',
  'Intrapersonal',
  'Naturalistic',
] as const;

const PLP_FIELDS = [
  { key: 'bestLearningMethod', label: 'Best Learning Method' },
  { key: 'bestStudyTime', label: 'Best Study Time' },
  { key: 'attentionSpan', label: 'Attention Span' },
  { key: 'idealClassroomPosition', label: 'Ideal Classroom Position' },
  { key: 'motivationStyle', label: 'Motivation Style' },
  { key: 'homeworkStrategy', label: 'Homework Strategy' },
  { key: 'revisionFrequency', label: 'Revision Frequency' },
  { key: 'memoryTechnique', label: 'Memory Technique' },
  { key: 'assessmentStyle', label: 'Assessment Style' },
  { key: 'otherNotes', label: 'Other Notes' },
] as const;

type ExamSlotKey = 'ut1' | 'ut2' | 'ut3' | 'ut4' | 'halfYearly' | 'annual';

function normalizeSubjectKey(subject: string): string {
  const s = subject.trim().toUpperCase();
  if (s === 'MATH' || s === 'MATHS' || s.startsWith('MATHEMATIC')) return 'MATHEMATICS';
  if (s === 'SST' || s === 'SOCIAL STUDIES' || s.startsWith('SOCIAL SCI')) return 'SOCIAL SCIENCE';
  if (s === 'CS' || s === 'IT' || s.startsWith('COMPUTER')) return 'COMPUTER';
  if (s.startsWith('ENG')) return 'ENGLISH';
  if (s.startsWith('HIN')) return 'HINDI';
  if (s.startsWith('SCI')) return 'SCIENCE';
  if (s.startsWith('SAN')) return 'SANSKRIT';
  return s;
}

function mapExamToSlot(mark: ExamMark): ExamSlotKey | null {
  const name = `${mark.examName || ''} ${mark.term || ''}`.toLowerCase();
  if (/ut[\s-]?1|unit\s*test[\s-]?1|pt[\s-]?1|periodic\s*test[\s-]?1/.test(name)) return 'ut1';
  if (/ut[\s-]?2|unit\s*test[\s-]?2|pt[\s-]?2|periodic\s*test[\s-]?2/.test(name)) return 'ut2';
  if (/ut[\s-]?3|unit\s*test[\s-]?3|pt[\s-]?3|periodic\s*test[\s-]?3/.test(name)) return 'ut3';
  if (/ut[\s-]?4|unit\s*test[\s-]?4|pt[\s-]?4|periodic\s*test[\s-]?4/.test(name)) return 'ut4';
  if (/half[\s-]?year|mid[\s-]?term|semester[\s-]?1|term[\s-]?1/.test(name)) return 'halfYearly';
  if (/annual|final|semester[\s-]?2|term[\s-]?2/.test(name)) return 'annual';
  if (mark.examType === 'UT') return 'ut1';
  if (mark.examType === 'Semester Exam') return 'halfYearly';
  return null;
}

interface PortfolioEditableState {
  dob: string;
  gender: string;
  fatherName: string;
  motherName: string;
  readingHabit: '' | 'Regular Reader' | 'Good Reader' | 'Needs Improvement';
  readingImprovementWpm: string;
  mathsSkills: {
    mentalMaths: boolean;
    problemSolving: boolean;
    accuracy: boolean;
  };
  miScores: Record<string, string>;
  trc: string;
  quotients: { iq: string; eq: string; aq: string; cq: string };
  learningStyle: { auditory: boolean; visual: boolean; kinesthetic: boolean };
  strengths: string;
  areasToImprove: string;
  plp: Record<string, string>;
  seatingHistory: Array<{
    fromDate: string;
    toDate: string;
    seatNo: string;
    position: string;
    reason: string;
    impact: string;
  }>;
  parentCommLog: Array<{
    date: string;
    mode: string;
    topic: string;
    remarks: string;
  }>;
  achievementsLeft: string;
  achievementsRight: string;
  teacherRemarks: string;
  principalRemarks: string;
  parentRemarks: string;
  finalRecommendation: '' | 'promoted' | 'promoted_support' | 'needs_improvement';
}

function buildInitialEditableState(
  student: StudentRecord,
  readingReports: MonthlyReadingReport[],
  numeracyReports: MonthlyNumeracyReport[],
  breakdown?: LearnersScoreBreakdown,
): PortfolioEditableState {
  const sortedReading = [...readingReports].sort((a, b) => a.assessedAt.localeCompare(b.assessedAt));
  const firstWpm = sortedReading[0]?.wpm;
  const lastWpm = sortedReading[sortedReading.length - 1]?.wpm;
  const wpmDelta =
    typeof firstWpm === 'number' && typeof lastWpm === 'number' && sortedReading.length >= 2
      ? `${lastWpm - firstWpm >= 0 ? '+' : ''}${lastWpm - firstWpm}`
      : typeof lastWpm === 'number'
        ? `${lastWpm}`
        : '';

  const latestBand = sortedReading[sortedReading.length - 1]?.readingBand;
  const readingHabit: PortfolioEditableState['readingHabit'] =
    latestBand === 'Fluent'
      ? 'Regular Reader'
      : latestBand === 'Proficient'
        ? 'Good Reader'
        : latestBand === 'Emergent' || latestBand === 'Developing'
          ? 'Needs Improvement'
          : '';

  const latestNum = numeracyReports[numeracyReports.length - 1];
  const strengthsList = breakdown?.learningProfile?.strengths ?? [];
  const supportList = breakdown?.learningProfile?.supportAreas ?? [];
  const achievements = student.achievements ?? [];
  const halfAch = Math.ceil(achievements.length / 2);

  return {
    dob: '',
    gender: '',
    fatherName: student.guardianName || '',
    motherName: '',
    readingHabit,
    readingImprovementWpm: wpmDelta,
    mathsSkills: {
      mentalMaths: Boolean(latestNum && latestNum.mentalMathPct >= 70),
      problemSolving: Boolean(latestNum && latestNum.problemSolvingPct >= 70),
      accuracy: Boolean(latestNum && latestNum.tablesFluencyPct >= 70),
    },
    miScores: MULTIPLE_INTELLIGENCES.reduce<Record<string, string>>((acc, key) => {
      acc[key] = '';
      return acc;
    }, {}),
    trc: '',
    quotients: { iq: '', eq: '', aq: '', cq: '' },
    learningStyle: { auditory: false, visual: false, kinesthetic: false },
    strengths: strengthsList.join(', '),
    areasToImprove: supportList.join(', '),
    plp: PLP_FIELDS.reduce<Record<string, string>>((acc, item) => {
      acc[item.key] = '';
      return acc;
    }, {}),
    seatingHistory: [
      { fromDate: '', toDate: '', seatNo: '', position: '', reason: '', impact: '' },
      { fromDate: '', toDate: '', seatNo: '', position: '', reason: '', impact: '' },
      { fromDate: '', toDate: '', seatNo: '', position: '', reason: '', impact: '' },
    ],
    parentCommLog: [
      { date: '', mode: '', topic: '', remarks: '' },
      { date: '', mode: '', topic: '', remarks: '' },
      { date: '', mode: '', topic: '', remarks: '' },
      { date: '', mode: '', topic: '', remarks: '' },
    ],
    achievementsLeft: achievements.slice(0, halfAch).join('\n'),
    achievementsRight: achievements.slice(halfAch).join('\n'),
    teacherRemarks: breakdown?.learningProfile?.advisoryNote || '',
    principalRemarks: '',
    parentRemarks: '',
    finalRecommendation:
      (breakdown?.overallScore ?? 0) >= 60
        ? 'promoted'
        : breakdown?.overallScore != null
          ? 'promoted_support'
          : '',
  };
}

export const StudentGrowthPortfolio360View: React.FC<StudentGrowthPortfolio360ViewProps> = ({
  school,
  student,
  examMarks,
  readingReports = [],
  numeracyReports = [],
  monthlyAttendance = [],
  remedialAssignments = [],
  homeVisitRecords = [],
  breakdown,
  readOnly = false,
}) => {
  const studentReading = useMemo(
    () => readingReports.filter((r) => r.studentId === student.id),
    [readingReports, student.id],
  );
  const studentNumeracy = useMemo(
    () => numeracyReports.filter((r) => r.studentId === student.id),
    [numeracyReports, student.id],
  );
  const studentAttendance = useMemo(
    () => monthlyAttendance.filter((a) => a.studentId === student.id),
    [monthlyAttendance, student.id],
  );
  const studentRemedials = useMemo(
    () => remedialAssignments.filter((r) => r.studentId === student.id),
    [remedialAssignments, student.id],
  );
  const studentHomeVisits = useMemo(
    () =>
      homeVisitRecords
        .filter(
          (v) =>
            v.studentId === student.id ||
            (v.studentName &&
              v.studentName.trim().toLowerCase() === student.name.trim().toLowerCase()),
        )
        .slice(0, 4),
    [homeVisitRecords, student.id, student.name],
  );

  const [form, setForm] = useState<PortfolioEditableState>(() =>
    buildInitialEditableState(student, studentReading, studentNumeracy, breakdown),
  );

  useEffect(() => {
    setForm(buildInitialEditableState(student, studentReading, studentNumeracy, breakdown));
  }, [student.id, studentReading, studentNumeracy, breakdown]);

  // 1. Academic Performance Matrix
  const academicRows = useMemo(() => {
    const marksForStudent = examMarks.filter((m) => m.studentId === student.id);
    const subjectMap = new Map<string, Record<ExamSlotKey, { obtained: number; max: number }>>();

    for (const core of CORE_SUBJECTS) {
      subjectMap.set(core, {
        ut1: { obtained: 0, max: 0 },
        ut2: { obtained: 0, max: 0 },
        ut3: { obtained: 0, max: 0 },
        ut4: { obtained: 0, max: 0 },
        halfYearly: { obtained: 0, max: 0 },
        annual: { obtained: 0, max: 0 },
      });
    }

    for (const mark of marksForStudent) {
      const slot = mapExamToSlot(mark);
      if (!slot) continue;
      const subj = normalizeSubjectKey(mark.subject);
      if (!subjectMap.has(subj)) {
        subjectMap.set(subj, {
          ut1: { obtained: 0, max: 0 },
          ut2: { obtained: 0, max: 0 },
          ut3: { obtained: 0, max: 0 },
          ut4: { obtained: 0, max: 0 },
          halfYearly: { obtained: 0, max: 0 },
          annual: { obtained: 0, max: 0 },
        });
      }
      const bucket = subjectMap.get(subj)!;
      bucket[slot].obtained += Number(mark.obtainedMarks) || 0;
      bucket[slot].max += Number(mark.maxMarks) || 0;
    }

    const slots: ExamSlotKey[] = ['ut1', 'ut2', 'ut3', 'ut4', 'halfYearly', 'annual'];
    const rows = Array.from(subjectMap.entries()).map(([subject, data]) => {
      const pcts: Record<ExamSlotKey, number | null> = {
        ut1: data.ut1.max > 0 ? Math.round((data.ut1.obtained / data.ut1.max) * 100) : null,
        ut2: data.ut2.max > 0 ? Math.round((data.ut2.obtained / data.ut2.max) * 100) : null,
        ut3: data.ut3.max > 0 ? Math.round((data.ut3.obtained / data.ut3.max) * 100) : null,
        ut4: data.ut4.max > 0 ? Math.round((data.ut4.obtained / data.ut4.max) * 100) : null,
        halfYearly:
          data.halfYearly.max > 0
            ? Math.round((data.halfYearly.obtained / data.halfYearly.max) * 100)
            : null,
        annual:
          data.annual.max > 0 ? Math.round((data.annual.obtained / data.annual.max) * 100) : null,
      };
      const totalObt = slots.reduce((sum, s) => sum + data[s].obtained, 0);
      const totalMax = slots.reduce((sum, s) => sum + data[s].max, 0);
      const avgPct = totalMax > 0 ? Math.round((totalObt / totalMax) * 100) : null;
      return {
        subject,
        pcts,
        avgPct,
        grade: avgPct !== null ? computeGrade(avgPct).grade : '',
      };
    });

    const overallSlotPcts: Record<ExamSlotKey, number | null> = {
      ut1: null,
      ut2: null,
      ut3: null,
      ut4: null,
      halfYearly: null,
      annual: null,
    };
    for (const s of slots) {
      let obt = 0;
      let mx = 0;
      for (const [, d] of subjectMap.entries()) {
        obt += d[s].obtained;
        mx += d[s].max;
      }
      overallSlotPcts[s] = mx > 0 ? Math.round((obt / mx) * 100) : null;
    }

    const grandObt = Array.from(subjectMap.values()).reduce(
      (sum, d) => sum + slots.reduce((s2, k) => s2 + d[k].obtained, 0),
      0,
    );
    const grandMax = Array.from(subjectMap.values()).reduce(
      (sum, d) => sum + slots.reduce((s2, k) => s2 + d[k].max, 0),
      0,
    );
    const grandPct = grandMax > 0 ? Math.round((grandObt / grandMax) * 100) : null;

    return {
      rows,
      overallSlotPcts,
      grandPct,
      grandGrade: grandPct !== null ? computeGrade(grandPct).grade : '',
    };
  }, [examMarks, student.id]);

  // 2. Reading / 3. Numeracy / 4. Attendance Maps by Month
  const readingByMonth = useMemo(() => {
    const map = new Map<AcademicMonthKey, MonthlyReadingReport>();
    for (const r of studentReading) map.set(r.month, r);
    return map;
  }, [studentReading]);

  const numeracyByMonth = useMemo(() => {
    const map = new Map<AcademicMonthKey, MonthlyNumeracyReport>();
    for (const n of studentNumeracy) map.set(n.month, n);
    return map;
  }, [studentNumeracy]);

  const attendanceByMonth = useMemo(() => {
    const map = new Map<AcademicMonthKey, MonthlyAttendanceSummary>();
    for (const a of studentAttendance) map.set(a.month, a);
    return map;
  }, [studentAttendance]);

  const avgMathsScore = useMemo(() => {
    if (studentNumeracy.length === 0) return '';
    const avg =
      studentNumeracy.reduce((s, r) => s + (r.overallPct || 0), 0) / studentNumeracy.length;
    return `${Math.round(avg)}`;
  }, [studentNumeracy]);

  // 10. Annual Growth Summary Auto-Computed Rows
  const annualGrowthRows = useMemo(() => {
    const sortedRead = [...studentReading].sort((a, b) => a.assessedAt.localeCompare(b.assessedAt));
    const readStart = sortedRead[0]?.wpm;
    const readEnd = sortedRead[sortedRead.length - 1]?.wpm;

    const sortedNum = [...studentNumeracy].sort((a, b) => a.assessedAt.localeCompare(b.assessedAt));
    const numStart = sortedNum[0]?.overallPct;
    const numEnd = sortedNum[sortedNum.length - 1]?.overallPct;

    const ut1 = academicRows.overallSlotPcts.ut1;
    const latestAcad =
      academicRows.overallSlotPcts.annual ??
      academicRows.overallSlotPcts.halfYearly ??
      academicRows.overallSlotPcts.ut4 ??
      academicRows.overallSlotPcts.ut3 ??
      academicRows.overallSlotPcts.ut2 ??
      academicRows.grandPct;

    const firstAtt = studentAttendance[0]?.attendancePct;
    const lastAtt =
      studentAttendance[studentAttendance.length - 1]?.attendancePct ?? student.attendancePct;

    return [
      {
        domain: 'Academic Performance (%)',
        start: ut1 !== null ? `${ut1}%` : '',
        current: latestAcad !== null ? `${latestAcad}%` : '',
        improvement:
          ut1 !== null && latestAcad !== null
            ? `${latestAcad - ut1 >= 0 ? '+' : ''}${latestAcad - ut1}%`
            : '',
      },
      {
        domain: 'Reading Fluency (WPM)',
        start: readStart != null ? `${readStart} WPM` : '',
        current: readEnd != null ? `${readEnd} WPM` : '',
        improvement:
          readStart != null && readEnd != null
            ? `${readEnd - readStart >= 0 ? '+' : ''}${readEnd - readStart} WPM`
            : '',
      },
      {
        domain: 'Tables & Maths Skills (%)',
        start: numStart != null ? `${Math.round(numStart)}%` : '',
        current: numEnd != null ? `${Math.round(numEnd)}%` : '',
        improvement:
          numStart != null && numEnd != null
            ? `${Math.round(numEnd - numStart) >= 0 ? '+' : ''}${Math.round(numEnd - numStart)}%`
            : '',
      },
      {
        domain: 'Attendance (%)',
        start: firstAtt != null ? `${Math.round(firstAtt)}%` : '',
        current: lastAtt != null ? `${Math.round(lastAtt)}%` : '',
        improvement:
          firstAtt != null && lastAtt != null
            ? `${Math.round(lastAtt - firstAtt) >= 0 ? '+' : ''}${Math.round(lastAtt - firstAtt)}%`
            : '',
      },
    ];
  }, [academicRows, studentReading, studentNumeracy, studentAttendance, student.attendancePct]);

  const isVirat = school.name.toLowerCase().includes('virat');
  const schoolFooterLine = isVirat
    ? 'Kapriwas, Rewari, Haryana - 123401  |  9992023224  |  viratintschool@gmail.com  |  www.viratinternationalschool.com'
    : `${school.name} · ${school.city}, ${school.state}  |  Session ${school.session || '2026-27'}  |  Powered by Rai Plus`;

  const renderCheck = (checked: boolean, label: string, onClick?: () => void) => (
    <button
      type="button"
      disabled={readOnly}
      onClick={onClick}
      className={`inline-flex items-center gap-1 text-[10px] font-semibold text-[#142B46] ${
        readOnly ? 'cursor-default' : 'cursor-pointer hover:text-[#9A6E1C]'
      }`}
    >
      {checked ? (
        <CheckSquare className="h-3.5 w-3.5 text-[#142B46] shrink-0" />
      ) : (
        <Square className="h-3.5 w-3.5 text-slate-500 shrink-0" />
      )}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="space-y-5">
      {/* Inline Print Styles for exact 2-page A4 output */}
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 7mm; }
          .portfolio-360-page {
            box-shadow: none !important;
            border: 1.5px solid #142B46 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: none !important;
            break-after: page;
            page-break-after: always;
          }
          .portfolio-360-page:last-child {
            break-after: auto;
            page-break-after: auto;
          }
          .portfolio-360-input {
            border-bottom-color: transparent !important;
            background: transparent !important;
          }
        }
      `}</style>

      {/* Action Strip (Screen Only) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8C7A3] bg-[#FAF4EC] px-4 py-2.5 print:hidden">
        <div className="flex items-center gap-2 text-xs text-[#142B46]">
          <Award className="h-4 w-4 text-[#9A6E1C]" />
          <span className="font-bold">360° Student Growth Portfolio (2-Page Official Template)</span>
          <span className="text-slate-500 hidden sm:inline">
            · Live marks, reading, numeracy, attendance, remedial & home visits auto-filled. Click any blank field to customize before printing.
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!readOnly && (
            <button
              type="button"
              onClick={() =>
                setForm(buildInitialEditableState(student, studentReading, studentNumeracy, breakdown))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Edits
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D3A5C] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-[#D6B66D]" />
            Print / Save 2-Page A4 PDF
          </button>
        </div>
      </div>

      {/* ==================== PAGE 1 OF 2 ==================== */}
      <section className="portfolio-360-page mx-auto max-w-[900px] rounded-xl border-2 border-[#142B46] bg-white p-5 shadow-md text-[#142B46]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-[#C8A04A] pb-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#C8A04A] bg-[#FAF4EC] p-1">
            <img
              src={RAI_PLUS_LOGO_URL}
              alt={school.name}
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div className="text-center flex-1">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-[#142B46] uppercase">
              {school.name}
            </h1>
            <div className="mt-0.5 inline-block rounded-full bg-[#142B46] px-4 py-0.5 text-xs font-bold tracking-widest text-[#F5D68A] uppercase">
              360° STUDENT GROWTH PORTFOLIO
            </div>
            <div className="mt-1 flex items-center justify-center gap-3 text-[11px] font-bold text-slate-700">
              <span>Session {school.session || '2026-27'}</span>
              <span className="text-[#C8A04A]">•</span>
              <span className="tracking-[0.2em] text-[#9A6E1C]">READ | LEAD | SUCCEED</span>
            </div>
          </div>
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-[#142B46] bg-[#142B46] text-white">
            <span className="text-sm font-black tracking-wider text-[#F5D68A]">
              {school.code || 'VIS'}
            </span>
            <span className="text-[8px] font-semibold tracking-widest uppercase">360°</span>
          </div>
        </div>

        {/* Student Profile Box */}
        <div className="mt-3 grid grid-cols-12 gap-2.5 rounded-lg border border-[#142B46]/30 bg-[#FAF8F4] p-2.5 text-[11px]">
          <div className="col-span-12 sm:col-span-5 space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-28 shrink-0">Student Name:</span>
              <span className="font-extrabold text-[#142B46] border-b border-dotted border-slate-400 flex-1">
                {student.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-28 shrink-0">Admission No.:</span>
              <span className="font-mono font-semibold border-b border-dotted border-slate-400 flex-1">
                {student.admissionNo}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-28 shrink-0">Class &amp; Section:</span>
              <span className="font-semibold border-b border-dotted border-slate-400 flex-1">
                {student.classSection}
                {student.stream ? ` (${student.stream})` : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-28 shrink-0">Roll No.:</span>
              <span className="font-mono font-semibold border-b border-dotted border-slate-400 flex-1">
                {student.rollNo}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-28 shrink-0">Date of Birth:</span>
              <input
                type="text"
                readOnly={readOnly}
                value={form.dob}
                onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
                placeholder="DD/MM/YYYY"
                className="portfolio-360-input flex-1 border-b border-dotted border-slate-400 bg-transparent text-[11px] font-medium focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-28 shrink-0">Gender:</span>
              <input
                type="text"
                readOnly={readOnly}
                value={form.gender}
                onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                placeholder="Male / Female"
                className="portfolio-360-input flex-1 border-b border-dotted border-slate-400 bg-transparent text-[11px] font-medium focus:outline-none"
              />
            </div>
          </div>

          <div className="col-span-12 sm:col-span-5 space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-24 shrink-0">Father&apos;s Name:</span>
              <input
                type="text"
                readOnly={readOnly}
                value={form.fatherName}
                onChange={(e) => setForm((p) => ({ ...p, fatherName: e.target.value }))}
                className="portfolio-360-input flex-1 border-b border-dotted border-slate-400 bg-transparent text-[11px] font-semibold focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-24 shrink-0">Mother&apos;s Name:</span>
              <input
                type="text"
                readOnly={readOnly}
                value={form.motherName}
                onChange={(e) => setForm((p) => ({ ...p, motherName: e.target.value }))}
                placeholder="—"
                className="portfolio-360-input flex-1 border-b border-dotted border-slate-400 bg-transparent text-[11px] font-medium focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-24 shrink-0">Contact No.:</span>
              <span className="font-mono font-semibold border-b border-dotted border-slate-400 flex-1">
                {student.guardianPhone || '—'}
              </span>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="font-bold w-24 shrink-0">Address:</span>
              <span className="border-b border-dotted border-slate-400 flex-1 leading-tight">
                {student.address || `${school.city}, ${school.state}`}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold w-24 shrink-0">House:</span>
              <span className="border-b border-dotted border-slate-400 flex-1 font-semibold">
                {student.house || '—'}
              </span>
            </div>
          </div>

          <div className="col-span-12 sm:col-span-2 flex items-center justify-center">
            <div className="flex h-24 w-20 flex-col items-center justify-center rounded border-2 border-dashed border-[#142B46]/40 bg-white text-center text-[9px] font-bold text-slate-400">
              <span>STUDENT</span>
              <span>PHOTO</span>
            </div>
          </div>
        </div>

        {/* 1. ACADEMIC PERFORMANCE TRACKER */}
        <div className="mt-3">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
            1. ACADEMIC PERFORMANCE TRACKER
          </div>
          <div className="overflow-x-auto border border-[#142B46]/30">
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr className="bg-[#EFE7D8] text-[#142B46]">
                  <th className="border border-slate-300 px-2 py-1 text-left font-extrabold">SUBJECT</th>
                  <th className="border border-slate-300 px-1.5 py-1 text-center font-extrabold">UNIT TEST-1 (%)</th>
                  <th className="border border-slate-300 px-1.5 py-1 text-center font-extrabold">UNIT TEST-2 (%)</th>
                  <th className="border border-slate-300 px-1.5 py-1 text-center font-extrabold">UNIT TEST-3 (%)</th>
                  <th className="border border-slate-300 px-1.5 py-1 text-center font-extrabold">UNIT TEST-4 (%)</th>
                  <th className="border border-slate-300 px-1.5 py-1 text-center font-extrabold">HALF YEARLY (%)</th>
                  <th className="border border-slate-300 px-1.5 py-1 text-center font-extrabold">ANNUAL EXAM (%)</th>
                  <th className="border border-slate-300 px-1.5 py-1 text-center font-extrabold">GRADE</th>
                </tr>
              </thead>
              <tbody>
                {academicRows.rows.map((row) => (
                  <tr key={row.subject} className="even:bg-slate-50/70">
                    <td className="border border-slate-300 px-2 py-1 font-bold">{row.subject}</td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                      {row.pcts.ut1 !== null ? `${row.pcts.ut1}%` : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                      {row.pcts.ut2 !== null ? `${row.pcts.ut2}%` : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                      {row.pcts.ut3 !== null ? `${row.pcts.ut3}%` : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                      {row.pcts.ut4 !== null ? `${row.pcts.ut4}%` : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                      {row.pcts.halfYearly !== null ? `${row.pcts.halfYearly}%` : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                      {row.pcts.annual !== null ? `${row.pcts.annual}%` : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center font-extrabold text-[#142B46]">
                      {row.grade}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#FAF4EC] font-extrabold">
                  <td className="border border-slate-300 px-2 py-1">OVERALL %</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                    {academicRows.overallSlotPcts.ut1 !== null ? `${academicRows.overallSlotPcts.ut1}%` : ''}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                    {academicRows.overallSlotPcts.ut2 !== null ? `${academicRows.overallSlotPcts.ut2}%` : ''}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                    {academicRows.overallSlotPcts.ut3 !== null ? `${academicRows.overallSlotPcts.ut3}%` : ''}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                    {academicRows.overallSlotPcts.ut4 !== null ? `${academicRows.overallSlotPcts.ut4}%` : ''}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                    {academicRows.overallSlotPcts.halfYearly !== null
                      ? `${academicRows.overallSlotPcts.halfYearly}%`
                      : ''}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">
                    {academicRows.overallSlotPcts.annual !== null
                      ? `${academicRows.overallSlotPcts.annual}%`
                      : academicRows.grandPct !== null
                        ? `${academicRows.grandPct}%`
                        : ''}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center text-[#9A6E1C]">
                    {academicRows.grandGrade}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. READING PROGRESS REPORT */}
        <div className="mt-3">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
            2. READING PROGRESS REPORT
          </div>
          <div className="border border-[#142B46]/30">
            <table className="w-full border-collapse text-[10px]">
              <thead>
                <tr className="bg-[#EFE7D8] text-[#142B46]">
                  <th className="border border-slate-300 px-2 py-1 text-left font-extrabold w-20">MONTH</th>
                  <th className="border border-slate-300 px-2 py-1 text-center font-extrabold">READING SPEED</th>
                  <th className="border border-slate-300 px-2 py-1 text-center font-extrabold">FLUENCY</th>
                  <th className="border border-slate-300 px-2 py-1 text-center font-extrabold">COMPREHENSION</th>
                  <th className="border border-slate-300 px-2 py-1 text-center font-extrabold">LEVEL</th>
                </tr>
              </thead>
              <tbody>
                {ACADEMIC_MONTHS.map((m) => {
                  const rec = readingByMonth.get(m.key);
                  return (
                    <tr key={m.key} className="even:bg-slate-50/70">
                      <td className="border border-slate-300 px-2 py-0.5 font-bold">{m.label}</td>
                      <td className="border border-slate-300 px-2 py-0.5 text-center font-mono">
                        {rec ? `${rec.wpm} WPM` : ''}
                      </td>
                      <td className="border border-slate-300 px-2 py-0.5 text-center font-mono">
                        {rec ? `${Math.round(rec.accuracyPct)}%` : ''}
                      </td>
                      <td className="border border-slate-300 px-2 py-0.5 text-center font-mono">
                        {rec ? `${Math.round(rec.comprehensionPct)}%` : ''}
                      </td>
                      <td className="border border-slate-300 px-2 py-0.5 text-center font-semibold">
                        {rec ? rec.readingBand : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F4] px-2.5 py-1.5 text-[10px] border-t border-slate-300">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-extrabold">Reading Habits:</span>
                {renderCheck(form.readingHabit === 'Regular Reader', 'Regular Reader', () =>
                  setForm((p) => ({
                    ...p,
                    readingHabit: p.readingHabit === 'Regular Reader' ? '' : 'Regular Reader',
                  })),
                )}
                {renderCheck(form.readingHabit === 'Good Reader', 'Good Reader', () =>
                  setForm((p) => ({
                    ...p,
                    readingHabit: p.readingHabit === 'Good Reader' ? '' : 'Good Reader',
                  })),
                )}
                {renderCheck(form.readingHabit === 'Needs Improvement', 'Needs Improvement', () =>
                  setForm((p) => ({
                    ...p,
                    readingHabit:
                      p.readingHabit === 'Needs Improvement' ? '' : 'Needs Improvement',
                  })),
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold">Reading Improvement:</span>
                <input
                  type="text"
                  readOnly={readOnly}
                  value={form.readingImprovementWpm}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, readingImprovementWpm: e.target.value }))
                  }
                  className="portfolio-360-input w-14 border-b border-slate-500 bg-transparent text-center font-mono text-[10px] font-bold focus:outline-none"
                />
                <span className="font-bold">WPM</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. TABLES & MATHS SKILLS + 4. ATTENDANCE (Side-by-Side for crisp A4 fit) */}
        <div className="mt-3 grid grid-cols-12 gap-3">
          {/* 3. TABLES & MATHS SKILLS */}
          <div className="col-span-12 sm:col-span-8">
            <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
              3. TABLES &amp; MATHS SKILLS
            </div>
            <div className="border border-[#142B46]/30">
              <table className="w-full border-collapse text-[10px]">
                <thead>
                  <tr className="bg-[#EFE7D8] text-[#142B46]">
                    <th className="border border-slate-300 px-2 py-1 text-left font-extrabold w-16">MONTH</th>
                    <th className="border border-slate-300 px-2 py-1 text-center font-extrabold">
                      TABLES (MASTERY LEVEL)
                    </th>
                    <th className="border border-slate-300 px-2 py-1 text-center font-extrabold">
                      MENTAL MATHS
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ACADEMIC_MONTHS.map((m) => {
                    const rec = numeracyByMonth.get(m.key);
                    return (
                      <tr key={m.key} className="even:bg-slate-50/70">
                        <td className="border border-slate-300 px-2 py-0.5 font-bold">{m.label}</td>
                        <td className="border border-slate-300 px-2 py-0.5 text-center font-mono">
                          {rec ? `${Math.round(rec.tablesFluencyPct)}%` : ''}
                        </td>
                        <td className="border border-slate-300 px-2 py-0.5 text-center font-mono">
                          {rec ? `${Math.round(rec.mentalMathPct)}%` : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F4] px-2 py-1.5 text-[10px] border-t border-slate-300">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold">Maths Skills:</span>
                  {renderCheck(form.mathsSkills.mentalMaths, 'Mental Maths', () =>
                    setForm((p) => ({
                      ...p,
                      mathsSkills: { ...p.mathsSkills, mentalMaths: !p.mathsSkills.mentalMaths },
                    })),
                  )}
                  {renderCheck(form.mathsSkills.problemSolving, 'Problem Solving', () =>
                    setForm((p) => ({
                      ...p,
                      mathsSkills: {
                        ...p.mathsSkills,
                        problemSolving: !p.mathsSkills.problemSolving,
                      },
                    })),
                  )}
                  {renderCheck(form.mathsSkills.accuracy, 'Accuracy', () =>
                    setForm((p) => ({
                      ...p,
                      mathsSkills: { ...p.mathsSkills, accuracy: !p.mathsSkills.accuracy },
                    })),
                  )}
                </div>
                <span className="font-extrabold">
                  Average Score:{' '}
                  <span className="font-mono underline">{avgMathsScore || '____'}%</span>
                </span>
              </div>
            </div>
          </div>

          {/* 4. ATTENDANCE */}
          <div className="col-span-12 sm:col-span-4">
            <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
              4. ATTENDANCE
            </div>
            <div className="border border-[#142B46]/30">
              <table className="w-full border-collapse text-[10px]">
                <thead>
                  <tr className="bg-[#EFE7D8] text-[#142B46]">
                    <th className="border border-slate-300 px-2 py-1 text-left font-extrabold">MONTH</th>
                    <th className="border border-slate-300 px-2 py-1 text-center font-extrabold">
                      ATTENDANCE (%)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ACADEMIC_MONTHS.map((m) => {
                    const rec = attendanceByMonth.get(m.key);
                    return (
                      <tr key={m.key} className="even:bg-slate-50/70">
                        <td className="border border-slate-300 px-2 py-0.5 font-bold">{m.label}</td>
                        <td className="border border-slate-300 px-2 py-0.5 text-center font-mono">
                          {rec ? `${Math.round(rec.attendancePct)}%` : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="bg-[#FAF8F4] px-2 py-1.5 text-center text-[10px] font-extrabold border-t border-slate-300">
                Overall Attendance:{' '}
                <span className="font-mono text-[#142B46]">
                  {student.attendancePct ? `${Math.round(student.attendancePct)}%` : '____%'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Page 1 Footer */}
        <div className="mt-3 flex items-center justify-between border-t-2 border-[#C8A04A] pt-1.5 text-[10px] font-bold text-[#142B46]">
          <span className="italic text-[#9A6E1C]">Together We Build Bright Futures</span>
          <span className="uppercase tracking-widest">PAGE 1 OF 2</span>
        </div>
      </section>

      {/* ==================== PAGE 2 OF 2 ==================== */}
      <section className="portfolio-360-page mx-auto max-w-[900px] rounded-xl border-2 border-[#142B46] bg-white p-5 shadow-md text-[#142B46]">
        {/* Page 2 Mini Header */}
        <div className="flex items-center justify-between border-b-2 border-[#C8A04A] pb-1.5 text-[11px]">
          <div className="font-extrabold uppercase tracking-wide">
            {school.name} · <span className="text-[#9A6E1C]">360° STUDENT GROWTH PORTFOLIO</span>
          </div>
          <div className="font-semibold text-slate-700">
            {student.name} · Class {student.classSection} · <span className="font-extrabold">PAGE 2 OF 2</span>
          </div>
        </div>

        {/* 5. DMIT INTELLIGENCE & LEARNING PROFILE */}
        <div className="mt-2.5">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
            5. DMIT INTELLIGENCE &amp; LEARNING PROFILE
          </div>
          <div className="grid grid-cols-12 border border-[#142B46]/30 text-[10px]">
            {/* Left: Multiple Intelligence */}
            <div className="col-span-12 sm:col-span-6 border-b sm:border-b-0 sm:border-r border-slate-300 p-2">
              <div className="font-extrabold text-[#142B46] mb-1 uppercase">
                MULTIPLE INTELLIGENCE (Out of 100%)
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {MULTIPLE_INTELLIGENCES.map((mi) => (
                  <div key={mi} className="flex items-center justify-between gap-1 border-b border-dotted border-slate-300 pb-0.5">
                    <span className="font-semibold truncate">{mi}</span>
                    <input
                      type="text"
                      readOnly={readOnly}
                      value={form.miScores[mi] || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          miScores: { ...p.miScores, [mi]: e.target.value },
                        }))
                      }
                      placeholder="___%"
                      className="portfolio-360-input w-12 text-right font-mono text-[10px] font-bold bg-transparent focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right: TRC, DMIT Quotients, Learning Style */}
            <div className="col-span-12 sm:col-span-6 p-2 space-y-2">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
                <span className="font-extrabold uppercase">TRC:</span>
                <input
                  type="text"
                  readOnly={readOnly}
                  value={form.trc}
                  onChange={(e) => setForm((p) => ({ ...p, trc: e.target.value }))}
                  placeholder="Total Ridge Count"
                  className="portfolio-360-input flex-1 border-b border-dotted border-slate-400 bg-transparent font-mono text-[10px] focus:outline-none"
                />
              </div>

              <div>
                <div className="font-extrabold uppercase mb-1">DMIT QUOTIENTS</div>
                <div className="grid grid-cols-4 gap-2">
                  {(['iq', 'eq', 'aq', 'cq'] as const).map((q) => (
                    <div key={q} className="rounded border border-slate-300 bg-[#FAF8F4] px-1.5 py-1 text-center">
                      <div className="text-[9px] font-extrabold uppercase text-slate-600">{q}</div>
                      <input
                        type="text"
                        readOnly={readOnly}
                        value={form.quotients[q]}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            quotients: { ...p.quotients, [q]: e.target.value },
                          }))
                        }
                        placeholder="___"
                        className="portfolio-360-input w-full text-center font-mono text-[10px] font-bold bg-transparent focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <span className="font-extrabold uppercase">LEARNING STYLE:</span>
                {renderCheck(form.learningStyle.auditory, 'Auditory', () =>
                  setForm((p) => ({
                    ...p,
                    learningStyle: { ...p.learningStyle, auditory: !p.learningStyle.auditory },
                  })),
                )}
                {renderCheck(form.learningStyle.visual, 'Visual', () =>
                  setForm((p) => ({
                    ...p,
                    learningStyle: { ...p.learningStyle, visual: !p.learningStyle.visual },
                  })),
                )}
                {renderCheck(form.learningStyle.kinesthetic, 'Kinesthetic', () =>
                  setForm((p) => ({
                    ...p,
                    learningStyle: {
                      ...p.learningStyle,
                      kinesthetic: !p.learningStyle.kinesthetic,
                    },
                  })),
                )}
              </div>
            </div>

            {/* Bottom Row: Strengths & Areas to Improve */}
            <div className="col-span-12 grid grid-cols-1 sm:grid-cols-2 border-t border-slate-300 bg-[#FAF8F4]">
              <div className="p-2 sm:border-r border-slate-300">
                <div className="font-extrabold uppercase text-[#142B46] mb-0.5">
                  STUDENT STRENGTHS &amp; TALENTS
                </div>
                <textarea
                  rows={2}
                  readOnly={readOnly}
                  value={form.strengths}
                  onChange={(e) => setForm((p) => ({ ...p, strengths: e.target.value }))}
                  placeholder="Enter key student strengths & talents..."
                  className="portfolio-360-input w-full resize-none bg-transparent text-[10px] leading-snug focus:outline-none"
                />
              </div>
              <div className="p-2 border-t sm:border-t-0 border-slate-300">
                <div className="font-extrabold uppercase text-[#142B46] mb-0.5">
                  AREAS TO IMPROVE
                </div>
                <textarea
                  rows={2}
                  readOnly={readOnly}
                  value={form.areasToImprove}
                  onChange={(e) => setForm((p) => ({ ...p, areasToImprove: e.target.value }))}
                  placeholder="Enter targeted improvement areas..."
                  className="portfolio-360-input w-full resize-none bg-transparent text-[10px] leading-snug focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 6. PERSONALIZED LEARNING PLAN (Based on DMIT) */}
        <div className="mt-2.5">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
            6. PERSONALIZED LEARNING PLAN (Based on DMIT)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#142B46]/30 text-[10px]">
            {PLP_FIELDS.map((field, idx) => (
              <div
                key={field.key}
                className={`flex items-center gap-1.5 px-2 py-1 border-b border-slate-200 ${
                  idx % 2 === 0 ? 'sm:border-r' : ''
                }`}
              >
                <span className="font-bold w-36 shrink-0">{field.label}:</span>
                <input
                  type="text"
                  readOnly={readOnly}
                  value={form.plp[field.key] || ''}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      plp: { ...p.plp, [field.key]: e.target.value },
                    }))
                  }
                  className="portfolio-360-input flex-1 border-b border-dotted border-slate-300 bg-transparent text-[10px] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 7. SEATING PLAN HISTORY */}
        <div className="mt-2.5">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
            7. SEATING PLAN HISTORY
          </div>
          <table className="w-full border-collapse border border-[#142B46]/30 text-[9.5px]">
            <thead>
              <tr className="bg-[#EFE7D8] text-[#142B46]">
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">FROM DATE</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">TO DATE</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">SEAT NO.</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">POSITION</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">REASON FOR CHANGE</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">IMPACT / RESULT</th>
              </tr>
            </thead>
            <tbody>
              {form.seatingHistory.map((row, idx) => (
                <tr key={idx}>
                  {(['fromDate', 'toDate', 'seatNo', 'position', 'reason', 'impact'] as const).map(
                    (col) => (
                      <td key={col} className="border border-slate-300 px-1 py-0.5">
                        <input
                          type="text"
                          readOnly={readOnly}
                          value={row[col]}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((p) => ({
                              ...p,
                              seatingHistory: p.seatingHistory.map((r, i) =>
                                i === idx ? { ...r, [col]: val } : r,
                              ),
                            }));
                          }}
                          className="portfolio-360-input w-full bg-transparent text-[9.5px] focus:outline-none"
                        />
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 8. REMEDIAL & INTERVENTION TRACKER */}
        <div className="mt-2.5">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
            8. REMEDIAL &amp; INTERVENTION TRACKER
          </div>
          <table className="w-full border-collapse border border-[#142B46]/30 text-[9.5px]">
            <thead>
              <tr className="bg-[#EFE7D8] text-[#142B46]">
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">AREA OF CONCERN</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">INTERVENTION</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">FROM - TO</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">TEACHER</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">FREQUENCY</th>
                <th className="border border-slate-300 px-1.5 py-0.5 text-left">PROGRESS / RESULT</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Math.max(3, studentRemedials.length) }).map((_, idx) => {
                const rem = studentRemedials[idx];
                return (
                  <tr key={rem?.id || idx} className="h-5">
                    <td className="border border-slate-300 px-1.5 py-0.5">
                      {rem ? rem.negativePole || rem.category : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-0.5">
                      {rem ? rem.title : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-0.5 font-mono">
                      {rem ? rem.dueDate : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-0.5">
                      {rem ? rem.assignedBy : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-0.5">
                      {rem ? rem.durationLabel : ''}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-0.5 font-semibold">
                      {rem ? rem.status : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 9. PARENT COMMUNICATION LOG + 10. ANNUAL GROWTH SUMMARY */}
        <div className="mt-2.5 grid grid-cols-12 gap-2.5">
          <div className="col-span-12 sm:col-span-6">
            <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[10.5px] font-extrabold tracking-wider text-white uppercase">
              9. PARENT COMMUNICATION LOG
            </div>
            <table className="w-full border-collapse border border-[#142B46]/30 text-[9.5px]">
              <thead>
                <tr className="bg-[#EFE7D8] text-[#142B46]">
                  <th className="border border-slate-300 px-1 py-0.5 text-left w-16">DATE</th>
                  <th className="border border-slate-300 px-1 py-0.5 text-left w-16">MODE</th>
                  <th className="border border-slate-300 px-1 py-0.5 text-left">TOPIC DISCUSSED</th>
                  <th className="border border-slate-300 px-1 py-0.5 text-left">REMARKS</th>
                </tr>
              </thead>
              <tbody>
                {form.parentCommLog.map((row, idx) => (
                  <tr key={idx}>
                    {(['date', 'mode', 'topic', 'remarks'] as const).map((col) => (
                      <td key={col} className="border border-slate-300 px-1 py-0.5">
                        <input
                          type="text"
                          readOnly={readOnly}
                          value={row[col]}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((p) => ({
                              ...p,
                              parentCommLog: p.parentCommLog.map((r, i) =>
                                i === idx ? { ...r, [col]: val } : r,
                              ),
                            }));
                          }}
                          className="portfolio-360-input w-full bg-transparent text-[9.5px] focus:outline-none"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="col-span-12 sm:col-span-6">
            <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[10.5px] font-extrabold tracking-wider text-white uppercase">
              10. ANNUAL GROWTH SUMMARY
            </div>
            <table className="w-full border-collapse border border-[#142B46]/30 text-[9.5px]">
              <thead>
                <tr className="bg-[#EFE7D8] text-[#142B46]">
                  <th className="border border-slate-300 px-1.5 py-0.5 text-left">DOMAIN</th>
                  <th className="border border-slate-300 px-1 py-0.5 text-center">STARTING</th>
                  <th className="border border-slate-300 px-1 py-0.5 text-center">CURRENT</th>
                  <th className="border border-slate-300 px-1 py-0.5 text-center">IMPROVEMENT</th>
                </tr>
              </thead>
              <tbody>
                {annualGrowthRows.map((row) => (
                  <tr key={row.domain} className="h-5">
                    <td className="border border-slate-300 px-1.5 py-0.5 font-semibold">{row.domain}</td>
                    <td className="border border-slate-300 px-1 py-0.5 text-center font-mono">{row.start}</td>
                    <td className="border border-slate-300 px-1 py-0.5 text-center font-mono">{row.current}</td>
                    <td className="border border-slate-300 px-1 py-0.5 text-center font-mono font-bold text-emerald-700">
                      {row.improvement}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* HOME VISIT & COUNSELLING RECORD */}
        <div className="mt-2.5">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[10.5px] font-extrabold tracking-wider text-white uppercase">
            HOME VISIT &amp; COUNSELLING RECORD
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#142B46]/30 text-[9.5px]">
            {[0, 1, 2, 3].map((idx) => {
              const visit = studentHomeVisits[idx];
              return (
                <div
                  key={idx}
                  className={`p-1.5 space-y-0.5 ${idx < 3 ? 'border-r border-slate-300' : ''}`}
                >
                  <div className="font-extrabold text-[#9A6E1C] uppercase">
                    HOME VISIT {idx + 1}
                  </div>
                  <div>
                    <span className="font-bold">Date:</span>{' '}
                    <span className="font-mono">{visit?.visitDate || '________'}</span>
                  </div>
                  <div>
                    <span className="font-bold">Counsellor:</span>{' '}
                    <span>{visit?.visitingStaff || '________'}</span>
                  </div>
                  <div className="line-clamp-2">
                    <span className="font-bold">Focus:</span>{' '}
                    <span>{visit?.learningSupportNotes || visit?.homeEnvironmentSummary || '________'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACHIEVEMENTS / CERTIFICATES */}
        <div className="mt-2.5">
          <div className="rounded-t-md bg-[#142B46] px-2.5 py-1 text-[10.5px] font-extrabold tracking-wider text-white uppercase">
            ACHIEVEMENTS / CERTIFICATES
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#142B46]/30 text-[10px]">
            <div className="p-1.5 sm:border-r border-slate-300">
              <textarea
                rows={2}
                readOnly={readOnly}
                value={form.achievementsLeft}
                onChange={(e) => setForm((p) => ({ ...p, achievementsLeft: e.target.value }))}
                placeholder="Academic / Sports / Co-curricular achievements..."
                className="portfolio-360-input w-full resize-none bg-transparent text-[10px] focus:outline-none"
              />
            </div>
            <div className="p-1.5 border-t sm:border-t-0 border-slate-300">
              <textarea
                rows={2}
                readOnly={readOnly}
                value={form.achievementsRight}
                onChange={(e) => setForm((p) => ({ ...p, achievementsRight: e.target.value }))}
                placeholder="Certifications / Olympiad / Leadership awards..."
                className="portfolio-360-input w-full resize-none bg-transparent text-[10px] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* REMARKS (3 Columns) */}
        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 border border-[#142B46]/30 text-[10px]">
          <div className="p-2 sm:border-r border-slate-300 flex flex-col justify-between">
            <div>
              <div className="font-extrabold uppercase text-[#142B46] mb-1">TEACHER REMARKS</div>
              <textarea
                rows={2}
                readOnly={readOnly}
                value={form.teacherRemarks}
                onChange={(e) => setForm((p) => ({ ...p, teacherRemarks: e.target.value }))}
                className="portfolio-360-input w-full resize-none bg-transparent text-[10px] focus:outline-none"
              />
            </div>
            <div className="mt-3 border-t border-dotted border-slate-400 pt-0.5 text-right text-[9px] font-bold text-slate-500">
              Class Teacher Sign
            </div>
          </div>
          <div className="p-2 sm:border-r border-t sm:border-t-0 border-slate-300 flex flex-col justify-between">
            <div>
              <div className="font-extrabold uppercase text-[#142B46] mb-1">PRINCIPAL REMARKS</div>
              <textarea
                rows={2}
                readOnly={readOnly}
                value={form.principalRemarks}
                onChange={(e) => setForm((p) => ({ ...p, principalRemarks: e.target.value }))}
                className="portfolio-360-input w-full resize-none bg-transparent text-[10px] focus:outline-none"
              />
            </div>
            <div className="mt-3 border-t border-dotted border-slate-400 pt-0.5 text-right text-[9px] font-bold text-slate-500">
              Principal Sign &amp; Seal
            </div>
          </div>
          <div className="p-2 border-t sm:border-t-0 border-slate-300 flex flex-col justify-between">
            <div>
              <div className="font-extrabold uppercase text-[#142B46] mb-1">PARENT REMARKS</div>
              <textarea
                rows={2}
                readOnly={readOnly}
                value={form.parentRemarks}
                onChange={(e) => setForm((p) => ({ ...p, parentRemarks: e.target.value }))}
                className="portfolio-360-input w-full resize-none bg-transparent text-[10px] focus:outline-none"
              />
            </div>
            <div className="mt-3 border-t border-dotted border-slate-400 pt-0.5 text-right text-[9px] font-bold text-slate-500">
              Parent / Guardian Sign
            </div>
          </div>
        </div>

        {/* FINAL RECOMMENDATION */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#142B46]/30 bg-[#FAF4EC] px-3 py-1.5 text-[10.5px]">
          <span className="font-extrabold uppercase text-[#142B46]">FINAL RECOMMENDATION:</span>
          <div className="flex flex-wrap items-center gap-4">
            {renderCheck(form.finalRecommendation === 'promoted', 'Promoted to Next Class', () =>
              setForm((p) => ({
                ...p,
                finalRecommendation: p.finalRecommendation === 'promoted' ? '' : 'promoted',
              })),
            )}
            {renderCheck(
              form.finalRecommendation === 'promoted_support',
              'Promotion with Support Plan',
              () =>
                setForm((p) => ({
                  ...p,
                  finalRecommendation:
                    p.finalRecommendation === 'promoted_support' ? '' : 'promoted_support',
                })),
            )}
            {renderCheck(
              form.finalRecommendation === 'needs_improvement',
              'Needs Improvement',
              () =>
                setForm((p) => ({
                  ...p,
                  finalRecommendation:
                    p.finalRecommendation === 'needs_improvement' ? '' : 'needs_improvement',
                })),
            )}
          </div>
        </div>

        {/* School Footer */}
        <div className="mt-2.5 border-t-2 border-[#C8A04A] pt-1.5 text-center text-[9.5px] font-bold text-[#142B46]">
          {schoolFooterLine}
        </div>
      </section>
    </div>
  );
};
