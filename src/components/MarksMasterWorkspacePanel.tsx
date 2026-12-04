import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  History,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Unlock,
  Upload,
} from 'lucide-react';
import type { ExamMark, StudentRecord } from '../types';
import type { WorkspaceData } from '../types/workspace';
import type {
  AssessmentDefinition,
  ClassMarksheetRecord,
  ExamWeightageScheme,
  MarkEntryStatus,
  MarksMasterCategory,
  MarksMasterState,
  MarksheetWorkflowStatus,
  ReportCardFormatType,
} from '../types/marksMaster';
import { apiRequest } from '../utils/api';
import {
  buildSchoolAnalytics,
  computeStudentMasterResult,
  DEFAULT_EXAM_WEIGHTS,
  DEFAULT_GRADE_SCALE,
  evaluateGrade,
  formatMarkDisplay,
  inferMasterCategory,
  parseMarkCellValue,
  resolveSchemeForClass,
} from '../utils/marksMasterEngine';
import { pushToast } from './ToastProvider';

export type MarksMasterViewMode = 'master_sheet' | 'school_dashboard' | 'exam_config';

interface MarksMasterWorkspacePanelProps {
  data: WorkspaceData;
  mode: MarksMasterViewMode;
  onRefresh: () => Promise<void>;
}

interface DraftCell {
  markStatus: MarkEntryStatus;
  rawInput: string;
  remarks: string;
  conceptualGap: string;
  error?: string;
}

const WORKFLOW_BADGE: Record<MarksheetWorkflowStatus, string> = {
  'Not Entered': 'bg-slate-100 text-slate-600 border-slate-200',
  Draft: 'bg-amber-50 text-amber-800 border-amber-200',
  Submitted: 'bg-blue-50 text-blue-800 border-blue-200',
  'Under Review': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Published: 'bg-[#142B46] text-[#F5D68A] border-[#142B46]',
  'Reopened for Correction': 'bg-rose-50 text-rose-800 border-rose-200',
};

const CATEGORIES: MarksMasterCategory[] = ['CT', 'UT', 'Semester', 'Annual', 'Internal', 'Custom'];

export const MarksMasterWorkspacePanel: React.FC<MarksMasterWorkspacePanelProps> = ({
  data,
  mode,
  onRefresh,
}) => {
  const isManagement = ['super_admin', 'school_admin', 'principal', 'coordinator'].includes(
    data.user.role,
  );
  const isApprover = ['super_admin', 'school_admin', 'principal'].includes(data.user.role);

  const masterState: MarksMasterState = useMemo(
    () =>
      data.marksMaster || {
        assessments: [],
        schemes: [],
        sheets: [],
        changeLogs: [],
      },
    [data.marksMaster],
  );

  const sessions = useMemo(() => {
    const set = new Set<string>([data.activeSchool.session || '2026-27', '2025-26']);
    for (const a of masterState.assessments) set.add(a.academicSession);
    for (const m of data.examMarks) if (m.academicSession) set.add(m.academicSession);
    return Array.from(set).sort().reverse();
  }, [data.activeSchool.session, masterState.assessments, data.examMarks]);

  const classList = useMemo(
    () =>
      Array.from(new Set(data.students.map((s) => s.classSection))).sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true }),
      ),
    [data.students],
  );

  const subjectList = useMemo(() => {
    const set = new Set<string>([
      'English',
      'Hindi',
      'Mathematics',
      'Science',
      'Social Science',
      'Computer',
      'Sanskrit',
    ]);
    for (const slot of data.timetable || []) if (slot.subject?.trim()) set.add(slot.subject.trim());
    for (const m of data.examMarks || []) if (m.subject?.trim()) set.add(m.subject.trim());
    return Array.from(set).sort();
  }, [data.timetable, data.examMarks]);

  // ==================== SHARED FILTERS ====================
  const [selectedSession, setSelectedSession] = useState<string>(
    () => data.activeSchool.session || '2026-27',
  );
  const [selectedClass, setSelectedClass] = useState<string>(() => classList[0] || '');
  const [selectedSubject, setSelectedSubject] = useState<string>(
    () => data.user.subjectSpecialty || subjectList[0] || 'Mathematics',
  );

  const sessionAssessments = useMemo(
    () =>
      masterState.assessments.filter(
        (a) => a.active && (a.academicSession === selectedSession || selectedSession === 'ALL'),
      ),
    [masterState.assessments, selectedSession],
  );

  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>(
    () => sessionAssessments[0]?.id || '',
  );

  useEffect(() => {
    if (
      sessionAssessments.length > 0 &&
      !sessionAssessments.some((a) => a.id === selectedAssessmentId)
    ) {
      setSelectedAssessmentId(sessionAssessments[0].id);
    }
  }, [sessionAssessments, selectedAssessmentId]);

  const activeAssessment = useMemo(
    () => sessionAssessments.find((a) => a.id === selectedAssessmentId) || null,
    [sessionAssessments, selectedAssessmentId],
  );

  const activeScheme = useMemo(
    () => resolveSchemeForClass(masterState.schemes, selectedClass || 'ALL', selectedSession),
    [masterState.schemes, selectedClass, selectedSession],
  );

  const classRoster = useMemo(
    () =>
      data.students
        .filter((s) => !selectedClass || s.classSection === selectedClass)
        .sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })),
    [data.students, selectedClass],
  );

  const activeSheet: ClassMarksheetRecord | null = useMemo(() => {
    if (!activeAssessment || !selectedClass || !selectedSubject) return null;
    return (
      masterState.sheets.find(
        (s) =>
          s.academicSession === selectedSession &&
          s.classSection === selectedClass &&
          s.subject.toLowerCase() === selectedSubject.toLowerCase() &&
          s.assessmentId === activeAssessment.id,
      ) || null
    );
  }, [masterState.sheets, selectedSession, selectedClass, selectedSubject, activeAssessment]);

  // ==================== MASTER SHEET STATE ====================
  const [draftCells, setDraftCells] = useState<Record<string, DraftCell>>({});
  const [sheetSearch, setSheetSearch] = useState('');
  const [sheetFilter, setSheetFilter] = useState<'all' | 'missing' | 'special' | 'below_pass'>('all');
  const [changeReason, setChangeReason] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [savingSheet, setSavingSheet] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Hydrate Excel grid whenever selection or marks refresh
  useEffect(() => {
    if (!activeAssessment) {
      setDraftCells({});
      return;
    }
    const next: Record<string, DraftCell> = {};
    for (const stu of classRoster) {
      const existing = data.examMarks.find(
        (m) =>
          m.studentId === stu.id &&
          ((m.assessmentId && m.assessmentId === activeAssessment.id) ||
            (m.examName.toLowerCase() === activeAssessment.name.toLowerCase() &&
              (m.academicSession || selectedSession) === selectedSession)) &&
          m.subject.toLowerCase() === selectedSubject.toLowerCase(),
      );
      if (!existing) {
        next[stu.id] = { markStatus: 'pending', rawInput: '', remarks: '', conceptualGap: '' };
      } else {
        const status: MarkEntryStatus = existing.markStatus || 'numeric';
        next[stu.id] = {
          markStatus: status,
          rawInput:
            status === 'numeric'
              ? String(existing.obtainedMarks)
              : status === 'absent'
                ? 'AB'
                : status === 'exempt'
                  ? 'EX'
                  : status === 'na'
                    ? 'N/A'
                    : '',
          remarks: existing.remarks || '',
          conceptualGap: existing.conceptualGap || '',
        };
      }
    }
    setDraftCells(next);
  }, [activeAssessment, classRoster, data.examMarks, selectedSubject, selectedSession]);

  const isPostApprovalSheet =
    activeSheet?.status === 'Approved' ||
    activeSheet?.status === 'Published' ||
    activeSheet?.status === 'Reopened for Correction';

  const isLockedForCurrentUser =
    (activeSheet?.status === 'Approved' || activeSheet?.status === 'Published') && !isManagement;

  const updateCellRaw = (studentId: string, rawInput: string) => {
    if (!activeAssessment) return;
    const parsed = parseMarkCellValue(
      rawInput,
      activeAssessment.maxMarks,
      activeAssessment.allowNegativeMarks,
      activeAssessment.minNegativeMarks,
    );
    setDraftCells((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { remarks: '', conceptualGap: '' }),
        rawInput,
        markStatus: parsed.status,
        error: parsed.error,
      },
    }));
  };

  const updateCellStatus = (studentId: string, status: MarkEntryStatus) => {
    setDraftCells((prev) => {
      const cur = prev[studentId] || { markStatus: 'pending', rawInput: '', remarks: '', conceptualGap: '' };
      const rawInput =
        status === 'absent'
          ? 'AB'
          : status === 'exempt'
            ? 'EX'
            : status === 'na'
              ? 'N/A'
              : status === 'pending'
                ? ''
                : cur.markStatus === 'numeric'
                  ? cur.rawInput
                  : '';
      return {
        ...prev,
        [studentId]: { ...cur, markStatus: status, rawInput, error: undefined },
      };
    });
  };

  // Excel Copy-Paste Handler (supports pasting vertical column of marks or RollNo\tMarks\tRemarks)
  const handleExcelPaste = (startIndex: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    if (!activeAssessment || isLockedForCurrentUser) return;
    const text = e.clipboardData.getData('text/plain');
    if (!text || (!text.includes('\n') && !text.includes('\t'))) return;
    e.preventDefault();

    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    setDraftCells((prev) => {
      const next = { ...prev };
      lines.forEach((line, offset) => {
        const cols = line.split(/\t|,/);
        const targetStu = filteredRoster[startIndex + offset];
        if (!targetStu) return;
        const markRaw = cols.length >= 2 && cols[0].trim() === targetStu.rollNo ? cols[1] : cols[0];
        const remarksRaw = cols.length >= 3 ? cols[2] : cols.length === 2 && cols[0].trim() !== targetStu.rollNo ? cols[1] : undefined;
        const parsed = parseMarkCellValue(
          markRaw,
          activeAssessment.maxMarks,
          activeAssessment.allowNegativeMarks,
          activeAssessment.minNegativeMarks,
        );
        next[targetStu.id] = {
          ...(next[targetStu.id] || { remarks: '', conceptualGap: '' }),
          rawInput: markRaw.trim(),
          markStatus: parsed.status,
          remarks: remarksRaw !== undefined ? remarksRaw.trim() : next[targetStu.id]?.remarks || '',
          error: parsed.error,
        };
      });
      return next;
    });
    pushToast(`Pasted ${lines.length} row(s) from Excel clipboard.`, 'info');
  };

  const handleCsvExport = () => {
    if (!activeAssessment) return;
    const headers = ['RollNo', 'AdmissionNo', 'StudentName', 'Status', 'Marks', 'MaxMarks', 'Remarks'];
    const lines = [headers.join(',')];
    for (const stu of classRoster) {
      const cell = draftCells[stu.id] || { markStatus: 'pending', rawInput: '', remarks: '' };
      const val =
        cell.markStatus === 'numeric'
          ? cell.rawInput
          : cell.markStatus === 'absent'
            ? 'AB'
            : cell.markStatus === 'exempt'
              ? 'EX'
              : cell.markStatus === 'na'
                ? 'N/A'
                : '';
      lines.push(
        [
          stu.rollNo,
          stu.admissionNo,
          `"${stu.name.replace(/"/g, '""')}"`,
          cell.markStatus,
          val,
          activeAssessment.maxMarks,
          `"${(cell.remarks || '').replace(/"/g, '""')}"`,
        ].join(','),
      );
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MarksMaster_${selectedClass}_${selectedSubject}_${activeAssessment.code}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeAssessment) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return;

    let matched = 0;
    setDraftCells((prev) => {
      const next = { ...prev };
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        const roll = cols[0];
        const adm = cols[1];
        const markRaw = cols[4] ?? cols[3] ?? '';
        const remarks = cols[6] ?? '';
        const stu = classRoster.find(
          (s) =>
            s.rollNo.toLowerCase() === roll.toLowerCase() ||
            (adm && s.admissionNo.toLowerCase() === adm.toLowerCase()),
        );
        if (!stu) continue;
        const parsed = parseMarkCellValue(
          markRaw,
          activeAssessment.maxMarks,
          activeAssessment.allowNegativeMarks,
          activeAssessment.minNegativeMarks,
        );
        next[stu.id] = {
          ...(next[stu.id] || { conceptualGap: '' }),
          rawInput: markRaw,
          markStatus: parsed.status,
          remarks,
          error: parsed.error,
        };
        matched++;
      }
      return next;
    });
    e.target.value = '';
    pushToast(`Imported marks for ${matched} students from CSV.`, 'success');
  };

  const filteredRoster = useMemo(() => {
    const q = sheetSearch.trim().toLowerCase();
    return classRoster.filter((stu) => {
      const cell = draftCells[stu.id];
      if (q && !stu.name.toLowerCase().includes(q) && !stu.rollNo.toLowerCase().includes(q)) {
        return false;
      }
      if (sheetFilter === 'missing') return !cell || cell.markStatus === 'pending';
      if (sheetFilter === 'special') {
        return cell?.markStatus === 'absent' || cell?.markStatus === 'exempt' || cell?.markStatus === 'na';
      }
      if (sheetFilter === 'below_pass' && activeAssessment) {
        return (
          cell?.markStatus === 'numeric' && Number(cell.rawInput) < activeAssessment.passingMarks
        );
      }
      return true;
    });
  }, [classRoster, draftCells, sheetSearch, sheetFilter, activeAssessment]);

  const sheetSummary = useMemo(() => {
    let entered = 0;
    let missing = 0;
    let absent = 0;
    let passed = 0;
    let errorCount = 0;
    let sumPct = 0;
    let numericCount = 0;

    for (const stu of classRoster) {
      const cell = draftCells[stu.id];
      if (!cell || cell.markStatus === 'pending') {
        missing++;
        continue;
      }
      if (cell.error) errorCount++;
      entered++;
      if (cell.markStatus === 'absent') absent++;
      if (cell.markStatus === 'numeric' && activeAssessment) {
        const val = Number(cell.rawInput);
        if (Number.isFinite(val)) {
          numericCount++;
          sumPct += (val / activeAssessment.maxMarks) * 100;
          if (val >= activeAssessment.passingMarks) passed++;
        }
      }
    }

    return {
      entered,
      missing,
      absent,
      passed,
      errorCount,
      avgPct: numericCount > 0 ? Math.round(sumPct / numericCount) : null,
      passPct: numericCount > 0 ? Math.round((passed / numericCount) * 100) : null,
    };
  }, [classRoster, draftCells, activeAssessment]);

  const handleSaveSheet = async () => {
    if (!activeAssessment) return;
    if (sheetSummary.errorCount > 0) {
      pushToast('Fix highlighted validation errors before saving.', 'error');
      return;
    }
    if (isPostApprovalSheet && changeReason.trim().length < 5) {
      pushToast('Enter a correction reason (min 5 chars) for post-approval edits.', 'error');
      return;
    }

    setSavingSheet(true);
    try {
      const rows = classRoster.map((stu) => {
        const cell = draftCells[stu.id] || {
          markStatus: 'pending' as MarkEntryStatus,
          rawInput: '',
          remarks: '',
          conceptualGap: '',
        };
        return {
          studentId: stu.id,
          markStatus: cell.markStatus,
          obtainedMarks: cell.markStatus === 'numeric' ? Number(cell.rawInput) : null,
          remarks: cell.remarks,
          conceptualGap: cell.conceptualGap,
        };
      });

      const res = await apiRequest<{ savedCount: number; changeLogsAdded: number }>(
        '/api/marks-master/sheet/save',
        {
          method: 'POST',
          body: JSON.stringify({
            academicSession: selectedSession,
            classSection: selectedClass,
            subject: selectedSubject,
            assessmentId: activeAssessment.id,
            changeReason: changeReason.trim() || undefined,
            rows,
          }),
        },
      );
      setChangeReason('');
      await onRefresh();
      pushToast(
        `Saved ${res.savedCount} marks${res.changeLogsAdded > 0 ? ` (${res.changeLogsAdded} audit log entries recorded)` : ''}.`,
        'success',
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save marksheet.', 'error');
    } finally {
      setSavingSheet(false);
    }
  };

  const handleWorkflowAction = async (
    action: 'submit' | 'verify' | 'approve' | 'publish' | 'reopen',
    reason?: string,
  ) => {
    if (!activeSheet) {
      pushToast('Save draft marks first before changing workflow status.', 'error');
      return;
    }
    setTransitioning(true);
    try {
      await apiRequest('/api/marks-master/sheet/workflow', {
        method: 'POST',
        body: JSON.stringify({ sheetId: activeSheet.id, action, reason }),
      });
      setShowReopenModal(false);
      setReopenReason('');
      await onRefresh();
      pushToast(`Marksheet workflow updated (${action}).`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Workflow transition failed.', 'error');
    } finally {
      setTransitioning(false);
    }
  };

  // ==================== DASHBOARD & ANALYTICS STATE ====================
  const [dashClassFilter, setDashClassFilter] = useState<string>('ALL');
  const [dashSubjectFilter, setDashSubjectFilter] = useState<string>('ALL');

  const analytics = useMemo(
    () =>
      buildSchoolAnalytics({
        students: data.students,
        examMarks: data.examMarks,
        masterState,
        academicSession: selectedSession,
        classFilter: dashClassFilter,
        subjectFilter: dashSubjectFilter,
      }),
    [data.students, data.examMarks, masterState, selectedSession, dashClassFilter, dashSubjectFilter],
  );

  // ==================== EXAM CONFIG & WEIGHTAGE SCHEME STATE ====================
  const [newAsmt, setNewAsmt] = useState({
    category: 'UT' as MarksMasterCategory,
    code: '',
    name: '',
    term: 'Term 1',
    maxMarks: 40,
    passingMarks: 14,
    weightagePct: 10,
    allowNegativeMarks: false,
    examDate: new Date().toISOString().slice(0, 10),
  });
  const [savingAsmt, setSavingAsmt] = useState(false);

  const [schemeDraft, setSchemeDraft] = useState<ExamWeightageScheme>(() => ({
    ...activeScheme,
    weights: { ...activeScheme.weights },
  }));
  const [savingScheme, setSavingScheme] = useState(false);

  useEffect(() => {
    setSchemeDraft({ ...activeScheme, weights: { ...activeScheme.weights } });
  }, [activeScheme.id]);

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsmt.name.trim()) return;
    setSavingAsmt(true);
    try {
      await apiRequest('/api/marks-master/assessments', {
        method: 'POST',
        body: JSON.stringify({
          ...newAsmt,
          academicSession: selectedSession,
          applicableClasses: ['ALL'],
          applicableSubjects: ['ALL'],
        }),
      });
      setNewAsmt((p) => ({ ...p, code: '', name: '' }));
      await onRefresh();
      pushToast(`Assessment "${newAsmt.name}" created.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not create assessment.', 'error');
    } finally {
      setSavingAsmt(false);
    }
  };

  const handleSaveScheme = async (approve: boolean) => {
    setSavingScheme(true);
    try {
      await apiRequest('/api/marks-master/schemes', {
        method: 'POST',
        body: JSON.stringify({
          ...schemeDraft,
          academicSession: selectedSession,
          isDefault: true,
          approve,
        }),
      });
      await onRefresh();
      pushToast(approve
          ? 'Examination weightage scheme saved & approved.'
          : 'Examination weightage scheme saved.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not save scheme.', 'error');
    } finally {
      setSavingScheme(false);
    }
  };

  // ==================== RENDER MODE 1: EXCEL-LIKE MASTER MARKSHEET ====================
  if (mode === 'master_sheet') {
    const currentStatus: MarksheetWorkflowStatus = activeSheet?.status || 'Not Entered';
    return (
      <div className="space-y-4">
        {/* Selector & Workflow Ribbon */}
        <div className="rounded-xl border border-[#E5D7C3] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Academic Session"
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="rounded-lg border border-slate-200 bg-[#FAF4EC] px-2.5 py-1.5 text-xs font-bold text-[#142B46]"
              >
                {sessions.map((s) => (
                  <option key={s} value={s}>
                    Session {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Class & Section"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#142B46]"
              >
                {classList.map((c) => (
                  <option key={c} value={c}>
                    Class {c}
                  </option>
                ))}
              </select>
              <select
                aria-label="Subject"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#142B46]"
              >
                {subjectList.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Assessment"
                value={selectedAssessmentId}
                onChange={(e) => setSelectedAssessmentId(e.target.value)}
                className="rounded-lg border border-[#D6B66D] bg-[#FAF4EC] px-3 py-1.5 text-xs font-bold text-[#142B46]"
              >
                {sessionAssessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    [{a.category}] {a.name} (Max {a.maxMarks})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${WORKFLOW_BADGE[currentStatus]}`}
              >
                {currentStatus === 'Approved' || currentStatus === 'Published' ? (
                  <Lock className="h-3 w-3" />
                ) : (
                  <ClipboardCheck className="h-3 w-3" />
                )}
                {currentStatus}
                {activeSheet ? ` · v${activeSheet.version}` : ''}
              </span>
              {activeSheet && (
                <button
                  type="button"
                  onClick={() => setShowVersionHistory((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <History className="h-3.5 w-3.5" />
                  History ({activeSheet.versions.length})
                </button>
              )}
            </div>
          </div>

          {/* Workflow Action Buttons + Excel Import/Export */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-700">
                Roster: {classRoster.length}
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">
                Entered: {sheetSummary.entered}
              </span>
              <span className="rounded-md bg-amber-50 px-2 py-1 font-semibold text-amber-800">
                Missing: {sheetSummary.missing}
              </span>
              {sheetSummary.absent > 0 && (
                <span className="rounded-md bg-rose-50 px-2 py-1 font-semibold text-rose-800">
                  Absent (AB): {sheetSummary.absent}
                </span>
              )}
              {sheetSummary.avgPct !== null && (
                <span className="rounded-md bg-blue-50 px-2 py-1 font-semibold text-blue-800">
                  Avg: {sheetSummary.avgPct}% · Pass: {sheetSummary.passPct}%
                </span>
              )}
              {sheetSummary.errorCount > 0 && (
                <span className="rounded-md bg-rose-600 px-2 py-1 font-bold text-white">
                  {sheetSummary.errorCount} Validation Error(s)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLockedForCurrentUser}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Import CSV
              </button>
              <button
                type="button"
                onClick={handleCsvExport}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export Excel CSV
              </button>
              <button
                type="button"
                onClick={handleSaveSheet}
                disabled={savingSheet || isLockedForCurrentUser}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D3A5C] disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5 text-[#D6B66D]" />
                {savingSheet ? 'Saving...' : 'Save Draft'}
              </button>
              {activeSheet && (currentStatus === 'Draft' || currentStatus === 'Reopened for Correction') && (
                <button
                  type="button"
                  disabled={transitioning}
                  onClick={() => handleWorkflowAction('submit')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit
                </button>
              )}
              {activeSheet && isManagement && currentStatus === 'Submitted' && (
                <button
                  type="button"
                  disabled={transitioning}
                  onClick={() => handleWorkflowAction('verify')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verify
                </button>
              )}
              {activeSheet &&
                isApprover &&
                (currentStatus === 'Submitted' || currentStatus === 'Under Review') && (
                  <button
                    type="button"
                    disabled={transitioning}
                    onClick={() => handleWorkflowAction('approve')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
              {activeSheet && isApprover && currentStatus === 'Approved' && (
                <button
                  type="button"
                  disabled={transitioning}
                  onClick={() => handleWorkflowAction('publish')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#9A6E1C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7E5915] cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5" />
                  Publish to Parents
                </button>
              )}
              {activeSheet &&
                isManagement &&
                ['Submitted', 'Under Review', 'Approved', 'Published'].includes(currentStatus) && (
                  <button
                    type="button"
                    onClick={() => setShowReopenModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    Reopen
                  </button>
                )}
            </div>
          </div>

          {isPostApprovalSheet && !isLockedForCurrentUser && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
              <span className="font-semibold text-amber-900 shrink-0">
                Post-Approval Edit Reason (Mandatory):
              </span>
              <input
                type="text"
                value={changeReason}
                onChange={(e) => setChangeReason(e.target.value)}
                placeholder="Explain why marks are being modified (stored in audit log)..."
                className="flex-1 rounded border border-amber-300 bg-white px-2.5 py-1 text-xs focus:outline-none"
              />
            </div>
          )}

          {showVersionHistory && activeSheet && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
              <div className="font-bold text-[#142B46]">Marksheet Version History</div>
              {activeSheet.versions.map((v) => (
                <div key={v.version} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-1">
                  <span>
                    <strong>v{v.version}</strong> · {v.status} · by {v.savedBy}
                    {v.reason ? ` — "${v.reason}"` : ''}
                  </span>
                  <span className="font-mono text-slate-500">
                    {v.entriesCount} marks{v.avgPct !== null ? ` · Avg ${v.avgPct}%` : ''} · {v.savedAt.slice(0, 16).replace('T', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Search & Quick Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={sheetSearch}
              onChange={(e) => setSheetSearch(e.target.value)}
              placeholder="Search student name or roll no..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#142B46]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                ['all', 'All Students'],
                ['missing', `Missing (${sheetSummary.missing})`],
                ['special', 'AB / EX / N/A'],
                ['below_pass', 'Below Pass'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSheetFilter(key)}
                className={`rounded-lg px-2.5 py-1 font-semibold cursor-pointer ${
                  sheetFilter === key
                    ? 'bg-[#142B46] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Excel-Like Editable Grid */}
        <div className="rounded-xl border border-[#E5D7C3] bg-white overflow-x-auto">
          <div className="bg-[#FAF4EC] px-3 py-1.5 text-[11px] text-slate-600 border-b border-[#E5D7C3] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Excel Mode:</strong> Type decimal marks (e.g. <code>37.5</code>), or type <code>AB</code> (Absent), <code>EX</code> (Exempt), <code>N/A</code>. Paste directly from Excel into any mark cell. Use <code>Enter</code> / <code>↑</code> / <code>↓</code> to navigate.
            </span>
            {activeAssessment && (
              <span className="font-mono font-bold text-[#142B46]">
                Max: {activeAssessment.maxMarks} · Pass: {activeAssessment.passingMarks}
                {activeAssessment.allowNegativeMarks ? ' · Negative Marking ON' : ''}
              </span>
            )}
          </div>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#142B46] text-white">
                <th className="px-3 py-2 text-left font-bold w-16">Roll</th>
                <th className="px-3 py-2 text-left font-bold">Student</th>
                <th className="px-3 py-2 text-left font-bold w-32">Entry Status</th>
                <th className="px-3 py-2 text-left font-bold w-36">
                  Marks {activeAssessment ? `(/${activeAssessment.maxMarks})` : ''}
                </th>
                <th className="px-3 py-2 text-center font-bold w-16">%</th>
                <th className="px-3 py-2 text-center font-bold w-16">Grade</th>
                <th className="px-3 py-2 text-center font-bold w-20">Result</th>
                <th className="px-3 py-2 text-left font-bold">Teacher Remarks</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoster.map((stu, idx) => {
                const cell = draftCells[stu.id] || {
                  markStatus: 'pending' as MarkEntryStatus,
                  rawInput: '',
                  remarks: '',
                  conceptualGap: '',
                };
                const numericVal =
                  cell.markStatus === 'numeric' && Number.isFinite(Number(cell.rawInput))
                    ? Number(cell.rawInput)
                    : null;
                const pct =
                  numericVal !== null && activeAssessment
                    ? Math.round((numericVal / activeAssessment.maxMarks) * 100)
                    : null;
                const gradeRule = pct !== null ? evaluateGrade(pct, activeScheme.gradeScale) : null;
                const resultLabel =
                  cell.markStatus === 'pending'
                    ? 'Pending'
                    : cell.markStatus === 'absent'
                      ? 'Absent'
                      : cell.markStatus === 'exempt'
                        ? 'Exempt'
                        : cell.markStatus === 'na'
                          ? 'N/A'
                          : activeAssessment && numericVal !== null && numericVal >= activeAssessment.passingMarks
                            ? 'Pass'
                            : 'Fail';

                return (
                  <tr
                    key={stu.id}
                    className={`border-b border-slate-100 ${
                      cell.error
                        ? 'bg-rose-50'
                        : cell.markStatus === 'pending'
                          ? 'bg-amber-50/30'
                          : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3 py-1.5 font-mono font-bold text-slate-700">{stu.rollNo}</td>
                    <td className="px-3 py-1.5">
                      <div className="font-semibold text-[#142B46]">{stu.name}</div>
                      <div className="text-[10px] text-slate-400">{stu.admissionNo}</div>
                    </td>
                    <td className="px-3 py-1.5">
                      <select
                        disabled={isLockedForCurrentUser}
                        value={cell.markStatus}
                        onChange={(e) => updateCellStatus(stu.id, e.target.value as MarkEntryStatus)}
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
                      >
                        <option value="numeric">Numeric</option>
                        <option value="absent">Absent (AB)</option>
                        <option value="exempt">Exempt (EX)</option>
                        <option value="na">Not Applicable</option>
                        <option value="pending">Pending</option>
                      </select>
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        ref={(el) => {
                          inputRefs.current[stu.id] = el;
                        }}
                        type="text"
                        disabled={isLockedForCurrentUser}
                        value={cell.rawInput}
                        onChange={(e) => updateCellRaw(stu.id, e.target.value)}
                        onPaste={(e) => handleExcelPaste(idx, e)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'ArrowDown') {
                            e.preventDefault();
                            const nextStu = filteredRoster[idx + 1];
                            if (nextStu) inputRefs.current[nextStu.id]?.focus();
                          } else if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            const prevStu = filteredRoster[idx - 1];
                            if (prevStu) inputRefs.current[prevStu.id]?.focus();
                          }
                        }}
                        placeholder="0.0 / AB / EX"
                        className={`w-full rounded border px-2 py-1 font-mono text-xs font-bold focus:outline-none ${
                          cell.error
                            ? 'border-rose-500 bg-rose-50 text-rose-700'
                            : 'border-slate-300 bg-white text-[#142B46] focus:border-[#142B46]'
                        }`}
                      />
                      {cell.error && (
                        <div className="text-[10px] font-semibold text-rose-600 mt-0.5">{cell.error}</div>
                      )}
                    </td>
                    <td className="px-3 py-1.5 text-center font-mono font-semibold">
                      {pct !== null ? `${pct}%` : '—'}
                    </td>
                    <td className="px-3 py-1.5 text-center font-extrabold text-[#142B46]">
                      {gradeRule ? gradeRule.grade : '—'}
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          resultLabel === 'Pass'
                            ? 'bg-emerald-100 text-emerald-800'
                            : resultLabel === 'Fail'
                              ? 'bg-rose-100 text-rose-800'
                              : resultLabel === 'Absent'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {resultLabel}
                      </span>
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        disabled={isLockedForCurrentUser}
                        value={cell.remarks}
                        onChange={(e) =>
                          setDraftCells((prev) => ({
                            ...prev,
                            [stu.id]: { ...cell, remarks: e.target.value },
                          }))
                        }
                        placeholder="Optional remark..."
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs focus:outline-none focus:border-[#142B46]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Reopen Reason Modal */}
        {showReopenModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl space-y-3">
              <h3 className="font-display text-base font-bold text-[#142B46]">
                Reopen Marksheet for Correction
              </h3>
              <p className="text-xs text-slate-600">
                Reopening preserves a version snapshot and logs your identity and reason in the permanent audit trail.
              </p>
              <textarea
                rows={3}
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                placeholder="Enter mandatory reason (min 5 characters)..."
                className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:outline-none focus:border-[#142B46]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReopenModal(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={reopenReason.trim().length < 5 || transitioning}
                  onClick={() => handleWorkflowAction('reopen', reopenReason.trim())}
                  className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  Confirm Reopen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== RENDER MODE 2: SCHOOL-WIDE DASHBOARD & AI ANALYTICS ====================
  if (mode === 'school_dashboard') {
    return (
      <div className="space-y-4">
        {/* Drill-Down Filters */}
        <div className="rounded-xl border border-[#E5D7C3] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#142B46]" />
            <span className="text-xs font-extrabold text-[#142B46] uppercase tracking-wider">
              School-Wide Marks Master Drill-Down
            </span>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="rounded-lg border border-slate-200 bg-[#FAF4EC] px-2.5 py-1 text-xs font-bold text-[#142B46]"
            >
              {sessions.map((s) => (
                <option key={s} value={s}>
                  Session {s}
                </option>
              ))}
              <option value="ALL">All Sessions</option>
            </select>
            <select
              value={dashClassFilter}
              onChange={(e) => setDashClassFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#142B46]"
            >
              <option value="ALL">All Classes</option>
              {classList.map((c) => (
                <option key={c} value={c}>
                  Class {c}
                </option>
              ))}
            </select>
            <select
              value={dashSubjectFilter}
              onChange={(e) => setDashSubjectFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-[#142B46]"
            >
              <option value="ALL">All Subjects</option>
              {subjectList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D3A5C] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-[#D6B66D]" />
            Print / PDF Analytics
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Students', value: analytics.totalStudents, sub: `${analytics.totalClasses} classes` },
            { label: 'Marks Recorded', value: analytics.totalMarksRecorded, sub: `${analytics.completionPct}% coverage` },
            { label: 'Pass Rate', value: `${analytics.passPct}%`, sub: `${analytics.passCount} Pass · ${analytics.failCount} Fail` },
            { label: 'Pending Review', value: analytics.pendingVerification, sub: `${analytics.pendingSubmissions} Draft/Open` },
            { label: 'Approved / Published', value: `${analytics.approvedSheets} / ${analytics.publishedSheets}`, sub: `${analytics.totalAssessments} assessments` },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl border border-[#E5D7C3] bg-white p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">{kpi.label}</div>
              <div className="mt-1 font-display text-xl font-extrabold text-[#142B46]">
                {kpi.value}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Toppers + Grade Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-xl border border-[#E5D7C3] bg-white p-4">
            <h3 className="font-display text-sm font-bold text-[#142B46] mb-2">
              Topper Leaderboard (Weighted % vs Raw %)
            </h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1.5 text-left">#</th>
                  <th className="py-1.5 text-left">Student</th>
                  <th className="py-1.5 text-left">Class</th>
                  <th className="py-1.5 text-right">Raw %</th>
                  <th className="py-1.5 text-right">Weighted %</th>
                  <th className="py-1.5 text-center">Grade</th>
                </tr>
              </thead>
              <tbody>
                {analytics.toppers.map((t, idx) => (
                  <tr key={t.studentId} className="border-b border-slate-100">
                    <td className="py-1.5 font-mono font-bold text-[#9A6E1C]">{idx + 1}</td>
                    <td className="py-1.5 font-semibold text-[#142B46]">{t.studentName}</td>
                    <td className="py-1.5 text-slate-600">{t.classSection}</td>
                    <td className="py-1.5 text-right font-mono text-slate-500">{t.rawPct}%</td>
                    <td className="py-1.5 text-right font-mono font-bold text-emerald-700">
                      {t.weightedPct}%
                    </td>
                    <td className="py-1.5 text-center font-extrabold text-[#142B46]">{t.grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#E5D7C3] bg-white p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#142B46]">
              Grade Distribution &amp; Subject Difficulty
            </h3>
            <div className="space-y-1.5">
              {analytics.gradeDistribution.map((g) => (
                <div key={g.grade} className="flex items-center gap-2 text-xs">
                  <span className="w-8 font-extrabold text-[#142B46]">{g.grade}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#142B46]"
                      style={{ width: `${g.pct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-mono text-slate-600">
                    {g.count} ({g.pct}%)
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 pt-2.5 space-y-1.5">
              <div className="text-xs font-bold text-slate-700">Subject Difficulty Pattern</div>
              {analytics.subjectDifficulty.slice(0, 6).map((s) => (
                <div key={s.subject} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#142B46]">{s.subject}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-600">Avg {s.avgPct}%</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        s.difficultyBand === 'High Mastery'
                          ? 'bg-emerald-100 text-emerald-800'
                          : s.difficultyBand === 'Balanced'
                            ? 'bg-blue-100 text-blue-800'
                            : s.difficultyBand === 'Challenging'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {s.difficultyBand}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Academic Intelligence */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-indigo-700" />
              <h3 className="font-display text-sm font-bold text-[#142B46]">
                AI Academic Intelligence &amp; Early Intervention Signals
              </h3>
            </div>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800">
              AI-Derived Trend Insights · Separate from Official Raw Marks
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-rose-200 bg-white p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-rose-700">
                <TrendingDown className="h-3.5 w-3.5" />
                Performance Deterioration Alerts ({analytics.aiInsights.deterioratingStudents.length})
              </div>
              {analytics.aiInsights.deterioratingStudents.length === 0 ? (
                <p className="text-slate-500">No sharp negative trends detected.</p>
              ) : (
                analytics.aiInsights.deterioratingStudents.slice(0, 5).map((st) => (
                  <div key={st.studentId} className="border-b border-slate-100 pb-1">
                    <div className="font-semibold text-[#142B46]">
                      {st.studentName} ({st.classSection}) ·{' '}
                      <span className="text-rose-600 font-mono">{st.deltaPct}%</span>
                    </div>
                    <div className="text-[10px] text-slate-500">{st.recommendation}</div>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-lg border border-amber-200 bg-white p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                Remedial Teaching Candidates ({analytics.aiInsights.remedialCandidates.length})
              </div>
              {analytics.aiInsights.remedialCandidates.length === 0 ? (
                <p className="text-slate-500">All evaluated students above 55%.</p>
              ) : (
                analytics.aiInsights.remedialCandidates.slice(0, 5).map((st) => (
                  <div key={st.studentId} className="border-b border-slate-100 pb-1">
                    <div className="font-semibold text-[#142B46]">
                      {st.studentName} ({st.classSection}) · {st.weightedPct}%
                    </div>
                    <div className="text-[10px] text-amber-700">
                      Focus: {st.weakSubjects.join(', ') || 'Overall Foundation'}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-lg border border-emerald-200 bg-white p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                <TrendingUp className="h-3.5 w-3.5" />
                Consistent Improvers &amp; Advanced Learners
              </div>
              {analytics.aiInsights.advancedLearners.slice(0, 5).map((st) => (
                <div key={st.studentId} className="flex items-center justify-between border-b border-slate-100 pb-1">
                  <span className="font-semibold text-[#142B46]">
                    {st.studentName} ({st.classSection})
                  </span>
                  <span className="font-mono font-bold text-emerald-700">{st.weightedPct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Post-Approval Edit Audit Log */}
        {masterState.changeLogs.length > 0 && (
          <div className="rounded-xl border border-[#E5D7C3] bg-white p-4">
            <h3 className="font-display text-sm font-bold text-[#142B46] mb-2">
              Marks Change Audit Trail (Previous vs. New Value)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 text-left">When</th>
                    <th className="py-1.5 text-left">Student</th>
                    <th className="py-1.5 text-left">Assessment · Subject</th>
                    <th className="py-1.5 text-center">Previous</th>
                    <th className="py-1.5 text-center">New</th>
                    <th className="py-1.5 text-left">Changed By</th>
                    <th className="py-1.5 text-left">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {masterState.changeLogs.slice(0, 20).map((log) => (
                    <tr key={log.id} className="border-b border-slate-100">
                      <td className="py-1.5 font-mono text-[11px] text-slate-500">
                        {log.changedAt.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td className="py-1.5 font-semibold text-[#142B46]">{log.studentName}</td>
                      <td className="py-1.5">
                        {log.assessmentName} · {log.subject}
                      </td>
                      <td className="py-1.5 text-center font-mono text-rose-600 line-through">
                        {log.previousValue}
                      </td>
                      <td className="py-1.5 text-center font-mono font-bold text-emerald-700">
                        {log.newValue}
                      </td>
                      <td className="py-1.5">{log.changedBy}</td>
                      <td className="py-1.5 text-slate-600">{log.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== RENDER MODE 3: ASSESSMENT & WEIGHTAGE SCHEME STUDIO ====================
  const weightSum = Object.values(schemeDraft.weights).reduce((s, n) => s + Number(n || 0), 0);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Configurable Assessment Definitions */}
      <div className="lg:col-span-7 rounded-xl border border-[#E5D7C3] bg-white p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-[#142B46]">
              Configurable Assessment Definitions ({selectedSession})
            </h3>
            <p className="text-xs text-slate-500">
              Add unlimited CTs, UTs, Semesters, Annual, Internal Assessments, or Custom Exams.
            </p>
          </div>
        </div>

        {isManagement && (
          <form
            onSubmit={handleCreateAssessment}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-lg border border-slate-200 bg-[#FAF4EC] p-3 text-xs"
          >
            <select
              value={newAsmt.category}
              onChange={(e) =>
                setNewAsmt((p) => ({ ...p, category: e.target.value as MarksMasterCategory }))
              }
              className="rounded border border-slate-300 bg-white px-2 py-1.5 font-semibold"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newAsmt.name}
              onChange={(e) => setNewAsmt((p) => ({ ...p, name: e.target.value }))}
              placeholder="Assessment Name (e.g. CT 3)"
              className="col-span-2 rounded border border-slate-300 bg-white px-2 py-1.5"
            />
            <input
              type="text"
              value={newAsmt.code}
              onChange={(e) => setNewAsmt((p) => ({ ...p, code: e.target.value }))}
              placeholder="Code (e.g. CT-3)"
              className="rounded border border-slate-300 bg-white px-2 py-1.5 font-mono"
            />
            <input
              type="number"
              min={1}
              max={1000}
              value={newAsmt.maxMarks}
              onChange={(e) => setNewAsmt((p) => ({ ...p, maxMarks: Number(e.target.value) }))}
              placeholder="Max Marks"
              className="rounded border border-slate-300 bg-white px-2 py-1.5 font-mono"
            />
            <input
              type="number"
              min={0}
              value={newAsmt.passingMarks}
              onChange={(e) => setNewAsmt((p) => ({ ...p, passingMarks: Number(e.target.value) }))}
              placeholder="Pass Marks"
              className="rounded border border-slate-300 bg-white px-2 py-1.5 font-mono"
            />
            <input
              type="date"
              value={newAsmt.examDate}
              onChange={(e) => setNewAsmt((p) => ({ ...p, examDate: e.target.value }))}
              className="rounded border border-slate-300 bg-white px-2 py-1.5"
            />
            <button
              type="submit"
              disabled={savingAsmt}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 font-semibold text-white hover:bg-[#1D3A5C] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Exam
            </button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 text-left">Category</th>
                <th className="py-1.5 text-left">Code</th>
                <th className="py-1.5 text-left">Assessment Name</th>
                <th className="py-1.5 text-center">Max / Pass</th>
                <th className="py-1.5 text-center">Date</th>
              </tr>
            </thead>
            <tbody>
              {sessionAssessments.map((a) => (
                <tr key={a.id} className="border-b border-slate-100">
                  <td className="py-1.5 font-bold text-[#9A6E1C]">{a.category}</td>
                  <td className="py-1.5 font-mono font-semibold">{a.code}</td>
                  <td className="py-1.5 font-semibold text-[#142B46]">{a.name}</td>
                  <td className="py-1.5 text-center font-mono">
                    {a.maxMarks} / {a.passingMarks}
                  </td>
                  <td className="py-1.5 text-center font-mono text-slate-500">{a.examDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: Configurable Examination Weightage Scheme */}
      <div className="lg:col-span-5 rounded-xl border border-[#E5D7C3] bg-white p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-[#142B46]" />
          <div>
            <h3 className="font-display text-sm font-bold text-[#142B46]">
              Examination Weightage Scheme
            </h3>
            <p className="text-[11px] text-slate-500">
              Raw marks are never overwritten; weighted totals are calculated dynamically from this scheme.
            </p>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <label className="block">
            <span className="font-semibold text-slate-700">Scheme Name</span>
            <input
              type="text"
              disabled={!isApprover}
              value={schemeDraft.name}
              onChange={(e) => setSchemeDraft((p) => ({ ...p, name: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => (
              <label key={cat} className="rounded-lg border border-slate-200 bg-[#FAF8F4] p-2">
                <span className="text-[11px] font-bold text-[#142B46]">{cat} Weight (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  disabled={!isApprover}
                  value={schemeDraft.weights[cat]}
                  onChange={(e) =>
                    setSchemeDraft((p) => ({
                      ...p,
                      weights: { ...p.weights, [cat]: Number(e.target.value) || 0 },
                    }))
                  }
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs font-bold"
                />
              </label>
            ))}
          </div>

          <div
            className={`rounded-lg px-3 py-2 text-xs font-bold flex items-center justify-between ${
              weightSum === 100
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            <span>Configured Weightage Sum:</span>
            <span className="font-mono">{weightSum}%</span>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-600">
            <strong>Formula Preview:</strong> Weighted % = Σ(Category Raw % × Category Weight) ÷ Active Weight Sum.
            {schemeDraft.approvedBy && (
              <div className="mt-1 text-emerald-700 font-semibold">
                Approved by {schemeDraft.approvedBy} ({schemeDraft.approvedAt?.slice(0, 10)})
              </div>
            )}
          </div>

          {isApprover && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={savingScheme}
                onClick={() => handleSaveScheme(false)}
                className="flex-1 rounded-lg border border-[#142B46] px-3 py-1.5 text-xs font-semibold text-[#142B46] hover:bg-slate-50 cursor-pointer"
              >
                Save Draft Scheme
              </button>
              <button
                type="button"
                disabled={savingScheme}
                onClick={() => handleSaveScheme(true)}
                className="flex-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D3A5C] cursor-pointer"
              >
                Save &amp; Approve Formula
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== MULTI-FORMAT REPORT CARD VIEW (CT / UT / SEM 1 / SEM 2 / ANNUAL / CONSOLIDATED) ====================
export const FormatSpecificReportCardView: React.FC<{
  data: WorkspaceData;
  student: StudentRecord;
  format: ReportCardFormatType;
}> = ({ data, student, format }) => {
  const masterState: MarksMasterState = data.marksMaster || {
    assessments: [],
    schemes: [],
    sheets: [],
    changeLogs: [],
  };
  const session = data.activeSchool.session || '2026-27';
  const isFamily = data.user.role === 'parent' || data.user.role === 'student';

  const formatLabels: Record<ReportCardFormatType, string> = {
    ct: 'Class Test (CT) Performance Report',
    ut: 'Unit Test (UT) Performance Report',
    semester_1: 'Semester 1 / Half-Yearly Report Card',
    semester_2: 'Semester 2 Report Card',
    annual: 'Annual Examination Report Card',
    consolidated_annual: 'Consolidated Weighted Annual Report Card',
  };

  const filteredMarks = useMemo(() => {
    return data.examMarks.filter((m) => {
      if (m.studentId !== student.id) return false;
      if (isFamily && m.publicationStatus === 'Unpublished') return false;
      const cat = inferMasterCategory(m);
      const name = `${m.examName} ${m.term || ''}`.toLowerCase();
      if (format === 'ct') return cat === 'CT';
      if (format === 'ut') return cat === 'UT';
      if (format === 'semester_1') {
        return cat === 'Semester' && (name.includes('1') || name.includes('half'));
      }
      if (format === 'semester_2') {
        return cat === 'Semester' && name.includes('2');
      }
      if (format === 'annual') return cat === 'Annual' || cat === 'Internal';
      return true;
    });
  }, [data.examMarks, student.id, format, isFamily]);

  const weightedResult = useMemo(
    () =>
      computeStudentMasterResult({
        student,
        examMarks: filteredMarks,
        schemes: masterState.schemes,
        academicSession: session,
        publishedOnly: isFamily,
      }),
    [student, filteredMarks, masterState.schemes, session, isFamily],
  );

  return (
    <div className="mx-auto max-w-[900px] rounded-xl border-2 border-[#142B46] bg-white p-6 shadow-md space-y-4">
      <div className="flex items-center justify-between border-b-2 border-[#C8A04A] pb-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#142B46] uppercase">
            {data.activeSchool.name}
          </h2>
          <p className="text-xs font-bold text-[#9A6E1C] uppercase tracking-wider">
            {formatLabels[format]} · Session {session}
          </p>
        </div>
        <div className="text-right text-xs">
          <div className="font-bold text-[#142B46]">{student.name}</div>
          <div className="text-slate-600">
            Class {student.classSection} · Roll {student.rollNo} · Adm {student.admissionNo}
          </div>
          <div className="text-slate-500">Attendance: {Math.round(student.attendancePct || 0)}%</div>
        </div>
      </div>

      {weightedResult.subjects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
          No published assessment records found for <strong>{formatLabels[format]}</strong> yet.
        </div>
      ) : (
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#142B46] text-white">
              <th className="border border-slate-300 px-3 py-2 text-left">Subject</th>
              <th className="border border-slate-300 px-2 py-2 text-center">Raw Obtained / Max</th>
              <th className="border border-slate-300 px-2 py-2 text-center">Raw %</th>
              {format === 'consolidated_annual' && (
                <th className="border border-slate-300 px-2 py-2 text-center">Weighted %</th>
              )}
              <th className="border border-slate-300 px-2 py-2 text-center">Grade</th>
              <th className="border border-slate-300 px-2 py-2 text-center">Result</th>
            </tr>
          </thead>
          <tbody>
            {weightedResult.subjects.map((sub) => (
              <tr key={sub.subject} className="even:bg-slate-50">
                <td className="border border-slate-300 px-3 py-1.5 font-bold text-[#142B46]">
                  {sub.subject}
                  <div className="text-[10px] font-normal text-slate-500">
                    {sub.marks
                      .map((m) => `${m.examName}: ${formatMarkDisplay(m)}/${m.maxMarks}`)
                      .join(' · ')}
                  </div>
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                  {sub.rawTotalObtained} / {sub.rawTotalMax}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">
                  {sub.rawOverallPct !== null ? `${sub.rawOverallPct}%` : '—'}
                </td>
                {format === 'consolidated_annual' && (
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-bold text-[#142B46]">
                    {sub.weightedOverallPct !== null ? `${sub.weightedOverallPct}%` : '—'}
                  </td>
                )}
                <td className="border border-slate-300 px-2 py-1.5 text-center font-extrabold">
                  {sub.grade?.grade || '—'}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center font-bold">
                  {sub.resultStatus}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#FAF4EC] border border-[#E5D7C3] px-4 py-2.5 text-xs">
        <div>
          <strong>Scheme:</strong> {weightedResult.scheme.name}
        </div>
        <div className="flex items-center gap-4 font-bold text-[#142B46]">
          <span>Raw: {weightedResult.rawGrandPct ?? '—'}%</span>
          {format === 'consolidated_annual' && (
            <span>Weighted: {weightedResult.weightedGrandPct ?? '—'}%</span>
          )}
          <span>Grade: {weightedResult.overallGrade?.grade ?? '—'}</span>
          <span
            className={
              weightedResult.overallResult === 'Pass' ? 'text-emerald-700' : 'text-rose-700'
            }
          >
            Result: {weightedResult.overallResult}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 pt-8 text-center text-[11px] font-bold text-slate-600">
        <div className="border-t border-slate-400 pt-1">Class Teacher Signature</div>
        <div className="border-t border-slate-400 pt-1">Examination Controller</div>
        <div className="border-t border-slate-400 pt-1">Principal Signature &amp; Seal</div>
      </div>
    </div>
  );
};
