import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { TeacherLeaveRequest, TimetableSlot } from '../../types';
import type {
  AvailabilityCellOverrideStatus,
  TeacherAvailabilityOverride,
} from '../../types/idCardAndFamily';
import {
  TIMETABLE_DAYS,
  type TimetableStaffMember,
} from '../../utils/smartTimetableMasterEngine';
import { apiRequest } from '../../utils/api';

interface TeacherAvailabilityMatrixPanelProps {
  slots: TimetableSlot[];
  staffMembers: TimetableStaffMember[];
  leaveRequests: TeacherLeaveRequest[];
  periodNumbers: number[];
  token: string;
  canEdit: boolean;
  onRefresh: () => Promise<void>;
}

type CellState = 'Available' | 'Assigned' | 'Unavailable' | 'On Leave' | 'Reserved' | 'Not Working';

const CELL_STYLES: Record<CellState, string> = {
  Available: 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100',
  Assigned: 'bg-blue-50 border-blue-200 text-blue-900 hover:bg-blue-100',
  Unavailable: 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100',
  'On Leave': 'bg-amber-100 border-amber-300 text-amber-950',
  Reserved: 'bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100',
  'Not Working': 'bg-slate-100 border-slate-200 text-slate-500',
};

export const TeacherAvailabilityMatrixPanel: React.FC<TeacherAvailabilityMatrixPanelProps> = ({
  slots,
  staffMembers,
  leaveRequests,
  periodNumbers,
  token,
  canEdit,
  onRefresh,
}) => {
  const [selectedDay, setSelectedDay] = useState<(typeof TIMETABLE_DAYS)[number]>('Monday');
  const [search, setSearch] = useState('');
  const [overrides, setOverrides] = useState<TeacherAvailabilityOverride[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Contextual Cell Editor Modal
  const [activeCell, setActiveCell] = useState<{
    teacherName: string;
    day: string;
    period: number;
    state: CellState;
    slot?: TimetableSlot;
    override?: TeacherAvailabilityOverride;
  } | null>(null);

  const [editClass, setEditClass] = useState('10-A');
  const [editSubject, setEditSubject] = useState('Mathematics');
  const [editRoom, setEditRoom] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [busy, setBusy] = useState(false);

  const loadAvailability = useCallback(async () => {
    try {
      const res = await apiRequest<{ overrides: TeacherAvailabilityOverride[] }>(
        '/api/timetable/availability',
        { method: 'GET' },
        token,
      );
      setOverrides(res.overrides || []);
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    void loadAvailability();
  }, [loadAvailability]);

  const teachers = useMemo(() => {
    const names = new Set<string>();
    staffMembers.forEach((m) => names.add(m.name));
    slots.forEach((s) => names.add(s.teacherName));
    const q = search.trim().toLowerCase();
    return Array.from(names)
      .filter((n) => !q || n.toLowerCase().includes(q))
      .sort();
  }, [staffMembers, slots, search]);

  const periods = periodNumbers.length > 0 ? periodNumbers : [1, 2, 3, 4, 5, 6, 7, 8];

  const approvedLeaveTeacherSet = useMemo(
    () =>
      new Set(
        leaveRequests
          .filter((l) => l.status === 'Approved')
          .map((l) => l.teacherName.trim().toLowerCase()),
      ),
    [leaveRequests],
  );

  function getCellInfo(teacherName: string, day: string, period: number) {
    const slot = slots.find(
      (s) => s.day === day && s.period === period && s.teacherName.toLowerCase() === teacherName.toLowerCase(),
    );
    const override = overrides.find(
      (o) => o.day === day && o.period === period && o.teacherName.toLowerCase() === teacherName.toLowerCase(),
    );
    if (approvedLeaveTeacherSet.has(teacherName.toLowerCase())) {
      return { state: 'On Leave' as CellState, slot, override };
    }
    if (override) {
      return { state: override.status as CellState, slot, override };
    }
    if (slot) {
      return { state: 'Assigned' as CellState, slot, override };
    }
    return { state: 'Available' as CellState, slot, override };
  }

  function openCell(teacherName: string, day: string, period: number) {
    const info = getCellInfo(teacherName, day, period);
    setActiveCell({ teacherName, day, period, ...info });
    setEditClass(info.slot?.classSection || '10-A');
    setEditSubject(info.slot?.subject || 'Mathematics');
    setEditRoom(info.slot?.room || '');
    setOverrideReason(info.override?.reason || '');
  }

  async function handleAssignSlot(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCell) return;
    setBusy(true);
    setFeedback(null);
    try {
      await apiRequest(
        '/api/timetable/availability/assign-slot',
        {
          method: 'POST',
          body: JSON.stringify({
            teacherName: activeCell.teacherName,
            day: activeCell.day,
            period: activeCell.period,
            classSection: editClass,
            subject: editSubject,
            room: editRoom || `Room ${editClass}`,
          }),
        },
        token,
      );
      setActiveCell(null);
      await Promise.all([onRefresh(), loadAvailability()]);
      setFeedback({
        type: 'ok',
        text: `Assigned ${activeCell.teacherName} → Class ${editClass} (${editSubject}) on ${activeCell.day} P${activeCell.period}.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Conflict detected.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleSetOverride(status: AvailabilityCellOverrideStatus | 'Release') {
    if (!activeCell) return;
    setBusy(true);
    setFeedback(null);
    try {
      await apiRequest(
        '/api/timetable/availability/override',
        {
          method: 'POST',
          body: JSON.stringify({
            teacherName: activeCell.teacherName,
            day: activeCell.day,
            period: activeCell.period,
            status,
            reason: overrideReason,
          }),
        },
        token,
      );
      setActiveCell(null);
      await loadAvailability();
      setFeedback({
        type: 'ok',
        text: `Updated ${activeCell.teacherName} (${activeCell.day} P${activeCell.period}) → ${status}.`,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4" data-testid="teacher-availability-matrix-panel">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-[#142B46]" />
              Clickable Weekly Teacher Availability Matrix ({teachers.length} Teachers)
            </h2>
            <p className="text-xs text-slate-500">
              Click any period cell to assign a class/subject (with live double-booking prevention), reserve for duty, or mark unavailable.
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {TIMETABLE_DAYS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDay(d)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                  selectedDay === d ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="relative min-w-[220px]">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter teacher..."
              className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-1 text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 font-bold">
            {(['Available', 'Assigned', 'Unavailable', 'On Leave', 'Reserved', 'Not Working'] as CellState[]).map(
              (st) => (
                <span key={st} className={`rounded-full border px-2 py-0.5 text-[10px] ${CELL_STYLES[st]}`}>
                  {st}
                </span>
              ),
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2 text-xs font-semibold flex items-center justify-between ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <span className="flex items-center gap-1.5">
            {feedback.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
              <th className="py-2.5 px-3 font-bold">Teacher ({selectedDay})</th>
              {periods.map((p) => (
                <th key={p} className="py-2.5 px-1.5 font-bold text-center">
                  P{p}
                </th>
              ))}
              <th className="py-2.5 px-2 font-bold text-right">Day / Wk Load</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {teachers.map((tName) => {
              const dayCount = slots.filter(
                (s) => s.day === selectedDay && s.teacherName.toLowerCase() === tName.toLowerCase(),
              ).length;
              const wkCount = slots.filter(
                (s) => s.teacherName.toLowerCase() === tName.toLowerCase(),
              ).length;
              return (
                <tr key={tName} className="hover:bg-slate-50/50">
                  <td className="py-2 px-3 font-bold text-slate-900 whitespace-nowrap">{tName}</td>
                  {periods.map((p) => {
                    const info = getCellInfo(tName, selectedDay, p);
                    return (
                      <td key={p} className="py-1.5 px-1 text-center">
                        <button
                          type="button"
                          onClick={() => openCell(tName, selectedDay, p)}
                          className={`w-full min-w-[78px] rounded-lg border px-1.5 py-1.5 text-[10px] font-bold transition ${CELL_STYLES[info.state]}`}
                        >
                          {info.state === 'Assigned' && info.slot ? (
                            <div className="leading-tight">
                              <div>{info.slot.classSection}</div>
                              <div className="font-normal truncate max-w-[74px]">{info.slot.subject}</div>
                            </div>
                          ) : (
                            info.state
                          )}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-2 px-2 text-right font-mono font-bold text-slate-700 whitespace-nowrap">
                    {dayCount}P / {wkCount}P
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Contextual Cell Action Modal */}
      {activeCell && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 p-5 space-y-4 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#142B46]" />
                  {activeCell.teacherName} — {activeCell.day} Period {activeCell.period}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Current Status: <strong>{activeCell.state}</strong>
                  {activeCell.override?.reason ? ` (${activeCell.override.reason})` : ''}
                </p>
              </div>
              <button type="button" onClick={() => setActiveCell(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>

            {canEdit ? (
              <>
                <form onSubmit={handleAssignSlot} className="space-y-2.5 border-b border-slate-100 pb-3">
                  <p className="font-bold text-[#142B46] flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    Assign / Change Class &amp; Subject (Clash-Checked)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={editClass}
                      onChange={(e) => setEditClass(e.target.value)}
                      placeholder="Class (10-A)"
                      className="rounded-lg border border-slate-300 px-2 py-1.5 font-semibold"
                    />
                    <input
                      type="text"
                      required
                      value={editSubject}
                      onChange={(e) => setEditSubject(e.target.value)}
                      placeholder="Subject"
                      className="rounded-lg border border-slate-300 px-2 py-1.5"
                    />
                    <input
                      type="text"
                      value={editRoom}
                      onChange={(e) => setEditRoom(e.target.value)}
                      placeholder="Room"
                      className="rounded-lg border border-slate-300 px-2 py-1.5"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full rounded-lg bg-[#142B46] py-2 font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
                  >
                    {busy ? 'Validating & Saving...' : 'Save Timetable Assignment'}
                  </button>
                </form>

                <div className="space-y-2">
                  <p className="font-bold text-slate-700 flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5" />
                    Mark Availability / Reserve Period
                  </p>
                  <input
                    type="text"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="Reason (e.g. Exam Duty, Parent Meeting, Part-time off)"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleSetOverride('Unavailable')}
                      className="rounded-lg bg-rose-600 px-2.5 py-1.5 font-bold text-white hover:bg-rose-700"
                    >
                      Mark Unavailable
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSetOverride('Reserved')}
                      className="rounded-lg bg-indigo-600 px-2.5 py-1.5 font-bold text-white hover:bg-indigo-700"
                    >
                      Reserve Duty
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSetOverride('Not Working')}
                      className="rounded-lg bg-slate-600 px-2.5 py-1.5 font-bold text-white hover:bg-slate-700"
                    >
                      Not Working
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSetOverride('Release')}
                      className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      Release / Available
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-slate-500">Read-only view. Only Principal, School Admin, or Coordinator can edit timetable availability.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
