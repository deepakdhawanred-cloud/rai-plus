import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Plus,
  Target,
  Users,
} from 'lucide-react';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';
import {
  computeBoardReadinessMetrics,
  createInitialBoardPreboardPlan,
  type BoardClassSection,
  type BoardPreboardPlanState,
  type RevisionTaskStatus,
} from '../../utils/boardPreboardPlanEngine';
import { pushToast } from '../ToastProvider';

interface BoardPreboardPlannerModuleProps {
  data: WorkspaceData;
  token: string;
}

const BOARD_CLASSES: BoardClassSection[] = ['10-A', '12-Science', '12-Commerce', '12-Arts'];

function statusBadge(status: RevisionTaskStatus): string {
  if (status === 'Revised & Tested') return 'bg-emerald-100 text-emerald-900 border-emerald-200';
  if (status === 'In Progress') return 'bg-amber-100 text-amber-900 border-amber-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export const BoardPreboardPlannerModule: React.FC<BoardPreboardPlannerModuleProps> = ({
  data,
  token,
}) => {
  const isStaff = ['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher'].includes(
    data.user.role,
  );
  const isStudentOrParent = data.user.role === 'student' || data.user.role === 'parent';

  const linkedStudent = isStudentOrParent ? data.students[0] : undefined;
  const defaultBoardClass: BoardClassSection =
    linkedStudent && BOARD_CLASSES.includes(linkedStudent.classSection as BoardClassSection)
      ? (linkedStudent.classSection as BoardClassSection)
      : '10-A';

  const [plan, setPlan] = useState<BoardPreboardPlanState>(() =>
    createInitialBoardPreboardPlan(data.activeSchool.id),
  );
  const [selectedClass, setSelectedClass] = useState<BoardClassSection>(defaultBoardClass);
  const [activeCycle, setActiveCycle] = useState<'pb1_dec' | 'pb2_jan'>('pb1_dec');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Staff new task form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newChapter, setNewChapter] = useState('');
  const [newPb1Date, setNewPb1Date] = useState('2026-12-18');
  const [newPb2Date, setNewPb2Date] = useState('2027-01-14');
  const [newMockPaper, setNewMockPaper] = useState(true);

  // Student mock score & weak topics logger
  const [pb1ScoreInput, setPb1ScoreInput] = useState('');
  const [pb2ScoreInput, setPb2ScoreInput] = useState('');
  const [weakNoteInput, setWeakNoteInput] = useState('');

  useEffect(() => {
    let cancelled = false;
    void apiRequest<{ plan: BoardPreboardPlanState }>(
      '/api/board-preboard-plan',
      {},
      token || undefined,
    )
      .then((res) => {
        if (!cancelled && res?.plan) {
          setPlan(res.plan);
          if (linkedStudent) {
            const sp = res.plan.studentProgress[linkedStudent.id];
            if (sp) {
              setPb1ScoreInput(sp.pb1MockScorePct !== undefined ? String(sp.pb1MockScorePct) : '');
              setPb2ScoreInput(sp.pb2MockScorePct !== undefined ? String(sp.pb2MockScorePct) : '');
              setWeakNoteInput(sp.weakTopicsNote || '');
            }
          }
        }
      })
      .catch(() => {
        // keep initial fallback
      });
    return () => {
      cancelled = true;
    };
  }, [token, data.activeSchool.id, linkedStudent]);

  const classTasks = useMemo(
    () => plan.tasks.filter((t) => t.classSection === selectedClass),
    [plan.tasks, selectedClass],
  );

  const metrics = useMemo(
    () => computeBoardReadinessMetrics(plan, selectedClass),
    [plan, selectedClass],
  );

  const classStudents = useMemo(
    () => data.students.filter((s) => s.classSection === selectedClass),
    [data.students, selectedClass],
  );

  const myProgress = linkedStudent ? plan.studentProgress[linkedStudent.id] : undefined;
  const myPb1Set = useMemo(
    () => new Set(myProgress?.pb1CompletedTaskIds || []),
    [myProgress?.pb1CompletedTaskIds],
  );
  const myPb2Set = useMemo(
    () => new Set(myProgress?.pb2CompletedTaskIds || []),
    [myProgress?.pb2CompletedTaskIds],
  );

  async function handleUpdateStaffTaskStatus(
    taskId: string,
    cycle: 'pb1_dec' | 'pb2_jan',
    nextStatus: RevisionTaskStatus,
  ) {
    setBusyId(taskId);
    try {
      const payload =
        cycle === 'pb1_dec' ? { pb1StaffStatus: nextStatus } : { pb2StaffStatus: nextStatus };
      const res = await apiRequest<{ plan: BoardPreboardPlanState }>(
        `/api/board-preboard-plan/tasks/${encodeURIComponent(taskId)}`,
        { method: 'PATCH', body: JSON.stringify(payload) },
        token || undefined,
      );
      setPlan(res.plan);
      pushToast(`Updated ${cycle === 'pb1_dec' ? 'Pre-Board 1 (Dec)' : 'Pre-Board 2 (Jan)'} syllabus status to ${nextStatus}.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to update task.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newSubject.trim() || !newChapter.trim()) return;
    setBusyId('add-task');
    try {
      const res = await apiRequest<{ plan: BoardPreboardPlanState }>(
        '/api/board-preboard-plan/tasks',
        {
          method: 'POST',
          body: JSON.stringify({
            classSection: selectedClass,
            subject: newSubject.trim(),
            chapterTitle: newChapter.trim(),
            teacherName: data.user.name,
            pb1TargetDate: newPb1Date,
            pb2TargetDate: newPb2Date,
            mockPaperAssigned: newMockPaper,
          }),
        },
        token || undefined,
      );
      setPlan(res.plan);
      setNewChapter('');
      setShowAddForm(false);
      pushToast(`Added executable revision unit for Class ${selectedClass}.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to add revision task.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleStudentTask(studentId: string, taskId: string, cycle: 'pb1_dec' | 'pb2_jan') {
    const existing = plan.studentProgress[studentId];
    const pb1Ids = new Set(existing?.pb1CompletedTaskIds || []);
    const pb2Ids = new Set(existing?.pb2CompletedTaskIds || []);
    const targetSet = cycle === 'pb1_dec' ? pb1Ids : pb2Ids;
    if (targetSet.has(taskId)) targetSet.delete(taskId);
    else targetSet.add(taskId);

    setBusyId(`stu-${taskId}`);
    try {
      const res = await apiRequest<{ plan: BoardPreboardPlanState }>(
        '/api/board-preboard-plan/student-progress',
        {
          method: 'POST',
          body: JSON.stringify({
            studentId,
            classSection: selectedClass,
            pb1CompletedTaskIds: Array.from(pb1Ids),
            pb2CompletedTaskIds: Array.from(pb2Ids),
          }),
        },
        token || undefined,
      );
      setPlan(res.plan);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not save revision progress.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveStudentDiagnostic(e: React.FormEvent) {
    e.preventDefault();
    if (!linkedStudent) return;
    setBusyId('stu-diag');
    try {
      const res = await apiRequest<{ plan: BoardPreboardPlanState }>(
        '/api/board-preboard-plan/student-progress',
        {
          method: 'POST',
          body: JSON.stringify({
            studentId: linkedStudent.id,
            classSection: selectedClass,
            pb1MockScorePct: pb1ScoreInput ? Number(pb1ScoreInput) : undefined,
            pb2MockScorePct: pb2ScoreInput ? Number(pb2ScoreInput) : undefined,
            weakTopicsNote: weakNoteInput,
          }),
        },
        token || undefined,
      );
      setPlan(res.plan);
      pushToast('Saved Pre-Board diagnostic score & focus notes.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not save diagnostic notes.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6" data-testid="board-preboard-planner-module">
      {/* Hero Banner */}
      <div className="rounded-2xl border border-[#142B46]/15 bg-[#142B46] text-[#F3E6D8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#D6B66D]/20 border border-[#D6B66D]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#D6B66D]">
                HBSE Board Mission · Classes 10 &amp; 12 · Session 2026–27
              </span>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                2 Full-Syllabus Revision Cycles Before Dec &amp; Jan Pre-Boards
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              Class 10th &amp; 12th Pre-Board Executable Plan &amp; Progress Tracker
            </h1>
            <p className="text-xs text-[#A9C5D8]">
              Structured execution roadmap for staff and board students — complete 100% syllabus revision before Pre-Board 1 (Last Week of December) and a second full-syllabus revision + error recovery before Pre-Board 2 (January).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#0D1E33] p-1.5 border border-[#254264]">
            {BOARD_CLASSES.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  selectedClass === cls
                    ? 'bg-[#D6B66D] text-[#142B46]'
                    : 'text-[#A9C5D8] hover:text-white'
                }`}
              >
                Class {cls}
              </button>
            ))}
          </div>
        </div>

        {/* Two Pre-Board Window Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan.windows.map((win) => {
            const isSelected = activeCycle === win.id;
            const pct = win.id === 'pb1_dec' ? metrics.pb1StaffPct : metrics.pb2StaffPct;
            const done = win.id === 'pb1_dec' ? metrics.pb1StaffDone : metrics.pb2StaffDone;
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => setActiveCycle(win.id)}
                className={`text-left rounded-xl border p-4 transition-all space-y-2 ${
                  isSelected
                    ? 'border-[#D6B66D] bg-[#0D1E33] ring-1 ring-[#D6B66D]/50'
                    : 'border-[#254264] bg-[#0D1E33]/60 hover:bg-[#0D1E33]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D6B66D]">
                    <Calendar className="h-3.5 w-3.5" />
                    {win.label}
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-300">
                    {pct}% Ready ({done}/{metrics.totalChapters})
                  </span>
                </div>
                <p className="text-[11px] text-[#E5D7C3]">{win.goalSummary}</p>
                <div className="flex flex-wrap gap-3 text-[10px] font-mono text-[#A9C5D8]">
                  <span>Revision: {win.revisionStart} → {win.revisionEnd}</span>
                  <span className="text-amber-300 font-bold">Exam: {win.examStart} → {win.examEnd}</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject-Wise Readiness Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {metrics.subjects.map((sub) => {
          const activePct = activeCycle === 'pb1_dec' ? sub.pb1Pct : sub.pb2Pct;
          const activeDone = activeCycle === 'pb1_dec' ? sub.pb1Done : sub.pb2Done;
          return (
            <div key={sub.subject} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-1">
                <p className="font-bold text-xs text-slate-900 truncate">{sub.subject}</p>
                <span className="font-mono text-[11px] font-bold text-[#142B46]">{activePct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${activePct === 100 ? 'bg-emerald-600' : 'bg-[#142B46]'}`}
                  style={{ width: `${activePct}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500">
                {activeDone}/{sub.total} units revised ({activeCycle === 'pb1_dec' ? 'Pre-PB1' : 'Pre-PB2'})
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Executable Revision Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#142B46] flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-700" />
              Class {selectedClass} — Executable Full-Syllabus Revision Plan ({activeCycle === 'pb1_dec' ? 'Cycle 1: Before Dec Pre-Board' : 'Cycle 2: Before Jan Pre-Board'})
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isStaff
                ? 'Update chapter completion status, assign mock papers, or add custom revision drills for staff & students.'
                : 'Check off each chapter unit as you finish revising & solving practice questions before the Pre-Board exam.'}
            </p>
          </div>
          {isStaff && (
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C]"
            >
              <Plus className="h-3.5 w-3.5 text-[#D6B66D]" />
              Add Revision Unit / Mock Paper
            </button>
          )}
        </div>

        {showAddForm && isStaff && (
          <form
            onSubmit={handleAddTask}
            className="p-4 bg-blue-50/50 border-b border-blue-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end text-xs"
          >
            <label className="sm:col-span-2 space-y-1">
              <span className="font-bold text-slate-700">Subject</span>
              <input
                type="text"
                required
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
              />
            </label>
            <label className="sm:col-span-4 space-y-1">
              <span className="font-bold text-slate-700">Chapters / Revision Scope</span>
              <input
                type="text"
                required
                value={newChapter}
                onChange={(e) => setNewChapter(e.target.value)}
                placeholder="e.g. Ch 8–10 + HBSE Previous Year Paper"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
              />
            </label>
            <label className="sm:col-span-2 space-y-1">
              <span className="font-bold text-slate-700">Pre-PB1 Date</span>
              <input
                type="date"
                value={newPb1Date}
                onChange={(e) => setNewPb1Date(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono"
              />
            </label>
            <label className="sm:col-span-2 space-y-1">
              <span className="font-bold text-slate-700">Pre-PB2 Date</span>
              <input
                type="date"
                value={newPb2Date}
                onChange={(e) => setNewPb2Date(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono"
              />
            </label>
            <div className="sm:col-span-2 flex items-center gap-2">
              <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={newMockPaper}
                  onChange={(e) => setNewMockPaper(e.target.checked)}
                />
                Mock
              </label>
              <button
                type="submit"
                disabled={busyId === 'add-task'}
                className="flex-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
              >
                Add
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Subject</th>
                <th className="px-4 py-2.5">Syllabus Unit / Chapter Scope</th>
                <th className="px-4 py-2.5">Faculty</th>
                <th className="px-4 py-2.5">Target Date</th>
                <th className="px-4 py-2.5">
                  {isStaff ? 'Class Execution Status' : 'My Revision Check'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classTasks.map((task) => {
                const targetDate = activeCycle === 'pb1_dec' ? task.pb1TargetDate : task.pb2TargetDate;
                const staffStatus = activeCycle === 'pb1_dec' ? task.pb1StaffStatus : task.pb2StaffStatus;
                const studentChecked =
                  activeCycle === 'pb1_dec' ? myPb1Set.has(task.id) : myPb2Set.has(task.id);

                return (
                  <tr key={task.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-[#142B46] whitespace-nowrap">
                      {task.subject}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{task.chapterTitle}</p>
                      {task.mockPaperAssigned && (
                        <span className="inline-flex items-center gap-1 mt-1 rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">
                          <FileCheck2 className="h-3 w-3" /> Includes 80-Mark HBSE Sample Paper Drill
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{task.teacherName}</td>
                    <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">{targetDate}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {isStaff ? (
                        <select
                          aria-label={`Status for ${task.chapterTitle}`}
                          disabled={busyId === task.id}
                          value={staffStatus}
                          onChange={(e) =>
                            void handleUpdateStaffTaskStatus(
                              task.id,
                              activeCycle,
                              e.target.value as RevisionTaskStatus,
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${statusBadge(staffStatus)}`}
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Revised & Tested">Revised &amp; Tested</option>
                        </select>
                      ) : linkedStudent ? (
                        <button
                          type="button"
                          disabled={busyId === `stu-${task.id}`}
                          onClick={() => void handleToggleStudentTask(linkedStudent.id, task.id, activeCycle)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-[11px] font-bold transition-colors ${
                            studentChecked
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {studentChecked ? 'Revised ✓' : 'Mark Revised'}
                        </button>
                      ) : (
                        <span className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${statusBadge(staffStatus)}`}>
                          {staffStatus}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff View: Student-Wise Readiness Matrix | Student View: Mock Score & Weak Topics Tracker */}
      {isStaff ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#142B46] flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-900" />
              Class {selectedClass} Student Pre-Board Progress Tracker ({classStudents.length} Students)
            </h3>
            <span className="text-[11px] text-slate-500">
              Tracks personal Cycle 1 (Dec) &amp; Cycle 2 (Jan) revision completion
            </span>
          </div>
          {classStudents.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No students enrolled in Class {selectedClass} yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1 text-xs">
              {classStudents.map((stu) => {
                const sp = plan.studentProgress[stu.id];
                const pb1Pct =
                  classTasks.length > 0
                    ? Math.round(((sp?.pb1CompletedTaskIds?.length || 0) / classTasks.length) * 100)
                    : 0;
                const pb2Pct =
                  classTasks.length > 0
                    ? Math.round(((sp?.pb2CompletedTaskIds?.length || 0) / classTasks.length) * 100)
                    : 0;
                return (
                  <div
                    key={stu.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 truncate">{stu.name}</span>
                      <span className="font-mono text-[10px] text-slate-500">Roll #{stu.rollNo}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600">Dec PB1 Rev: <strong>{pb1Pct}%</strong></span>
                      <span className="text-slate-600">Jan PB2 Rev: <strong>{pb2Pct}%</strong></span>
                    </div>
                    {sp?.weakTopicsNote && (
                      <p className="text-[10px] text-amber-900 bg-amber-50 rounded px-2 py-1 truncate">
                        Focus: {sp.weakTopicsNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : linkedStudent ? (
        <form
          onSubmit={handleSaveStudentDiagnostic}
          className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs"
        >
          <h3 className="font-display text-sm font-bold text-[#142B46] flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-600" />
            My Pre-Board Mock Scores &amp; Error Recovery Log
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="font-bold text-slate-700">Pre-Board 1 Score (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={pb1ScoreInput}
                onChange={(e) => setPb1ScoreInput(e.target.value)}
                placeholder="e.g. 78"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700">Pre-Board 2 Score (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={pb2ScoreInput}
                onChange={(e) => setPb2ScoreInput(e.target.value)}
                placeholder="e.g. 88"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700">Weak Chapters / Focus Note</span>
              <input
                type="text"
                value={weakNoteInput}
                onChange={(e) => setWeakNoteInput(e.target.value)}
                placeholder="e.g. Trigonometry identities & Electricity numericals"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={busyId === 'stu-diag'}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-4 py-2 font-bold text-white hover:bg-[#1E3B5C]"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-[#D6B66D]" />
            Save My Pre-Board Progress
          </button>
        </form>
      ) : null}
    </div>
  );
};
