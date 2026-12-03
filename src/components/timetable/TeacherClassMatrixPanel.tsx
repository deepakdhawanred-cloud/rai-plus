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
  cadence: 'weekly' | 'daily';
  periodsCount: number; // per week if weekly, per day if daily
  periodFormat: 'single' | 'double';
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

function deriveInitialMatrixRows(slots: TimetableSlot[]): TeacherClassMatrixRow[] {
  const grouped = new Map<string, { slot: TimetableSlot; count: number; hasConsecutive: boolean }>();
  const byDayKey = new Map<string, number[]>();

  for (const s of slots) {
    const k = `${s.teacherName}||${s.classSection}||${s.subject}`;
    const cur = grouped.get(k) || { slot: s, count: 0, hasConsecutive: false };
    cur.count += 1;
    grouped.set(k, cur);

    const dk = `${k}||${s.day}`;
    const arr = byDayKey.get(dk) || [];
    arr.push(s.period);
    byDayKey.set(dk, arr);
  }

  for (const [dk, periods] of byDayKey.entries()) {
    const sorted = [...periods].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i] === sorted[i - 1] + 1) {
        const k = dk.split('||').slice(0, 3).join('||');
        const entry = grouped.get(k);
        if (entry) entry.hasConsecutive = true;
      }
    }
  }

  return Array.from(grouped.entries())
    .map(([, v], idx) => {
      const isDailyExact = v.count >= TEACHING_DAYS_COUNT && v.count % TEACHING_DAYS_COUNT === 0;
      return {
        id: `mx-${idx + 1}`,
        teacherName: v.slot.teacherName,
        classSection: v.slot.classSection,
        subject: v.slot.subject,
        room: v.slot.room || `Room ${v.slot.classSection}`,
        cadence: (isDailyExact ? 'daily' : 'weekly') as 'weekly' | 'daily',
        periodsCount: isDailyExact ? v.count / TEACHING_DAYS_COUNT : v.count,
        periodFormat: (v.hasConsecutive ? 'double' : 'single') as 'single' | 'double',
      };
    })
    .sort(
      (a, b) =>
        a.teacherName.localeCompare(b.teacherName) ||
        a.classSection.localeCompare(b.classSection),
    );
}

function effectiveWeeklyPeriods(row: TeacherClassMatrixRow): number {
  const base = row.cadence === 'daily' ? row.periodsCount * TEACHING_DAYS_COUNT : row.periodsCount;
  return Math.max(1, base);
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

  // Quick-add row state
  const [newTeacher, setNewTeacher] = useState(staffMembers[0]?.name || '');
  const [newClass, setNewClass] = useState('10-A');
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newRoom, setNewRoom] = useState('Room F-105 (10-A)');
  const [newCadence, setNewCadence] = useState<'weekly' | 'daily'>('weekly');
  const [newCount, setNewCount] = useState(6);
  const [newFormat, setNewFormat] = useState<'single' | 'double'>('single');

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
      { weeklyPeriods: number; doubleRows: number; classes: Set<string>; isMotherTeacher: boolean }
    >();
    for (const r of rows) {
      const cur = byTeacher.get(r.teacherName) || {
        weeklyPeriods: 0,
        doubleRows: 0,
        classes: new Set<string>(),
        isMotherTeacher: motherTeacherSet.has(r.teacherName.trim().toLowerCase()),
      };
      cur.weeklyPeriods += effectiveWeeklyPeriods(r);
      if (r.periodFormat === 'double') cur.doubleRows += 1;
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
          doubleRows: info.doubleRows,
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
    setRows((prev) => [
      {
        id: `mx-${Date.now().toString(36)}`,
        teacherName: newTeacher.trim(),
        classSection: newClass.trim(),
        subject: newSubject.trim(),
        room: newRoom.trim() || `Room ${newClass.trim()}`,
        cadence: newCadence,
        periodsCount: Math.max(1, newCount),
        periodFormat: newFormat,
      },
      ...prev,
    ]);
    setOptimizationNote(`Added ${newTeacher.trim()} → Class ${newClass.trim()} (${newSubject.trim()}).`);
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
      for (const row of nextRows) {
        if (excess <= 0) break;
        if (row.teacherName !== ov.name) continue;
        const wk = effectiveWeeklyPeriods(row);
        // Try reassigning to an underloaded non-Mother-Teacher colleague first
        const candidate = underloaded.find(
          (u) => (loadMap.get(u.name) || 0) + wk <= STANDARD_MAX_WEEKLY,
        );
        if (candidate) {
          row.teacherName = candidate.name;
          loadMap.set(ov.name, (loadMap.get(ov.name) || 0) - wk);
          loadMap.set(candidate.name, (loadMap.get(candidate.name) || 0) + wk);
          excess -= wk;
          rebalancedCount += 1;
        } else if (row.cadence === 'weekly' && row.periodsCount > 3) {
          const trim = Math.min(excess, row.periodsCount - 3);
          row.periodsCount -= trim;
          loadMap.set(ov.name, (loadMap.get(ov.name) || 0) - trim);
          excess -= trim;
          rebalancedCount += 1;
        }
      }
    }

    setRows(nextRows);
    setOptimizationNote(
      rebalancedCount > 0
        ? `Real-time optimizer rebalanced ${rebalancedCount} assignment(s) across faculty while keeping Mother Teachers locked to their full-day classes.`
        : 'Overloaded teachers detected — add an additional teacher or reduce periods on high-load rows.',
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
        (b.periodFormat === 'double' ? 1 : 0) - (a.periodFormat === 'double' ? 1 : 0) ||
        effectiveWeeklyPeriods(b) - effectiveWeeklyPeriods(a),
    );

    let seq = 1;
    for (const row of orderedRows) {
      let remaining = effectiveWeeklyPeriods(row);
      const dayLoad = new Map<string, number>();

      // Place double consecutive periods first when periodFormat === 'double'
      if (row.periodFormat === 'double') {
        while (remaining >= 2) {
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
              remaining -= 2;
              didPlacePair = true;
              break;
            }
            if (didPlacePair) break;
          }
          if (!didPlacePair) break;
        }
      }

      // Place remaining single periods spread evenly across Mon–Sat
      while (remaining > 0) {
        let didPlace = false;
        const sortedDays = [...TIMETABLE_DAYS].sort(
          (a, b) => (dayLoad.get(a) || 0) - (dayLoad.get(b) || 0),
        );
        for (const day of sortedDays) {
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
            remaining -= 1;
            didPlace = true;
            break;
          }
          if (didPlace) break;
        }
        if (!didPlace) break;
      }

      if (remaining > 0) {
        unscheduled.push({
          id: `unsched-mx-${row.id}`,
          classSection: row.classSection,
          subject: row.subject,
          teacherName: row.teacherName,
          room: row.room,
          periodsRemaining: remaining,
          reason: 'No clash-free slot left in weekly grid',
        });
      }
    }

    onApplyGeneratedMatrix({
      nextSlots: placed,
      nextUnscheduled: unscheduled,
      summary: `Generated ${placed.length} clash-free periods from Teacher–Class Matrix (${unscheduled.length} unscheduled).`,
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
            Configure every teacher’s class, subject, room, weekly/daily period count, and single/double block format with real-time workload optimization.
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
            <p className="font-bold text-[#142B46] flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              Add Teacher–Class Period Requirement
            </p>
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
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={newCadence}
                onChange={(e) => setNewCadence(e.target.value as 'weekly' | 'daily')}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="weekly">Weekly Periods</option>
                <option value="daily">Daily Periods (×6 days)</option>
              </select>
              <input
                type="number"
                min={1}
                max={24}
                value={newCount}
                onChange={(e) => setNewCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
              />
              <select
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value as 'single' | 'double')}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="single">Single Period</option>
                <option value="double">Double Period (Consecutive)</option>
              </select>
              <button
                type="submit"
                data-testid="matrix-add-row-btn"
                className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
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
                  <th className="py-2.5 px-2 font-bold">Weekly / Daily</th>
                  <th className="py-2.5 px-2 font-bold">Periods</th>
                  <th className="py-2.5 px-2 font-bold">Single / Double</th>
                  <th className="py-2.5 px-2 font-bold text-right">Wk Total</th>
                  <th className="py-2.5 px-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((row) => {
                  const wkTotal = effectiveWeeklyPeriods(row);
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
                          className="w-20 rounded border border-slate-200 px-2 py-1 text-xs font-bold text-[#142B46]"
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
                          className="w-36 rounded border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-800"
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
                          className="block w-36 rounded border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-600"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <select
                          value={row.cadence}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? { ...r, cadence: e.target.value as 'weekly' | 'daily' }
                                  : r,
                              ),
                            )
                          }
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
                        >
                          <option value="weekly">Weekly</option>
                          <option value="daily">Daily</option>
                        </select>
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={1}
                          max={24}
                          value={row.periodsCount}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? { ...r, periodsCount: Math.max(1, Number(e.target.value) || 1) }
                                  : r,
                              ),
                            )
                          }
                          className="w-14 rounded border border-slate-200 px-2 py-1 font-mono text-xs font-bold"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <select
                          value={row.periodFormat}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? { ...r, periodFormat: e.target.value as 'single' | 'double' }
                                  : r,
                              ),
                            )
                          }
                          className={`rounded border px-2 py-1 text-[11px] font-bold ${
                            row.periodFormat === 'double'
                              ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <option value="single">Single</option>
                          <option value="double">Double</option>
                        </select>
                      </td>
                      <td className="py-2 px-2 text-right font-mono font-bold text-slate-800">
                        {wkTotal}P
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
                  {w.doubleRows > 0 && (
                    <span className="font-semibold text-indigo-700">
                      {w.doubleRows} Double Block{w.doubleRows > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
