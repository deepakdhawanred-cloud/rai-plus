import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  IndianRupee,
  KeyRound,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import type { StaffProfile } from '../../types';
import {
  FINANCIAL_YEAR_MONTHS,
  type FinancialMonthKey,
  type StaffClassAllocationRecord,
  type StaffPromotionRecord,
} from '../../types/schoolOs';
import type { WorkspaceData, WorkspaceTab } from '../../types/workspace';
import { apiRequest } from '../../utils/api';

interface StaffManagementOsModuleProps {
  data: WorkspaceData;
  token: string;
  onRefresh: () => Promise<void>;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

interface SalaryDashboardRow {
  staffId: string;
  employeeCode: string;
  staffName: string;
  designation: string;
  department: string;
  monthlySalaryInr: number;
  totalPaidInr: number;
  pendingSalaryInr: number;
  totalDeductionsInr: number;
  annualSalaryInr: number;
  overallStatus: 'Paid' | 'Partially Paid' | 'Pending';
  byMonth: Record<
    FinancialMonthKey,
    {
      status: 'Paid' | 'Partially Paid' | 'Pending';
      netPayableInr: number;
      amountPaidInr: number;
      deductionsInr: number;
      paymentDate?: string;
      transactionRef?: string;
    }
  >;
}

interface PerformanceRow {
  staffId: string;
  employeeCode: string;
  staffName: string;
  designation: string;
  department: string;
  teacherCadre?: string;
  attendancePct: number;
  weeklyWorkload: number;
  availablePeriods: number;
  lessonPlansSubmitted: number;
  notebookChecksLogged: number;
  syllabusCompletionPct: number;
  compositeScore: number;
  utilizationStatus?: 'Mother Teacher (Full-Day)' | 'Overloaded' | 'Optimal' | 'Underutilized';
  successionRisk?: boolean;
  trainingRecommended?: boolean;
  aiFlags?: string[];
  loginAccount: {
    userId: string;
    email: string;
    role: string;
    accountStatus: string;
    lastLoginAt: string | null;
  } | null;
}

interface StaffOsOverview {
  financialYear: string;
  canManageFull: boolean;
  canApprovePromotions: boolean;
  profiles: StaffProfile[];
  allocations: StaffClassAllocationRecord[];
  promotions: StaffPromotionRecord[];
  salaryDashboard: SalaryDashboardRow[];
  clashes: Array<{ day: string; period: number; teacherName: string; classes: string[] }>;
  unassignedClasses: string[];
  performanceReports: PerformanceRow[];
  teacherIntelligenceSummary?: {
    overloadedTeachers: string[];
    underutilizedTeachers: string[];
    successionRiskSubjects: Array<{ subject: string; soleTeacher: string }>;
    totalFreeTeachingPeriods: number;
    additionalSectionsAbsorbableByExistingStaff: number;
  };
}

const INR = new Intl.NumberFormat('en-IN');
const fmtInr = (n: number) => `₹${INR.format(Math.round(n || 0))}`;

type StaffOsTab = 'profiles' | 'allocations' | 'promotions' | 'salary_ledger' | 'performance';

export const StaffManagementOsModule: React.FC<StaffManagementOsModuleProps> = ({
  data,
  token,
  onRefresh,
  onNavigateTab,
}) => {
  const [subTab, setSubTab] = useState<StaffOsTab>('salary_ledger');
  const [overview, setOverview] = useState<StaffOsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Paid' | 'Partially Paid' | 'Pending'>('ALL');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Allocation form
  const [allocStaffId, setAllocStaffId] = useState('');
  const [allocClass, setAllocClass] = useState('10-A');
  const [allocSubject, setAllocSubject] = useState('Mathematics');
  const [allocPeriods, setAllocPeriods] = useState(6);
  const [allocClassTeacher, setAllocClassTeacher] = useState(false);
  const [allocHouse, setAllocHouse] = useState('');
  const [allocExamDuty, setAllocExamDuty] = useState('');

  // Promotion form
  const [promoStaffId, setPromoStaffId] = useState('');
  const [promoDesignation, setPromoDesignation] = useState('Senior PGT Coordinator');
  const [promoSalary, setPromoSalary] = useState(52000);
  const [promoRating, setPromoRating] = useState(4.6);
  const [promoNote, setPromoNote] = useState('');

  // Verified Salary Payment form
  const [payStaffId, setPayStaffId] = useState('');
  const [payMonth, setPayMonth] = useState<FinancialMonthKey>('December');
  const [payAmount, setPayAmount] = useState(35000);
  const [payDeductions, setPayDeductions] = useState(0);
  const [payRef, setPayRef] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<StaffOsOverview>('/api/staff-os/overview', { method: 'GET' }, token);
      setOverview(res);
      if (res.profiles[0]) {
        setAllocStaffId((prev) => prev || res.profiles[0].id);
        setPromoStaffId((prev) => prev || res.profiles[0].id);
        setPayStaffId((prev) => prev || res.profiles[0].id);
        setPayAmount((prev) => prev || res.profiles[0].baseMonthlySalaryInr);
      }
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Failed to load Staff OS' });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    (overview?.salaryDashboard || []).forEach((r) => set.add(r.department));
    return Array.from(set).sort();
  }, [overview]);

  const filteredSalaryRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (overview?.salaryDashboard || []).filter((r) => {
      if (deptFilter !== 'ALL' && r.department !== deptFilter) return false;
      if (statusFilter !== 'ALL' && r.overallStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        r.staffName.toLowerCase().includes(q) ||
        r.employeeCode.toLowerCase().includes(q) ||
        r.designation.toLowerCase().includes(q)
      );
    });
  }, [overview, search, deptFilter, statusFilter]);

  async function handleAllocate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest(
        '/api/staff-os/allocations',
        {
          method: 'POST',
          body: JSON.stringify({
            staffId: allocStaffId,
            classSection: allocClass,
            subject: allocSubject,
            weeklyPeriods: allocPeriods,
            isClassTeacher: allocClassTeacher,
            houseAssigned: allocHouse,
            examDuty: allocExamDuty,
          }),
        },
        token,
      );
      setFeedback({ type: 'ok', text: `Allocated Class ${allocClass} (${allocSubject}) and synced class records.` });
      await Promise.all([loadOverview(), onRefresh()]);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Allocation failed' });
    }
  }

  async function handleInitiatePromotion(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest(
        '/api/staff-os/promotions',
        {
          method: 'POST',
          body: JSON.stringify({
            staffId: promoStaffId,
            newDesignation: promoDesignation,
            newSalaryInr: promoSalary,
            appraisalRating: promoRating,
            recommendationNote: promoNote,
          }),
        },
        token,
      );
      setPromoNote('');
      setFeedback({ type: 'ok', text: 'Promotion & increment proposal submitted for Principal / COO approval.' });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Promotion failed' });
    }
  }

  async function handlePromotionDecision(id: string, decision: 'Approved' | 'Rejected') {
    setFeedback(null);
    try {
      await apiRequest(
        `/api/staff-os/promotions/${encodeURIComponent(id)}/decision`,
        { method: 'PATCH', body: JSON.stringify({ decision }) },
        token,
      );
      setFeedback({ type: 'ok', text: `Promotion ${decision}. Staff designation & salary updated.` });
      await Promise.all([loadOverview(), onRefresh()]);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Decision failed' });
    }
  }

  async function handleRecordSalaryPayment(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiRequest(
        '/api/staff-os/salary-payments',
        {
          method: 'POST',
          body: JSON.stringify({
            staffId: payStaffId,
            month: payMonth,
            amountPaidInr: payAmount,
            otherDeductionsInr: payDeductions,
            transactionRef: payRef,
          }),
        },
        token,
      );
      setPayRef('');
      setFeedback({ type: 'ok', text: `Verified ${payMonth} salary payment recorded in April–March ledger.` });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Payment recording failed' });
    }
  }

  async function handleProvisionLogin(staffId: string) {
    setFeedback(null);
    try {
      const res = await apiRequest<{
        alreadyExisted: boolean;
        oneTimeTemporaryPassword?: string;
        user: { email: string };
      }>('/api/staff-os/provision-login', { method: 'POST', body: JSON.stringify({ staffId, role: 'teacher' }) }, token);
      setFeedback({
        type: 'ok',
        text: res.alreadyExisted
          ? `Linked existing login account (${res.user.email}). Passwords remain securely hashed.`
          : `Created hashed-password login for ${res.user.email}. One-time temporary password (copy now, never stored in plaintext): ${res.oneTimeTemporaryPassword}`,
      });
      await loadOverview();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Login provisioning failed' });
    }
  }

  function handlePrintSalarySlip(row: SalaryDashboardRow) {
    const win = window.open('', '_blank', 'width=760,height=640');
    if (!win) return;
    win.document.write(`
      <html><head><title>Salary Slip — ${row.staffName}</title>
      <style>body{font-family:Arial,sans-serif;padding:28px;color:#0f172a}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:12px}th{background:#f1f5f9}</style>
      </head><body>
      <h2>${data.activeSchool?.name || 'Virat International School'} — Official Salary Statement (${overview?.financialYear || '2026-27'})</h2>
      <p><strong>Employee:</strong> ${row.staffName} (${row.employeeCode}) &nbsp;|&nbsp; <strong>Designation:</strong> ${row.designation} &nbsp;|&nbsp; <strong>Department:</strong> ${row.department}</p>
      <table>
        <tr><th>Monthly Approved Salary</th><th>Cumulative Paid (FY)</th><th>Pending Balance</th><th>Total Deductions</th><th>Annual CTC</th></tr>
        <tr><td>${fmtInr(row.monthlySalaryInr)}</td><td>${fmtInr(row.totalPaidInr)}</td><td>${fmtInr(row.pendingSalaryInr)}</td><td>${fmtInr(row.totalDeductionsInr)}</td><td>${fmtInr(row.annualSalaryInr)}</td></tr>
      </table>
      <h3 style="margin-top:20px">Month-Wise Payment Ledger (April – March)</h3>
      <table>
        <tr><th>Month</th><th>Net Payable</th><th>Paid</th><th>Deductions</th><th>Status</th><th>Txn Ref</th></tr>
        ${FINANCIAL_YEAR_MONTHS.map((m) => {
          const d = row.byMonth[m];
          return `<tr><td>${m}</td><td>${fmtInr(d.netPayableInr)}</td><td>${fmtInr(d.amountPaidInr)}</td><td>${fmtInr(d.deductionsInr)}</td><td>${d.status}</td><td>${d.transactionRef || '—'}</td></tr>`;
        }).join('')}
      </table>
      <p style="margin-top:24px;font-size:11px;color:#64748b">Generated via Rai Plus Staff Management OS. Only verified payments with transaction references are marked Paid.</p>
      </body></html>
    `);
    win.document.close();
    win.print();
  }

  return (
    <div className="space-y-5" data-testid="staff-management-os-module">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#142B46] text-[#D6B66D]">
                <Briefcase className="h-4 w-4" />
              </span>
              <h1 className="text-lg font-extrabold text-slate-900">
                Complete Staff Management System (360°)
              </h1>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                FY {overview?.financialYear || '2026-27'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Digital staff profiles, class/section/duty allocations with clash detection, promotion approvals,
              April–March verified salary ledger, secure login provisioning &amp; multi-indicator performance.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('staff_payroll')}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Daily Staff Attendance
            </button>
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {(
            [
              { id: 'salary_ledger', label: 'April–March Salary Dashboard', icon: IndianRupee },
              { id: 'profiles', label: `Staff Profiles & Logins (${overview?.profiles.length || 0})`, icon: Users },
              { id: 'allocations', label: `Class & Duty Allocation (${overview?.allocations.length || 0})`, icon: UserCheck },
              { id: 'promotions', label: `Promotions & Increments (${overview?.promotions.length || 0})`, icon: TrendingUp },
              { id: 'performance', label: 'Multi-Indicator Performance', icon: BarChart3 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`staff-os-tab-${t.id}`}
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  subTab === t.id
                    ? 'bg-[#142B46] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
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
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {loading && !overview ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading Staff Management OS...
        </div>
      ) : (
        overview && (
          <>
            {/* TAB 1: MANDATORY APRIL–MARCH SALARY DASHBOARD */}
            {subTab === 'salary_ledger' && (
              <div className="space-y-4">
                {overview.canManageFull && (
                  <form
                    onSubmit={handleRecordSalaryPayment}
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3 text-xs"
                  >
                    <p className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" />
                      Record Verified Monthly Salary Payment (Never marked Paid without Transaction Ref)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
                      <select
                        value={payStaffId}
                        onChange={(e) => {
                          setPayStaffId(e.target.value);
                          const st = overview.profiles.find((p) => p.id === e.target.value);
                          if (st) setPayAmount(st.baseMonthlySalaryInr);
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
                      >
                        {overview.profiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.employeeCode})
                          </option>
                        ))}
                      </select>
                      <select
                        value={payMonth}
                        onChange={(e) => setPayMonth(e.target.value as FinancialMonthKey)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
                      >
                        {FINANCIAL_YEAR_MONTHS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        value={payAmount}
                        onChange={(e) => setPayAmount(Number(e.target.value) || 0)}
                        placeholder="Amount Paid (₹)"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                      />
                      <input
                        type="number"
                        min={0}
                        value={payDeductions}
                        onChange={(e) => setPayDeductions(Number(e.target.value) || 0)}
                        placeholder="Deductions (₹)"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono"
                      />
                      <input
                        type="text"
                        required
                        value={payRef}
                        onChange={(e) => setPayRef(e.target.value)}
                        placeholder="Bank / NEFT / UTR Ref *"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
                      >
                        Verify &amp; Record
                      </button>
                    </div>
                  </form>
                )}

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Filter employee, ID, designation..."
                        className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-xs"
                      />
                    </div>
                    <select
                      value={deptFilter}
                      onChange={(e) => setDeptFilter(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="ALL">All Departments</option>
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="Paid">Paid</option>
                      <option value="Partially Paid">Partially Paid</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                          <th className="py-2.5 px-2 font-bold">Employee</th>
                          <th className="py-2.5 px-2 font-bold text-right">Monthly Salary</th>
                          <th className="py-2.5 px-2 font-bold text-right">Total Paid</th>
                          <th className="py-2.5 px-2 font-bold text-right">Pending</th>
                          <th className="py-2.5 px-2 font-bold text-right">Deductions</th>
                          <th className="py-2.5 px-2 font-bold text-right">Annual FY</th>
                          <th className="py-2.5 px-2 font-bold">Status</th>
                          <th className="py-2.5 px-2 font-bold">Apr–Mar Payments</th>
                          <th className="py-2.5 px-2 text-right font-bold">PDF Slip</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredSalaryRows.map((row) => (
                          <tr key={row.staffId} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-2">
                              <p className="font-bold text-slate-900">{row.staffName}</p>
                              <p className="text-[10px] text-slate-500">
                                {row.employeeCode} · {row.designation} · {row.department}
                              </p>
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-800">
                              {fmtInr(row.monthlySalaryInr)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-emerald-700">
                              {fmtInr(row.totalPaidInr)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-rose-700">
                              {fmtInr(row.pendingSalaryInr)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono text-slate-600">
                              {fmtInr(row.totalDeductionsInr)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-[#142B46]">
                              {fmtInr(row.annualSalaryInr)}
                            </td>
                            <td className="py-2.5 px-2">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  row.overallStatus === 'Paid'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : row.overallStatus === 'Partially Paid'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {row.overallStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-2">
                              <div className="flex flex-wrap gap-0.5 max-w-[240px]">
                                {FINANCIAL_YEAR_MONTHS.map((m) => {
                                  const st = row.byMonth[m]?.status || 'Pending';
                                  return (
                                    <span
                                      key={m}
                                      title={`${m}: ${st} (${fmtInr(row.byMonth[m]?.amountPaidInr || 0)})`}
                                      className={`rounded px-1 py-0.5 text-[9px] font-bold ${
                                        st === 'Paid'
                                          ? 'bg-emerald-600 text-white'
                                          : st === 'Partially Paid'
                                            ? 'bg-amber-400 text-amber-950'
                                            : 'bg-slate-200 text-slate-600'
                                      }`}
                                    >
                                      {m.slice(0, 3)}
                                    </span>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <button
                                type="button"
                                onClick={() => handlePrintSalarySlip(row)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <Printer className="h-3 w-3" />
                                Slip
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: DIGITAL STAFF PROFILES & SECURE LOGIN PROVISIONING */}
            {subTab === 'profiles' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-700">
                    Employee Digital Profiles &amp; Secure Hashed Login Access (Zero Plaintext Passwords)
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('user_management')}
                    className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open Access &amp; Password Reset Console
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {overview.performanceReports.map((p) => {
                    const prof = overview.profiles.find((x) => x.id === p.staffId);
                    return (
                      <div key={p.staffId} className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-extrabold text-slate-900">{p.staffName}</p>
                            <p className="text-[11px] text-slate-500">
                              {p.employeeCode} · {p.designation}
                            </p>
                          </div>
                          {p.teacherCadre && (
                            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                              {p.teacherCadre}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-600 space-y-0.5">
                          <p>Department: {p.department} · Role: {prof?.roleType || 'Staff'}</p>
                          <p>Phone: {prof?.phone || '—'} · Email: {p.loginAccount?.email || '—'}</p>
                          <p>Salary Base: {fmtInr(prof?.baseMonthlySalaryInr || 0)}/mo</p>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                          {p.loginAccount ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Login {p.loginAccount.accountStatus} ({p.loginAccount.role})
                            </span>
                          ) : (
                            <span className="text-[11px] text-amber-700 font-semibold">No Login Linked</span>
                          )}
                          {overview.canManageFull && !p.loginAccount && (
                            <button
                              type="button"
                              onClick={() => void handleProvisionLogin(p.staffId)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#1E3B5C]"
                            >
                              <KeyRound className="h-3 w-3" />
                              Create Login
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: CLASS, SECTION & DUTY ALLOCATION + CLASH DETECTOR */}
            {subTab === 'allocations' && (
              <div className="space-y-4">
                {(overview.clashes.length > 0 || overview.unassignedClasses.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {overview.clashes.length > 0 && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs space-y-1">
                        <p className="font-bold text-rose-900 flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4" />
                          {overview.clashes.length} Timetable Clash(es) Detected
                        </p>
                        {overview.clashes.slice(0, 4).map((c, idx) => (
                          <p key={idx} className="text-[11px] text-rose-800">
                            {c.day} P{c.period}: {c.teacherName} double-booked in {c.classes.join(' & ')}
                          </p>
                        ))}
                      </div>
                    )}
                    {overview.unassignedClasses.length > 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs space-y-1">
                        <p className="font-bold text-amber-950 flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4" />
                          Classes Without Assigned Teachers ({overview.unassignedClasses.length})
                        </p>
                        <p className="text-[11px] text-amber-900">
                          {overview.unassignedClasses.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <form
                  onSubmit={handleAllocate}
                  className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 space-y-3 text-xs"
                >
                  <p className="font-extrabold text-[#142B46]">
                    Assign Teacher to Class, Section, Subject, House &amp; Exam Duty (Preserves History)
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 items-center">
                    <select
                      value={allocStaffId}
                      onChange={(e) => setAllocStaffId(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                    >
                      {overview.profiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={allocClass}
                      onChange={(e) => setAllocClass(e.target.value)}
                      placeholder="Class (e.g. 10-A)"
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-semibold"
                    />
                    <input
                      type="text"
                      required
                      value={allocSubject}
                      onChange={(e) => setAllocSubject(e.target.value)}
                      placeholder="Subject"
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                    />
                    <input
                      type="number"
                      min={1}
                      max={48}
                      value={allocPeriods}
                      onChange={(e) => setAllocPeriods(Number(e.target.value) || 6)}
                      placeholder="Periods/wk"
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono font-bold"
                    />
                    <input
                      type="text"
                      value={allocHouse}
                      onChange={(e) => setAllocHouse(e.target.value)}
                      placeholder="House (optional)"
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                    />
                    <label className="inline-flex items-center gap-1.5 font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={allocClassTeacher}
                        onChange={(e) => setAllocClassTeacher(e.target.checked)}
                      />
                      Class Teacher
                    </label>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#142B46] px-3 py-1.5 font-bold text-white hover:bg-[#1E3B5C]"
                    >
                      Save Allocation
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                        <th className="py-2 px-2 font-bold">Teacher</th>
                        <th className="py-2 px-2 font-bold">Class</th>
                        <th className="py-2 px-2 font-bold">Subject</th>
                        <th className="py-2 px-2 font-bold">Weekly Periods</th>
                        <th className="py-2 px-2 font-bold">Responsibilities</th>
                        <th className="py-2 px-2 font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.allocations.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-slate-500">
                            No explicit allocation records logged yet. Use the form above to assign teachers &amp; track history.
                          </td>
                        </tr>
                      ) : (
                        overview.allocations.map((a) => (
                          <tr key={a.id}>
                            <td className="py-2 px-2 font-bold text-slate-900">{a.staffName}</td>
                            <td className="py-2 px-2 font-bold text-[#142B46]">{a.classSection}</td>
                            <td className="py-2 px-2">{a.subject}</td>
                            <td className="py-2 px-2 font-mono font-bold">{a.weeklyPeriods}P/wk</td>
                            <td className="py-2 px-2 text-[11px] text-slate-600">
                              {[
                                a.isClassTeacher ? 'Class Teacher' : '',
                                a.houseAssigned ? `House: ${a.houseAssigned}` : '',
                                a.examDuty ? `Exam: ${a.examDuty}` : '',
                              ]
                                .filter(Boolean)
                                .join(' · ') || 'Subject Teaching'}
                            </td>
                            <td className="py-2 px-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  a.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {a.active ? 'Active' : 'Historical'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: PROMOTIONS & CAREER PROGRESSION */}
            {subTab === 'promotions' && (
              <div className="space-y-4">
                <form
                  onSubmit={handleInitiatePromotion}
                  className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3 text-xs"
                >
                  <p className="font-extrabold text-indigo-950 flex items-center gap-1.5">
                    <Award className="h-4 w-4" />
                    Initiate Staff Promotion &amp; Salary Increment Proposal
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
                    <select
                      value={promoStaffId}
                      onChange={(e) => setPromoStaffId(e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
                    >
                      {overview.profiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.designation})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={promoDesignation}
                      onChange={(e) => setPromoDesignation(e.target.value)}
                      placeholder="New Designation *"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
                    />
                    <input
                      type="number"
                      min={0}
                      value={promoSalary}
                      onChange={(e) => setPromoSalary(Number(e.target.value) || 0)}
                      placeholder="New Monthly Salary (₹)"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
                    />
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={5}
                      value={promoRating}
                      onChange={(e) => setPromoRating(Number(e.target.value) || 4)}
                      placeholder="Appraisal (1-5)"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono"
                    />
                    <input
                      type="text"
                      value={promoNote}
                      onChange={(e) => setPromoNote(e.target.value)}
                      placeholder="Recommendation note"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700"
                    >
                      Submit Proposal
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                  {overview.promotions.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">
                      No promotion proposals yet. Submit a proposal above for Principal / COO / Super Admin approval.
                    </p>
                  ) : (
                    overview.promotions.map((pr) => (
                      <div
                        key={pr.id}
                        className="rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-extrabold text-slate-900">
                            {pr.staffName}: {pr.previousDesignation} →{' '}
                            <span className="text-indigo-700">{pr.newDesignation}</span>
                          </p>
                          <p className="text-[11px] text-slate-600">
                            Salary: {fmtInr(pr.previousSalaryInr)} →{' '}
                            <strong className="text-emerald-700">{fmtInr(pr.newSalaryInr)}/mo</strong> · Appraisal:{' '}
                            {pr.appraisalRating}/5 · Effective {pr.effectiveDate}
                          </p>
                          {pr.recommendationNote && (
                            <p className="text-[11px] text-slate-500 mt-0.5">{pr.recommendationNote}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              pr.status === 'Approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : pr.status === 'Rejected'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {pr.status}
                          </span>
                          {pr.status === 'Pending Approval' && overview.canApprovePromotions && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handlePromotionDecision(pr.id, 'Approved')}
                                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => void handlePromotionDecision(pr.id, 'Rejected')}
                                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: MULTI-INDICATOR PERFORMANCE & AI TEACHER INTELLIGENCE */}
            {subTab === 'performance' && (
              <div className="space-y-4">
                {overview.teacherIntelligenceSummary && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                      <p className="text-[10px] font-bold uppercase text-rose-700">Overloaded (&gt;36P/wk)</p>
                      <p className="text-lg font-extrabold text-rose-900">
                        {overview.teacherIntelligenceSummary.overloadedTeachers.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                      <p className="text-[10px] font-bold uppercase text-amber-800">Underutilized (&lt;18P/wk)</p>
                      <p className="text-lg font-extrabold text-amber-950">
                        {overview.teacherIntelligenceSummary.underutilizedTeachers.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3">
                      <p className="text-[10px] font-bold uppercase text-indigo-700">Succession-Risk Subjects</p>
                      <p className="text-lg font-extrabold text-indigo-900">
                        {overview.teacherIntelligenceSummary.successionRiskSubjects.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                      <p className="text-[10px] font-bold uppercase text-emerald-700">Existing Staff Free Capacity</p>
                      <p className="text-lg font-extrabold text-emerald-900">
                        {overview.teacherIntelligenceSummary.totalFreeTeachingPeriods}P (+
                        {overview.teacherIntelligenceSummary.additionalSectionsAbsorbableByExistingStaff} sec)
                      </p>
                    </div>
                  </div>
                )}

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs overflow-x-auto">
                  <p className="text-xs text-slate-500 mb-3">
                    Unified 12-signal Teacher Productivity &amp; Workforce Intelligence (reuses central <code>teacherProductivityEngine</code> — Attendance, Workload, Lesson Plans, Notebooks, Homework, Remedials &amp; Succession Risk).
                  </p>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                        <th className="py-2 px-2 font-bold">Employee</th>
                        <th className="py-2 px-2 font-bold">Attendance</th>
                        <th className="py-2 px-2 font-bold">Workload / Avail.</th>
                        <th className="py-2 px-2 font-bold">Utilization &amp; AI Flags</th>
                        <th className="py-2 px-2 font-bold">LP / NB</th>
                        <th className="py-2 px-2 font-bold text-right">12-Signal Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {overview.performanceReports.map((p) => (
                        <tr key={p.staffId}>
                          <td className="py-2 px-2">
                            <p className="font-bold text-slate-900">{p.staffName}</p>
                            <p className="text-[10px] text-slate-500">{p.designation}</p>
                          </td>
                          <td className="py-2 px-2 font-mono font-bold text-emerald-700">{p.attendancePct}%</td>
                          <td className="py-2 px-2 font-mono">
                            {p.weeklyWorkload}P/wk ({p.availablePeriods} free)
                          </td>
                          <td className="py-2 px-2 space-y-0.5">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                p.utilizationStatus === 'Overloaded'
                                  ? 'bg-rose-100 text-rose-800'
                                  : p.utilizationStatus === 'Underutilized'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {p.utilizationStatus || 'Optimal'}
                            </span>
                            {p.aiFlags && p.aiFlags.length > 0 && (
                              <p className="text-[10px] text-slate-500">{p.aiFlags.join(' · ')}</p>
                            )}
                          </td>
                          <td className="py-2 px-2 font-mono">
                            {p.lessonPlansSubmitted} / {p.notebookChecksLogged}
                          </td>
                          <td className="py-2 px-2 text-right">
                            <span className="rounded-full bg-[#142B46] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#D6B66D]">
                              {p.compositeScore}/100
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
};
