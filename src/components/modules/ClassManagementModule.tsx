import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Award,
  BookOpen,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  Grid3x3,
  HeartHandshake,
  IndianRupee,
  LayoutGrid,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  StudentRecord,
  StudentTransferApprovalRequest,
  StudentTransferType,
  TimetableSlot,
} from '../../types';
import type { WorkspaceData, WorkspaceTab } from '../../types/workspace';
import { apiRequest } from '../../utils/api';
import { StudentTransferModal } from '../StudentTransferModal';

interface ClassManagementModuleProps {
  data: WorkspaceData;
  token: string;
  onRefresh: () => Promise<void>;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onOpenStudent: (studentId: string) => void;
}

type ClassSubTab = 'roster' | 'teachers' | 'timetable' | 'attendance' | 'academics' | 'fees';

const DAYS_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const INR = new Intl.NumberFormat('en-IN');

function formatInr(n: number): string {
  return `₹${INR.format(Math.round(n || 0))}`;
}

function classSortKey(cls: string): [number, string] {
  const c = cls.trim();
  if (/^bridge/i.test(c)) return [99, c.toLowerCase()];
  if (/^nursery/i.test(c)) return [-3, c];
  if (/^lkg/i.test(c)) return [-2, c];
  if (/^ukg/i.test(c)) return [-1, c];
  const m = c.match(/^(\d{1,2})/);
  if (m) return [Number(m[1]), c];
  return [50, c.toLowerCase()];
}

export const ClassManagementModule: React.FC<ClassManagementModuleProps> = ({
  data,
  token,
  onRefresh,
  onNavigateTab,
  onOpenStudent,
}) => {
  const isTopManagement = ['super_admin', 'school_admin', 'principal'].includes(data.user.role);
  const canManageTransfers = ['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher'].includes(
    data.user.role,
  );

  const [customClasses, setCustomClasses] = useState<string[]>([]);
  const [showNewClassInput, setShowNewClassInput] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [classSearch, setClassSearch] = useState('');
  const [rosterSearch, setRosterSearch] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<ClassSubTab>('roster');

  // Direct Add Student into Any Class state
  const [showAddStudentForm, setShowAddStudentForm] = useState(false);
  const [qaName, setQaName] = useState('');
  const [qaRollNo, setQaRollNo] = useState('');
  const [qaGuardianName, setQaGuardianName] = useState('');
  const [qaGuardianPhone, setQaGuardianPhone] = useState('');
  const [qaAnnualFee, setQaAnnualFee] = useState(36000);
  const [qaBusy, setQaBusy] = useState(false);

  // Pending Top-Management Shift Approvals
  const [pendingRequests, setPendingRequests] = useState<StudentTransferApprovalRequest[]>([]);
  const [approvingKey, setApprovingKey] = useState<string | null>(null);

  const loadPendingRequests = useCallback(async () => {
    try {
      const res = await apiRequest<{ requests: StudentTransferApprovalRequest[] }>(
        '/api/student-transfers/pending',
        { method: 'GET' },
        token,
      );
      setPendingRequests(res.requests || []);
    } catch {
      // Ignore if role cannot access
    }
  }, [token]);

  useEffect(() => {
    void loadPendingRequests();
  }, [loadPendingRequests]);

  // Single student transfer modal
  const [transferStudent, setTransferStudent] = useState<StudentRecord | null>(null);

  // Bulk student transfer state
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [bulkTargetClass, setBulkTargetClass] = useState('');
  const [bulkType, setBulkType] = useState<StudentTransferType>('section_shift');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Derive all classes across students, timetable, and custom-created classes
  const allClasses = useMemo(() => {
    const set = new Set<string>();
    (data.students || []).forEach((s) => {
      if (s.classSection?.trim()) set.add(s.classSection.trim());
    });
    (data.timetable || []).forEach((t) => {
      if (t.classSection?.trim()) set.add(t.classSection.trim());
    });
    customClasses.forEach((c) => set.add(c));
    return Array.from(set).sort((a, b) => {
      const [na, sa] = classSortKey(a);
      const [nb, sb] = classSortKey(b);
      return na - nb || sa.localeCompare(sb);
    });
  }, [data.students, data.timetable, customClasses]);

  const [selectedClass, setSelectedClass] = useState<string>(() => allClasses[0] || '10-A');

  const activeClass = allClasses.includes(selectedClass) ? selectedClass : allClasses[0] || '';

  // Map fee accounts by studentId for fast lookup
  const feeAccountByStudent = useMemo(() => {
    const m = new Map<string, NonNullable<WorkspaceData['feeAccounts']>[number]>();
    for (const acc of data.feeAccounts || []) {
      if (acc.studentId) m.set(acc.studentId, acc);
    }
    return m;
  }, [data.feeAccounts]);

  // Per-class summary stats for the Class Switcher Rail & KPI header
  const classSummaries = useMemo(() => {
    const users = data.schoolUsers || [];
    const timetable = data.timetable || [];
    return allClasses.map((cls) => {
      const students = (data.students || []).filter((s) => s.classSection === cls);
      const avgAtt =
        students.length > 0
          ? Math.round(students.reduce((sum, s) => sum + (s.attendancePct || 0), 0) / students.length)
          : 0;
      const totalDue = students.reduce((sum, s) => {
        const acc = feeAccountByStudent.get(s.id);
        return sum + (acc?.balanceFeesInr ?? s.feeBalanceInr ?? 0);
      }, 0);
      const defaulters = students.filter((s) => {
        const acc = feeAccountByStudent.get(s.id);
        return (acc?.balanceFeesInr ?? s.feeBalanceInr ?? 0) > 0;
      }).length;

      // Find assigned Class Teacher / Mother Teacher
      const assignedTeacher = users.find(
        (u) =>
          u.role === 'teacher' &&
          (u.classTeacherOf?.toLowerCase() === cls.toLowerCase() ||
            (u.teacherCadre === 'Mother Teacher' &&
              u.classTeacherOf?.toLowerCase().includes(cls.toLowerCase()))),
      );
      const classSlots = timetable.filter((t) => t.classSection === cls);
      const primaryRoom = classSlots.find((s) => s.room)?.room || `Room ${cls}`;

      return {
        className: cls,
        studentCount: students.length,
        avgAttendance: avgAtt,
        totalDueInr: totalDue,
        defaulters,
        classTeacher: assignedTeacher?.name || classSlots[0]?.teacherName || 'Unassigned',
        teacherCadre: assignedTeacher?.teacherCadre,
        primaryRoom,
        weeklyPeriods: classSlots.length,
        isBridge: /bridge/i.test(cls),
      };
    });
  }, [allClasses, data.students, data.schoolUsers, data.timetable, feeAccountByStudent]);

  const filteredClassSummaries = useMemo(() => {
    const q = classSearch.trim().toLowerCase();
    if (!q) return classSummaries;
    return classSummaries.filter(
      (c) =>
        c.className.toLowerCase().includes(q) ||
        c.classTeacher.toLowerCase().includes(q) ||
        c.primaryRoom.toLowerCase().includes(q),
    );
  }, [classSummaries, classSearch]);

  const activeSummary = useMemo(
    () => classSummaries.find((c) => c.className === activeClass),
    [classSummaries, activeClass],
  );

  // Selected class scoped collections
  const classStudents = useMemo(
    () =>
      (data.students || [])
        .filter((s) => s.classSection === activeClass)
        .sort((a, b) => a.rollNo.localeCompare(b.rollNo) || a.name.localeCompare(b.name)),
    [data.students, activeClass],
  );

  const filteredRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return classStudents;
    return classStudents.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q) ||
        s.guardianPhone.toLowerCase().includes(q),
    );
  }, [classStudents, rosterSearch]);

  const classTimetable = useMemo(
    () => (data.timetable || []).filter((t) => t.classSection === activeClass),
    [data.timetable, activeClass],
  );

  const classSubjectTeachers = useMemo(() => {
    const map = new Map<
      string,
      { teacherName: string; subjects: Set<string>; rooms: Set<string>; periods: number; cadre?: string }
    >();
    const userByName = new Map(
      (data.schoolUsers || []).map((u) => [u.name.trim().toLowerCase(), u]),
    );
    for (const slot of classTimetable) {
      const k = slot.teacherName.trim().toLowerCase();
      const cur = map.get(k) || {
        teacherName: slot.teacherName,
        subjects: new Set<string>(),
        rooms: new Set<string>(),
        periods: 0,
        cadre: userByName.get(k)?.teacherCadre,
      };
      cur.subjects.add(slot.subject);
      if (slot.room) cur.rooms.add(slot.room);
      cur.periods += 1;
      map.set(k, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.periods - a.periods);
  }, [classTimetable, data.schoolUsers]);

  const classNotebookEntries = useMemo(() => {
    const ids = new Set(classStudents.map((s) => s.id));
    return (data.notebookEntries || [])
      .filter((n) => ids.has(n.studentId))
      .slice(0, 25);
  }, [data.notebookEntries, classStudents]);

  const classExamMarks = useMemo(() => {
    const ids = new Set(classStudents.map((s) => s.id));
    return (data.examMarks || []).filter((m) => ids.has(m.studentId));
  }, [data.examMarks, classStudents]);

  const classFeeCommitments = useMemo(() => {
    const ids = new Set(classStudents.map((s) => s.id));
    return (data.feeReminders || []).filter(
      (r) =>
        r.className === activeClass ||
        (r.studentIds || []).some((sid) => ids.has(sid)),
    );
  }, [data.feeReminders, classStudents, activeClass]);

  // Global KPIs
  const totalStudents = (data.students || []).length;
  const avgSchoolAttendance =
    totalStudents > 0
      ? Math.round(
          (data.students || []).reduce((s, st) => s + (st.attendancePct || 0), 0) / totalStudents,
        )
      : 0;
  const motherTeacherCount = (data.schoolUsers || []).filter(
    (u) => u.teacherCadre === 'Mother Teacher',
  ).length;
  const bridgeClassCount = classSummaries.filter((c) => c.isBridge).length;
  const totalSchoolFeeDue = classSummaries.reduce((sum, c) => sum + c.totalDueInr, 0);

  // Timetable grid helpers
  const periodNumbers = useMemo(() => {
    const set = new Set<number>([1, 2, 3, 4, 5, 6, 7, 8]);
    classTimetable.forEach((t) => set.add(t.period));
    return Array.from(set).sort((a, b) => a - b);
  }, [classTimetable]);

  const slotLookup = useMemo(() => {
    const m = new Map<string, TimetableSlot>();
    for (const s of classTimetable) {
      m.set(`${s.day}|${s.period}`, s);
    }
    return m;
  }, [classTimetable]);

  function handleCreateClass(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = newClassName.trim();
    if (!cleaned) return;
    if (!allClasses.includes(cleaned)) {
      setCustomClasses((prev) => [...prev, cleaned]);
    }
    setSelectedClass(cleaned);
    setNewClassName('');
    setShowNewClassInput(false);
    setFeedback({
      type: 'ok',
      text: `Opened class "${cleaned}". You can now shift or promote students into it from any class roster.`,
    });
  }

  function toggleStudentSelect(id: string) {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleQuickAddStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!qaName.trim() || !activeClass) return;
    setQaBusy(true);
    setFeedback(null);
    try {
      await apiRequest(
        '/api/students/quick-add',
        {
          method: 'POST',
          body: JSON.stringify({
            name: qaName.trim(),
            classSection: activeClass,
            rollNo: qaRollNo.trim() || undefined,
            guardianName: qaGuardianName.trim() || 'Parent / Guardian',
            guardianPhone: qaGuardianPhone.trim() || '+91-9800000000',
            totalFeeAnnualInr: qaAnnualFee,
          }),
        },
        token,
      );
      setQaName('');
      setQaRollNo('');
      setQaGuardianName('');
      setQaGuardianPhone('');
      setShowAddStudentForm(false);
      await onRefresh();
      setFeedback({
        type: 'ok',
        text: `Added student "${qaName.trim()}" directly into Class ${activeClass}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to add student.',
      });
    } finally {
      setQaBusy(false);
    }
  }

  async function handleBulkTransfer() {
    if (selectedStudentIds.length === 0 || !bulkTargetClass.trim()) return;
    setBulkBusy(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{
        pendingApproval: boolean;
        executedCount?: number;
        queuedCount?: number;
      }>(
        '/api/student-transfers/request-batch',
        {
          method: 'POST',
          body: JSON.stringify({
            studentIds: selectedStudentIds,
            transferType: bulkType,
            targetClassSection: bulkTargetClass.trim(),
            reason: `Class Management batch ${bulkType.replace(/_/g, ' ')}`,
            executeImmediatelyIfTopMgmt: isTopManagement,
          }),
        },
        token,
      );
      setSelectedStudentIds([]);
      await Promise.all([onRefresh(), loadPendingRequests()]);
      setFeedback({
        type: 'ok',
        text: res.pendingApproval
          ? `Submitted ${res.queuedCount || 0} student(s) for Top-Management approval (Class ${activeClass} → ${bulkTargetClass.trim()}). Top Management can approve the whole class in one click.`
          : `Top Management approved & moved ${res.executedCount || 0} student(s) to Class ${bulkTargetClass.trim()}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Bulk shift failed.',
      });
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleApprovePending(params: { fromClassSection?: string; requestId?: string }) {
    const key = params.requestId || params.fromClassSection || 'ALL';
    setApprovingKey(key);
    setFeedback(null);
    try {
      const res = await apiRequest<{ approvedCount: number }>(
        '/api/student-transfers/approve-class',
        {
          method: 'POST',
          body: JSON.stringify(params),
        },
        token,
      );
      await Promise.all([onRefresh(), loadPendingRequests()]);
      setFeedback({
        type: 'ok',
        text: `Approved & completed ${res.approvedCount} student shift(s) in one click.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Approval failed.',
      });
    } finally {
      setApprovingKey(null);
    }
  }

  async function handleRejectPending(params: { fromClassSection?: string; requestId?: string }) {
    try {
      await apiRequest(
        '/api/student-transfers/reject',
        {
          method: 'POST',
          body: JSON.stringify(params),
        },
        token,
      );
      await loadPendingRequests();
      setFeedback({ type: 'ok', text: 'Shift request rejected.' });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Rejection failed.',
      });
    }
  }

  const pendingByClass = useMemo(() => {
    const map = new Map<string, StudentTransferApprovalRequest[]>();
    for (const r of pendingRequests) {
      const arr = map.get(r.fromClassSection) || [];
      arr.push(r);
      map.set(r.fromClassSection, arr);
    }
    return Array.from(map.entries());
  }, [pendingRequests]);

  return (
    <div className="space-y-5" data-testid="class-management-module">
      {/* TOP HEADER */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#142B46] text-[#D6B66D]">
                <LayoutGrid className="h-4 w-4" />
              </span>
              <h1 className="text-lg font-extrabold text-slate-900">
                Integrated Class Management Hub
              </h1>
              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                {allClasses.length} Active Classes
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Manage every class end-to-end from one unified workspace — student rosters, section shifts &amp; promotions,
              Mother / Class Teachers, rooms, class timetable, attendance, notebooks, marks, seating &amp; fee dues.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canManageTransfers && (
              <button
                type="button"
                data-testid="class-mgmt-add-class-btn"
                onClick={() => setShowNewClassInput((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C]"
              >
                <Plus className="h-3.5 w-3.5" />
                New Section / Bridge Class
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTab('timetable_leave')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              Full Timetable &amp; Matrix
            </button>
          </div>
        </div>

        {/* Optional Quick-Create New Section / Bridge Class Bar */}
        {showNewClassInput && (
          <form
            onSubmit={handleCreateClass}
            className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 flex flex-wrap items-center gap-2 text-xs"
          >
            <input
              type="text"
              required
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Enter class/section (e.g. 6-C or Bridge Class - Foundational)"
              className="flex-1 min-w-[240px] rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900"
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Create &amp; Open Class
            </button>
            <button
              type="button"
              onClick={() => setShowNewClassInput(false)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Global KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Classes &amp; Bridge</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">
              {allClasses.length}{' '}
              {bridgeClassCount > 0 && (
                <span className="text-xs font-bold text-indigo-700">({bridgeClassCount} Bridge)</span>
              )}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Enrolled</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5">{totalStudents} Students</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Avg Attendance</p>
            <p className="text-lg font-extrabold text-emerald-900 mt-0.5">{avgSchoolAttendance}%</p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Mother Teachers</p>
            <p className="text-lg font-extrabold text-rose-900 mt-0.5">{motherTeacherCount} Full-Day</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Total Fee Dues</p>
            <p className="text-lg font-extrabold text-amber-950 mt-0.5">{formatInr(totalSchoolFeeDue)}</p>
          </div>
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
          <span className="flex items-center gap-2">
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* MAIN TWO-COLUMN INTEGRATED WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT RAIL (3 COLS): ALL CLASSES DIRECTORY */}
        <div className="xl:col-span-3 rounded-2xl border border-slate-200 bg-white p-3.5 space-y-3 shadow-xs">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={classSearch}
              onChange={(e) => setClassSearch(e.target.value)}
              placeholder="Filter class, teacher, room..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>

          <div className="space-y-1.5 max-h-[620px] overflow-y-auto pr-1">
            {filteredClassSummaries.map((cls) => {
              const isSelected = cls.className === activeClass;
              return (
                <button
                  key={cls.className}
                  type="button"
                  data-testid={`class-card-${cls.className}`}
                  onClick={() => {
                    setSelectedClass(cls.className);
                    setSelectedStudentIds([]);
                  }}
                  className={`w-full text-left rounded-xl border p-3 transition ${
                    isSelected
                      ? 'border-[#142B46] bg-[#142B46] text-white shadow-sm'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold flex items-center gap-1.5 truncate">
                      {cls.isBridge && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            isSelected ? 'bg-amber-400 text-[#142B46]' : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          BRIDGE
                        </span>
                      )}
                      Class {cls.className}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                        isSelected
                          ? 'bg-white/15 text-[#D6B66D]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {cls.studentCount} St.
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-[11px] truncate ${
                      isSelected ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {cls.classTeacher}
                    {cls.teacherCadre === 'Mother Teacher' ? ' · Mother Teacher' : ''}
                  </p>
                  <div
                    className={`mt-1.5 flex items-center justify-between text-[10px] ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    <span className="truncate">{cls.primaryRoom}</span>
                    <span className="font-semibold shrink-0">{cls.avgAttendance}% Att.</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANEL (9 COLS): SELECTED CLASS COMMAND CENTER */}
        <div className="xl:col-span-9 space-y-4">
          {/* Selected Class Banner + 6 Integrated Sub-Tabs */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Class {activeClass || '—'}
                  </h2>
                  {activeSummary?.teacherCadre === 'Mother Teacher' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 border border-rose-200 px-2.5 py-0.5 text-[10px] font-bold text-rose-800">
                      <HeartHandshake className="h-3 w-3" />
                      Mother Teacher Assigned
                    </span>
                  )}
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {activeSummary?.primaryRoom || 'Room —'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Class Teacher: <strong className="text-slate-800">{activeSummary?.classTeacher || 'Unassigned'}</strong>{' '}
                  · {classStudents.length} Students · {classTimetable.length} Scheduled Periods/wk ·{' '}
                  {activeSummary?.defaulters || 0} Fee Pending
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigateTab('seating_plan')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Grid3x3 className="h-3.5 w-3.5" />
                  Seating Plan
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('attendance_heatmap')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Mark Attendance
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('learning_portal')}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Class Learning Portal
                </button>
              </div>
            </div>

            {/* Integrated Sub-Tab Bar */}
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
              {(
                [
                  { id: 'roster', label: `Roster & Shifts (${classStudents.length})`, icon: Users },
                  { id: 'teachers', label: `Teachers & Room (${classSubjectTeachers.length})`, icon: UserCheck },
                  { id: 'timetable', label: `Timetable (${classTimetable.length}P)`, icon: CalendarClock },
                  { id: 'attendance', label: 'Attendance & Notebooks', icon: ClipboardCheck },
                  { id: 'academics', label: 'Marks & Academics', icon: Award },
                  { id: 'fees', label: 'Fees & Commitments', icon: IndianRupee },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`class-subtab-${tab.id}`}
                    onClick={() => setActiveSubTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-[#142B46] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SUB-TAB 1: ROSTER & STUDENT SHIFTS / BULK PROMOTION */}
          {activeSubTab === 'roster' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
              {/* Top-Management Pending Shift Approvals (One-Click Whole-Class Approval) */}
              {pendingRequests.length > 0 && (
                <div
                  className="rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 space-y-2.5"
                  data-testid="pending-shift-approvals-panel"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                      <ShieldCheck className="h-4 w-4 text-amber-700" />
                      <span>
                        Pending Class Shift Approvals ({pendingRequests.length} Student
                        {pendingRequests.length > 1 ? 's' : ''}) — Requires Top Management Permission
                      </span>
                    </div>
                    {isTopManagement && (
                      <button
                        type="button"
                        data-testid="approve-all-shifts-btn"
                        disabled={approvingKey !== null}
                        onClick={() => void handleApprovePending({})}
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        Approve All ({pendingRequests.length}) at Once
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {pendingByClass.map(([fromCls, items]) => (
                      <div
                        key={fromCls}
                        className="rounded-lg border border-amber-200 bg-white p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            Class {fromCls} → {items[0]?.toClassSection}{' '}
                            <span className="text-indigo-700">({items.length} student{items.length > 1 ? 's' : ''})</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Requested by {items[0]?.requestedBy} ·{' '}
                            {items.slice(0, 4).map((i) => i.studentName).join(', ')}
                            {items.length > 4 ? ` +${items.length - 4} more` : ''}
                          </p>
                        </div>
                        {isTopManagement ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              data-testid={`approve-whole-class-${fromCls}`}
                              disabled={approvingKey !== null}
                              onClick={() => void handleApprovePending({ fromClassSection: fromCls })}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              Approve Whole Class ({items.length})
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleRejectPending({ fromClassSection: fromCls })}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Awaiting Principal / School Admin Approval
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct Add Student into Selected Class Form */}
              {showAddStudentForm && (
                <form
                  onSubmit={handleQuickAddStudent}
                  data-testid="direct-add-student-form"
                  className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <UserPlus className="h-4 w-4" />
                      Add New Student Directly into Class {activeClass}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAddStudentForm(false)}
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-800"
                    >
                      Close
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                    <input
                      type="text"
                      required
                      value={qaName}
                      onChange={(e) => setQaName(e.target.value)}
                      placeholder="Student full name *"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={qaRollNo}
                      onChange={(e) => setQaRollNo(e.target.value)}
                      placeholder="Roll No (auto if blank)"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={qaGuardianName}
                      onChange={(e) => setQaGuardianName(e.target.value)}
                      placeholder="Father / Guardian name"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={qaGuardianPhone}
                      onChange={(e) => setQaGuardianPhone(e.target.value)}
                      placeholder="Parent mobile"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={qaAnnualFee}
                      onChange={(e) => setQaAnnualFee(Math.max(0, Number(e.target.value) || 0))}
                      placeholder="Annual fee (₹)"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={qaBusy}
                      data-testid="direct-add-student-submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {qaBusy ? 'Enrolling...' : `Enroll into Class ${activeClass}`}
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="search"
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    placeholder={`Search students in Class ${activeClass}...`}
                    className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs"
                  />
                </div>
                <button
                  type="button"
                  data-testid="open-direct-add-student-btn"
                  onClick={() => setShowAddStudentForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  + Add Student to Class {activeClass}
                </button>
                {canManageTransfers && classStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedStudentIds((prev) =>
                        prev.length === classStudents.length ? [] : classStudents.map((s) => s.id),
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {selectedStudentIds.length === classStudents.length
                      ? 'Clear Selection'
                      : `Select Whole Class (${classStudents.length})`}
                  </button>
                )}
              </div>

              {canManageTransfers && selectedStudentIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs">
                  <span className="font-bold text-indigo-900">
                    {selectedStudentIds.length} Selected
                  </span>
                  <select
                    value={bulkType}
                    onChange={(e) => setBulkType(e.target.value as StudentTransferType)}
                    className="rounded border border-indigo-300 bg-white px-2 py-1 text-[11px] font-semibold"
                  >
                    <option value="section_shift">Shift Section</option>
                    <option value="promote_next_class">Promote Class</option>
                    <option value="bridge_class">Move to Bridge Class</option>
                  </select>
                  <input
                    type="text"
                    list="class-mgmt-target-classes"
                    value={bulkTargetClass}
                    onChange={(e) => setBulkTargetClass(e.target.value)}
                    placeholder="Target class (e.g. 10-B)"
                    className="w-40 rounded border border-indigo-300 bg-white px-2 py-1 text-[11px] font-semibold"
                  />
                  <datalist id="class-mgmt-target-classes">
                    {allClasses.map((c) => (
                      <option key={c} value={c} />
                    ))}
                    <option value="Bridge Class (Foundational · Cl. 1–5)" />
                    <option value="Bridge Class (Middle · Cl. 6–8)" />
                    <option value="Bridge Class (Secondary · Cl. 9–10)" />
                  </datalist>
                  <button
                    type="button"
                    disabled={bulkBusy || !bulkTargetClass.trim()}
                    onClick={() => void handleBulkTransfer()}
                    className="rounded-lg bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {bulkBusy
                      ? 'Submitting...'
                      : isTopManagement
                        ? 'Approve & Move Whole Batch'
                        : 'Request Top-Management Approval'}
                  </button>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] text-slate-600">
                      {canManageTransfers && <th className="py-2.5 px-2 w-8" />}
                      <th className="py-2.5 px-2 font-bold">Roll</th>
                      <th className="py-2.5 px-2 font-bold">Student &amp; Guardian</th>
                      <th className="py-2.5 px-2 font-bold">Attendance</th>
                      <th className="py-2.5 px-2 font-bold">Learner Score</th>
                      <th className="py-2.5 px-2 font-bold text-right">Fee Balance</th>
                      <th className="py-2.5 px-2 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRoster.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500">
                          No students currently enrolled in Class {activeClass}. Use another class’s roster to shift or promote students here.
                        </td>
                      </tr>
                    ) : (
                      filteredRoster.map((st) => {
                        const acc = feeAccountByStudent.get(st.id);
                        const due = acc?.balanceFeesInr ?? st.feeBalanceInr ?? 0;
                        const score = data.studentBreakdowns?.[st.id]?.overallScore;
                        const checked = selectedStudentIds.includes(st.id);
                        return (
                          <tr key={st.id} className="hover:bg-slate-50/70">
                            {canManageTransfers && (
                              <td className="py-2 px-2">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleStudentSelect(st.id)}
                                  className="rounded border-slate-300"
                                />
                              </td>
                            )}
                            <td className="py-2 px-2 font-mono font-bold text-slate-600">
                              {st.rollNo}
                            </td>
                            <td className="py-2 px-2">
                              <button
                                type="button"
                                onClick={() => onOpenStudent(st.id)}
                                className="font-bold text-[#142B46] hover:underline text-left"
                              >
                                {st.name}
                              </button>
                              <p className="text-[11px] text-slate-500">
                                {st.guardianName} · {st.guardianPhone}
                              </p>
                            </td>
                            <td className="py-2 px-2">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                  (st.attendancePct || 0) >= 85
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : (st.attendancePct || 0) >= 75
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {st.attendancePct ?? 0}%
                              </span>
                            </td>
                            <td className="py-2 px-2 font-mono font-bold text-slate-700">
                              {score !== null && score !== undefined ? `${Math.round(score)}/100` : '—'}
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold">
                              <span className={due > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                                {due > 0 ? formatInr(due) : 'Paid'}
                              </span>
                            </td>
                            <td className="py-2 px-2 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {canManageTransfers && (
                                  <button
                                    type="button"
                                    onClick={() => setTransferStudent(st)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100"
                                  >
                                    <ArrowRightLeft className="h-3 w-3" />
                                    Shift / Promote
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onOpenStudent(st.id)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                  360°
                                  <ExternalLink className="h-3 w-3" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: CLASS TEACHER, MOTHER TEACHER & SUBJECT FACULTY */}
          {activeSubTab === 'teachers' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Faculty &amp; Classroom Allocation — Class {activeClass}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Mother Teachers, PRT/TGT/PGT subject teachers, assigned rooms, and weekly period counts.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('user_management')}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Manage Teacher Cadres
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('timetable_leave')}
                    className="rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
                  >
                    Edit Teacher–Class Matrix
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {classSubjectTeachers.length === 0 ? (
                  <p className="text-xs text-slate-500 col-span-full py-6 text-center">
                    No subject teachers mapped in timetable yet for Class {activeClass}. Open the Teacher–Class Matrix to assign teachers.
                  </p>
                ) : (
                  classSubjectTeachers.map((t) => (
                    <div
                      key={t.teacherName}
                      className={`rounded-xl border p-3.5 space-y-1.5 ${
                        t.cadre === 'Mother Teacher'
                          ? 'border-rose-200 bg-rose-50/40'
                          : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900">{t.teacherName}</span>
                        <span className="rounded-full bg-[#142B46] px-2 py-0.5 text-[10px] font-bold text-white">
                          {t.periods}P/wk
                        </span>
                      </div>
                      {t.cadre && (
                        <span className="inline-block rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                          {t.cadre}
                        </span>
                      )}
                      <p className="text-[11px] font-semibold text-slate-700">
                        Subjects: {Array.from(t.subjects).join(', ')}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Rooms: {Array.from(t.rooms).join(', ') || activeSummary?.primaryRoom}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: CLASS TIMETABLE GRID */}
          {activeSubTab === 'timetable' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Weekly Timetable — Class {activeClass}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Live Mon–Sat schedule with teacher and room badges.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('timetable_leave')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Edit in Full Timetable Suite
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                      <th className="py-2 px-2.5 font-bold w-16">Period</th>
                      {DAYS_ORDER.map((d) => (
                        <th key={d} className="py-2 px-2 font-bold">
                          {d}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {periodNumbers.map((p) => (
                      <tr key={p}>
                        <td className="py-2 px-2.5 font-mono font-bold text-slate-600 bg-slate-50/50">
                          P{p}
                        </td>
                        {DAYS_ORDER.map((d) => {
                          const slot = slotLookup.get(`${d}|${p}`);
                          return (
                            <td key={d} className="py-1.5 px-1.5 align-top">
                              {slot ? (
                                <div className="rounded-lg border border-slate-200 bg-blue-50/40 p-2 space-y-0.5">
                                  <p className="text-[11px] font-bold text-slate-900 leading-tight">
                                    {slot.subject}
                                  </p>
                                  <p className="text-[10px] text-slate-600 truncate">
                                    {slot.teacherName}
                                  </p>
                                  {slot.room && (
                                    <span className="inline-block rounded bg-white border border-slate-200 px-1.5 py-0.2 text-[9px] font-semibold text-slate-600">
                                      {slot.room}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[10px] text-slate-300">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUB-TAB 4: ATTENDANCE & NOTEBOOK PULSE */}
          {activeSubTab === 'attendance' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Attendance &amp; Notebook Pulse — Class {activeClass}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Quick class-level view of attendance risk and recent notebook / homework checks.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('attendance_heatmap')}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    Open Attendance Register
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('notebook')}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open Notebook Check
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Students Below 80% Attendance
                  </p>
                  {classStudents.filter((s) => (s.attendancePct || 0) < 80).length === 0 ? (
                    <p className="text-xs text-emerald-700 font-semibold py-3">
                      All students in Class {activeClass} are ≥ 80% attendance.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {classStudents
                        .filter((s) => (s.attendancePct || 0) < 80)
                        .map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center justify-between rounded-lg bg-rose-50 px-3 py-2 text-xs"
                          >
                            <span className="font-bold text-rose-900">{s.name}</span>
                            <span className="font-mono font-bold text-rose-700">
                              {s.attendancePct}%
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Recent Notebook Checks ({classNotebookEntries.length})
                  </p>
                  {classNotebookEntries.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3">
                      No notebook entries recorded yet for Class {activeClass}.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {classNotebookEntries.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
                        >
                          <div className="truncate">
                            <span className="font-bold text-slate-800">{n.subject}</span>
                            <span className="text-slate-500"> · {n.chapter}</span>
                          </div>
                          <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 shrink-0">
                            {n.workQuality || (n.checked ? 'Checked' : 'Pending')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 5: MARKS, ACADEMICS & SEATING */}
          {activeSubTab === 'academics' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Academics, Marks &amp; Seating — Class {activeClass}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {classExamMarks.length} exam mark records captured across {classStudents.length} students.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    title: 'Marks & Report Cards',
                    desc: 'Enter UT / Term marks & generate holistic report cards',
                    tab: 'marks_report_card' as WorkspaceTab,
                    icon: Award,
                  },
                  {
                    title: 'Visual Seating Plan',
                    desc: 'Arrange benches, buddy pairs & exam seating for this class',
                    tab: 'seating_plan' as WorkspaceTab,
                    icon: Grid3x3,
                  },
                  {
                    title: 'Academics & Lesson Plans',
                    desc: 'Syllabus progress, chapters & teacher lesson plans',
                    tab: 'academics' as WorkspaceTab,
                    icon: GraduationCap,
                  },
                  {
                    title: 'Class Learning Portal',
                    desc: 'NCERT chapters, interactive lessons & practice quests',
                    tab: 'learning_portal' as WorkspaceTab,
                    icon: BookOpenCheck,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.tab}
                      type="button"
                      onClick={() => onNavigateTab(card.tab)}
                      className="text-left rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 hover:border-[#142B46] hover:bg-white transition space-y-1.5"
                    >
                      <Icon className="h-4 w-4 text-[#142B46]" />
                      <p className="text-xs font-extrabold text-slate-900">{card.title}</p>
                      <p className="text-[11px] text-slate-500">{card.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 6: CLASS FEES & EXPECTED COMMITMENTS */}
          {activeSubTab === 'fees' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Fee Dues &amp; Expected Commitments — Class {activeClass}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Total Pending: <strong className="text-rose-700">{formatInr(activeSummary?.totalDueInr || 0)}</strong> ·{' '}
                    {classFeeCommitments.length} Active Expected Fee Commitment(s)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('finance')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  Open Expected Fees &amp; Finance
                </button>
              </div>

              {classFeeCommitments.length > 0 && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-1.5">
                  <p className="text-[11px] font-bold text-indigo-900">
                    Scheduled Expected Fee Commitments (Synced to School Calendar)
                  </p>
                  {classFeeCommitments.slice(0, 6).map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-indigo-100 px-3 py-1.5 text-xs"
                    >
                      <span className="font-bold text-slate-900">{c.payerLabel}</span>
                      <span className="text-slate-600">Due {c.dueDate}</span>
                      <span className="font-mono font-bold text-indigo-800">
                        {formatInr(c.expectedAmountInr)} ({c.status})
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                      <th className="py-2 px-2 font-bold">Student</th>
                      <th className="py-2 px-2 font-bold">Guardian &amp; Contact</th>
                      <th className="py-2 px-2 font-bold text-right">Pending Due</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classStudents.map((st) => {
                      const acc = feeAccountByStudent.get(st.id);
                      const due = acc?.balanceFeesInr ?? st.feeBalanceInr ?? 0;
                      return (
                        <tr key={st.id}>
                          <td className="py-2 px-2 font-bold text-slate-900">{st.name}</td>
                          <td className="py-2 px-2 text-slate-600">
                            {st.guardianName} · {st.guardianPhone}
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-bold">
                            <span className={due > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                              {due > 0 ? formatInr(due) : 'Paid'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Single Student Transfer / Promotion / Bridge Modal */}
      {transferStudent && (
        <StudentTransferModal
          isOpen={Boolean(transferStudent)}
          onClose={() => setTransferStudent(null)}
          student={transferStudent}
          existingClasses={allClasses}
          token={token}
          onTransferred={async () => {
            await Promise.all([onRefresh(), loadPendingRequests()]);
            setTransferStudent(null);
            setFeedback({
              type: 'ok',
              text: isTopManagement
                ? `Approved & updated class assignment for ${transferStudent.name}.`
                : `Submitted class shift request for ${transferStudent.name} — awaiting Top Management approval.`,
            });
          }}
        />
      )}
    </div>
  );
};
