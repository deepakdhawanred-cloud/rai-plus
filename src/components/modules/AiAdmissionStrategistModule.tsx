import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Megaphone,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  CONTINUATION_STAGES,
  FINANCIAL_YEAR_MONTHS,
  type AdmissionTargetPlan,
  type ContinuationStage,
  type RetentionInterventionTask,
  type StudentContinuationRecord,
} from '../../types/schoolOs';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';
import { AutomatedAdmissionControlRoom } from '../AutomatedAdmissionControlRoom';

interface AiAdmissionStrategistModuleProps {
  data: WorkspaceData;
  token: string;
  onRefresh: () => Promise<void>;
}

interface StrategistOverview {
  targetPlan: AdmissionTargetPlan;
  funnel: {
    annualTarget: number;
    admissionsCompleted: number;
    admissionsRemaining: number;
    usesHistoricalRates: boolean;
    conversionBasis: string;
    enquiryToLeadPct: number;
    leadToVisitPct: number;
    visitToAdmissionPct: number;
    overallConversionPct: number;
    enquiriesRequired: number;
    qualifiedLeadsRequired: number;
    counsellingRequired: number;
    campusVisitsRequired: number;
    demoClassesRequired: number;
    estimatedMarketingBudgetInr: number;
  };
  leadPredictions: Array<{
    leadId: string;
    studentName: string;
    applyingClass: string;
    parentName: string;
    phone: string;
    source: string;
    stage: string;
    probabilityPct: number;
    isEstimate: boolean;
    quality: string;
    reasons: string[];
    barriers: string[];
    recommendedAction: string;
    suggestedFollowUpDate: string;
    communicationDrafts: { english: string; hindi: string };
  }>;
  retentionAlerts: Array<{
    studentId: string;
    studentName: string;
    classSection: string;
    guardianName: string;
    guardianPhone: string;
    riskScore: number;
    riskCategory: RetentionInterventionTask['riskCategory'];
    isEstimate: boolean;
    humanReviewRequired: boolean;
    primaryReason: string;
    indicators: string[];
    recommendedIntervention: string;
    englishDraft: string;
    hindiDraft: string;
    existingTask: RetentionInterventionTask | null;
  }>;
  retentionSummary: {
    totalStudents: number;
    criticalCount: number;
    highCount: number;
    moderateCount: number;
    lowCount: number;
    openTasksCount: number;
    retainedCount: number;
  };
  classCapacity: Array<{
    grade: string;
    sections: string[];
    currentSections: number;
    currentEnrolled: number;
    studentsPerSection: number;
    maxCapacityPerSection: number;
    totalCapacity: number;
    enquiries: number;
    expectedAdmissions: number;
    expectedWithdrawals?: number;
    projectedStrength: number;
    availableSeats: number;
    needsNewSection: boolean;
    recommendation: string;
  }>;
  routeCapacity: Array<{
    routeId: string;
    routeCode: string;
    routeName: string;
    seatCapacity: number;
    currentStudents: number;
    expectedNewTransportStudents: number;
    availableSeats: number;
    utilizationPct: number;
    status: string;
    recommendation: string;
  }>;
  resourceForecast: {
    newSectionsNeeded: number;
    newClassroomsNeeded: number;
    totalFreeTeachingPeriods?: number;
    sectionsAbsorbedByExistingTeachers?: number;
    additionalTeachersNeeded: number;
    teacherCapacityVerdict?: string;
    furnitureSetsNeeded: number;
    digitalPanelsNeeded: number;
    newBusesNeeded: number;
    estimatedAnnualStaffCostInr: number;
    estimatedInfraSetupCostInr: number;
    estimatedAdditionalRevenueInr: number;
  };
  smartCampaigns: Array<{
    id: string;
    title: string;
    channel: string;
    budgetInr: number;
    expectedLeads: number;
    expectedAdmissions: number;
    rationale: string;
  }>;
}

const INR = new Intl.NumberFormat('en-IN');
const fmtInr = (n: number) => `₹${INR.format(Math.round(n || 0))}`;

type StrategistTab = 'control_room' | 'funnel' | 'predictions' | 'retention' | 'continuation' | 'capacity' | 'campaigns';

interface ContinuationOverview {
  stages: ContinuationStage[];
  summary: {
    totalStudents: number;
    confirmedContinuing: number;
    expectedWithdrawals: number;
    pendingConfirmations: number;
    continuationRatePct: number;
    withdrawalRatePct: number;
  };
  rows: StudentContinuationRecord[];
}

export const AiAdmissionStrategistModule: React.FC<AiAdmissionStrategistModuleProps> = ({
  data,
  token,
}) => {
  const canEditTargets = ['super_admin', 'school_admin', 'principal'].includes(data.user.role);
  const [subTab, setSubTab] = useState<StrategistTab>('control_room');
  const [overview, setOverview] = useState<StrategistOverview | null>(null);
  const [continuation, setContinuation] = useState<ContinuationOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [annualTargetInput, setAnnualTargetInput] = useState(250);
  const [sectionCapInput, setSectionCapInput] = useState(40);
  const [draftLang, setDraftLang] = useState<'english' | 'hindi'>('english');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [res, contRes] = await Promise.all([
        apiRequest<StrategistOverview>('/api/ai-strategist/overview', { method: 'GET' }, token),
        apiRequest<ContinuationOverview>('/api/continuation/overview', { method: 'GET' }, token),
      ]);
      setOverview(res);
      setContinuation(contRes);
      setAnnualTargetInput(res.targetPlan.annualTarget);
      setSectionCapInput(res.targetPlan.maxStudentsPerSection);
    } finally {
      setLoading(false);
    }
  }, [token]);

  async function handleUpdateContinuation(
    row: StudentContinuationRecord,
    patch: Partial<Pick<StudentContinuationRecord, 'stage' | 'renewalFormReceived' | 'feeClearanceVerified'>>,
  ) {
    setFeedback(null);
    try {
      await apiRequest(
        `/api/continuation/${encodeURIComponent(row.studentId)}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            stage: patch.stage ?? row.stage,
            renewalFormReceived: patch.renewalFormReceived ?? row.renewalFormReceived,
            feeClearanceVerified: patch.feeClearanceVerified ?? row.feeClearanceVerified,
          }),
        },
        token,
      );
      setFeedback(`Updated annual continuation stage for ${row.studentName}.`);
      await loadData();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Continuation update failed.');
    }
  }

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleSaveTargets(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    await apiRequest(
      '/api/ai-strategist/targets',
      {
        method: 'PUT',
        body: JSON.stringify({
          annualTarget: annualTargetInput,
          maxStudentsPerSection: sectionCapInput,
        }),
      },
      token,
    );
    setFeedback(`Recalculated monthly funnel & campus capacity for annual target of ${annualTargetInput} admissions.`);
    await loadData();
  }

  async function handleCreateRetentionTask(alert: StrategistOverview['retentionAlerts'][number]) {
    await apiRequest(
      '/api/ai-strategist/retention-tasks',
      {
        method: 'POST',
        body: JSON.stringify({
          studentId: alert.studentId,
          studentName: alert.studentName,
          classSection: alert.classSection,
          riskScore: alert.riskScore,
          riskCategory: alert.riskCategory,
          primaryReason: alert.primaryReason,
          indicators: alert.indicators,
          recommendedIntervention: alert.recommendedIntervention,
        }),
      },
      token,
    );
    setFeedback(`Created retention counselling task for ${alert.studentName} (Human review required before any action).`);
    await loadData();
  }

  return (
    <div className="space-y-5" data-testid="ai-admission-strategist-module">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-700 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <h1 className="text-lg font-extrabold text-slate-900">
                AI Smart Admission Strategist &amp; Capacity Intelligence
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Target-based admission funnel, explainable lead probability estimates, student retention intelligence
              (with human-review safeguard), and class/section/bus-route capacity forecasting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Recalculate Live
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {(
            [
              { id: 'control_room', label: 'Automated Control Room', icon: Compass },
              { id: 'funnel', label: 'Target & Funnel Planner', icon: Target },
              { id: 'predictions', label: `AI Lead Predictions (${overview?.leadPredictions.length || 0})`, icon: TrendingUp },
              { id: 'retention', label: `Retention Intelligence (${(overview?.retentionSummary.criticalCount || 0) + (overview?.retentionSummary.highCount || 0)} Flagged)`, icon: HeartHandshake },
              { id: 'continuation', label: `Annual Continuation (${continuation?.summary.continuationRatePct || 0}% Confirmed)`, icon: CheckCircle2 },
              { id: 'capacity', label: 'Class, Section & Route Capacity', icon: Bus },
              { id: 'campaigns', label: 'Smart Campaigns', icon: Megaphone },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  subTab === t.id
                    ? 'bg-indigo-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {subTab === 'control_room' ? (
        <AutomatedAdmissionControlRoom token={token} />
      ) : loading && !overview ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Running AI Admission &amp; Capacity Intelligence Engine...
        </div>
      ) : (
        overview && (
          <>
            {/* SUB-TAB 1: TARGET & FUNNEL PLANNER */}
            {subTab === 'funnel' && (
              <div className="space-y-4">
                {canEditTargets && (
                  <form
                    onSubmit={handleSaveTargets}
                    className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 flex flex-wrap items-end gap-3 text-xs"
                  >
                    <label className="font-bold text-slate-700">
                      Annual Admission Target
                      <input
                        type="number"
                        min={10}
                        max={5000}
                        value={annualTargetInput}
                        onChange={(e) => setAnnualTargetInput(Number(e.target.value) || 100)}
                        className="mt-1 block w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                      />
                    </label>
                    <label className="font-bold text-slate-700">
                      Max Students / Section
                      <input
                        type="number"
                        min={15}
                        max={60}
                        value={sectionCapInput}
                        onChange={(e) => setSectionCapInput(Number(e.target.value) || 40)}
                        className="mt-1 block w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                      />
                    </label>
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-700 px-4 py-2 font-bold text-white hover:bg-indigo-800"
                    >
                      Recalculate Funnel &amp; Capacity
                    </button>
                    <span className="text-[11px] text-slate-600 ml-auto">
                      Basis: <strong>{overview.funnel.conversionBasis}</strong>
                    </span>
                  </form>
                )}

                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                  {[
                    { label: 'Annual Target', val: `${overview.funnel.annualTarget}`, tone: 'bg-slate-50' },
                    { label: 'Completed', val: `${overview.funnel.admissionsCompleted}`, tone: 'bg-emerald-50 text-emerald-900' },
                    { label: 'Remaining', val: `${overview.funnel.admissionsRemaining}`, tone: 'bg-amber-50 text-amber-950' },
                    { label: 'Enquiries Req.', val: `${overview.funnel.enquiriesRequired}`, tone: 'bg-indigo-50 text-indigo-900' },
                    { label: 'Campus Visits Req.', val: `${overview.funnel.campusVisitsRequired}`, tone: 'bg-blue-50 text-blue-900' },
                    { label: 'Est. Marketing Budget', val: fmtInr(overview.funnel.estimatedMarketingBudgetInr), tone: 'bg-purple-50 text-purple-900' },
                  ].map((k) => (
                    <div key={k.label} className={`rounded-xl border border-slate-200 p-3 ${k.tone}`}>
                      <p className="text-[10px] font-bold uppercase tracking-wider opacity-75">{k.label}</p>
                      <p className="text-lg font-extrabold mt-0.5">{k.val}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                  <h3 className="text-xs font-extrabold text-slate-900">
                    Automatic Month-Wise Admission Target Distribution (April – March)
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
                    {FINANCIAL_YEAR_MONTHS.map((m) => (
                      <div key={m} className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-center">
                        <p className="text-[10px] font-bold text-slate-500">{m.slice(0, 3)}</p>
                        <p className="text-sm font-extrabold text-[#142B46]">
                          {overview.targetPlan.monthlyTargets[m] || 0}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 2: AI LEAD PREDICTIONS */}
            {subTab === 'predictions' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-600">
                    <strong>Explainable Estimates:</strong> Probabilities are transparent rule/data estimates, not guarantees.
                  </p>
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setDraftLang('english')}
                      className={`rounded-md px-2.5 py-1 ${draftLang === 'english' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                    >
                      English Drafts
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftLang('hindi')}
                      className={`rounded-md px-2.5 py-1 ${draftLang === 'hindi' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                    >
                      हिंदी संदेश
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {overview.leadPredictions.slice(0, 16).map((lp) => (
                    <div key={lp.leadId} className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-extrabold text-slate-900">
                            {lp.studentName} · <span className="text-indigo-700">{lp.applyingClass}</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Parent: {lp.parentName} ({lp.phone}) · Stage: {lp.stage}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-extrabold ${
                            lp.probabilityPct >= 75
                              ? 'bg-emerald-100 text-emerald-800'
                              : lp.probabilityPct >= 50
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {lp.probabilityPct}% Est. · {lp.quality}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#142B46]">
                        Next Action: {lp.recommendedAction} (Follow-up {lp.suggestedFollowUpDate})
                      </p>
                      {lp.barriers.length > 0 && (
                        <p className="text-[11px] text-rose-700">Barriers: {lp.barriers.join(' · ')}</p>
                      )}
                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2 text-[11px] text-slate-700">
                        {lp.communicationDrafts[draftLang]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB 3: AI STUDENT RETENTION INTELLIGENCE */}
            {subTab === 'retention' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-950 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>Human-Review Safeguard:</strong> Retention risk scores are supportive early-warning indicators only. Staff must review before parent outreach; never penalize or exclude students based on AI estimates.
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-rose-700">Critical Risk</p>
                    <p className="text-lg font-extrabold text-rose-900">{overview.retentionSummary.criticalCount}</p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-amber-700">High Risk</p>
                    <p className="text-lg font-extrabold text-amber-950">{overview.retentionSummary.highCount}</p>
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-blue-700">Moderate Risk</p>
                    <p className="text-lg font-extrabold text-blue-900">{overview.retentionSummary.moderateCount}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-emerald-700">Low Risk / Stable</p>
                    <p className="text-lg font-extrabold text-emerald-900">{overview.retentionSummary.lowCount}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
                  {overview.retentionAlerts.slice(0, 15).map((r) => (
                    <div
                      key={r.studentId}
                      className="rounded-xl border border-slate-200 p-3 flex flex-wrap items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-slate-900">
                            {r.studentName} (Class {r.classSection})
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              r.riskCategory === 'Critical Risk'
                                ? 'bg-rose-100 text-rose-800'
                                : r.riskCategory === 'High Risk'
                                  ? 'bg-amber-100 text-amber-800'
                                  : r.riskCategory === 'Moderate Risk'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {r.riskCategory} ({r.riskScore}/100 Est.)
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600">
                          <strong>Indicators:</strong> {r.indicators.join(' · ') || 'No adverse indicators'}
                        </p>
                        <p className="text-[11px] font-semibold text-indigo-800">
                          Intervention: {r.recommendedIntervention}
                        </p>
                      </div>
                      <div>
                        {r.existingTask ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Task {r.existingTask.status}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleCreateRetentionTask(r)}
                            className="rounded-lg bg-[#142B46] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1E3B5C]"
                          >
                            Assign Counselling Task
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB 3B: 10-STAGE ANNUAL CONTINUATION & RENEWAL CONFIRMATION */}
            {subTab === 'continuation' && continuation && (
              <div className="space-y-4">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs text-indigo-950">
                  <strong>Continuation Confirmation Governance:</strong> Low retention risk does <strong>not</strong> equal confirmed continuation. Both <em>Renewal Form</em> and <em>Fee / Re-enrolment Clearance</em> must be verified before marking a student <strong>Confirmed continuing</strong>.
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-emerald-700">Confirmed Continuing</p>
                    <p className="text-lg font-extrabold text-emerald-900">
                      {continuation.summary.confirmedContinuing} ({continuation.summary.continuationRatePct}%)
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-amber-800">Pending Confirmations</p>
                    <p className="text-lg font-extrabold text-amber-950">{continuation.summary.pendingConfirmations}</p>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-rose-700">Expected Withdrawals</p>
                    <p className="text-lg font-extrabold text-rose-900">
                      {continuation.summary.expectedWithdrawals} ({continuation.summary.withdrawalRatePct}%)
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Total Existing Cohort</p>
                    <p className="text-lg font-extrabold text-slate-900">{continuation.summary.totalStudents}</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                        <th className="py-2 px-2 font-bold">Student &amp; Class</th>
                        <th className="py-2 px-2 font-bold">Renewal Form</th>
                        <th className="py-2 px-2 font-bold">Fee Clearance</th>
                        <th className="py-2 px-2 font-bold">10-Stage Continuation Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {continuation.rows.slice(0, 30).map((row) => (
                        <tr key={row.studentId}>
                          <td className="py-2 px-2 font-bold text-slate-900">
                            {row.studentName} <span className="text-slate-500 font-normal">(Cl. {row.classSection})</span>
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="checkbox"
                              checked={row.renewalFormReceived}
                              onChange={(e) =>
                                void handleUpdateContinuation(row, { renewalFormReceived: e.target.checked })
                              }
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="checkbox"
                              checked={row.feeClearanceVerified}
                              onChange={(e) =>
                                void handleUpdateContinuation(row, { feeClearanceVerified: e.target.checked })
                              }
                            />
                          </td>
                          <td className="py-2 px-2">
                            <select
                              value={row.stage}
                              onChange={(e) =>
                                void handleUpdateContinuation(row, { stage: e.target.value as ContinuationStage })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold"
                            >
                              {CONTINUATION_STAGES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SUB-TAB 4: CLASS, SECTION & ROUTE CAPACITY + RESOURCE FORECAST */}
            {subTab === 'capacity' && (
              <div className="space-y-4">
                {/* Resource Requirement Forecast */}
                <div className="rounded-2xl border border-[#142B46]/20 bg-[#142B46] text-white p-4 space-y-3">
                  <p className="text-xs font-extrabold text-[#D6B66D] flex items-center gap-1.5">
                    <Compass className="h-4 w-4" />
                    Teacher-Aware Campus &amp; Infrastructure Requirement Forecast
                  </p>
                  {overview.resourceForecast.teacherCapacityVerdict && (
                    <p className="text-xs text-emerald-200 font-semibold">
                      {overview.resourceForecast.teacherCapacityVerdict}
                    </p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                    <div className="rounded-lg bg-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">New Sections</p>
                      <p className="text-base font-extrabold">{overview.resourceForecast.newSectionsNeeded}</p>
                    </div>
                    <div className="rounded-lg bg-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">Addl. Teachers</p>
                      <p className="text-base font-extrabold">{overview.resourceForecast.additionalTeachersNeeded}</p>
                    </div>
                    <div className="rounded-lg bg-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">Furniture Sets</p>
                      <p className="text-base font-extrabold">{overview.resourceForecast.furnitureSetsNeeded}</p>
                    </div>
                    <div className="rounded-lg bg-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">New Buses</p>
                      <p className="text-base font-extrabold">{overview.resourceForecast.newBusesNeeded}</p>
                    </div>
                    <div className="rounded-lg bg-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">Est. Setup + Staff Cost</p>
                      <p className="text-sm font-extrabold text-amber-300">
                        {fmtInr(
                          overview.resourceForecast.estimatedInfraSetupCostInr +
                            overview.resourceForecast.estimatedAnnualStaffCostInr,
                        )}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/10 p-2.5">
                      <p className="text-[10px] text-slate-300">Est. Tuition Revenue</p>
                      <p className="text-sm font-extrabold text-emerald-300">
                        {fmtInr(overview.resourceForecast.estimatedAdditionalRevenueInr)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Class & Section Table */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
                  <h3 className="text-xs font-extrabold text-slate-900 mb-2">
                    Class &amp; Section Capacity Analytics (Max {overview.targetPlan.maxStudentsPerSection}/Section)
                  </h3>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                        <th className="py-2 px-2 font-bold">Class</th>
                        <th className="py-2 px-2 font-bold">Sections</th>
                        <th className="py-2 px-2 font-bold">Enrolled</th>
                        <th className="py-2 px-2 font-bold">Expected New</th>
                        <th className="py-2 px-2 font-bold">Projected / Cap</th>
                        <th className="py-2 px-2 font-bold">Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.classCapacity.map((c) => (
                        <tr key={c.grade}>
                          <td className="py-2 px-2 font-bold text-slate-900">Class {c.grade}</td>
                          <td className="py-2 px-2">{c.currentSections} ({c.sections.join(', ')})</td>
                          <td className="py-2 px-2 font-mono">{c.currentEnrolled}</td>
                          <td className="py-2 px-2 font-mono text-indigo-700">+{c.expectedAdmissions}</td>
                          <td className="py-2 px-2 font-mono font-bold">
                            {c.projectedStrength} / {c.totalCapacity}
                          </td>
                          <td className="py-2 px-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                c.needsNewSection
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {c.needsNewSection && <AlertTriangle className="h-3 w-3" />}
                              {c.recommendation}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Bus Route Capacity */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
                  <h3 className="text-xs font-extrabold text-slate-900 mb-2">
                    Route-Wise Transport Capacity Intelligence
                  </h3>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                        <th className="py-2 px-2 font-bold">Route</th>
                        <th className="py-2 px-2 font-bold">Students / Cap</th>
                        <th className="py-2 px-2 font-bold">Utilization</th>
                        <th className="py-2 px-2 font-bold">Status</th>
                        <th className="py-2 px-2 font-bold">Planning Guidance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.routeCapacity.map((r) => (
                        <tr key={r.routeId}>
                          <td className="py-2 px-2 font-bold text-slate-900">
                            {r.routeCode} — {r.routeName}
                          </td>
                          <td className="py-2 px-2 font-mono">
                            {r.currentStudents} / {r.seatCapacity}
                          </td>
                          <td className="py-2 px-2 font-mono font-bold">{r.utilizationPct}%</td>
                          <td className="py-2 px-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                r.status === 'Overloaded Risk'
                                  ? 'bg-rose-100 text-rose-800'
                                  : r.status === 'Underutilized'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="py-2 px-2 text-[11px] text-slate-600">{r.recommendation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SUB-TAB 5: SMART CAMPAIGNS */}
            {subTab === 'campaigns' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {overview.smartCampaigns.map((camp) => (
                  <div key={camp.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-xs">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800">
                      {camp.channel}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900">{camp.title}</h3>
                    <p className="text-[11px] text-slate-600">{camp.rationale}</p>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                      <div>
                        <p className="text-[10px] text-slate-500">Budget</p>
                        <p className="font-mono font-bold text-slate-900">{fmtInr(camp.budgetInr)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500">Est. Leads</p>
                        <p className="font-mono font-bold text-indigo-700">{camp.expectedLeads}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500">Est. Adm.</p>
                        <p className="font-mono font-bold text-emerald-700">{camp.expectedAdmissions}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )
      )}
    </div>
  );
};
