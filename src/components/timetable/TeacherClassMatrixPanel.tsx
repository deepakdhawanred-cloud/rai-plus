import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import type { TimetableSlot } from '../../types';
import {
  TIMETABLE_DAYS,
  type TimetableStaffMember,
  type UnscheduledLessonItem,
} from '../../utils/smartTimetableMasterEngine';

export interface TeacherClassMatrixRow {
  id: string;
  teacherName: string;
  classSection: string;
  subject: string;
  room: string;
  /** Minimum guaranteed periods per day (Mon–Sat). e.g. 1 with weeklyPeriods=8 => 1/day + 2 days get 2P */
  dailyPeriods: number;
  /** Total periods per week across Mon–Sat. Always >= dailyPeriods * 6 and === singlePeriods + doublePeriods * 2 */
  weeklyPeriods: number;
  /** Number of standalone single periods per week */
  singlePeriods: number;
  /** Number of consecutive double-period blocks per week (each block consumes 2 periods) */
  doublePeriods: number;
}

interface TeacherClassMatrixPanelProps {
  schoolId: string;
  slots: TimetableSlot[];
  staffMembers: TimetableStaffMember[];
  periodNumbers: number[];
  onApplyGeneratedMatrix: (params: {
    nextSlots: TimetableSlot[];
    nextUnscheduled: UnscheduledLessonItem[];
    summary: string;
  }) => void;
}

const TEACHING_DAYS_COUNT = 6; // Mon–Sat
const STANDARD_MAX_WEEKLY = 36;

/** Compute a human-readable daily distribution hint, e.g. "1/day + 2 days × 2P" */
function describeDailyDistribution(row: Pick<TeacherClassMatrixRow, 'dailyPeriods' | 'weeklyPeriods'>): string {
  const wk = Math.max(1, row.weeklyPeriods);
  const baseDaily = Math.floor(wk / TEACHING_DAYS_COUNT);
  const extraDays = wk % TEACHING_DAYS_COUNT;
  if (baseDaily === 0) {
    return `${wk} day${wk > 1 ? 's' : ''} × 1P`;
  }
  if (extraDays === 0) {
    return `${baseDaily}/day (all 6 days)`;
  }
  return `${baseDaily}/day + ${extraDays} day${extraDays > 1 ? 's' : ''} × ${baseDaily + 1}P`;
}

function normalizeRowValues(
  row: TeacherClassMatrixRow,
  changed: 'daily' | 'weekly' | 'single' | 'double',
  rawVal: number,
): TeacherClassMatrixRow {
  const val = Math.max(0, Math.min(48, Math.floor(Number.isFinite(rawVal) ? rawVal : 0)));

  if (changed === 'daily') {
    const dailyPeriods = Math.min(6, val);
    const minWeekly = Math.max(1, dailyPeriods * TEACHING_DAYS_COUNT);
    const weeklyPeriods = Math.max(row.weeklyPeriods, minWeekly);
    const doublePeriods = Math.min(row.doublePeriods, Math.floor(weeklyPeriods / 2));
    const singlePeriods = weeklyPeriods - doublePeriods * 2;
    return { ...row, dailyPeriods, weeklyPeriods, singlePeriods, doublePeriods };
  }

  if (changed === 'weekly') {
    const weeklyPeriods = Math.max(1, val);
    const dailyPeriods = Math.min(row.dailyPeriods, Math.floor(weeklyPeriods / TEACHING_DAYS_COUNT));
    const doublePeriods = Math.min(row.doublePeriods, Math.floor(weeklyPeriods / 2));
    const singlePeriods = weeklyPeriods - doublePeriods * 2;
    return { ...row, dailyPeriods, weeklyPeriods, singlePeriods, doublePeriods };
  }

  if (changed === 'double') {
    const doublePeriods = Math.min(24, val);
    const minWeeklyFromDoubles = doublePeriods * 2;
    const weeklyPeriods = Math.max(1, Math.max(row.weeklyPeriods, minWeeklyFromDoubles));
    const singlePeriods = weeklyPeriods - doublePeriods * 2;
    const dailyPeriods = Math.min(row.dailyPeriods, Math.floor(weeklyPeriods / TEACHING_DAYS_COUNT));
    return { ...row, dailyPeriods, weeklyPeriods, singlePeriods, doublePeriods };
  }

  // changed === 'single'
  const singlePeriods = val;
  const weeklyPeriods = Math.max(1, singlePeriods + row.doublePeriods * 2);
  const adjustedSingle = weeklyPeriods - row.doublePeriods * 2;
  const dailyPeriods = Math.min(row.dailyPeriods, Math.floor(weeklyPeriods / TEACHING_DAYS_COUNT));
  return {
    ...row,
    dailyPeriods,
    weeklyPeriods,
    singlePeriods: adjustedSingle,
    doublePeriods: row.doublePeriods,
  };
}

function deriveInitialMatrixRows(slots: TimetableSlot[]): TeacherClassMatrixRow[] {
  const grouped = new Map<string, { slot: TimetableSlot; byDay: Map<string, number[]> }>();

  for (const s of slots) {
    const k = `${s.teacherName}||${s.classSection}||${s.subject}`;
    const cur = grouped.get(k) || { slot: s, byDay: new Map<string, number[]>() };
    const arr = cur.byDay.get(s.day) || [];
    arr.push(s.period);
    cur.byDay.set(s.day, arr);
    grouped.set(k, cur);
  }

  return Array.from(grouped.entries())
    .map(([, v], idx) => {
      let totalPeriods = 0;
      let doubleBlocks = 0;
      let minPerDay = Number.POSITIVE_INFINITY;

      for (const day of TIMETABLE_DAYS) {
        const periods = [...(v.byDay.get(day) || [])].sort((a, b) => a - b);
        totalPeriods += periods.length;
        if (periods.length < minPerDay) minPerDay = periods.length;

        // Greedily count non-overlapping consecutive pairs as double periods
        let i = 0;
        while (i < periods.length - 1) {
          if (periods[i + 1] === periods[i] + 1) {
            doubleBlocks += 1;
            i += 2;
          } else {
            i += 1;
          }
        }
      }

      const weeklyPeriods = Math.max(1, totalPeriods);
      const dailyPeriods =
        minPerDay === Number.POSITIVE_INFINITY ? 0 : Math.min(minPerDay, Math.floor(weeklyPeriods / TEACHING_DAYS_COUNT));
      const singlePeriods = Math.max(0, weeklyPeriods - doubleBlocks * 2);

      return {
        id: `mx-${idx + 1}`,
        teacherName: v.slot.teacherName,
        classSection: v.slot.classSection,
        subject: v.slot.subject,
        room: v.slot.room || `Room ${v.slot.classSection}`,
        dailyPeriods,
        weeklyPeriods,
        singlePeriods,
        doublePeriods: doubleBlocks,
      };
    })
    .sort(
      (a, b) =>
        a.teacherName.localeCompare(b.teacherName) ||
        a.classSection.localeCompare(b.classSection),
    );
}

function effectiveWeeklyPeriods(row: TeacherClassMatrixRow): number {
  return Math.max(1, row.weeklyPeriods);
}

export const TeacherClassMatrixPanel: React.FC<TeacherClassMatrixPanelProps> = ({
  schoolId,
  slots,
  staffMembers,
  periodNumbers,
  onApplyGeneratedMatrix,
}) => {
  const [rows, setRows] = useState<TeacherClassMatrixRow[]>(() => deriveInitialMatrixRows(slots));
  const [search, setSearch] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('ALL');
  const [optimizationNote, setOptimizationNote] = useState<string | null>(null);

  // Quick-add row state (supports both Daily + Weekly and Single + Double simultaneously)
  const [newTeacher, setNewTeacher] = useState(staffMembers[0]?.name || '');
  const [newClass, setNewClass] = useState('10-A');
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newRoom, setNewRoom] = useState('Room F-105 (10-A)');
  const [newDaily, setNewDaily] = useState(1);
  const [newWeekly, setNewWeekly] = useState(8);
  const [newSingles, setNewSingles] = useState(4);
  const [newDoubles, setNewDoubles] = useState(2);

  function updateQuickAdd(changed: 'daily' | 'weekly' | 'single' | 'double', rawVal: number) {
    const normalized = normalizeRowValues(
      {
        id: 'draft',
        teacherName: newTeacher,
        classSection: newClass,
        subject: newSubject,
        room: newRoom,
        dailyPeriods: newDaily,
        weeklyPeriods: newWeekly,
        singlePeriods: newSingles,
        doublePeriods: newDoubles,
      },
      changed,
      rawVal,
    );
    setNewDaily(normalized.dailyPeriods);
    setNewWeekly(normalized.weeklyPeriods);
    setNewSingles(normalized.singlePeriods);
    setNewDoubles(normalized.doublePeriods);
  }

  const motherTeacherSet = useMemo(
    () =>
      new Set(
        staffMembers
          .filter((m) => m.teacherCadre === 'Mother Teacher')
          .map((m) => m.name.trim().toLowerCase()),
      ),
    [staffMembers],
  );

  const allTeachers = useMemo(() => {
    const s = new Set<string>();
    staffMembers.forEach((m) => s.add(m.name));
    rows.forEach((r) => s.add(r.teacherName));
    return Array.from(s).sort();
  }, [staffMembers, rows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (teacherFilter !== 'ALL' && r.teacherName !== teacherFilter) return false;
      if (!q) return true;
      return (
        r.teacherName.toLowerCase().includes(q) ||
        r.classSection.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.room.toLowerCase().includes(q)
      );
    });
  }, [rows, search, teacherFilter]);

  // Real-time workload computation across all teachers
  const liveWorkload = useMemo(() => {
    const byTeacher = new Map<
      string,
      {
        weeklyPeriods: number;
        singleCount: number;
        doubleCount: number;
        classes: Set<string>;
        isMotherTeacher: boolean;
      }
    >();
    for (const r of rows) {
      const cur = byTeacher.get(r.teacherName) || {
        weeklyPeriods: 0,
        singleCount: 0,
        doubleCount: 0,
        classes: new Set<string>(),
        isMotherTeacher: motherTeacherSet.has(r.teacherName.trim().toLowerCase()),
      };
      cur.weeklyPeriods += effectiveWeeklyPeriods(r);
      cur.singleCount += r.singlePeriods;
      cur.doubleCount += r.doublePeriods;
      cur.classes.add(r.classSection);
      byTeacher.set(r.teacherName, cur);
    }
    return Array.from(byTeacher.entries())
      .map(([name, info]) => {
        const cap = info.isMotherTeacher ? 48 : STANDARD_MAX_WEEKLY;
        const used = info.isMotherTeacher ? cap : info.weeklyPeriods;
        const pct = Math.round((used / cap) * 100);
        return {
          name,
          weeklyPeriods: used,
          capacity: cap,
          freePeriods: Math.max(0, cap - used),
          pct,
          singleCount: info.singleCount,
          doubleCount: info.doubleCount,
          classCount: info.classes.size,
          isMotherTeacher: info.isMotherTeacher,
          status: info.isMotherTeacher
            ? ('mother_teacher' as const)
            : used > cap
              ? ('overloaded' as const)
              : used >= cap - 4
                ? ('high' as const)
                : ('balanced' as const),
        };
      })
      .sort((a, b) => b.pct - a.pct || b.weeklyPeriods - a.weeklyPeriods);
  }, [rows, motherTeacherSet]);

  const overloadedCount = liveWorkload.filter((w) => w.status === 'overloaded').length;
  const totalDemandPeriods = useMemo(
    () => rows.reduce((sum, r) => sum + effectiveWeeklyPeriods(r), 0),
    [rows],
  );

  function handleAddRow(e: React.FormEvent) {
    e.preventDefault();
    if (!newTeacher.trim() || !newClass.trim() || !newSubject.trim()) return;
    const row: TeacherClassMatrixRow = {
      id: `mx-${Date.now().toString(36)}`,
      teacherName: newTeacher.trim(),
      classSection: newClass.trim(),
      subject: newSubject.trim(),
      room: newRoom.trim() || `Room ${newClass.trim()}`,
      dailyPeriods: newDaily,
      weeklyPeriods: newWeekly,
      singlePeriods: newSingles,
      doublePeriods: newDoubles,
    };
    setRows((prev) => [row, ...prev]);
    setOptimizationNote(
      `Added ${row.teacherName} → Class ${row.classSection} (${row.subject}): ${row.dailyPeriods}/day, ${row.weeklyPeriods}/wk (${row.singlePeriods} Single + ${row.doublePeriods} Double).`,
    );
  }

  function handleAutoOptimizeWorkload() {
    const overloaded = liveWorkload.filter((w) => w.status === 'overloaded');
    if (overloaded.length === 0) {
      setOptimizationNote('All teachers are already within optimal weekly workload limits (≤ 36 periods/wk).');
      return;
    }

    const underloaded = liveWorkload
      .filter((w) => !w.isMotherTeacher && w.weeklyPeriods <= 24)
      .sort((a, b) => a.weeklyPeriods - b.weeklyPeriods);

    let rebalancedCount = 0;
    const nextRows = rows.map((r) => ({ ...r }));
    const loadMap = new Map(liveWorkload.map((w) => [w.name, w.weeklyPeriods]));

    for (const ov of overloaded) {
      let excess = (loadMap.get(ov.name) || 0) - STANDARD_MAX_WEEKLY;
      for (let idx = 0; idx < nextRows.length; idx += 1) {
        if (excess <= 0) break;
        const row = nextRows[idx];
        if (row.teacherName !== ov.name) continue;
        const wk = effectiveWeeklyPeriods(row);
        const candidate = underloaded.find(
          (u) => (loadMap.get(u.name) || 0) + wk <= STANDARD_MAX_WEEKLY,
        );
        if (candidate) {
          row.teacherName = candidate.name;
          loadMap.set(ov.name, (loadMap.get(ov.name) || 0) - wk);
          loadMap.set(candidate.name, (loadMap.get(candidate.name) || 0) + wk);
          excess -= wk;
          rebalancedCount += 1;
        } else if (row.weeklyPeriods > Math.max(3, row.dailyPeriods * TEACHING_DAYS_COUNT)) {
          const minKeep = Math.max(3, row.dailyPeriods * TEACHING_DAYS_COUNT);
          const trim = Math.min(excess, row.weeklyPeriods - minKeep);
          nextRows[idx] = normalizeRowValues(row, 'weekly', row.weeklyPeriods - trim);
          loadMap.set(ov.name, (loadMap.get(ov.name) || 0) - trim);
          excess -= trim;
          rebalancedCount += 1;
        }
      }
    }

    setRows(nextRows);
    setOptimizationNote(
      rebalancedCount > 0
        ? `Real-time optimizer rebalanced ${rebalancedCount} assignment(s) across faculty while preserving daily minimums & Mother Teacher locks.`
        : 'Overloaded teachers detected — add an additional teacher or reduce weekly periods on high-load rows.',
    );
  }

  function handleBuildTimetableFromMatrix() {
    const teacherBusy = new Set<string>();
    const classBusy = new Set<string>();
    const roomBusy = new Set<string>();
    const placed: TimetableSlot[] = [];
    const unscheduled: UnscheduledLessonItem[] = [];

    const availPeriods = periodNumbers.length > 0 ? periodNumbers : [1, 2, 3, 4, 5, 6, 7, 8];
    const orderedRows = [...rows].sort(
      (a, b) =>
        b.doublePeriods - a.doublePeriods ||
        b.dailyPeriods - a.dailyPeriods ||
        b.weeklyPeriods - a.weeklyPeriods,
    );

    let seq = 1;
    for (const row of orderedRows) {
      let remainingDoubles = row.doublePeriods;
      let remainingSingles = row.singlePeriods;
      const dayLoad = new Map<string, number>();

      // Helper to place one single period on a specific day
      const tryPlaceSingleOnDay = (day: (typeof TIMETABLE_DAYS)[number]): boolean => {
        for (const p of availPeriods) {
          const kt = `${day}|${p}|${row.teacherName.toLowerCase()}`;
          const kc = `${day}|${p}|${row.classSection}`;
          const kr = `${day}|${p}|${row.room}`;
          if (teacherBusy.has(kt) || classBusy.has(kc) || roomBusy.has(kr)) continue;
          teacherBusy.add(kt);
          classBusy.add(kc);
          roomBusy.add(kr);
          placed.push({
            id: `tt-mx-${seq++}`,
            schoolId,
            day,
            period: p,
            timeRange: `P${p}`,
            classSection: row.classSection,
            subject: row.subject,
            teacherName: row.teacherName,
            room: row.room,
          });
          dayLoad.set(day, (dayLoad.get(day) || 0) + 1);
          return true;
        }
        return false;
      };

      // 1. Place exact count of consecutive DOUBLE blocks on distinct least-loaded days
      while (remainingDoubles > 0) {
        let didPlacePair = false;
        const sortedDays = [...TIMETABLE_DAYS].sort(
          (a, b) => (dayLoad.get(a) || 0) - (dayLoad.get(b) || 0),
        );
        for (const day of sortedDays) {
          for (let i = 0; i < availPeriods.length - 1; i += 1) {
            const p1 = availPeriods[i];
            const p2 = availPeriods[i + 1];
            if (p2 !== p1 + 1) continue;
            const k1t = `${day}|${p1}|${row.teacherName.toLowerCase()}`;
            const k2t = `${day}|${p2}|${row.teacherName.toLowerCase()}`;
            const k1c = `${day}|${p1}|${row.classSection}`;
            const k2c = `${day}|${p2}|${row.classSection}`;
            const k1r = `${day}|${p1}|${row.room}`;
            const k2r = `${day}|${p2}|${row.room}`;
            if (
              teacherBusy.has(k1t) ||
              teacherBusy.has(k2t) ||
              classBusy.has(k1c) ||
              classBusy.has(k2c) ||
              roomBusy.has(k1r) ||
              roomBusy.has(k2r)
            ) {
              continue;
            }
            for (const p of [p1, p2]) {
              teacherBusy.add(`${day}|${p}|${row.teacherName.toLowerCase()}`);
              classBusy.add(`${day}|${p}|${row.classSection}`);
              roomBusy.add(`${day}|${p}|${row.room}`);
              placed.push({
                id: `tt-mx-${seq++}`,
                schoolId,
                day,
                period: p,
                timeRange: `P${p}`,
                classSection: row.classSection,
                subject: `${row.subject} (Double)`,
                teacherName: row.teacherName,
                room: row.room,
              });
            }
            dayLoad.set(day, (dayLoad.get(day) || 0) + 2);
            remainingDoubles -= 1;
            didPlacePair = true;
            break;
          }
          if (didPlacePair) break;
        }
        if (!didPlacePair) break;
      }

      // If any double block couldn't fit consecutively, convert its 2 periods to singles as fallback
      if (remainingDoubles > 0) {
        remainingSingles += remainingDoubles * 2;
        remainingDoubles = 0;
      }

      // 2. Guarantee daily minimum floor across Mon–Sat (e.g. Daily=1 ensures every day has >= 1P)
      if (row.dailyPeriods > 0 && remainingSingles > 0) {
        for (const day of TIMETABLE_DAYS) {
          while ((dayLoad.get(day) || 0) < row.dailyPeriods && remainingSingles > 0) {
            if (!tryPlaceSingleOnDay(day)) break;
            remainingSingles -= 1;
          }
        }
      }

      // 3. Distribute remaining single periods evenly across least-loaded days (e.g. +2 extra days get 2P)
      while (remainingSingles > 0) {
        let didPlace = false;
        const sortedDays = [...TIMETABLE_DAYS].sort(
          (a, b) => (dayLoad.get(a) || 0) - (dayLoad.get(b) || 0),
        );
        for (const day of sortedDays) {
          if (tryPlaceSingleOnDay(day)) {
            remainingSingles -= 1;
            didPlace = true;
            break;
          }
        }
        if (!didPlace) break;
      }

      if (remainingSingles > 0) {
        unscheduled.push({
          id: `unsched-mx-${row.id}`,
          classSection: row.classSection,
          subject: row.subject,
          teacherName: row.teacherName,
          room: row.room,
          periodsRemaining: remainingSingles,
          reason: 'No clash-free slot left in weekly grid',
        });
      }
    }

    onApplyGeneratedMatrix({
      nextSlots: placed,
      nextUnscheduled: unscheduled,
      summary: `Generated ${placed.length} clash-free periods honoring Daily + Weekly and Single + Double rules (${unscheduled.length} unscheduled).`,
    });
  }

  return (
    <div className="space-y-4" data-testid="teacher-class-matrix-panel">
      {/* Top Action Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#142B46]" />
            Pre-Timetable Teacher–Class Period Matrix ({rows.length} Assignments · {totalDemandPeriods} Weekly Periods)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Set both <strong>Daily Min + Weekly Total</strong> (e.g. Daily 1 + Weekly 8 ⇒ 2 days get 2 periods) and exact{' '}
            <strong>Single + Double Period</strong> counts with live workload optimization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="matrix-optimize-workload-btn"
            onClick={handleAutoOptimizeWorkload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Optimize Workload {overloadedCount > 0 ? `(${overloadedCount} Overloaded)` : ''}
          </button>
          <button
            type="button"
            data-testid="matrix-apply-generate-btn"
            onClick={handleBuildTimetableFromMatrix}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
          >
            <Zap className="h-3.5 w-3.5" />
            Apply Matrix &amp; Generate Timetable
          </button>
        </div>
      </div>

      {optimizationNote && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{optimizationNote}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT 8 COLS: EDITABLE TEACHER × CLASS MATRIX */}
        <div className="xl:col-span-8 space-y-3">
          {/* Quick-Add New Matrix Row */}
          <form
            onSubmit={handleAddRow}
            className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5 space-y-2.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-[#142B46] flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Add Teacher–Class Period Requirement
              </p>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800">
                Preview: {describeDailyDistribution({ dailyPeriods: newDaily, weeklyPeriods: newWeekly })} ·{' '}
                {newSingles} Single + {newDoubles} Double = {newWeekly}P/wk
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                type="text"
                required
                list="matrix-teachers-list"
                value={newTeacher}
                onChange={(e) => setNewTeacher(e.target.value)}
                placeholder="Teacher name"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <datalist id="matrix-teachers-list">
                {allTeachers.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
              <input
                type="text"
                required
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                placeholder="Class (e.g. 10-A)"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                required
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Subject"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={newRoom}
                onChange={(e) => setNewRoom(e.target.value)}
                placeholder="Room / Lab"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
              <label className="block text-[10px] font-bold text-slate-600">
                Daily Min (0–6)
                <input
                  type="number"
                  min={0}
                  max={6}
                  data-testid="matrix-add-daily"
                  value={newDaily}
                  onChange={(e) => updateQuickAdd('daily', Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block text-[10px] font-bold text-slate-600">
                Weekly Total (P/wk)
                <input
                  type="number"
                  min={1}
                  max={48}
                  data-testid="matrix-add-weekly"
                  value={newWeekly}
                  onChange={(e) => updateQuickAdd('weekly', Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-mono font-bold text-[#142B46]"
                />
              </label>
              <label className="block text-[10px] font-bold text-slate-600">
                Single Periods (×1)
                <input
                  type="number"
                  min={0}
                  max={48}
                  data-testid="matrix-add-singles"
                  value={newSingles}
                  onChange={(e) => updateQuickAdd('single', Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-mono font-bold text-slate-800"
                />
              </label>
              <label className="block text-[10px] font-bold text-indigo-700">
                Double Blocks (×2)
                <input
                  type="number"
                  min={0}
                  max={24}
                  data-testid="matrix-add-doubles"
                  value={newDoubles}
                  onChange={(e) => updateQuickAdd('double', Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-indigo-300 bg-indigo-50/70 px-2 py-1.5 text-xs font-mono font-bold text-indigo-900"
                />
              </label>
              <button
                type="submit"
                data-testid="matrix-add-row-btn"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#142B46] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Row
              </button>
            </div>
          </form>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teacher, class, subject, or room..."
                className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option value="ALL">All Teachers ({allTeachers.length})</option>
              {allTeachers.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Editable Matrix Table */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                  <th className="py-2.5 px-3 font-bold">Teacher</th>
                  <th className="py-2.5 px-2 font-bold">Class</th>
                  <th className="py-2.5 px-2 font-bold">Subject &amp; Room</th>
                  <th className="py-2.5 px-2 font-bold">Daily Min</th>
                  <th className="py-2.5 px-2 font-bold">Weekly Total</th>
                  <th className="py-2.5 px-2 font-bold">Singles (×1)</th>
                  <th className="py-2.5 px-2 font-bold text-indigo-700">Doubles (×2)</th>
                  <th className="py-2.5 px-2 font-bold">Auto Split</th>
                  <th className="py-2.5 px-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((row) => {
                  const splitLabel = describeDailyDistribution(row);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/60">
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.teacherName}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id ? { ...r, teacherName: e.target.value } : r,
                              ),
                            )
                          }
                          className="w-32 rounded border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          value={row.classSection}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id ? { ...r, classSection: e.target.value } : r,
                              ),
                            )
                          }
                          className="w-16 rounded border border-slate-200 px-2 py-1 text-xs font-bold text-[#142B46]"
                        />
                      </td>
                      <td className="py-2 px-2 space-y-1">
                        <input
                          type="text"
                          value={row.subject}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id ? { ...r, subject: e.target.value } : r,
                              ),
                            )
                          }
                          className="w-32 rounded border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-800"
                        />
                        <input
                          type="text"
                          value={row.room}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id ? { ...r, room: e.target.value } : r,
                              ),
                            )
                          }
                          className="block w-32 rounded border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-600"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          max={6}
                          aria-label={`Daily minimum periods for ${row.teacherName} ${row.classSection}`}
                          value={row.dailyPeriods}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? normalizeRowValues(r, 'daily', Number(e.target.value))
                                  : r,
                              ),
                            )
                          }
                          className="w-12 rounded border border-slate-200 px-1.5 py-1 font-mono text-xs font-bold text-slate-800"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={1}
                          max={48}
                          aria-label={`Weekly total periods for ${row.teacherName} ${row.classSection}`}
                          value={row.weeklyPeriods}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? normalizeRowValues(r, 'weekly', Number(e.target.value))
                                  : r,
                              ),
                            )
                          }
                          className="w-14 rounded border border-[#142B46]/30 bg-slate-50 px-1.5 py-1 font-mono text-xs font-bold text-[#142B46]"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          max={48}
                          aria-label={`Single periods for ${row.teacherName} ${row.classSection}`}
                          value={row.singlePeriods}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? normalizeRowValues(r, 'single', Number(e.target.value))
                                  : r,
                              ),
                            )
                          }
                          className="w-12 rounded border border-slate-200 px-1.5 py-1 font-mono text-xs font-bold text-slate-700"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          max={24}
                          aria-label={`Double blocks for ${row.teacherName} ${row.classSection}`}
                          value={row.doublePeriods}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? normalizeRowValues(r, 'double', Number(e.target.value))
                                  : r,
                              ),
                            )
                          }
                          className={`w-12 rounded border px-1.5 py-1 font-mono text-xs font-bold ${
                            row.doublePeriods > 0
                              ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        />
                      </td>
                      <td className="py-2 px-2">
                        <div className="space-y-0.5">
                          <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 whitespace-nowrap">
                            {splitLabel}
                          </span>
                          <p className="text-[10px] font-mono text-slate-500 whitespace-nowrap">
                            {row.singlePeriods}S + {row.doublePeriods}D = {row.weeklyPeriods}P
                          </p>
                        </div>
                      </td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                          title="Remove row"
                          className="rounded p-1 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT 4 COLS: REAL-TIME TEACHER WORKLOAD OPTIMIZER */}
        <div
          className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-3 sticky top-4"
          data-testid="realtime-workload-optimizer"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <h3 className="text-xs font-bold text-slate-900">Real-Time Teacher Workload</h3>
              <p className="text-[11px] text-slate-500">
                Updates live as you edit periods · Cap {STANDARD_MAX_WEEKLY}P/wk
              </p>
            </div>
            {overloadedCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                <AlertTriangle className="h-3 w-3" />
                {overloadedCount} Overloaded
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                <CheckCircle2 className="h-3 w-3" />
                Balanced
              </span>
            )}
          </div>

          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {liveWorkload.map((w) => (
              <div
                key={w.name}
                className={`rounded-lg border p-2.5 space-y-1.5 ${
                  w.status === 'overloaded'
                    ? 'border-rose-200 bg-rose-50/50'
                    : w.status === 'mother_teacher'
                      ? 'border-rose-200 bg-rose-50/30'
                      : 'border-slate-100 bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 truncate">{w.name}</span>
                  <span className="font-mono text-[11px] font-bold text-slate-700 shrink-0">
                    {w.weeklyPeriods}/{w.capacity}P ({w.pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      w.status === 'overloaded'
                        ? 'bg-rose-600'
                        : w.status === 'mother_teacher'
                          ? 'bg-rose-500'
                          : w.status === 'high'
                            ? 'bg-amber-500'
                            : 'bg-emerald-600'
                    }`}
                    style={{ width: `${Math.min(100, w.pct)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>
                    {w.isMotherTeacher
                      ? 'Mother Teacher · Full-Day (0 Free)'
                      : `${w.classCount} classes · ${w.freePeriods} free/wk`}
                  </span>
                  <span className="font-semibold text-indigo-700">
                    {w.singleCount}S + {w.doubleCount}D
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
