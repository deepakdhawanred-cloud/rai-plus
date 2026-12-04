import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Cpu,
  RefreshCw,
  Sliders,
  Sparkles,
  ThumbsUp,
  XCircle,
} from 'lucide-react';
import type { WorkspaceData, WorkspaceTab } from '../../types/workspace';
import { apiRequest } from '../../utils/api';

interface AiSchoolIntelligenceModuleProps {
  data: WorkspaceData;
  token: string;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

interface IntelligencePayload {
  funnel: {
    annualTarget: number;
    admissionsCompleted: number;
    admissionsRemaining: number;
    enquiriesRequired: number;
    overallConversionPct: number;
  };
  retentionSummary: {
    totalStudents: number;
    criticalCount: number;
    highCount: number;
    retainedCount: number;
  };
  executiveKpis: {
    totalStudents: number;
    totalStaff: number;
    activeBuses: number;
    totalFeeCollectedInr: number;
    totalFeeOutstandingInr: number;
    monthlyPayrollInr: number;
    annualPayrollProjectedInr: number;
    avgAttendancePct: number;
  };
  recommendations: Array<{
    id: string;
    category: string;
    priority: 'High' | 'Medium';
    title: string;
    reason: string;
    expectedBenefit: string;
    estimatedCostInr: number;
    recommendedAction: string;
    approvalRequired: string;
    confidence?: string;
    dataFreshnessIso?: string;
    targetTab?: WorkspaceTab;
    decision: { status: string; decidedBy: string; assignedTo?: string } | null;
  }>;
  actionHistory?: Array<{
    recommendationId: string;
    status: string;
    assignedTo?: string;
    decidedBy: string;
    decidedAt: string;
  }>;
}

const INR = new Intl.NumberFormat('en-IN');
const fmtInr = (n: number) => `₹${INR.format(Math.round(n || 0))}`;

export const AiSchoolIntelligenceModule: React.FC<AiSchoolIntelligenceModuleProps> = ({
  data,
  token,
  onNavigateTab,
}) => {
  const canApproveRecs = ['super_admin', 'school_admin', 'principal'].includes(data.user.role);
  const [subTab, setSubTab] = useState<'dashboard' | 'recommendations' | 'simulator'>('dashboard');
  const [payload, setPayload] = useState<IntelligencePayload | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // What-If Business Simulator assumptions (explicitly marked as simulation assumptions vs actuals)
  const [simNewStudents, setSimNewStudents] = useState(100);
  const [simNewSections, setSimNewSections] = useState(2);
  const [simNewBuses, setSimNewBuses] = useState(1);
  const [simMarketingAddInr, setSimMarketingAddInr] = useState(50000);
  const [simNewTeachers, setSimNewTeachers] = useState(3);
  const [simAvgAnnualFeeInr, setSimAvgAnnualFeeInr] = useState(38000);
  const [simScholarshipAvgPct, setSimScholarshipAvgPct] = useState(10);

  const loadData = useCallback(async () => {
    const res = await apiRequest<IntelligencePayload>('/api/ai-strategist/overview', { method: 'GET' }, token);
    setPayload(res);
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const simulation = useMemo(() => {
    const grossNewRevenue = simNewStudents * simAvgAnnualFeeInr;
    const scholarshipDiscount = Math.round(grossNewRevenue * (simScholarshipAvgPct / 100));
    const netNewTuitionRevenue = grossNewRevenue - scholarshipDiscount;
    const transportRevenue = Math.round(simNewStudents * 0.45 * 14000);
    const totalProjectedRevenue = netNewTuitionRevenue + transportRevenue;

    const teacherAnnualCost = simNewTeachers * 360000;
    const classroomInfraCost = simNewSections * 280000;
    const busCost = simNewBuses * 2200000;
    const totalProjectedCost = teacherAnnualCost + classroomInfraCost + busCost + simMarketingAddInr;
    const netImpact = totalProjectedRevenue - totalProjectedCost;

    return {
      grossNewRevenue,
      scholarshipDiscount,
      transportRevenue,
      totalProjectedRevenue,
      teacherAnnualCost,
      classroomInfraCost,
      busCost,
      totalProjectedCost,
      netImpact,
    };
  }, [
    simNewStudents,
    simNewSections,
    simNewBuses,
    simMarketingAddInr,
    simNewTeachers,
    simAvgAnnualFeeInr,
    simScholarshipAvgPct,
  ]);

  async function handleRecDecision(
    id: string,
    status: 'Approved' | 'Rejected' | 'Deferred' | 'Assigned' | 'Dismissed',
    assignedTo?: string,
  ) {
    await apiRequest(
      `/api/ai-strategist/recommendations/${encodeURIComponent(id)}/action`,
      { method: 'POST', body: JSON.stringify({ status, assignedTo }) },
      token,
    );
    setFeedback(
      `Action Centre logged: ${status}${assignedTo ? ` → ${assignedTo}` : ''} (recorded in audit history).`,
    );
    await loadData();
  }

  return (
    <div className="space-y-5" data-testid="ai-school-intelligence-module">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#142B46] text-[#D6B66D]">
                <Cpu className="h-4 w-4" />
              </span>
              <h1 className="text-lg font-extrabold text-slate-900">
                Unified AI School Intelligence OS &amp; What-If Simulator
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Executive command center unifying Admissions, Retention, Staff, Academics, Transport &amp; Finance —
              with prioritized AI recommendations and interactive business simulation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Live OS
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {(
            [
              { id: 'dashboard', label: '6-Pillar Executive Dashboard', icon: BarChart3 },
              { id: 'recommendations', label: `AI Management Recommendations (${payload?.recommendations.length || 0})`, icon: Sparkles },
              { id: 'simulator', label: 'What-If Business Simulator', icon: Sliders },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  subTab === t.id ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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

      {/* TAB 1: 6-PILLAR EXECUTIVE DASHBOARD */}
      {subTab === 'dashboard' && payload && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-2">
            <p className="font-extrabold text-indigo-900">1. Admissions Funnel</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {payload.funnel.admissionsCompleted} / {payload.funnel.annualTarget}
            </p>
            <p className="text-slate-500">
              Remaining: {payload.funnel.admissionsRemaining} · Enquiries Needed: {payload.funnel.enquiriesRequired} · Conv: {payload.funnel.overallConversionPct}%
            </p>
            <button type="button" onClick={() => onNavigateTab('ai_admission_strategist')} className="text-[11px] font-bold text-indigo-700 hover:underline">
              Open Admission Strategist →
            </button>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-white p-4 space-y-2">
            <p className="font-extrabold text-rose-900">2. Student Retention</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {payload.retentionSummary.criticalCount + payload.retentionSummary.highCount} At Risk
            </p>
            <p className="text-slate-500">
              Total Enrolled: {payload.retentionSummary.totalStudents} · Critical: {payload.retentionSummary.criticalCount} · Retained: {payload.retentionSummary.retainedCount}
            </p>
            <button type="button" onClick={() => onNavigateTab('ai_admission_strategist')} className="text-[11px] font-bold text-rose-700 hover:underline">
              Review Retention Alerts →
            </button>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-2">
            <p className="font-extrabold text-emerald-900">3. Staff &amp; Payroll</p>
            <p className="text-2xl font-extrabold text-slate-900">{payload.executiveKpis.totalStaff} Employees</p>
            <p className="text-slate-500">
              Monthly Payroll: {fmtInr(payload.executiveKpis.monthlyPayrollInr)} · Projected FY: {fmtInr(payload.executiveKpis.annualPayrollProjectedInr)}
            </p>
            <button type="button" onClick={() => onNavigateTab('staff_management_os')} className="text-[11px] font-bold text-emerald-700 hover:underline">
              Open Staff Management 360° →
            </button>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-white p-4 space-y-2">
            <p className="font-extrabold text-blue-900">4. Academics &amp; Attendance</p>
            <p className="text-2xl font-extrabold text-slate-900">{payload.executiveKpis.avgAttendancePct}% Avg Att.</p>
            <p className="text-slate-500">Integrated with Class Management, Timetable &amp; Marks Report Cards</p>
            <button type="button" onClick={() => onNavigateTab('class_management')} className="text-[11px] font-bold text-blue-700 hover:underline">
              Open Class Management →
            </button>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white p-4 space-y-2">
            <p className="font-extrabold text-amber-900">5. Transport Fleet</p>
            <p className="text-2xl font-extrabold text-slate-900">{payload.executiveKpis.activeBuses} Active Routes</p>
            <p className="text-slate-500">Route utilization &amp; pickup-point demand synced with Admission CRM</p>
            <button type="button" onClick={() => onNavigateTab('transport')} className="text-[11px] font-bold text-amber-800 hover:underline">
              Open Transport Fleet →
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
            <p className="font-extrabold text-slate-900">6. Finance &amp; Fee Health</p>
            <p className="text-2xl font-extrabold text-emerald-700">{fmtInr(payload.executiveKpis.totalFeeCollectedInr)}</p>
            <p className="text-slate-500">
              Outstanding Dues: <strong className="text-rose-700">{fmtInr(payload.executiveKpis.totalFeeOutstandingInr)}</strong>
            </p>
            <button type="button" onClick={() => onNavigateTab('finance')} className="text-[11px] font-bold text-[#142B46] hover:underline">
              Open Finance &amp; Commitments →
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: UNIFIED MANAGEMENT ACTION CENTRE */}
      {subTab === 'recommendations' && payload && (
        <div className="space-y-4">
          <div className="space-y-3">
            {payload.recommendations.map((rec) => (
              <div key={rec.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-start justify-between gap-3 text-xs">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        rec.priority === 'High' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {rec.priority} Priority · {rec.category}
                    </span>
                    {rec.confidence && (
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                        Confidence: {rec.confidence}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-500">Approval: {rec.approvalRequired}</span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">{rec.title}</p>
                  <p className="text-slate-600"><strong>Reason:</strong> {rec.reason}</p>
                  <p className="text-emerald-800"><strong>Expected Benefit:</strong> {rec.expectedBenefit}</p>
                  <p className="text-indigo-800">
                    <strong>Recommended Action:</strong> {rec.recommendedAction}{' '}
                    {rec.estimatedCostInr > 0 && `(Est. Cost: ${fmtInr(rec.estimatedCostInr)})`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {rec.targetTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab(rec.targetTab!)}
                      className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100"
                    >
                      Open Module →
                    </button>
                  )}
                  {rec.decision ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {rec.decision.status} by {rec.decision.decidedBy}
                      {rec.decision.assignedTo ? ` → ${rec.decision.assignedTo}` : ''}
                    </span>
                  ) : (
                    canApproveRecs && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleRecDecision(rec.id, 'Approved')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRecDecision(rec.id, 'Assigned', 'Academic Coordinator')}
                          className="rounded-lg bg-[#142B46] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#1E3B5C]"
                        >
                          Assign
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRecDecision(rec.id, 'Deferred')}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                        >
                          Defer
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRecDecision(rec.id, 'Rejected')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          <XCircle className="h-3 w-3" />
                          Reject
                        </button>
                      </>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>

          {payload.actionHistory && payload.actionHistory.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-xs">
              <h3 className="font-extrabold text-slate-900">Management Action History ({payload.actionHistory.length})</h3>
              <div className="space-y-1.5">
                {payload.actionHistory.slice(0, 8).map((h, i) => (
                  <div key={`${h.recommendationId}-${i}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-[11px]">
                    <span className="font-bold text-slate-800">{h.recommendationId}</span>
                    <span className="font-semibold text-indigo-700">
                      {h.status}{h.assignedTo ? ` → ${h.assignedTo}` : ''}
                    </span>
                    <span className="text-slate-500">
                      {h.decidedBy} · {h.decidedAt.slice(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WHAT-IF BUSINESS SIMULATOR */}
      {subTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-indigo-700" />
                Configure What-If Simulation Assumptions
              </h2>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                Projected Estimate (Not Actuals)
              </span>
            </div>

            {[
              { label: 'Additional Students Admitted', val: simNewStudents, set: setSimNewStudents, min: 0, max: 500, step: 10 },
              { label: 'New Sections / Classrooms Opened', val: simNewSections, set: setSimNewSections, min: 0, max: 15, step: 1 },
              { label: 'Additional Teachers Hired', val: simNewTeachers, set: setSimNewTeachers, min: 0, max: 25, step: 1 },
              { label: 'New Buses Purchased', val: simNewBuses, set: setSimNewBuses, min: 0, max: 8, step: 1 },
              { label: 'Additional Marketing Budget (₹)', val: simMarketingAddInr, set: setSimMarketingAddInr, min: 0, max: 500000, step: 10000 },
              { label: 'Avg Annual Tuition Fee / Student (₹)', val: simAvgAnnualFeeInr, set: setSimAvgAnnualFeeInr, min: 15000, max: 120000, step: 2000 },
              { label: 'Avg Scholarship Discount (%)', val: simScholarshipAvgPct, set: setSimScholarshipAvgPct, min: 0, max: 50, step: 5 },
            ].map((s) => (
              <label key={s.label} className="block space-y-1">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>{s.label}</span>
                  <span className="font-mono text-indigo-700">{s.val.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-indigo-700"
                />
              </label>
            ))}
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#142B46] bg-[#142B46] text-white p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-[#D6B66D]">
              Simulated Annual Financial &amp; Operational Impact
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[10px] text-slate-300 uppercase">Projected Revenue (Tuition + Bus)</p>
                <p className="text-lg font-extrabold text-emerald-300">{fmtInr(simulation.totalProjectedRevenue)}</p>
                <p className="text-[10px] text-slate-300">After {fmtInr(simulation.scholarshipDiscount)} scholarship waiver</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-[10px] text-slate-300 uppercase">Projected Incremental Cost</p>
                <p className="text-lg font-extrabold text-amber-300">{fmtInr(simulation.totalProjectedCost)}</p>
                <p className="text-[10px] text-slate-300">Staff + Classrooms + Buses + Marketing</p>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-4 flex items-center justify-between">
              <span className="font-bold text-sm">Projected Year-1 Net Financial Impact</span>
              <span
                className={`text-xl font-extrabold font-mono ${
                  simulation.netImpact >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {simulation.netImpact >= 0 ? '+' : ''}
                {fmtInr(simulation.netImpact)}
              </span>
            </div>

            <div className="text-[11px] text-slate-300 space-y-1 border-t border-white/15 pt-3">
              <p>• Staff Salary Impact: {fmtInr(simulation.teacherAnnualCost)}/yr ({simNewTeachers} teachers)</p>
              <p>• Classroom Setup &amp; Furniture: {fmtInr(simulation.classroomInfraCost)} ({simNewSections} sections)</p>
              <p>• Fleet Expansion Capex: {fmtInr(simulation.busCost)} ({simNewBuses} buses)</p>
              <p>• Actual Current Collected Fees: {fmtInr(payload?.executiveKpis.totalFeeCollectedInr || 0)} (Live Ledger)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
