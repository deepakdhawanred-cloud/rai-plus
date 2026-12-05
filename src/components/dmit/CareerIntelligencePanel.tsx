import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookmarkPlus,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe,
  IndianRupee,
  Printer,
  RefreshCw,
  Save,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type {
  CareerResearchRecord,
  PersonalizedCareerActionPlan,
  StudentCareerExploration,
  StudentCareerRecommendation,
} from '../../types/careerIntelligence';
import { apiRequest } from '../../utils/api';
import { pushToast } from '../ToastProvider';

export type CareerIntelligenceMode = 'explore' | 'counsellor_compare';

interface CareerIntelligencePanelProps {
  token: string;
  mode: CareerIntelligenceMode;
  studentId?: string;
  studentName: string;
  recommendations: StudentCareerRecommendation[];
  onChangeRecommendations: (recs: StudentCareerRecommendation[]) => void;
  actionPlan: PersonalizedCareerActionPlan | null;
  onChangeActionPlan: (plan: PersonalizedCareerActionPlan) => void;
  explorations: StudentCareerExploration[];
  onChangeExplorations: (exps: StudentCareerExploration[]) => void;
}

const SAMPLE_CAREERS = [
  'AI Engineer',
  'Medical Doctor (MBBS / General Physician)',
  'Neurosurgeon',
  'Defence Officer (Indian Armed Forces — NDA/CDS)',
  'Commercial Pilot',
  'Chartered Accountant (CA)',
  'Corporate Lawyer',
  'Sports Psychologist',
  'Robotics Engineer',
  'Cybersecurity Specialist',
  'Game Developer',
  'Data Scientist',
];

function fmtInrL(amount: number): string {
  if (!Number.isFinite(amount)) return '—';
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const CareerIntelligencePanel: React.FC<CareerIntelligencePanelProps> = ({
  token,
  mode,
  studentId,
  studentName,
  recommendations,
  onChangeRecommendations,
  actionPlan,
  onChangeActionPlan,
  explorations,
  onChangeExplorations,
}) => {
  const studentKey = useMemo(
    () => (studentId || studentName || 'default-student').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    [studentId, studentName],
  );

  // Evidence-based intake for 5 pathways (strictly non-biometric)
  const [interestsInput, setInterestsInput] = useState('Technology, Problem Solving, Leadership');
  const [subjectsInput, setSubjectsInput] = useState('Mathematics, Science, English');
  const [skillsInput, setSkillsInput] = useState('Analytical Thinking, Communication');
  const [workEnv, setWorkEnv] = useState('Collaborative Innovation / High-Impact');
  const [constraints, setConstraints] = useState('India UG + optional international PG');
  const [loadingRecs, setLoadingRecs] = useState(false);

  // Search Any Career state
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [disambiguation, setDisambiguation] = useState<{
    query: string;
    suggestions: string[];
    message: string;
  } | null>(null);
  const [activeResearch, setActiveResearch] = useState<CareerResearchRecord | null>(null);
  const [marketView, setMarketView] = useState<'Both' | 'India' | 'International'>('Both');
  const [counsellorNoteDraft, setCounsellorNoteDraft] = useState('');

  // Editable Financial Assumptions (live recalculation without mutating server cache)
  const [finTuition, setFinTuition] = useState<number>(0);
  const [finStartGross, setFinStartGross] = useState<number>(0);
  const [finTakeHomePct, setFinTakeHomePct] = useState<number>(82);

  // Side-by-Side Comparison Basket (2–4 careers)
  const [comparedRecords, setComparedRecords] = useState<CareerResearchRecord[]>([]);

  // Action Plan Draft State
  const [planDraft, setPlanDraft] = useState<PersonalizedCareerActionPlan>(() =>
    actionPlan || {
      studentKey,
      studentName: studentName || 'Student',
      targetCareers: [],
      recommendedSubjects: ['Mathematics', 'Physics / Biology / Commerce (based on stream)', 'English'],
      academicRequirements: 'Maintain ≥ 80% board consistency with strong conceptual mastery.',
      skillsToDevelop: ['Structured Problem Solving', 'Digital & AI Literacy', 'Written & Verbal Communication'],
      suggestedProjects: ['Build 1 real-world capstone portfolio project in top career area'],
      relevantCompetitions: ['National Science / Maths Olympiads', 'School Innovation & Debate Challenges'],
      coursesAndCertifications: ['Foundational domain MOOC with verified project'],
      entranceExaminations: ['JEE / NEET / CLAT / CUET / NDA (as aligned with chosen stream)'],
      practicalExposure: 'Shadow 2 working professionals & attend 1 domain workshop or summer internship.',
      explorationActivities: ['Compare top 3 careers side-by-side with parents', 'Review official syllabus & exam pattern'],
      sixMonthMilestones: [
        'Complete career comparison & finalize stream/subject combination',
        'Finish 1 guided hands-on project & diagnostic mock test',
      ],
      twelveMonthMilestones: [
        'Build verified skill portfolio & participate in 1 national-level competition',
        'Review academic trajectory & refine entrance exam timeline with counsellor',
      ],
      counsellorObservations: '',
      updatedBy: 'Counsellor',
      updatedAt: new Date().toISOString(),
    },
  );
  const [savingPlan, setSavingPlan] = useState(false);

  // Load saved explorations & action plan for student
  const loadStudentData = useCallback(async () => {
    try {
      const res = await apiRequest<{
        explorations: StudentCareerExploration[];
        actionPlan: PersonalizedCareerActionPlan | null;
        savedResearch: Record<string, CareerResearchRecord>;
      }>(`/api/career-intelligence/student/${encodeURIComponent(studentKey)}`, {}, token);
      onChangeExplorations(res.explorations || []);
      if (res.actionPlan) {
        onChangeActionPlan(res.actionPlan);
        setPlanDraft(res.actionPlan);
      }
      const savedList = Object.values(res.savedResearch || {});
      if (savedList.length > 0 && comparedRecords.length === 0) {
        setComparedRecords(savedList.slice(0, 3));
      }
    } catch {
      // Non-fatal
    }
  }, [studentKey, token]);

  useEffect(() => {
    void loadStudentData();
  }, [loadStudentData]);

  useEffect(() => {
    if (activeResearch) {
      setFinTuition(activeResearch.financials.estimatedTuitionInr);
      setFinStartGross(activeResearch.financials.startingGrossAnnualInr);
      setFinTakeHomePct(activeResearch.financials.estimatedTakeHomeRatioPct);
    }
  }, [activeResearch]);

  const handleGenerateRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const res = await apiRequest<{
        recommendations: StudentCareerRecommendation[];
      }>(
        '/api/career-intelligence/recommendations',
        {
          method: 'POST',
          body: JSON.stringify({
            studentId,
            interests: interestsInput.split(',').map((s) => s.trim()).filter(Boolean),
            preferredSubjects: subjectsInput.split(',').map((s) => s.trim()).filter(Boolean),
            demonstratedSkills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
            workEnvironment: workEnv,
            constraints,
          }),
        },
        token,
      );
      onChangeRecommendations(res.recommendations);
      pushToast('Generated 5 evidence-based career pathways for exploration.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to generate pathways.', 'error');
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleResearchCareer = async (
    queryText: string,
    opts?: { forceRefresh?: boolean; skipDisambiguation?: boolean; addToCompare?: boolean },
  ) => {
    const q = queryText.trim();
    if (!q) return;
    setSearching(true);
    setDisambiguation(null);
    try {
      const res = await apiRequest<{
        needsDisambiguation: boolean;
        query?: string;
        suggestions?: string[];
        message?: string;
        research?: CareerResearchRecord;
      }>(
        '/api/career-intelligence/research',
        {
          method: 'POST',
          body: JSON.stringify({
            query: q,
            forceRefresh: opts?.forceRefresh,
            skipDisambiguation: opts?.skipDisambiguation,
          }),
        },
        token,
      );
      if (res.needsDisambiguation && res.suggestions) {
        setDisambiguation({
          query: res.query || q,
          suggestions: res.suggestions,
          message: res.message || 'Select the exact occupation:',
        });
      } else if (res.research) {
        setActiveResearch(res.research);
        if (opts?.addToCompare) {
          setComparedRecords((prev) => {
            if (prev.some((r) => r.id === res.research!.id)) return prev;
            return [...prev.slice(0, 3), res.research!];
          });
        }
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Career research failed.', 'error');
    } finally {
      setSearching(false);
    }
  };

  const handleSaveExploration = async () => {
    if (!activeResearch) return;
    try {
      const res = await apiRequest<{
        exploration: StudentCareerExploration;
      }>(
        `/api/career-intelligence/student/${encodeURIComponent(studentKey)}/explore`,
        {
          method: 'POST',
          body: JSON.stringify({
            careerName: activeResearch.canonicalName,
            marketFocus: marketView,
            counsellorNotes: counsellorNoteDraft,
          }),
        },
        token,
      );
      onChangeExplorations([
        res.exploration,
        ...explorations.filter((e) => e.id !== res.exploration.id),
      ]);
      setPlanDraft((prev) => ({
        ...prev,
        targetCareers: Array.from(new Set([...prev.targetCareers, activeResearch.canonicalName])),
      }));
      pushToast(`Saved "${activeResearch.canonicalName}" to ${studentName || 'Student'}'s exploration plan.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save exploration.', 'error');
    }
  };

  const handleSaveActionPlan = async () => {
    setSavingPlan(true);
    try {
      const res = await apiRequest<{ actionPlan: PersonalizedCareerActionPlan }>(
        `/api/career-intelligence/student/${encodeURIComponent(studentKey)}/action-plan`,
        {
          method: 'POST',
          body: JSON.stringify({ ...planDraft, studentName: studentName || 'Student' }),
        },
        token,
      );
      onChangeActionPlan(res.actionPlan);
      setPlanDraft(res.actionPlan);
      pushToast('Personalized 6 & 12-month career action plan saved.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save action plan.', 'error');
    } finally {
      setSavingPlan(false);
    }
  };

  const computedTotalCost = activeResearch
    ? finTuition +
      activeResearch.financials.examAndCoachingInr +
      activeResearch.financials.trainingAndCertInr
    : 0;
  const computedTakeHomeStart = Math.round(finStartGross * (finTakeHomePct / 100));
  const computedRecoveryYears =
    computedTakeHomeStart > 0
      ? Number(Math.max(0.5, computedTotalCost / (computedTakeHomeStart * 0.45)).toFixed(1))
      : 0;

  // ==================== MODE 2: EXPLORE ANY CAREER ====================
  if (mode === 'explore') {
    return (
      <div className="space-y-5">
        {/* Scientific Governance Banner */}
        <div className="rounded-xl border border-[#2F7A57]/30 bg-[#ECFDF5] px-4 py-3 text-xs text-[#1E5C3E] flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-[#2F7A57] shrink-0 mt-0.5" />
          <span>
            <strong>Scientific &amp; Ethical Governance:</strong> Career Intelligence uses validated academic records, student interests, aptitude assessments, and real-world India/International market research — <strong>never</strong> fingerprint patterns or ATD angles. Exploring careers never alters finalized biometric measurements.
          </span>
        </div>

        {/* Evidence-Based 5 Pathways Generator */}
        <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#142B46] flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#8A6820]" />
                5 Evidence-Based Career Pathways for Exploration
              </h3>
              <p className="text-xs text-slate-500">
                Enter student interests, subject preferences, skills &amp; constraints (auto-combined with academic marks).
              </p>
            </div>
            <button
              type="button"
              disabled={loadingRecs}
              onClick={() => void handleGenerateRecommendations()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2 text-xs font-bold text-[#D6B66D] hover:bg-[#1E3A5F] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loadingRecs ? 'Generating...' : 'Generate 5 Pathways'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
            <label className="flex flex-col gap-1">
              <span className="font-bold text-slate-600">Student Interests</span>
              <input
                type="text"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-bold text-slate-600">Preferred Subjects</span>
              <input
                type="text"
                value={subjectsInput}
                onChange={(e) => setSubjectsInput(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-bold text-slate-600">Demonstrated Skills</span>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-bold text-slate-600">Work Environment</span>
              <input
                type="text"
                value={workEnv}
                onChange={(e) => setWorkEnv(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-bold text-slate-600">Edu / Budget Constraints</span>
              <input
                type="text"
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </label>
          </div>

          {recommendations.length > 0 && (
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#142B46] text-white">
                    <th className="px-2.5 py-2 text-left">Career Pathway</th>
                    <th className="px-2 py-2 text-center">India Demand</th>
                    <th className="px-2 py-2 text-center">Intl Demand</th>
                    <th className="px-2 py-2 text-center">Duration</th>
                    <th className="px-2 py-2 text-center">Est. Cost</th>
                    <th className="px-2 py-2 text-left">Entry Salary</th>
                    <th className="px-2 py-2 text-left">Experienced</th>
                    <th className="px-2 py-2 text-left">Competition</th>
                    <th className="px-2 py-2 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recommendations.map((rec) => (
                    <tr key={rec.careerName} className="border-b border-slate-100 hover:bg-[#FAF8F4]">
                      <td className="px-2.5 py-2">
                        <div className="font-bold text-[#142B46]">{rec.careerName}</div>
                        <div className="text-[10px] text-slate-500">{rec.whyWorthExploring}</div>
                      </td>
                      <td className="px-2 py-2 text-center font-semibold text-[#2F7A57]">
                        {rec.comparisonSnapshot.indiaDemand}
                      </td>
                      <td className="px-2 py-2 text-center font-semibold">
                        {rec.comparisonSnapshot.internationalDemand}
                      </td>
                      <td className="px-2 py-2 text-center font-mono">
                        {rec.comparisonSnapshot.educationDuration}
                      </td>
                      <td className="px-2 py-2 text-center font-mono">
                        {rec.comparisonSnapshot.estimatedCostInr}
                      </td>
                      <td className="px-2 py-2 font-mono text-[11px]">
                        {rec.comparisonSnapshot.entrySalaryInr}
                      </td>
                      <td className="px-2 py-2 font-mono text-[11px]">
                        {rec.comparisonSnapshot.experiencedSalaryInr}
                      </td>
                      <td className="px-2 py-2 text-[11px]">{rec.comparisonSnapshot.competition}</td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery(rec.careerName);
                            void handleResearchCareer(rec.careerName, {
                              skipDisambiguation: true,
                              addToCompare: true,
                            });
                          }}
                          className="rounded-lg bg-[#FAF5EC] border border-[#E6DAC3] px-2.5 py-1 text-[10px] font-bold text-[#142B46] hover:bg-[#142B46] hover:text-[#D6B66D] cursor-pointer"
                        >
                          Deep Dive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Intelligent Search Any Career Box */}
        <div className="rounded-2xl border border-[#E6DAC3] bg-[#FAF8F4] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#142B46]">
                CAREER INTELLIGENCE → EXPLORE ANY CAREER
              </h3>
              <p className="text-xs text-slate-600">
                Enter <strong>any</strong> career name to research live India + International markets, competition, education cost, salary ranges &amp; future outlook.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#E6DAC3] bg-white p-0.5 text-xs">
              {(['Both', 'India', 'International'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMarketView(m)}
                  className={`rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                    marketView === m ? 'bg-[#142B46] text-[#D6B66D]' : 'text-slate-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleResearchCareer(searchQuery);
            }}
            className="flex flex-wrap gap-2"
          >
            <div className="relative flex-1 min-w-[260px]">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type ANY career (e.g. Neurosurgeon, AI Engineer, Defence Officer, Pilot, Sports Psychologist, Marine Biologist)..."
                className="w-full rounded-xl border border-[#E6DAC3] bg-white pl-9 pr-3 py-2.5 text-sm font-semibold text-[#142B46] focus:outline-none focus:border-[#142B46]"
              />
            </div>
            <button
              type="submit"
              disabled={searching || searchQuery.trim().length < 2}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-bold text-[#D6B66D] hover:bg-[#1E3A5F] disabled:opacity-50 cursor-pointer"
            >
              <Globe className="h-4 w-4" />
              {searching ? 'Researching...' : 'Research Career'}
            </button>
          </form>

          {/* Quick Example Pills */}
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_CAREERS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setSearchQuery(sample);
                  void handleResearchCareer(sample, { skipDisambiguation: true });
                }}
                className="rounded-full border border-[#E6DAC3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#142B46] hover:bg-[#142B46] hover:text-[#D6B66D] transition cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>

          {/* Ambiguity Disambiguation Selector */}
          {disambiguation && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-2">
              <div className="text-xs font-bold text-amber-950">{disambiguation.message}</div>
              <div className="flex flex-wrap gap-2">
                {disambiguation.suggestions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSearchQuery(opt);
                      void handleResearchCareer(opt, { skipDisambiguation: true });
                    }}
                    className="rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3A5F] cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Full Career Research Dossier */}
        {activeResearch && (
          <div className="rounded-2xl border-2 border-[#142B46] bg-white p-5 space-y-5 shadow-sm">
            {/* Header + Save / Compare / Refresh / PDF */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6DAC3] pb-4">
              <div>
                <span className="inline-block rounded-full bg-[#FAF5EC] border border-[#E6DAC3] px-2.5 py-0.5 text-[10px] font-bold text-[#8A6820] uppercase">
                  {activeResearch.category} · Researched {activeResearch.researchedAt.slice(0, 10)}
                </span>
                <h2 className="font-display text-2xl font-extrabold text-[#142B46] mt-1">
                  {activeResearch.canonicalName}
                </h2>
                <p className="text-xs text-slate-600 mt-1 max-w-3xl">{activeResearch.overview}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() =>
                    setComparedRecords((prev) =>
                      prev.some((r) => r.id === activeResearch.id)
                        ? prev
                        : [...prev.slice(0, 3), activeResearch],
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6DAC3] bg-[#FAF5EC] px-3 py-1.5 text-xs font-bold text-[#142B46] cursor-pointer"
                >
                  <Scale className="h-3.5 w-3.5" />
                  Add to Compare ({comparedRecords.length})
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveExploration()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2F7A57] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E5C3E] cursor-pointer"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save to Plan
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleResearchCareer(activeResearch.canonicalName, {
                      forceRefresh: true,
                      skipDisambiguation: true,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-[#D6B66D] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  PDF
                </button>
              </div>
            </div>

            {/* India Market Research */}
            {(marketView === 'Both' || marketView === 'India') && (
              <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF8F4] p-4 space-y-3">
                <h4 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[#8A6820]" />
                  India Market Study — Demand: {activeResearch.indiaMarket.demandLevel}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg bg-white border border-[#E6DAC3] p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Entry Salary (India)</div>
                    <div className="font-mono font-extrabold text-[#142B46] mt-0.5">
                      {activeResearch.indiaMarket.entrySalaryInrRange}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E6DAC3] p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Mid-Career Salary</div>
                    <div className="font-mono font-extrabold text-[#142B46] mt-0.5">
                      {activeResearch.indiaMarket.midCareerSalaryInrRange}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E6DAC3] p-3">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Experienced Salary</div>
                    <div className="font-mono font-extrabold text-[#2F7A57] mt-0.5">
                      {activeResearch.indiaMarket.experiencedSalaryInrRange}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
                  <div>
                    <strong>Government Sector:</strong> {activeResearch.indiaMarket.govtOpportunities}
                  </div>
                  <div>
                    <strong>Private Sector:</strong> {activeResearch.indiaMarket.privateOpportunities}
                  </div>
                  <div>
                    <strong>City/State Variations:</strong> {activeResearch.indiaMarket.cityStateVariations}
                  </div>
                  <div>
                    <strong>Education &amp; Training Cost:</strong> {activeResearch.indiaMarket.trainingCostEstimateInr}
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-[#142B46]">Entrance Examinations:</div>
                  {activeResearch.indiaMarket.entranceExams.map((ex) => (
                    <div key={ex.name} className="rounded-lg bg-white border border-[#E6DAC3] px-3 py-1.5">
                      <strong>{ex.name}</strong> ({ex.authority}) — {ex.applicantsVsSeatsNote}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* International Market Research */}
            {(marketView === 'Both' || marketView === 'International') && (
              <div className="space-y-2">
                <h4 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[#8A6820]" />
                  International Market Study (Distinguishing Local vs. Foreign Licensing / Migration)
                </h4>
                <div className="overflow-x-auto rounded-xl border border-[#E6DAC3]">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#142B46] text-white">
                        <th className="px-2.5 py-2 text-left">Country</th>
                        <th className="px-2 py-2 text-center">Demand</th>
                        <th className="px-2 py-2 text-left">Indicative Salary</th>
                        <th className="px-2 py-2 text-left">Licensing &amp; Equivalence</th>
                        <th className="px-2 py-2 text-left">Visa &amp; Language</th>
                        <th className="px-2 py-2 text-left">Access Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeResearch.internationalMarkets.map((c) => (
                        <tr key={c.country} className="border-b border-slate-100">
                          <td className="px-2.5 py-2 font-bold text-[#142B46]">{c.country}</td>
                          <td className="px-2 py-2 text-center font-semibold">{c.demandLevel}</td>
                          <td className="px-2 py-2 font-mono text-[11px]">{c.salaryRangeLocal}</td>
                          <td className="px-2 py-2 text-[11px] text-slate-600">
                            {c.qualificationEquivalence} {c.licensingOrCertifications}
                          </td>
                          <td className="px-2 py-2 text-[11px] text-slate-600">
                            {c.visaConsiderations} · {c.languageRequirements}
                          </td>
                          <td className="px-2 py-2 text-[10px] font-bold text-[#8A6820]">
                            {c.opportunityType}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Competition Analysis + Editable Financial Intelligence */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E6DAC3] bg-white p-4 space-y-2 text-xs">
                <h4 className="font-display text-sm font-extrabold text-[#142B46]">
                  Competition Analysis (Education &amp; Employment)
                </h4>
                <div>
                  <strong>Education Competition ({activeResearch.competition.educationCompetition.level}):</strong>{' '}
                  {activeResearch.competition.educationCompetition.selectionRateNote}
                </div>
                <div>
                  <strong>Employment Competition ({activeResearch.competition.employmentCompetition.level}):</strong>{' '}
                  {activeResearch.competition.employmentCompetition.supplyVsDemandSummary}
                </div>
                <div>
                  <strong>AI / Automation Exposure:</strong>{' '}
                  <span className="font-bold text-[#142B46]">
                    {activeResearch.competition.employmentCompetition.automationExposure}
                  </span>{' '}
                  — {activeResearch.futureOutlook.aiAutomationImpact}
                </div>
                <p className="text-[11px] text-amber-800 bg-amber-50 rounded p-2">
                  <strong>Limitations:</strong> {activeResearch.competition.evidenceLimitations}
                </p>
              </div>

              <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF8F4] p-4 space-y-2.5 text-xs">
                <h4 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
                  <IndianRupee className="h-4 w-4 text-[#2F7A57]" />
                  Career Financial Intelligence (Editable Assumptions)
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-slate-500">Tuition (₹)</span>
                    <input
                      type="number"
                      step={50000}
                      value={finTuition}
                      onChange={(e) => setFinTuition(Number(e.target.value) || 0)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-slate-500">Start Gross/Yr (₹)</span>
                    <input
                      type="number"
                      step={50000}
                      value={finStartGross}
                      onChange={(e) => setFinStartGross(Number(e.target.value) || 0)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-slate-500">Take-Home %</span>
                    <input
                      type="number"
                      min={50}
                      max={98}
                      value={finTakeHomePct}
                      onChange={(e) => setFinTakeHomePct(Number(e.target.value) || 82)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-lg bg-white border border-[#E6DAC3] p-2.5 text-center">
                  <div>
                    <div className="text-[10px] text-slate-500">Total Cost</div>
                    <div className="font-mono font-extrabold text-[#142B46]">
                      {fmtInrL(computedTotalCost)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Est. Take-Home/Yr</div>
                    <div className="font-mono font-extrabold text-[#2F7A57]">
                      {fmtInrL(computedTakeHomeStart)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Approx. Recovery</div>
                    <div className="font-mono font-extrabold text-[#8A6820]">
                      ~{computedRecoveryYears} yrs
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500">
                  {activeResearch.financials.assumptionsNote}
                </p>
              </div>
            </div>

            {/* Sources & Scientific Limitations */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] space-y-1.5">
              <div className="font-extrabold text-[#142B46]">
                Research Sources, Publication Dates &amp; Limitations
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeResearch.sources.map((src) => (
                  <div key={src.name} className="rounded bg-white border border-slate-200 p-2">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-[#142B46] hover:underline inline-flex items-center gap-1"
                    >
                      {src.name}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <div className="text-[10px] text-slate-500">
                      {src.country} · {src.publicationDate} — {src.limitations}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== MODE 3: COUNSELLOR MODE & SIDE-BY-SIDE COMPARISON DASHBOARD ====================
  return (
    <div className="space-y-5">
      {/* Side-by-Side Career Comparison Dashboard */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#142B46] flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#8A6820]" />
              Interactive Career Intelligence Comparison Dashboard (Counsellor &amp; Family Mode)
            </h3>
            <p className="text-xs text-slate-500">
              Compare 2 to 4 careers side-by-side (e.g. AI Engineer vs. Doctor vs. Defence Officer) during live counselling sessions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {['AI Engineer', 'Medical Doctor (MBBS / General Physician)', 'Defence Officer (Indian Armed Forces — NDA/CDS)'].map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    void handleResearchCareer(preset, {
                      skipDisambiguation: true,
                      addToCompare: true,
                    })
                  }
                  className="rounded-lg border border-[#E6DAC3] bg-[#FAF5EC] px-2.5 py-1 text-[11px] font-bold text-[#142B46] hover:bg-[#142B46] hover:text-[#D6B66D] cursor-pointer"
                >
                  + {preset.split('(')[0].trim()}
                </button>
              ),
            )}
          </div>
        </div>

        {comparedRecords.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E6DAC3] bg-[#FAF8F4] p-6 text-center text-xs text-slate-500">
            Click the preset buttons above (or click &ldquo;Add to Compare&rdquo; from Explore Any Career) to compare careers side-by-side.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#142B46] text-white">
                  <th className="px-3 py-2 text-left w-40">Comparison Factor</th>
                  {comparedRecords.map((rec) => (
                    <th key={rec.id} className="px-3 py-2 text-left">
                      <div className="flex items-center justify-between gap-2">
                        <span>{rec.canonicalName}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setComparedRecords((prev) => prev.filter((r) => r.id !== rec.id))
                          }
                          className="text-[10px] text-[#D6B66D] underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'India Demand', fn: (r: CareerResearchRecord) => r.indiaMarket.demandLevel },
                  {
                    label: 'International Demand',
                    fn: (r: CareerResearchRecord) =>
                      `${r.internationalMarkets[0]?.country}: ${r.internationalMarkets[0]?.demandLevel} (${r.internationalMarkets[0]?.salaryRangeLocal})`,
                  },
                  {
                    label: 'Education Duration',
                    fn: (r: CareerResearchRecord) => `${r.financials.courseDurationYears} years`,
                  },
                  {
                    label: 'Est. Total Edu Cost',
                    fn: (r: CareerResearchRecord) => fmtInrL(r.financials.totalEducationExpenditureInr),
                  },
                  {
                    label: 'Entry Salary (India)',
                    fn: (r: CareerResearchRecord) => r.indiaMarket.entrySalaryInrRange,
                  },
                  {
                    label: 'Experienced Salary',
                    fn: (r: CareerResearchRecord) => r.indiaMarket.experiencedSalaryInrRange,
                  },
                  {
                    label: 'Approx. Cost Recovery',
                    fn: (r: CareerResearchRecord) => `~${r.financials.approximateRecoveryYears} yrs (indicative)`,
                  },
                  {
                    label: 'Competition (Edu / Jobs)',
                    fn: (r: CareerResearchRecord) =>
                      `${r.competition.educationCompetition.level} / ${r.competition.employmentCompetition.level}`,
                  },
                  {
                    label: 'AI Automation Exposure',
                    fn: (r: CareerResearchRecord) => r.competition.employmentCompetition.automationExposure,
                  },
                  {
                    label: 'Key Skills Required',
                    fn: (r: CareerResearchRecord) => r.indiaMarket.futureSkills.slice(0, 4).join(', '),
                  },
                ].map((row) => (
                  <tr key={row.label} className="border-b border-slate-100 even:bg-[#FAF8F4]">
                    <td className="px-3 py-2 font-bold text-[#142B46]">{row.label}</td>
                    {comparedRecords.map((rec) => (
                      <td key={rec.id} className="px-3 py-2 text-slate-700">
                        {row.fn(rec)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Personalized 6-Month & 12-Month Career Action Plan + Counsellor Observations */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#142B46] flex items-center gap-2">
              <Award className="h-5 w-5 text-[#2F7A57]" />
              Personalized Career Action Plan &amp; Counsellor Observations ({studentName || 'Student'})
            </h3>
            <p className="text-xs text-slate-500">
              Editable after every counselling session. Automatically included in the printable report.
            </p>
          </div>
          <button
            type="button"
            disabled={savingPlan}
            onClick={() => void handleSaveActionPlan()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2 text-xs font-bold text-[#D6B66D] hover:bg-[#1E3A5F] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {savingPlan ? 'Saving Plan...' : 'Save Action Plan'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <label className="flex flex-col gap-1">
            <span className="font-bold text-[#142B46]">Recommended Subjects &amp; Stream</span>
            <input
              type="text"
              value={planDraft.recommendedSubjects.join(', ')}
              onChange={(e) =>
                setPlanDraft((p) => ({
                  ...p,
                  recommendedSubjects: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                }))
              }
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-[#142B46]">Target Entrance Examinations</span>
            <input
              type="text"
              value={planDraft.entranceExaminations.join(', ')}
              onChange={(e) =>
                setPlanDraft((p) => ({
                  ...p,
                  entranceExaminations: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                }))
              }
              className="rounded-lg border border-slate-300 px-3 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-[#142B46]">6-Month Milestones (one per line)</span>
            <textarea
              rows={3}
              value={planDraft.sixMonthMilestones.join('\n')}
              onChange={(e) =>
                setPlanDraft((p) => ({
                  ...p,
                  sixMonthMilestones: e.target.value.split('\n').filter(Boolean),
                }))
              }
              className="rounded-lg border border-slate-300 p-2.5"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-[#142B46]">12-Month Milestones (one per line)</span>
            <textarea
              rows={3}
              value={planDraft.twelveMonthMilestones.join('\n')}
              onChange={(e) =>
                setPlanDraft((p) => ({
                  ...p,
                  twelveMonthMilestones: e.target.value.split('\n').filter(Boolean),
                }))
              }
              className="rounded-lg border border-slate-300 p-2.5"
            />
          </label>
          <label className="md:col-span-2 flex flex-col gap-1">
            <span className="font-bold text-[#142B46]">Counsellor Observations &amp; Parent Alignment Notes</span>
            <textarea
              rows={3}
              value={planDraft.counsellorObservations}
              onChange={(e) => setPlanDraft((p) => ({ ...p, counsellorObservations: e.target.value }))}
              placeholder="Record counselling session observations, family alignment notes, and next review date..."
              className="rounded-lg border border-slate-300 p-2.5"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
