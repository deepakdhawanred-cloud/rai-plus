import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type { FeeLedgerAccount, FeeReminderCalendarEvent, StudentRecord } from '../types';
import { apiRequest } from '../utils/api';

interface FeeCommitmentsPanelProps {
  students: StudentRecord[];
  feeAccounts: FeeLedgerAccount[];
  token: string;
  onRefresh: () => Promise<void>;
}

const INR = new Intl.NumberFormat('en-IN');

function formatInr(val: number): string {
  return `₹${INR.format(Math.round(val || 0))}`;
}

function defaultNextWeekIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export const FeeCommitmentsPanel: React.FC<FeeCommitmentsPanelProps> = ({
  students,
  feeAccounts,
  token,
  onRefresh,
}) => {
  const [commitments, setCommitments] = useState<FeeReminderCalendarEvent[]>([]);
  const [summary, setSummary] = useState({
    totalExpectedInr: 0,
    dueTodayInr: 0,
    overdueInr: 0,
    collectedInr: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quick-Entry Form State
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [dueDate, setDueDate] = useState(defaultNextWeekIso());
  const [expectedAmount, setExpectedAmount] = useState<number>(3500);
  const [installmentLabel, setInstallmentLabel] = useState('Parent Fee Commitment');
  const [notes, setNotes] = useState('');
  const [addToCalendar, setAddToCalendar] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Overdue' | 'Paid'>('All');
  const [search, setSearch] = useState('');

  // Inline Reschedule state
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleAmount, setRescheduleAmount] = useState<number>(0);

  const accountByStudent = useMemo(
    () => new Map(feeAccounts.map((a) => [a.studentId, a])),
    [feeAccounts],
  );

  const loadCommitments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        commitments: FeeReminderCalendarEvent[];
        summary: {
          totalExpectedInr: number;
          dueTodayInr: number;
          overdueInr: number;
          collectedInr: number;
        };
      }>('/api/fee-commitments', { method: 'GET' }, token);
      setCommitments(res.commitments || []);
      if (res.summary) setSummary(res.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load fee commitments.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadCommitments();
  }, [loadCommitments]);

  function handleStudentSelect(stId: string) {
    setSelectedStudentId(stId);
    const acc = accountByStudent.get(stId);
    const st = students.find((s) => s.id === stId);
    const bal = acc?.balanceFeesInr ?? st?.feeBalanceInr ?? 0;
    if (bal > 0) setExpectedAmount(Math.round(bal));
  }

  async function handleCreateCommitment(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await apiRequest(
        '/api/fee-commitments',
        {
          method: 'POST',
          body: JSON.stringify({
            studentId: selectedStudentId,
            dueDate,
            expectedAmountInr: expectedAmount,
            installmentLabel,
            notes,
            addToCalendar,
          }),
        },
        token,
      );
      setNotice(
        addToCalendar
          ? `Expected fee ${formatInr(expectedAmount)} scheduled for ${dueDate} and added directly to the School Calendar.`
          : `Expected fee ${formatInr(expectedAmount)} recorded for ${dueDate}.`,
      );
      setNotes('');
      await loadCommitments();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save expected fee commitment.');
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateCommitment(
    id: string,
    payload: { status?: 'Scheduled' | 'Reminded' | 'Paid'; dueDate?: string; expectedAmountInr?: number },
  ) {
    setError(null);
    try {
      await apiRequest(
        `/api/fee-commitments/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: JSON.stringify(payload) },
        token,
      );
      setRescheduleId(null);
      await loadCommitments();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update commitment.');
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await apiRequest(`/api/fee-commitments/${encodeURIComponent(id)}`, { method: 'DELETE' }, token);
      await loadCommitments();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete commitment.');
    }
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const filteredCommitments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return commitments.filter((c) => {
      const isOverdue = c.status !== 'Paid' && c.dueDate < todayIso;
      if (statusFilter === 'Paid' && c.status !== 'Paid') return false;
      if (statusFilter === 'Pending' && c.status === 'Paid') return false;
      if (statusFilter === 'Overdue' && !isOverdue) return false;
      if (!q) return true;
      return (
        c.payerLabel.toLowerCase().includes(q) ||
        (c.className || '').toLowerCase().includes(q) ||
        (c.notes || '').toLowerCase().includes(q)
      );
    });
  }, [commitments, statusFilter, search, todayIso]);

  return (
    <div className="space-y-5" data-testid="fee-commitments-panel">
      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Expected Fees
          </p>
          <p className="font-mono text-2xl font-extrabold text-[#142B46] mt-1">
            {formatInr(summary.totalExpectedInr)}
          </p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
            Expected Today
          </p>
          <p className="font-mono text-2xl font-extrabold text-blue-950 mt-1">
            {formatInr(summary.dueTodayInr)}
          </p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
            Overdue Commitments
          </p>
          <p className="font-mono text-2xl font-extrabold text-rose-900 mt-1">
            {formatInr(summary.overdueInr)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Collected from Commitments
          </p>
          <p className="font-mono text-2xl font-extrabold text-emerald-900 mt-1">
            {formatInr(summary.collectedInr)}
          </p>
        </div>
      </div>

      {/* Add Expected Fee / Next-Date Commitment Form */}
      <form
        onSubmit={handleCreateCommitment}
        className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs"
        data-testid="add-fee-commitment-form"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CalendarPlus className="h-4 w-4 text-[#142B46]" />
              Enter Student Expected Fee / Next-Date Payment Commitment
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Log the committed next payment date and amount — automatically pinned to the School Calendar for daily follow-up.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-950 cursor-pointer">
            <input
              type="checkbox"
              checked={addToCalendar}
              onChange={(e) => setAddToCalendar(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#142B46]"
            />
            <Calendar className="h-3.5 w-3.5" />
            Add Directly to School Calendar
          </label>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="block font-bold text-slate-700">
            Select Student *
            <select
              required
              data-testid="commitment-student-select"
              value={selectedStudentId}
              onChange={(e) => handleStudentSelect(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900"
            >
              {students.map((s) => {
                const bal = accountByStudent.get(s.id)?.balanceFeesInr ?? s.feeBalanceInr ?? 0;
                return (
                  <option key={s.id} value={s.id}>
                    {s.name} (Cl. {s.classSection}) · Due {formatInr(bal)}
                  </option>
                );
              })}
            </select>
          </label>

          <label className="block font-bold text-slate-700">
            Committed / Expected Date *
            <input
              type="date"
              required
              data-testid="commitment-date-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono font-semibold"
            />
          </label>

          <label className="block font-bold text-slate-700">
            Expected Amount (₹) *
            <input
              type="number"
              required
              min={1}
              data-testid="commitment-amount-input"
              value={expectedAmount}
              onChange={(e) => setExpectedAmount(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono font-bold"
            />
          </label>

          <label className="block font-bold text-slate-700">
            Commitment Type
            <select
              value={installmentLabel}
              onChange={(e) => setInstallmentLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
            >
              <option value="Parent Fee Commitment">Parent Fee Commitment</option>
              <option value="Next Monthly Installment">Next Monthly Installment</option>
              <option value="Balance Clearance Promise">Balance Clearance Promise</option>
              <option value="Transport / Exam Fee">Transport / Exam Fee</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional parent note (e.g., Father promised UPI transfer on salary day)..."
            className="flex-1 min-w-[240px] rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={saving}
            data-testid="save-fee-commitment-btn"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            {saving ? 'Saving…' : 'Save Commitment & Sync Calendar'}
          </button>
        </div>
      </form>

      {/* Commitments Ledger & Calendar Schedule */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-1.5">
            {(['All', 'Pending', 'Overdue', 'Paid'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  statusFilter === st
                    ? 'bg-[#142B46] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, class, note..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin" /> Loading expected fee commitments…
          </div>
        ) : filteredCommitments.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No expected fee commitments match this filter. Use the form above to add a student’s next committed date &amp; amount.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] text-slate-600">
                  <th className="py-2.5 px-4 font-bold">Student &amp; Guardian</th>
                  <th className="py-2.5 px-3 font-bold">Expected Date</th>
                  <th className="py-2.5 px-3 font-bold text-right">Committed ₹</th>
                  <th className="py-2.5 px-3 font-bold">Status &amp; Calendar</th>
                  <th className="py-2.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCommitments.map((c) => {
                  const isOverdue = c.status !== 'Paid' && c.dueDate < todayIso;
                  const isDueToday = c.status !== 'Paid' && c.dueDate === todayIso;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{c.payerLabel}</p>
                        <p className="text-[11px] text-slate-500">
                          Class {c.className || '—'} · {c.installmentLabel || 'Commitment'}
                          {c.notes ? ` · ${c.notes}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold whitespace-nowrap">
                        {rescheduleId === c.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="date"
                              value={rescheduleDate}
                              onChange={(e) => setRescheduleDate(e.target.value)}
                              className="rounded border border-slate-300 px-1.5 py-1 text-xs"
                            />
                            <input
                              type="number"
                              value={rescheduleAmount}
                              onChange={(e) => setRescheduleAmount(Number(e.target.value) || 0)}
                              className="w-20 rounded border border-slate-300 px-1.5 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void handleUpdateCommitment(c.id, {
                                  dueDate: rescheduleDate,
                                  expectedAmountInr: rescheduleAmount,
                                })
                              }
                              className="rounded bg-[#142B46] px-2 py-1 text-[10px] font-bold text-white"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <span
                            className={
                              isOverdue
                                ? 'text-rose-700 font-bold'
                                : isDueToday
                                  ? 'text-blue-900 font-bold'
                                  : 'text-slate-700'
                            }
                          >
                            {c.dueDate}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatInr(c.expectedAmountInr)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              c.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : isOverdue
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {isOverdue && <AlertTriangle className="h-3 w-3" />}
                            {c.status === 'Paid' ? 'Collected' : isOverdue ? 'Overdue' : isDueToday ? 'Due Today' : 'Scheduled'}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-semibold text-blue-900">
                            <Calendar className="h-3 w-3" />
                            On Calendar
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {c.status !== 'Paid' && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleUpdateCommitment(c.id, { status: 'Paid' })}
                                className="rounded-md bg-emerald-700 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-800"
                              >
                                Mark Collected
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleId(c.id);
                                  setRescheduleDate(c.dueDate);
                                  setRescheduleAmount(c.expectedAmountInr);
                                }}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
                              >
                                Reschedule
                              </button>
                              {c.contactNo && (
                                <a
                                  href={`https://wa.me/${c.contactNo.replace(/\D/g, '')}?text=${encodeURIComponent(
                                    `Dear Parent, friendly reminder regarding the committed school fee of ${formatInr(c.expectedAmountInr)} for ${c.payerLabel} scheduled on ${c.dueDate}. Thank you.`,
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800 hover:bg-emerald-100"
                                >
                                  <MessageCircle className="h-3 w-3" />
                                  Remind
                                </a>
                              )}
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDelete(c.id)}
                            title="Delete commitment"
                            className="rounded p-1 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
