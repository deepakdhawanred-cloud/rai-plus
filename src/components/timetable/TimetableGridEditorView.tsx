import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArchiveRestore,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronRight,
  Download,
  GraduationCap,
  GripVertical,
  Lock,
  MinusCircle,
  MousePointer2,
  Pencil,
  Pin,
  Plus,
  Printer,
  Redo2,
  Search,
  ShieldCheck,
  Sparkles,
  Undo2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { TimetableSlot } from '../../types';
import {
  autoPlaceUnscheduledLessons,
  checkManualPlacementClash,
  computeTimetableWorkloadAnalysis,
  getTimetablePeriodColumnsForSchool,
  sameTimetableDay,
  TIMETABLE_DAYS,
  unscheduleAllUnlockedSlots,
  type TimetableGridPerspective,
  type TimetableGridTool,
  type TimetableStaffMember,
  type UnscheduledLessonItem,
} from '../../utils/smartTimetableMasterEngine';
import { evaluatePeriodDrop } from '../../utils/timetableDragDropEngine';
import { TeacherClassMatrixPanel } from './TeacherClassMatrixPanel';

interface TimetableGridEditorViewProps {
  planName: string;
  schoolId: string;
  slots: TimetableSlot[];
  staffMembers: TimetableStaffMember[];
  unscheduledLessons: UnscheduledLessonItem[];
  pinnedSlotIds: string[];
  lockedSlotIds: string[];
  onUpdateSlots: (nextSlots: TimetableSlot[]) => void;
  onUpdateUnscheduled: (nextUnscheduled: UnscheduledLessonItem[]) => void;
  onTogglePin: (slotId: string) => void;
  onToggleLock: (slotId: string) => void;
  onBackToHub: () => void;
}

const SUBJECT_COLOR_MAP: Array<[RegExp, string]> = [
  [/science|bio|chem/i, 'bg-purple-600 text-white'],
  [/math/i, 'bg-indigo-600 text-white'],
  [/physic/i, 'bg-orange-500 text-white'],
  [/hindi/i, 'bg-pink-600 text-white'],
  [/english/i, 'bg-violet-600 text-white'],
  [/sanskrit|psych/i, 'bg-emerald-600 text-white'],
  [/social|sst|history|pol/i, 'bg-blue-600 text-white'],
  [/geo/i, 'bg-rose-600 text-white'],
  [/comp|it|code/i, 'bg-cyan-700 text-white'],
];

function subjectColorClass(subject: string): string {
  for (const [pattern, cls] of SUBJECT_COLOR_MAP) {
    if (pattern.test(subject)) return cls;
  }
  return 'bg-slate-700 text-white';
}

export const TimetableGridEditorView: React.FC<TimetableGridEditorViewProps> = ({
  planName,
  schoolId,
  slots,
  staffMembers,
  unscheduledLessons,
  pinnedSlotIds,
  lockedSlotIds,
  onUpdateSlots,
  onUpdateUnscheduled,
  onTogglePin,
  onToggleLock,
  onBackToHub,
}) => {
  const periodColumns = useMemo(() => getTimetablePeriodColumnsForSchool(schoolId), [schoolId]);
  const [subView, setSubView] = useState<'grid' | 'matrix' | 'generate' | 'workload'>('grid');
  const [perspective, setPerspective] = useState<TimetableGridPerspective>('class');
  const [activeTool, setActiveTool] = useState<TimetableGridTool>('select');
  const [entitySearch, setEntitySearch] = useState('');
  const [selectedUnscheduledId, setSelectedUnscheduledId] = useState<string | null>(null);
  const [draggingSlotId, setDraggingSlotId] = useState<string | null>(null);
  const [draggingUnscheduledId, setDraggingUnscheduledId] = useState<string | null>(null);
  const [trayDropActive, setTrayDropActive] = useState(false);
  const [hoverDropKey, setHoverDropKey] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [clashWarning, setClashWarning] = useState<string | null>(null);
  const [lastDiagnostics, setLastDiagnostics] = useState<string[]>([]);
  const [lastDistribution, setLastDistribution] = useState<{
    perfectlyDistributed: number;
    sameDayRepeats: number;
    totalAnalyzed: number;
  } | null>(null);
  const [historyPast, setHistoryPast] = useState<
    Array<{ slots: TimetableSlot[]; unscheduled: UnscheduledLessonItem[] }>
  >([]);
  const [historyFuture, setHistoryFuture] = useState<
    Array<{ slots: TimetableSlot[]; unscheduled: UnscheduledLessonItem[] }>
  >([]);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [newLessonClass, setNewLessonClass] = useState('10-A');
  const [newLessonSubject, setNewLessonSubject] = useState('Political Science');
  const [newLessonTeacher, setNewLessonTeacher] = useState(
    staffMembers[0]?.name || 'Radha',
  );
  const [editingSlot, setEditingSlot] = useState<TimetableSlot | null>(null);
  const [editSubject, setEditSubject] = useState('');
  const [editTeacher, setEditTeacher] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [showAnalysisPanel, setShowAnalysisPanel] = useState(false);

  const allAvailableRooms = useMemo(
    () =>
      Array.from(
        new Set(slots.map((s) => s.room || `Room ${s.classSection}`).filter(Boolean)),
      ).sort(),
    [slots],
  );

  const timetableAnalysis = useMemo(() => {
    const teacherSeen = new Map<string, TimetableSlot>();
    const classSeen = new Map<string, TimetableSlot>();
    const roomSeen = new Map<string, TimetableSlot>();
    const issues: Array<{ level: 'error' | 'warn'; text: string }> = [];
    for (const s of slots) {
      const tk = `${s.day}|${s.period}|${s.teacherName.trim().toLowerCase()}`;
      if (teacherSeen.has(tk)) {
        const prev = teacherSeen.get(tk)!;
        issues.push({
          level: 'error',
          text: `Teacher clash: ${s.teacherName} on ${s.day} P${s.period} (${prev.classSection} & ${s.classSection})`,
        });
      } else {
        teacherSeen.set(tk, s);
      }
      const ck = `${s.day}|${s.period}|${s.classSection}`;
      if (classSeen.has(ck)) {
        issues.push({
          level: 'error',
          text: `Class clash: ${s.classSection} has multiple lessons on ${s.day} P${s.period}`,
        });
      } else {
        classSeen.set(ck, s);
      }
      if (!s.room) {
        issues.push({
          level: 'warn',
          text: `Missing room: ${s.classSection} · ${s.subject} (${s.day} P${s.period})`,
        });
      } else {
        const rk = `${s.day}|${s.period}|${s.room}`;
        if (roomSeen.has(rk)) {
          const prev = roomSeen.get(rk)!;
          issues.push({
            level: 'warn',
            text: `Room overlap: ${s.room} on ${s.day} P${s.period} (${prev.classSection} & ${s.classSection})`,
          });
        } else {
          roomSeen.set(rk, s);
        }
      }
    }
    return issues;
  }, [slots]);

  function openQuickEditSlot(slot: TimetableSlot) {
    setEditingSlot(slot);
    setEditSubject(slot.subject);
    setEditTeacher(slot.teacherName);
    setEditRoom(slot.room || `Room ${slot.classSection}`);
  }

  function handleSaveQuickEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingSlot || !editSubject.trim() || !editTeacher.trim()) return;
    const nextSlots = slots.map((s) =>
      s.id === editingSlot.id
        ? {
            ...s,
            subject: editSubject.trim(),
            teacherName: editTeacher.trim(),
            room: editRoom.trim() || `Room ${s.classSection}`,
          }
        : s,
    );
    commitWithHistory(nextSlots, unscheduledLessons);
    setStatusNotice(
      `Updated ${editingSlot.classSection} (${editingSlot.day} P${editingSlot.period}): ${editSubject.trim()} · ${editTeacher.trim()} · ${editRoom.trim()}.`,
    );
    setEditingSlot(null);
  }

  function handleExportCsv() {
    const header = ['Day', 'Period', 'Time', 'Class', 'Subject', 'Teacher', 'Room'];
    const rows = slots.map((s) => [
      s.day,
      `P${s.period}`,
      s.timeRange || '',
      s.classSection,
      s.subject,
      s.teacherName,
      s.room || `Room ${s.classSection}`,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${planName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-timetable.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusNotice(`Exported ${slots.length} timetable periods to CSV.`);
  }

  function commitWithHistory(
    nextSlots: TimetableSlot[],
    nextUnscheduled: UnscheduledLessonItem[],
  ) {
    setHistoryPast((prev) => [...prev.slice(-19), { slots, unscheduled: unscheduledLessons }]);
    setHistoryFuture([]);
    onUpdateSlots(nextSlots);
    onUpdateUnscheduled(nextUnscheduled);
  }

  function handleUndo() {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((prev) => prev.slice(0, -1));
    setHistoryFuture((prev) => [{ slots, unscheduled: unscheduledLessons }, ...prev.slice(0, 19)]);
    onUpdateSlots(previous.slots);
    onUpdateUnscheduled(previous.unscheduled);
    setStatusNotice('Undid last timetable change.');
  }

  function handleRedo() {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev.slice(-19), { slots, unscheduled: unscheduledLessons }]);
    onUpdateSlots(next.slots);
    onUpdateUnscheduled(next.unscheduled);
    setStatusNotice('Redid timetable change.');
  }

  const { entityList, busiestEntity } = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of slots) {
      const key =
        perspective === 'class'
          ? s.classSection
          : perspective === 'teacher'
            ? s.teacherName
            : s.room || `Room ${s.classSection}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    // Keep classes/teachers visible even when all their lessons are staged in Unscheduled Pool!
    for (const u of unscheduledLessons) {
      const key =
        perspective === 'class'
          ? u.classSection
          : perspective === 'teacher'
            ? u.teacherName
            : u.room || `Room ${u.classSection}`;
      if (!counts.has(key)) counts.set(key, 0);
    }
    const compareEntity = (a: string, b: string) => {
      if (perspective === 'class') {
        const na = parseInt(a, 10);
        const nb = parseInt(b, 10);
        if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
      }
      return a.localeCompare(b);
    };
    const allSorted = Array.from(counts.keys()).sort(compareEntity);
    let busiest = allSorted[0] || '';
    let maxSlots = -1;
    for (const ent of allSorted) {
      const c = counts.get(ent) || 0;
      if (c > maxSlots) {
        maxSlots = c;
        busiest = ent;
      }
    }
    const q = entitySearch.trim().toLowerCase();
    const filtered = q ? allSorted.filter((item) => item.toLowerCase().includes(q)) : allSorted;
    return { entityList: filtered, busiestEntity: busiest };
  }, [slots, perspective, entitySearch]);

  const [selectedEntity, setSelectedEntity] = useState<string>('');
  const effectiveEntity =
    entityList.includes(selectedEntity)
      ? selectedEntity
      : entityList.includes(busiestEntity)
        ? busiestEntity
        : entityList[0] || '';

  const workload = useMemo(
    () =>
      computeTimetableWorkloadAnalysis({
        slots,
        unscheduledLessons,
        staffMembers,
      }),
    [slots, unscheduledLessons, staffMembers],
  );

  const totalPeriodsToPlace =
    workload.totalPeriodsScheduled + workload.totalPeriodsUnscheduled;
  const placedPct =
    totalPeriodsToPlace > 0
      ? Math.round((workload.totalPeriodsScheduled / totalPeriodsToPlace) * 100)
      : 100;

  function findSlotForCell(day: string, period: number): TimetableSlot | undefined {
    return slots.find((s) => {
      if (!sameTimetableDay(s.day, day) || s.period !== period) return false;
      if (perspective === 'class') return s.classSection === effectiveEntity;
      if (perspective === 'teacher') return s.teacherName === effectiveEntity;
      return (s.room || `Room ${s.classSection}`) === effectiveEntity;
    });
  }

  function handlePeriodDrop(
    sourceId: string,
    targetDay: string,
    targetPeriod: number,
    targetSlotId?: string | null,
  ) {
    setClashWarning(null);
    const res = evaluatePeriodDrop({
      slots,
      sourceSlotId: sourceId,
      targetDay,
      targetPeriod,
      targetSlotId: targetSlotId || null,
      lockedSlotIds,
    });
    setDraggingSlotId(null);
    setHoverDropKey(null);
    if (!res.allowed) {
      setClashWarning(res.conflicts[0] || res.summary);
      return;
    }
    commitWithHistory(res.nextSlots, unscheduledLessons);
    setStatusNotice(
      res.warnings.length > 0 ? `${res.summary} (${res.warnings[0]})` : res.summary,
    );
  }

  function handleUnscheduledDropOnCell(unschedId: string, day: string, period: number) {
    setClashWarning(null);
    setDraggingUnscheduledId(null);
    setHoverDropKey(null);
    const lesson = unscheduledLessons.find((u) => u.id === unschedId);
    if (!lesson) return;

    const targetLesson: UnscheduledLessonItem =
      perspective === 'class' && effectiveEntity
        ? { ...lesson, classSection: effectiveEntity }
        : lesson;

    const clash = checkManualPlacementClash(slots, targetLesson, day, period);
    if (clash) {
      setClashWarning(clash);
      return;
    }

    const periodMeta = periodColumns.find((c) => c.periodNumber === period);
    const created: TimetableSlot = {
      id: `tt-man-${Date.now().toString(36)}`,
      schoolId,
      classSection: targetLesson.classSection,
      day,
      period,
      timeRange: periodMeta?.timeRange || `Period ${period}`,
      subject: targetLesson.subject,
      teacherName: targetLesson.teacherName,
      room: targetLesson.room || `Room ${targetLesson.classSection}`,
    };

    const remaining = unscheduledLessons
      .map((u) =>
        u.id === lesson.id ? { ...u, periodsRemaining: u.periodsRemaining - 1 } : u,
      )
      .filter((u) => u.periodsRemaining > 0);
    commitWithHistory([...slots, created], remaining);
    setSelectedUnscheduledId(null);
    setStatusNotice(
      `Dropped ${created.subject} (${created.teacherName}) into ${day} Period ${period}.`,
    );
  }

  function handleUnscheduleSlotById(slotId: string) {
    setClashWarning(null);
    setDraggingSlotId(null);
    setTrayDropActive(false);
    const slot = slots.find((s) => s.id === slotId);
    if (!slot) return;
    if (lockedSlotIds.includes(slot.id)) {
      setClashWarning(
        `${slot.subject} (${slot.day} P${slot.period}) is Locked. Unlock it before unscheduling.`,
      );
      return;
    }
    const nextSlots = slots.filter((s) => s.id !== slot.id);
    const nextUnsched = [
      ...unscheduledLessons,
      {
        id: `unsched-${Date.now().toString(36)}`,
        classSection: slot.classSection,
        subject: slot.subject,
        teacherName: slot.teacherName,
        room: slot.room || `Room ${slot.classSection}`,
        periodsRemaining: 1,
        reason: 'Moved to Unscheduled Pool — drag back onto grid or click Auto Generate',
      },
    ];
    commitWithHistory(nextSlots, nextUnsched);
    setStatusNotice(
      `Moved ${slot.subject} (${slot.classSection} · ${slot.teacherName}) to Unscheduled Lessons Pool.`,
    );
  }

  function handleStageAllToUnscheduled(scope: 'class' | 'school') {
    setClashWarning(null);
    const res = unscheduleAllUnlockedSlots({
      slots,
      existingUnscheduled: unscheduledLessons,
      lockedSlotIds,
      classFilter: scope === 'class' && perspective === 'class' ? effectiveEntity : undefined,
    });
    if (res.movedCount === 0) {
      setStatusNotice('No unlocked scheduled lessons to move (locked periods stay pinned).');
      return;
    }
    commitWithHistory(res.remainingSlots, res.nextUnscheduled);
    setStatusNotice(
      scope === 'class' && perspective === 'class'
        ? `Moved ${res.movedCount} unlocked lesson(s) for Class ${effectiveEntity} into Unscheduled Pool. Click Auto Generate to allocate automatically!`
        : `Moved ${res.movedCount} unlocked lesson(s) across the entire timetable into Unscheduled Pool. Click Auto Generate to allocate automatically!`,
    );
  }

  function handleSlotClick(slot: TimetableSlot) {
    setClashWarning(null);
    if (activeTool === 'pin') {
      onTogglePin(slot.id);
      setStatusNotice(`Toggled Pin on ${slot.subject} (${slot.day} P${slot.period}).`);
      return;
    }
    if (activeTool === 'lock') {
      onToggleLock(slot.id);
      setStatusNotice(`Toggled Lock on ${slot.subject} (${slot.day} P${slot.period}).`);
      return;
    }
    if (activeTool === 'unschedule') {
      if (lockedSlotIds.includes(slot.id)) {
        setClashWarning(
          `${slot.subject} (${slot.day} P${slot.period}) is Locked. Unlock it before unscheduling.`,
        );
        return;
      }
      onUpdateSlots(slots.filter((s) => s.id !== slot.id));
      onUpdateUnscheduled([
        ...unscheduledLessons,
        {
          id: `unsched-${Date.now().toString(36)}`,
          classSection: slot.classSection,
          subject: slot.subject,
          teacherName: slot.teacherName,
          room: slot.room || `Room ${slot.classSection}`,
          periodsRemaining: 1,
          reason: 'Manually moved to Unscheduled tray',
        },
      ]);
      setStatusNotice(
        `Moved ${slot.subject} (${slot.classSection} · ${slot.teacherName}) to Unscheduled Lessons tray.`,
      );
      return;
    }
    setStatusNotice(
      `Selected: ${slot.subject} · ${slot.teacherName} · Class ${slot.classSection} (${slot.day}, Period ${slot.period}).`,
    );
  }

  function handleEmptyCellClick(day: string, period: number) {
    setClashWarning(null);
    if (!selectedUnscheduledId) return;
    const lesson = unscheduledLessons.find((u) => u.id === selectedUnscheduledId);
    if (!lesson) return;

    const targetLesson: UnscheduledLessonItem =
      perspective === 'class' && effectiveEntity
        ? { ...lesson, classSection: effectiveEntity }
        : lesson;

    const clash = checkManualPlacementClash(slots, targetLesson, day, period);
    if (clash) {
      setClashWarning(clash);
      return;
    }

    const periodMeta = periodColumns.find((c) => c.periodNumber === period);
    const created: TimetableSlot = {
      id: `tt-man-${Date.now().toString(36)}`,
      schoolId,
      classSection: targetLesson.classSection,
      day,
      period,
      timeRange: periodMeta?.timeRange || `Period ${period}`,
      subject: targetLesson.subject,
      teacherName: targetLesson.teacherName,
      room: targetLesson.room || `Room ${targetLesson.classSection}`,
    };

    const remaining = unscheduledLessons
      .map((u) =>
        u.id === lesson.id
          ? { ...u, periodsRemaining: u.periodsRemaining - 1 }
          : u,
      )
      .filter((u) => u.periodsRemaining > 0);
    commitWithHistory([...slots, created], remaining);
    setSelectedUnscheduledId(null);
    setStatusNotice(
      `Placed ${created.subject} (${created.teacherName}) into ${day} Period ${period}.`,
    );
  }

  function handleAutoGenerate() {
    setClashWarning(null);
    const res = autoPlaceUnscheduledLessons({
      existingSlots: slots,
      unscheduled: unscheduledLessons,
      schoolId,
    });
    commitWithHistory(res.placedSlots, res.remainingUnscheduled);
    setLastDiagnostics(res.diagnostics);
    setLastDistribution(res.distributionInsights);
    setStatusNotice(
      res.newlyPlacedCount > 0
        ? `Auto Generator allocated ${res.newlyPlacedCount} lesson(s) clash-free (${res.distributionInsights.perfectlyDistributed}/${res.distributionInsights.totalAnalyzed} perfectly spread across days).`
        : 'All schedulable periods are already placed.',
    );
    setSubView('generate');
  }

  function handleAddUnscheduledLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!newLessonSubject.trim() || !newLessonTeacher.trim()) return;
    onUpdateUnscheduled([
      ...unscheduledLessons,
      {
        id: `unsched-add-${Date.now().toString(36)}`,
        classSection: newLessonClass,
        subject: newLessonSubject.trim(),
        teacherName: newLessonTeacher.trim(),
        room: `Room ${newLessonClass}`,
        periodsRemaining: 1,
        reason: 'Added manually — click to place or run Auto Generate',
      },
    ]);
    setShowAddLesson(false);
    setStatusNotice(`Added ${newLessonSubject} (${newLessonClass}) to Unscheduled Lessons.`);
  }

  return (
    <div className="space-y-4" data-testid="timetable-grid-editor">
      {/* Top Toolbar (Reference Screenshot 065054) */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToHub}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            ← Timetables
          </button>
          <span className="font-display text-sm font-bold text-slate-900 px-1">
            {planName}
          </span>

          {/* Perspective Switcher: Class | Teacher | Room */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(
              [
                ['class', 'Class', GraduationCap],
                ['teacher', 'Teacher', Users],
                ['room', 'Room', Building2],
              ] as const
            ).map(([key, lbl, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setPerspective(key);
                  setSubView('grid');
                }}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  perspective === key && subView === 'grid'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Tools + Workload + Auto Generate */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {(
              [
                ['select', 'Select', MousePointer2],
                ['unschedule', 'Unschedule', MinusCircle],
                ['pin', 'Pin', Pin],
                ['lock', 'Lock', Lock],
              ] as const
            ).map(([toolKey, lbl, Icon]) => (
              <button
                key={toolKey}
                type="button"
                onClick={() => {
                  setActiveTool(toolKey);
                  setSubView('grid');
                }}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  activeTool === toolKey
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {lbl}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleUndo}
            disabled={historyPast.length === 0}
            title="Undo last timetable move"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyFuture.length === 0}
            title="Redo timetable move"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            data-testid="move-all-unscheduled-btn"
            onClick={() => handleStageAllToUnscheduled(perspective === 'class' ? 'class' : 'school')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
          >
            <ArchiveRestore className="h-3.5 w-3.5" />
            {perspective === 'class' && effectiveEntity
              ? `Move ${effectiveEntity} to Unscheduled`
              : 'Move All to Unscheduled'}
          </button>

          <button
            type="button"
            data-testid="open-teacher-class-matrix-btn"
            onClick={() => setSubView(subView === 'matrix' ? 'grid' : 'matrix')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
              subView === 'matrix'
                ? 'border-[#142B46] bg-[#142B46] text-white'
                : 'border-blue-200 bg-blue-50 text-blue-950 hover:bg-blue-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Teacher–Class Matrix
          </button>

          <button
            type="button"
            onClick={() => setSubView(subView === 'workload' ? 'grid' : 'workload')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              subView === 'workload'
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Workload Analysis
          </button>

          <button
            type="button"
            data-testid="analyse-timetable-btn"
            onClick={() => setShowAnalysisPanel((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              showAnalysisPanel
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                : timetableAnalysis.length > 0
                  ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
            title="Scan timetable for teacher, class, and room clashes"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Analyse ({timetableAnalysis.length})
          </button>

          <button
            type="button"
            data-testid="export-timetable-csv-btn"
            onClick={handleExportCsv}
            title="Export timetable as CSV"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title="Print timetable"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            data-testid="auto-generate-timetable-btn"
            onClick={handleAutoGenerate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Zap className="h-3.5 w-3.5" />
            Auto Generate
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-medium text-blue-900">
          {statusNotice}
        </div>
      )}
      {clashWarning && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{clashWarning}</span>
        </div>
      )}

      {showAnalysisPanel && (
        <div
          data-testid="timetable-analysis-panel"
          className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#142B46]" />
              Timetable Clash &amp; Room Analysis ({slots.length} scheduled periods)
            </h3>
            <button
              type="button"
              onClick={() => setShowAnalysisPanel(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {timetableAnalysis.length === 0 ? (
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              Zero clashes found — every scheduled period has a valid teacher, class, and room.
            </p>
          ) : (
            <ul className="space-y-1 max-h-44 overflow-y-auto text-xs">
              {timetableAnalysis.slice(0, 30).map((issue, idx) => (
                <li
                  key={idx}
                  className={issue.level === 'error' ? 'font-semibold text-rose-700' : 'text-amber-800'}
                >
                  • {issue.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* PRE-TIMETABLE TEACHER-CLASS PERIOD INPUT MATRIX WITH REALTIME WORKLOAD OPTIMIZER */}
      {subView === 'matrix' && (
        <TeacherClassMatrixPanel
          schoolId={schoolId}
          slots={slots}
          staffMembers={staffMembers}
          periodNumbers={periodColumns
            .filter((c) => !c.isBreak && !c.isDiary && typeof c.periodNumber === 'number')
            .map((c) => c.periodNumber!)}
          onApplyGeneratedMatrix={({ nextSlots, nextUnscheduled, summary }) => {
            commitWithHistory(nextSlots, nextUnscheduled);
            setStatusNotice(summary);
            setSubView('grid');
          }}
        />
      )}

      {/* SUBVIEW A: Ready to Generate Status (Reference Screenshot 065033) */}
      {subView === 'generate' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5" data-testid="ready-to-generate-panel">
          <div>
            <h3 className="font-display text-2xl font-bold text-slate-900">Ready to Generate</h3>
            <p className="text-xs text-slate-600 mt-0.5">Everything is set up.</p>
            <p className="text-xs font-medium text-slate-700 mt-2 tabular-nums">
              {workload.totalClasses} classes · {totalPeriodsToPlace} periods to place · {workload.totalTeachers} teachers
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {workload.overCapacityCount === 0
                ? 'No problems found.'
                : `${workload.overCapacityCount} workload capacity warning(s) found.`}
            </div>
            <button
              type="button"
              onClick={() => setSubView('workload')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
            >
              View Detailed Analysis
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-bold text-slate-900">How It Runs</span>
              <span className="text-slate-600 ml-3">
                Rooms picked before scheduling · Clash-free constraint solver
              </span>
            </div>
            <span className="font-semibold text-indigo-700">Active</span>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <p className="text-sm font-bold text-slate-900">Your Timetable</p>
              <div className="flex items-center gap-3">
                <div className="h-2.5 flex-1 max-w-xs rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${placedPct}%` }}
                  />
                </div>
                <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                  {workload.totalPeriodsScheduled} of {totalPeriodsToPlace} periods placed
                </span>
              </div>
              <p className="text-xs text-amber-700">
                {workload.totalPeriodsUnscheduled > 0
                  ? `${workload.totalPeriodsUnscheduled} still to place. Still a draft until you publish it.`
                  : '100% of periods placed cleanly with zero conflicts.'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSubView('grid')}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Open Timetable
              </button>
              <button
                type="button"
                onClick={handleAutoGenerate}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Generate Again
              </button>
            </div>
          </div>

          {lastDistribution && (
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <p className="text-[10px] font-bold uppercase text-emerald-800">Perfectly Distributed</p>
                <p className="font-mono text-lg font-extrabold text-emerald-950 mt-0.5">
                  {lastDistribution.perfectlyDistributed}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <p className="text-[10px] font-bold uppercase text-amber-800">Same-Day Repeats</p>
                <p className="font-mono text-lg font-extrabold text-amber-950 mt-0.5">
                  {lastDistribution.sameDayRepeats}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-600">Class-Subjects Analyzed</p>
                <p className="font-mono text-lg font-extrabold text-slate-900 mt-0.5">
                  {lastDistribution.totalAnalyzed}
                </p>
              </div>
            </div>
          )}

          {(unscheduledLessons.length > 0 || lastDiagnostics.length > 0) && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2">
              <h4 className="font-display text-sm font-bold text-slate-900">Lessons Not Placed</h4>
              <p className="text-xs text-slate-600">
                These wait in Unscheduled. Change what stands in their way and generate again, or place them by hand in the Grid Editor.
              </p>
              <ul className="space-y-1 text-xs text-slate-800 list-disc pl-4">
                {unscheduledLessons.map((u) => (
                  <li key={u.id}>
                    <strong>{u.subject}</strong> ({u.classSection} · {u.teacherName}) — {u.periodsRemaining} lesson:{' '}
                    {u.reason || 'Waiting for open slot'}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW B: Detailed Workload Analysis (Reference Screenshot 065002) */}
      {subView === 'workload' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5" data-testid="detailed-workload-analysis">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900">Detailed Analysis</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Who has more lessons than free periods, before you generate. Busiest first; amber at 100% and red over capacity.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubView('grid')}
              className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Back to Grid Editor
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Classes Column */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <GraduationCap className="h-4 w-4 text-indigo-600" />
                Classes ({workload.classes.length})
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-4 max-h-[520px] overflow-y-auto">
                {workload.classes.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-900">Class {item.label}</span>
                      <span
                        className={`font-mono tabular-nums ${
                          item.status === 'over_capacity'
                            ? 'text-rose-700'
                            : item.status === 'full'
                              ? 'text-amber-700'
                              : 'text-slate-700'
                        }`}
                      >
                        {item.utilizationPct}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          item.status === 'over_capacity'
                            ? 'bg-rose-600'
                            : item.status === 'full'
                              ? 'bg-amber-500'
                              : 'bg-indigo-600'
                        }`}
                        style={{ width: `${Math.min(100, item.utilizationPct)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {item.usedPeriods} of {item.availablePeriods} periods used
                      {item.timeOffPeriods > 0 ? ` · ${item.timeOffPeriods} periods of time off` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Teachers Column */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Users className="h-4 w-4 text-indigo-600" />
                Teachers ({workload.teachers.length})
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 space-y-4 max-h-[520px] overflow-y-auto">
                {workload.teachers.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-900">{item.label}</span>
                      <span
                        className={`font-mono tabular-nums ${
                          item.status === 'over_capacity'
                            ? 'text-rose-700'
                            : item.status === 'full'
                              ? 'text-amber-700'
                              : 'text-slate-700'
                        }`}
                      >
                        {item.utilizationPct}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          item.status === 'over_capacity'
                            ? 'bg-rose-600'
                            : item.status === 'full'
                              ? 'bg-amber-500'
                              : 'bg-indigo-600'
                        }`}
                        style={{ width: `${Math.min(100, item.utilizationPct)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {item.usedPeriods} of {item.availablePeriods} periods used
                      {item.timeOffPeriods > 0 ? ` · ${item.timeOffPeriods} periods of time off` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBVIEW C: Interactive Timetable Grid + Unscheduled Lessons Tray (Screenshot 065054) */}
      {subView === 'grid' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Left Entity Selector Rail */}
            <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white p-3 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span className="capitalize">
                  {perspective} ({entityList.length})
                </span>
              </div>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={entitySearch}
                  onChange={(e) => setEntitySearch(e.target.value)}
                  placeholder={`Search ${perspective}...`}
                  aria-label={`Search ${perspective}`}
                  className="w-full rounded-lg border border-slate-200 pl-8 pr-2 py-1.5 text-xs text-slate-800"
                />
              </div>
              <div className="flex xl:flex-col gap-1 overflow-x-auto xl:overflow-y-auto xl:max-h-[430px] pb-1">
                {entityList.map((entity) => (
                  <button
                    key={entity}
                    type="button"
                    onClick={() => setSelectedEntity(entity)}
                    className={`rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold whitespace-nowrap transition-colors ${
                      effectiveEntity === entity
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {perspective === 'class' ? `Class ${entity}` : entity}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Mon–Sat Period Grid */}
            <div className="xl:col-span-10 rounded-xl border border-slate-200 bg-white overflow-x-auto">
              <table className="w-full border-collapse min-w-[920px] text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="py-2.5 px-3 text-left font-bold text-slate-700 w-24">Day</th>
                    {periodColumns.map((col) => (
                      <th
                        key={col.id}
                        className={`py-2 px-2 text-center border-l border-slate-200 ${
                          col.isBreak || col.isDiary
                            ? 'bg-amber-50/70 text-amber-800 w-16'
                            : 'text-slate-700'
                        }`}
                      >
                        <div className="font-bold text-[11px]">{col.label}</div>
                        <div className="text-[10px] font-mono text-slate-500">{col.timeRange}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {TIMETABLE_DAYS.map((day) => (
                    <tr key={day}>
                      <td className="py-3 px-3 font-semibold text-slate-800 bg-slate-50/40">
                        {day}
                      </td>
                      {periodColumns.map((col) => {
                        if (col.isBreak || col.isDiary) {
                          return (
                            <td
                              key={`${day}-${col.id}`}
                              className="border-l border-slate-200 bg-amber-50/60 text-center text-[10px] font-semibold text-amber-800 px-1"
                            >
                              {col.label}
                            </td>
                          );
                        }
                        const periodNum = col.periodNumber!;
                        const slot = findSlotForCell(day, periodNum);
                        const isPinned = slot ? pinnedSlotIds.includes(slot.id) : false;
                        const isLocked = slot ? lockedSlotIds.includes(slot.id) : false;
                        const cellDropKey = `${day}-${periodNum}`;
                        const isSourceCell = Boolean(draggingSlotId && slot?.id === draggingSlotId);
                        const draggingUnschedItem = draggingUnscheduledId
                          ? unscheduledLessons.find((u) => u.id === draggingUnscheduledId)
                          : undefined;
                        const unschedClash =
                          draggingUnschedItem && !slot
                            ? checkManualPlacementClash(
                                slots,
                                perspective === 'class' && effectiveEntity
                                  ? { ...draggingUnschedItem, classSection: effectiveEntity }
                                  : draggingUnschedItem,
                                day,
                                periodNum,
                              )
                            : draggingUnschedItem && slot
                              ? 'Drop on an open period cell to schedule this unscheduled lesson.'
                              : null;
                        const dropEval =
                          draggingSlotId && !isSourceCell
                            ? evaluatePeriodDrop({
                                slots,
                                sourceSlotId: draggingSlotId,
                                targetDay: day,
                                targetPeriod: periodNum,
                                targetSlotId: slot?.id || null,
                                lockedSlotIds,
                              })
                            : null;
                        const isHovering = hoverDropKey === cellDropKey;
                        const canAcceptDrop = Boolean(
                          (dropEval && dropEval.allowed) ||
                            (draggingUnschedItem && !slot && !unschedClash),
                        );
                        const hasDropConflict = Boolean(
                          (dropEval && !dropEval.allowed) ||
                            (draggingUnschedItem && Boolean(unschedClash)),
                        );
                        const tdHighlight = canAcceptDrop
                          ? isHovering
                            ? 'bg-emerald-100/90 ring-2 ring-inset ring-emerald-500'
                            : 'bg-emerald-50/50'
                          : hasDropConflict
                            ? isHovering
                              ? 'bg-rose-100/90 ring-2 ring-inset ring-rose-500'
                              : 'bg-rose-50/40'
                            : '';

                        return (
                          <td
                            key={`${day}-${col.id}`}
                            onDragOver={(e) => {
                              if ((!draggingSlotId && !draggingUnscheduledId) || isSourceCell) return;
                              e.preventDefault();
                              e.dataTransfer.dropEffect = canAcceptDrop ? 'move' : 'none';
                              if (hoverDropKey !== cellDropKey) setHoverDropKey(cellDropKey);
                            }}
                            onDragLeave={() => {
                              if (hoverDropKey === cellDropKey) setHoverDropKey(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const rawData = e.dataTransfer.getData('text/plain');
                              if (rawData.startsWith('unsched:') || draggingUnscheduledId) {
                                const uid = rawData.startsWith('unsched:')
                                  ? rawData.slice('unsched:'.length)
                                  : draggingUnscheduledId!;
                                handleUnscheduledDropOnCell(uid, day, periodNum);
                                return;
                              }
                              const srcId = rawData || draggingSlotId;
                              if (!srcId || isSourceCell) return;
                              handlePeriodDrop(srcId, day, periodNum, slot?.id || null);
                            }}
                            title={
                              unschedClash
                                ? unschedClash
                                : draggingUnschedItem && !slot
                                  ? `Drop to schedule ${draggingUnschedItem.subject} on ${day} P${periodNum}`
                                  : dropEval
                                    ? dropEval.allowed
                                      ? slot
                                        ? `Drop to swap with ${slot.subject}`
                                        : `Drop to move to ${day} P${periodNum}`
                                      : dropEval.conflicts[0]
                                    : undefined
                            }
                            className={`border-l border-slate-200 p-1 align-top h-16 transition-colors ${tdHighlight}`}
                          >
                            {slot ? (
                              <button
                                type="button"
                                draggable={!isLocked}
                                onDragStart={(e) => {
                                  if (isLocked) return;
                                  e.dataTransfer.setData('text/plain', slot.id);
                                  e.dataTransfer.effectAllowed = 'move';
                                  setDraggingSlotId(slot.id);
                                }}
                                onDragEnd={() => {
                                  setDraggingSlotId(null);
                                  setHoverDropKey(null);
                                }}
                                onClick={() => handleSlotClick(slot)}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  openQuickEditSlot(slot);
                                }}
                                title="Drag to move/swap · Double-click to edit subject, teacher or room"
                                className={`w-full h-full rounded-md px-2 py-1 text-left transition-opacity hover:opacity-90 flex flex-col justify-between ${subjectColorClass(slot.subject)} ${
                                  !isLocked ? 'cursor-grab active:cursor-grabbing' : ''
                                } ${isSourceCell ? 'opacity-50 ring-2 ring-indigo-300' : ''}`}
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <span className="font-bold text-[11px] leading-tight line-clamp-1">
                                    {slot.subject}
                                  </span>
                                  <span className="flex items-center gap-0.5 shrink-0">
                                    <span
                                      role="button"
                                      tabIndex={-1}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openQuickEditSlot(slot);
                                      }}
                                      title="Edit period details"
                                      className="rounded p-0.5 hover:bg-black/20"
                                    >
                                      <Pencil className="h-2.5 w-2.5" />
                                    </span>
                                    {!isLocked && <GripVertical className="h-2.5 w-2.5 opacity-75" />}
                                    {isPinned && <Pin className="h-2.5 w-2.5" />}
                                    {isLocked && <Lock className="h-2.5 w-2.5" />}
                                  </span>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="block text-[10px] opacity-90 truncate">
                                    {perspective === 'teacher'
                                      ? `Class ${slot.classSection}`
                                      : slot.teacherName}
                                  </span>
                                  {perspective !== 'room' && slot.room && (
                                    <span className="block text-[9px] opacity-80 truncate">
                                      📍 {slot.room}
                                    </span>
                                  )}
                                </div>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleEmptyCellClick(day, periodNum)}
                                className={`w-full h-full rounded-md border border-dashed text-[10px] flex items-center justify-center transition-colors ${
                                  dropEval?.allowed
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold'
                                    : selectedUnscheduledId
                                      ? 'border-indigo-400 bg-indigo-50/60 text-indigo-700 font-semibold hover:bg-indigo-100'
                                      : 'border-slate-200 bg-slate-50/40 text-slate-400 hover:bg-slate-100'
                                }`}
                              >
                                {dropEval?.allowed
                                  ? 'Drop Here'
                                  : selectedUnscheduledId
                                    ? 'Place Here'
                                    : `P${periodNum}`}
                              </button>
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

          {/* Bottom Unscheduled Lessons Pool (Bidirectional Drag & Drop Zone) */}
          <div
            data-testid="unscheduled-lessons-pool"
            onDragOver={(e) => {
              if (!draggingSlotId) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (!trayDropActive) setTrayDropActive(true);
            }}
            onDragLeave={() => setTrayDropActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              const srcId = e.dataTransfer.getData('text/plain') || draggingSlotId;
              if (srcId && !srcId.startsWith('unsched:')) {
                handleUnscheduleSlotById(srcId);
              }
              setTrayDropActive(false);
            }}
            className={`rounded-xl border p-4 space-y-3 transition-colors ${
              trayDropActive
                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300'
                : 'border-slate-200 bg-slate-100/80'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Unscheduled Lessons Pool ({unscheduledLessons.length} cards · {workload.totalPeriodsUnscheduled} periods)
                </h3>
                <span className="text-[11px] text-slate-600">
                  Drag cards up onto the grid, drag scheduled lessons here to unschedule, or click <strong>Auto Generate</strong>.
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStageAllToUnscheduled('school')}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                >
                  <ArchiveRestore className="h-3.5 w-3.5" />
                  Stage All School Lessons
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddLesson((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Lesson
                </button>
              </div>
            </div>

            {showAddLesson && (
              <form
                onSubmit={handleAddUnscheduledLesson}
                className="rounded-lg border border-slate-200 bg-white p-3 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
              >
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Class
                  </label>
                  <input
                    type="text"
                    value={newLessonClass}
                    onChange={(e) => setNewLessonClass(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={newLessonSubject}
                    onChange={(e) => setNewLessonSubject(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Teacher
                  </label>
                  <input
                    type="text"
                    value={newLessonTeacher}
                    onChange={(e) => setNewLessonTeacher(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Add to Tray
                </button>
              </form>
            )}

            {unscheduledLessons.length === 0 ? (
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                All lessons are scheduled! Use the Unschedule tool above to move a period back here.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {unscheduledLessons.map((item) => {
                  const isSelected = selectedUnscheduledId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', `unsched:${item.id}`);
                        e.dataTransfer.effectAllowed = 'move';
                        setDraggingUnscheduledId(item.id);
                      }}
                      onDragEnd={() => {
                        setDraggingUnscheduledId(null);
                        setHoverDropKey(null);
                      }}
                      onClick={() =>
                        setSelectedUnscheduledId(isSelected ? null : item.id)
                      }
                      className={`rounded-lg px-3 py-2 text-left min-w-[148px] transition-all cursor-grab active:cursor-grabbing ${subjectColorClass(item.subject)} ${
                        isSelected ? 'ring-2 ring-offset-2 ring-indigo-600' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs flex items-center gap-1">
                          <GripVertical className="h-3 w-3 opacity-75" />
                          {item.subject}
                        </span>
                        <span className="rounded bg-white/25 px-1.5 py-0.5 text-[10px] font-mono font-bold">
                          {item.periodsRemaining}P
                        </span>
                      </div>
                      <p className="text-[11px] opacity-90 mt-0.5">{item.teacherName}</p>
                      <p className="text-[10px] opacity-80">Class {item.classSection}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* INLINE QUICK-EDIT PERIOD MODAL (Edit Subject, Teacher, Room, Lock/Pin/Unschedule Anytime) */}
      {editingSlot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          data-testid="quick-edit-period-modal"
        >
          <form
            onSubmit={handleSaveQuickEdit}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Edit Period · Class {editingSlot.classSection}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {editingSlot.day} · Period {editingSlot.period} ({editingSlot.timeRange})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block font-bold text-slate-700">
                Subject
                <input
                  type="text"
                  required
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </label>

              <label className="block font-bold text-slate-700">
                Assigned Teacher
                <input
                  type="text"
                  required
                  list="tt-staff-datalist"
                  value={editTeacher}
                  onChange={(e) => setEditTeacher(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
                <datalist id="tt-staff-datalist">
                  {staffMembers.map((m) => (
                    <option key={m.id} value={m.name} />
                  ))}
                </datalist>
              </label>

              <label className="block font-bold text-slate-700">
                Assigned Room / Lab
                <input
                  type="text"
                  list="tt-rooms-datalist"
                  value={editRoom}
                  onChange={(e) => setEditRoom(e.target.value)}
                  placeholder="e.g., Room F-105 (10-A), Physics Lab (S-210)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
                <datalist id="tt-rooms-datalist">
                  {allAvailableRooms.map((rm) => (
                    <option key={rm} value={rm} />
                  ))}
                </datalist>
              </label>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleLock(editingSlot.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                    lockedSlotIds.includes(editingSlot.id)
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  <Lock className="h-3 w-3" />
                  {lockedSlotIds.includes(editingSlot.id) ? 'Locked' : 'Lock Period'}
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePin(editingSlot.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                    pinnedSlotIds.includes(editingSlot.id)
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  <Pin className="h-3 w-3" />
                  {pinnedSlotIds.includes(editingSlot.id) ? 'Pinned' : 'Pin Period'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextSlots = slots.filter((s) => s.id !== editingSlot.id);
                    const nextUnsched: UnscheduledLessonItem[] = [
                      ...unscheduledLessons,
                      {
                        id: `unsched-${Date.now().toString(36)}`,
                        classSection: editingSlot.classSection,
                        subject: editingSlot.subject,
                        teacherName: editingSlot.teacherName,
                        room: editingSlot.room || `Room ${editingSlot.classSection}`,
                        periodsRemaining: 1,
                        reason: 'Moved to Unscheduled from Quick-Edit',
                      },
                    ];
                    commitWithHistory(nextSlots, nextUnsched);
                    setStatusNotice(
                      `Moved ${editingSlot.classSection} · ${editingSlot.subject} to Unscheduled tray.`,
                    );
                    setEditingSlot(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                >
                  <MinusCircle className="h-3 w-3" />
                  Unschedule
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="save-quick-edit-period-btn"
                className="rounded-lg bg-[#142B46] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
              >
                Save Period Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
