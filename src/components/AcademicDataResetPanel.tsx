import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Eye,
  History,
  LockOpen,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../utils/api';

interface AcademicResetOverview {
  schoolId: string;
  sessions: string[];
  classSections: string[];
  subjects: string[];
  assessments: Array<{ id: string; code: string; name: string; category: string }>;
  teachers: Array<{ id: string; name: string }>;
  students: Array<{ id: string; name: string; classSection: string; rollNo: string }>;
  totalMarksheets: number;
  backups: Array<{
    id: string;
    operation: string;
    reason: string;
    executedByName: string;
    executedByRole: string;
    executedAt: string;
    affectedSheetCount: number;
    affectedStudentEntryCount: number;
    affectedReportCardCount: number;
    restoredAt?: string | null;
    restoredBy?: string | null;
  }>;
  capabilities: {
    canArchive: boolean;
    canClear: boolean;
    canReopen: boolean;
    canRestore: boolean;
    canPermanentDelete: boolean;
  };
}

interface PreviewResult {
  affectedSheetCount: number;
  affectedStudentEntryCount: number;
  affectedLegacyExamMarkCount: number;
  affectedReportCardCount: number;
  sampleSheets: Array<{
    id: string;
    classSection: string;
    subject: string;
    assessmentName: string;
    category: string;
    status: string;
    version: number;
  }>;
  untouchedGuarantee: string;
}

export const AcademicDataResetPanel: React.FC<{
  token: string;
  onRefreshWorkspace?: () => Promise<void>;
}> = ({ token, onRefreshWorkspace }) => {
  const [overview, setOverview] = useState<AcademicResetOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [academicSession, setAcademicSession] = useState('ALL');
  const [classSection, setClassSection] = useState('ALL');
  const [section, setSection] = useState('ALL');
  const [subject, setSubject] = useState('ALL');
  const [examCategory, setExamCategory] = useState('ALL');
  const [assessmentId, setAssessmentId] = useState('ALL');
  const [teacherId, setTeacherId] = useState('ALL');
  const [studentId, setStudentId] = useState('ALL');

  // Operation & safety state
  const [operation, setOperation] = useState<
    'reopen_without_clearing' | 'archive_and_reopen' | 'clear_after_backup'
  >('reopen_without_clearing');
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [reason, setReason] = useState('');
  const [confirmationText, setConfirmationText] = useState('');
  const [executing, setExecuting] = useState(false);

  const expectedConfirm =
    operation === 'clear_after_backup'
      ? 'CONFIRM CLEAR'
      : operation === 'archive_and_reopen'
        ? 'CONFIRM ARCHIVE'
        : 'CONFIRM REOPEN';

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AcademicResetOverview>('/api/academic-reset/overview', {}, token);
      setOverview(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load Academic Reset Console.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const currentFilter = {
    academicSession,
    classSection,
    section,
    subject,
    examCategory,
    assessmentId,
    teacherId,
    studentId,
  };

  async function handlePreview() {
    setPreviewing(true);
    setError(null);
    try {
      const res = await apiRequest<PreviewResult>(
        '/api/academic-reset/preview',
        {
          method: 'POST',
          body: JSON.stringify({ filter: currentFilter }),
        },
        token,
      );
      setPreview(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to preview affected records.');
    } finally {
      setPreviewing(false);
    }
  }

  async function handleExecute() {
    setExecuting(true);
    setError(null);
    setToast(null);
    try {
      const res = await apiRequest<{
        ok: boolean;
        backupId: string;
        affectedSheetCount: number;
        affectedStudentEntryCount: number;
      }>(
        '/api/academic-reset/execute',
        {
          method: 'POST',
          body: JSON.stringify({
            operation,
            filter: currentFilter,
            reason,
            confirmationText,
          }),
        },
        token,
      );
      setToast(
        `Completed ${operation.replace(/_/g, ' ')} — Backup ${res.backupId} saved (${res.affectedSheetCount} sheets, ${res.affectedStudentEntryCount} marks).`,
      );
      setReason('');
      setConfirmationText('');
      setPreview(null);
      await loadOverview();
      if (onRefreshWorkspace) await onRefreshWorkspace();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Execution failed.');
    } finally {
      setExecuting(false);
    }
  }

  async function handleRestore(backupId: string) {
    setError(null);
    setToast(null);
    try {
      const res = await apiRequest<{ restoredSheetCount: number; restoredLegacyMarkCount: number }>(
        `/api/academic-reset/backups/${backupId}/restore`,
        { method: 'POST' },
        token,
      );
      setToast(
        `Restored backup ${backupId}: ${res.restoredSheetCount} marksheets & ${res.restoredLegacyMarkCount} marks restored.`,
      );
      await loadOverview();
      if (onRefreshWorkspace) await onRefreshWorkspace();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Restore failed.');
    }
  }

  async function handlePermanentDelete(backupId: string) {
    if (!window.confirm(`Permanently delete backup ${backupId}? This cannot be undone.`)) return;
    setError(null);
    try {
      await apiRequest(`/api/academic-reset/backups/${backupId}`, { method: 'DELETE' }, token);
      setToast(`Backup ${backupId} permanently deleted by Super Admin.`);
      await loadOverview();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Permanent delete failed.');
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading Principal Academic Data Reset & Reopening Console...
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error || 'Academic Data Reset access is restricted for your role.'}
      </div>
    );
  }

  const canRunSelected =
    (operation === 'reopen_without_clearing' && overview.capabilities.canReopen) ||
    (operation === 'archive_and_reopen' && overview.capabilities.canArchive) ||
    (operation === 'clear_after_backup' && overview.capabilities.canClear);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#1E3A5F]/20 bg-gradient-to-r from-[#0B1D39] via-[#132C54] to-[#1D3E73] p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200">
              <ShieldAlert className="h-3.5 w-3.5" />
              PRINCIPAL GOVERNANCE · BACKUP-FIRST ACADEMIC RESET
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              Academic Data Reset & Examination Reopening System
            </h2>
            <p className="mt-1 text-sm text-slate-200">
              Safely archive, reopen, or clear UT-1..4, Class Tests, Semester, Annual, Marks Master Sheets & Report Cards.
              Admissions, Fees, Attendance, Transport & Payroll are strictly isolated and untouched.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}
      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* Step 1: Scope Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          1. Select Target Academic Scope (7 Granular Filters)
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold text-slate-600">
            Academic Session
            <select
              value={academicSession}
              onChange={(e) => setAcademicSession(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Sessions</option>
              {overview.sessions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Class
            <select
              value={classSection}
              onChange={(e) => setClassSection(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Classes</option>
              {overview.classSections.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Section
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Subject
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Subjects</option>
              {overview.subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Exam Category (CT / UT / Half-Yearly / Annual)
            <select
              value={examCategory}
              onChange={(e) => setExamCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Exam Categories</option>
              <option value="UT">Unit Tests (UT-1 to UT-4)</option>
              <option value="CT">Class Tests (CT)</option>
              <option value="Semester">Half-Yearly / Semester</option>
              <option value="Annual">Annual Examination</option>
              <option value="Internal">Internal / Monthly Assessment</option>
              <option value="Custom">Custom Assessments</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Specific Assessment
            <select
              value={assessmentId}
              onChange={(e) => setAssessmentId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Assessments</option>
              {overview.assessments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.code} — {a.name} ({a.category})
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Teacher
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Teachers</option>
              {overview.teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Individual Student
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="ALL">All Students</option>
              {overview.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.classSection} · Roll {s.rollNo})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Always run a dry-run preview to verify exact affected sheets, mark rows & report cards before executing.
          </p>
          <button
            type="button"
            disabled={previewing}
            onClick={() => void handlePreview()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1D39] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163360] disabled:opacity-50"
          >
            <Eye className="h-4 w-4" />
            {previewing ? 'Scanning Affected Records...' : 'Preview Affected Records'}
          </button>
        </div>

        {preview && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-white p-3 shadow-xs">
                <div className="text-xs text-slate-500">Marks Master Sheets</div>
                <div className="text-xl font-bold text-[#0B1D39]">{preview.affectedSheetCount}</div>
              </div>
              <div className="rounded-lg bg-white p-3 shadow-xs">
                <div className="text-xs text-slate-500">Student Mark Entries</div>
                <div className="text-xl font-bold text-[#0B1D39]">{preview.affectedStudentEntryCount}</div>
              </div>
              <div className="rounded-lg bg-white p-3 shadow-xs">
                <div className="text-xs text-slate-500">Report Cards Impacted</div>
                <div className="text-xl font-bold text-[#0B1D39]">{preview.affectedReportCardCount}</div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3">
                <div className="text-xs font-semibold text-emerald-700">Isolation Guarantee</div>
                <div className="mt-0.5 text-[11px] text-emerald-800">{preview.untouchedGuarantee}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Three Distinct Operations */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          2. Choose Reset / Reopening Operation (Immutable Backup Always Created First)
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => setOperation('reopen_without_clearing')}
            className={`rounded-xl border-2 p-4 text-left transition ${
              operation === 'reopen_without_clearing'
                ? 'border-blue-600 bg-blue-50/60'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <LockOpen className="h-5 w-5 text-blue-600" />
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                SAFE REOPEN
              </span>
            </div>
            <div className="mt-2 font-bold text-slate-900">Reopen Without Clearing Marks</div>
            <p className="mt-1 text-xs text-slate-600">
              Unlocks finalized/published sheets so authorized teachers can edit marks without losing existing scores.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setOperation('archive_and_reopen')}
            className={`rounded-xl border-2 p-4 text-left transition ${
              operation === 'archive_and_reopen'
                ? 'border-amber-600 bg-amber-50/60'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <Archive className="h-5 w-5 text-amber-600" />
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                ARCHIVE + REOPEN
              </span>
            </div>
            <div className="mt-2 font-bold text-slate-900">Archive & Reopen Cycle</div>
            <p className="mt-1 text-xs text-slate-600">
              Snapshots full marksheets & report statuses into immutable archive and reopens sheets for re-verification.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setOperation('clear_after_backup')}
            className={`rounded-xl border-2 p-4 text-left transition ${
              operation === 'clear_after_backup'
                ? 'border-rose-600 bg-rose-50/60'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                BACKUP + CLEAR
              </span>
            </div>
            <div className="mt-2 font-bold text-slate-900">Clear Entries After Backup</div>
            <p className="mt-1 text-xs text-slate-600">
              Creates recoverable snapshot first, then clears marks entries in the selected scope. Super Admin can restore anytime.
            </p>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-xs font-semibold text-slate-700">
            Mandatory Audit Reason (min 8 chars)
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Re-evaluating Class 10 Mathematics UT-2 after moderation review"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Type <span className="font-mono font-bold text-rose-700">{expectedConfirm}</span> to Confirm
            <input
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              placeholder={expectedConfirm}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900"
            />
          </label>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            disabled={!canRunSelected || executing || reason.trim().length < 8 || confirmationText.trim().toUpperCase() !== expectedConfirm}
            onClick={() => void handleExecute()}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShieldAlert className="h-4 w-4" />
            {executing ? 'Creating Backup & Executing...' : `Execute ${operation.replace(/_/g, ' ').toUpperCase()}`}
          </button>
        </div>
      </div>

      {/* Step 3: Recoverable Backups & Super Admin Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
            <History className="h-4 w-4 text-[#0B1D39]" />
            Backup Snapshots & Audit History ({overview.backups.length})
          </h3>
          <span className="text-xs text-slate-500">
            Restoration & permanent deletion are governed by Super Admin RBAC permissions.
          </span>
        </div>

        {overview.backups.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No academic reset operations have been executed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Backup ID</th>
                  <th className="py-2 pr-3">Operation</th>
                  <th className="py-2 pr-3">Executed By</th>
                  <th className="py-2 pr-3">Impact</th>
                  <th className="py-2 pr-3">Reason</th>
                  <th className="py-2 text-right">Governance Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.backups.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-slate-800">{b.id}</td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {b.operation}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-800">{b.executedByName}</div>
                      <div className="text-[11px] text-slate-500">{new Date(b.executedAt).toLocaleString()}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-700">
                      {b.affectedSheetCount} sheets · {b.affectedStudentEntryCount} marks
                      {b.restoredAt && (
                        <div className="text-[11px] font-semibold text-emerald-700">
                          Restored by {b.restoredBy}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{b.reason}</td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {overview.capabilities.canRestore && (
                          <button
                            type="button"
                            onClick={() => void handleRestore(b.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <RotateCcw className="h-3 w-3" /> Restore
                          </button>
                        )}
                        {overview.capabilities.canPermanentDelete && (
                          <button
                            type="button"
                            onClick={() => void handlePermanentDelete(b.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-200"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
