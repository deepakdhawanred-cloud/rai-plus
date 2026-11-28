import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Brain,
  CheckCircle2,
  Fingerprint,
  Grid3x3,
  Printer,
  RefreshCw,
  Save,
  Sparkles,
  Users,
} from 'lucide-react';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';
import {
  buildAutoSeatingPlan,
  swapSeatsInPlan,
  type ClassSeatingPlanRecord,
} from '../../utils/classSeatingPlanEngine';
import { pushToast } from '../ToastProvider';

interface ClassSeatingPlanModuleProps {
  data: WorkspaceData;
  token: string;
}

export const ClassSeatingPlanModule: React.FC<ClassSeatingPlanModuleProps> = ({
  data,
  token,
}) => {
  const canEdit = ['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher'].includes(
    data.user.role,
  );

  const classList = useMemo(() => {
    const set = new Set(data.students.map((s) => s.classSection).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [data.students]);

  const defaultClass =
    (data.user.classTeacherOf && classList.includes(data.user.classTeacherOf)
      ? data.user.classTeacherOf
      : classList.includes('6-A')
        ? '6-A'
        : classList[0]) || '6-A';

  const [selectedClass, setSelectedClass] = useState<string>(defaultClass);
  const [savedPlans, setSavedPlans] = useState<Record<string, ClassSeatingPlanRecord>>({});
  const [activePlan, setActivePlan] = useState<ClassSeatingPlanRecord | null>(null);
  const [selectedSeatKey, setSelectedSeatKey] = useState<string | null>(null);
  const [draggingSeatKey, setDraggingSeatKey] = useState<string | null>(null);
  const [rowsInput, setRowsInput] = useState<number>(6);
  const [colsInput, setColsInput] = useState<number>(3);
  const [seatsPerBench, setSeatsPerBench] = useState<1 | 2>(2);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void apiRequest<{ plans: Record<string, ClassSeatingPlanRecord> }>(
      '/api/seating-plans',
      {},
      token || undefined,
    )
      .then((res) => {
        if (!cancelled && res?.plans) {
          setSavedPlans(res.plans);
        }
      })
      .catch(() => {
        // fallback to client auto-generated plan
      });
    return () => {
      cancelled = true;
    };
  }, [token, data.activeSchool.id]);

  const studentsById = useMemo(
    () => new Map(data.students.map((s) => [s.id, s])),
    [data.students],
  );

  const classStudents = useMemo(
    () => data.students.filter((s) => s.classSection === selectedClass),
    [data.students, selectedClass],
  );

  useEffect(() => {
    const existing = savedPlans[selectedClass];
    if (existing) {
      setActivePlan(existing);
      setRowsInput(existing.rows);
      setColsInput(existing.columns);
      setSeatsPerBench(existing.seatsPerBench);
    } else {
      const generated = buildAutoSeatingPlan({
        schoolId: data.activeSchool.id,
        classSection: selectedClass,
        students: data.students,
        visParsedReports: data.visParsedReports || {},
        updatedBy: data.user.name,
      });
      setActivePlan(generated);
      setRowsInput(generated.rows);
      setColsInput(generated.columns);
      setSeatsPerBench(generated.seatsPerBench);
    }
    setSelectedSeatKey(null);
  }, [selectedClass, savedPlans, data.activeSchool.id, data.students, data.visParsedReports, data.user.name]);

  const plan = activePlan;

  const reflectiveXCount = useMemo(() => {
    const reports = data.visParsedReports || {};
    return classStudents.filter((s) =>
      Boolean(s.visReportFileId && reports[s.visReportFileId]?.fingerprintProfile?.hasExpandableXSeries),
    ).length;
  }, [classStudents, data.visParsedReports]);

  function handleAutoArrange(strategy: 'brain_testing_dmit' | 'roll_order') {
    const next = buildAutoSeatingPlan({
      schoolId: data.activeSchool.id,
      classSection: selectedClass,
      students: data.students,
      visParsedReports: data.visParsedReports || {},
      rows: rowsInput,
      columns: colsInput,
      seatsPerBench,
      strategy,
      updatedBy: data.user.name,
    });
    setActivePlan(next);
    setSelectedSeatKey(null);
    pushToast(
      strategy === 'brain_testing_dmit'
        ? `Applied VIS Brain-Testing Seating Plan for Class ${selectedClass} (Reflective X-series learners prioritized in front rows).`
        : `Arranged Class ${selectedClass} sequentially by Roll Number.`,
      'success',
    );
  }

  function handleSeatClick(seatKey: string) {
    if (!canEdit || !plan) return;
    if (!selectedSeatKey) {
      setSelectedSeatKey(seatKey);
      return;
    }
    if (selectedSeatKey === seatKey) {
      setSelectedSeatKey(null);
      return;
    }
    const swapped = swapSeatsInPlan(plan, selectedSeatKey, seatKey, data.user.name);
    setActivePlan(swapped);
    setSelectedSeatKey(null);
    pushToast(`Swapped seats ${selectedSeatKey} ↔ ${seatKey}. Click Save Seating Plan to persist.`, 'info');
  }

  function handleDropOnSeat(targetKey: string) {
    if (!canEdit || !plan || !draggingSeatKey || draggingSeatKey === targetKey) return;
    const swapped = swapSeatsInPlan(plan, draggingSeatKey, targetKey, data.user.name);
    setActivePlan(swapped);
    setDraggingSeatKey(null);
    setSelectedSeatKey(null);
  }

  async function handleSavePlan() {
    if (!canEdit || !plan) return;
    setSaving(true);
    try {
      const res = await apiRequest<{ plan: ClassSeatingPlanRecord }>(
        `/api/seating-plans/${encodeURIComponent(selectedClass)}`,
        {
          method: 'PUT',
          body: JSON.stringify(plan),
        },
        token || undefined,
      );
      setSavedPlans((prev) => ({ ...prev, [selectedClass]: res.plan }));
      setActivePlan(res.plan);
      pushToast(`Saved visual seating plan for Class ${selectedClass}.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to save seating plan.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6" data-testid="visual-seating-plan-module">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#142B46]/15 bg-[#142B46] text-[#F3E6D8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#D6B66D]/20 border border-[#D6B66D]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#D6B66D]">
                VIS USP · Brain-Testing Visual Seating Plan
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#A9C5D8]">
                Class {selectedClass} · {classStudents.length} Students · {reflectiveXCount} Reflective (X-Series)
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              Visual Classroom Seating Plan &amp; DMIT Bench Matrix
            </h1>
            <p className="text-xs text-[#A9C5D8]">
              Interactive floorplan for every class — drag-and-drop or click any two desks to swap, or auto-arrange using Brain-Testing / DMIT front-row focus for X, X1, X2, X2.1, X2.2 reflective learners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Select Class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="rounded-xl border border-[#D6B66D]/50 bg-[#0D1E33] px-3.5 py-2 text-xs font-bold text-white"
            >
              {classList.map((cls) => (
                <option key={cls} value={cls}>
                  Class {cls}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Chart
            </button>
            {canEdit && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSavePlan()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] px-4 py-2 text-xs font-extrabold text-[#142B46] hover:bg-[#e1c580] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving…' : 'Save Seating Plan'}
              </button>
            )}
          </div>
        </div>

        {/* Controls Bar */}
        {canEdit && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0D1E33]/90 border border-[#254264] px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5">
                <span className="text-[#A9C5D8]">Rows:</span>
                <input
                  type="number"
                  min={3}
                  max={10}
                  value={rowsInput}
                  onChange={(e) => setRowsInput(Math.max(3, Math.min(10, Number(e.target.value) || 4)))}
                  className="w-14 rounded bg-[#142B46] border border-[#254264] px-2 py-1 text-white font-mono"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span className="text-[#A9C5D8]">Bench Columns:</span>
                <input
                  type="number"
                  min={2}
                  max={5}
                  value={colsInput}
                  onChange={(e) => setColsInput(Math.max(2, Math.min(5, Number(e.target.value) || 3)))}
                  className="w-14 rounded bg-[#142B46] border border-[#254264] px-2 py-1 text-white font-mono"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span className="text-[#A9C5D8]">Desk Style:</span>
                <select
                  value={seatsPerBench}
                  onChange={(e) => setSeatsPerBench(Number(e.target.value) === 1 ? 1 : 2)}
                  className="rounded bg-[#142B46] border border-[#254264] px-2 py-1 text-white font-semibold"
                >
                  <option value={2}>Dual Bench (2 Seats)</option>
                  <option value={1}>Single Desk (1 Seat)</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="brain-testing-auto-arrange-btn"
                onClick={() => handleAutoArrange('brain_testing_dmit')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Brain className="h-3.5 w-3.5" />
                Brain-Testing Auto-Arrange (DMIT)
              </button>
              <button
                type="button"
                onClick={() => handleAutoArrange('roll_order')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Roll No. Order
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-1 font-semibold text-amber-950">
            <Fingerprint className="h-3.5 w-3.5 text-amber-800" />
            X / X1 / X2 / X2.1 / X2.2 Reflective (Front-Row 1-on-1 Priority)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 font-semibold text-blue-900">
            <Sparkles className="h-3.5 w-3.5 text-blue-700" />
            Visual Learner Sightline
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-semibold text-emerald-900">
            <Users className="h-3.5 w-3.5 text-emerald-700" />
            Peer Study Buddy
          </span>
        </div>
        {selectedSeatKey && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-100 border border-indigo-300 px-3 py-1 font-bold text-indigo-950">
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Selected {selectedSeatKey} — click another desk to swap!
          </span>
        )}
      </div>

      {/* Visual Classroom Floorplan */}
      {plan && (
        <div className="rounded-2xl border-2 border-[#142B46]/15 bg-[#FAF7F2] p-5 sm:p-6 space-y-6 overflow-x-auto">
          {/* Front of Classroom: Smart Interactive Panel + Teacher Desk */}
          <div className="flex flex-col items-center gap-3">
            <div className="w-full max-w-2xl rounded-xl bg-[#142B46] text-white py-2.5 px-4 text-center shadow-sm border-b-4 border-[#D6B66D]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D6B66D]">
                Front of Classroom · Interactive Digital Panel / Smart Board
              </p>
              <p className="text-xs font-semibold text-white/90 mt-0.5">
                Class {plan.classSection} · {plan.strategy === 'brain_testing_dmit' ? 'Brain-Testing DMIT Seating' : plan.strategy === 'roll_order' ? 'Sequential Roll Order' : 'Custom Floorplan'}
              </p>
            </div>
            <div className="rounded-lg border border-amber-300 bg-amber-100/80 px-6 py-1.5 text-[11px] font-bold text-amber-950">
              Teacher Desk &amp; 1-on-1 Focus Zone
            </div>
          </div>

          {/* Bench Rows Grid */}
          <div className="space-y-4 min-w-[700px]">
            {Array.from({ length: plan.rows }, (_, rIdx) => rIdx + 1).map((rowNum) => (
              <div key={rowNum} className="flex items-stretch gap-3">
                <div className="w-14 shrink-0 flex flex-col items-center justify-center rounded-xl bg-white border border-slate-200 px-2 py-2 text-center">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Row</span>
                  <span className="font-mono text-base font-extrabold text-[#142B46]">{rowNum}</span>
                  {rowNum <= 2 && (
                    <span className="text-[9px] font-bold text-amber-700 mt-0.5">FOCUS</span>
                  )}
                </div>

                <div
                  className="flex-1 grid gap-4"
                  style={{ gridTemplateColumns: `repeat(${plan.columns}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: plan.columns }, (_, cIdx) => cIdx + 1).map((colNum) => {
                    const benchSeats = plan.seats.filter(
                      (s) => s.row === rowNum && s.col === colNum,
                    );
                    return (
                      <div
                        key={`bench-${rowNum}-${colNum}`}
                        className="rounded-xl border-2 border-[#D9C9B6] bg-white p-2 shadow-2xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 px-1">
                          <span className="inline-flex items-center gap-1">
                            <Grid3x3 className="h-3 w-3" />
                            Desk R{rowNum}-C{colNum}
                          </span>
                          <span>{plan.seatsPerBench === 2 ? '2-Seater' : 'Single'}</span>
                        </div>

                        <div
                          className={`grid gap-1.5 ${
                            plan.seatsPerBench === 2 ? 'grid-cols-2' : 'grid-cols-1'
                          }`}
                        >
                          {benchSeats.map((seat) => {
                            const stu = seat.studentId ? studentsById.get(seat.studentId) : undefined;
                            const report =
                              stu?.visReportFileId && data.visParsedReports
                                ? data.visParsedReports[stu.visReportFileId]
                                : undefined;
                            const isX = Boolean(report?.fingerprintProfile?.hasExpandableXSeries);
                            const isSelected = selectedSeatKey === seat.seatKey;

                            return (
                              <button
                                key={seat.seatKey}
                                type="button"
                                draggable={canEdit}
                                onDragStart={() => setDraggingSeatKey(seat.seatKey)}
                                onDragOver={(e) => {
                                  if (!canEdit) return;
                                  e.preventDefault();
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  handleDropOnSeat(seat.seatKey);
                                }}
                                onClick={() => handleSeatClick(seat.seatKey)}
                                className={`rounded-lg border p-2 text-left transition-all min-h-[76px] flex flex-col justify-between ${
                                  isSelected
                                    ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-300'
                                    : stu
                                      ? isX
                                        ? 'border-amber-300 bg-amber-50/90 hover:border-amber-500'
                                        : report?.vak.dominantStyle === 'Visual'
                                          ? 'border-blue-200 bg-blue-50/70 hover:border-blue-400'
                                          : 'border-emerald-200 bg-emerald-50/50 hover:border-emerald-400'
                                      : 'border-dashed border-slate-300 bg-slate-50/70 hover:bg-slate-100'
                                }`}
                              >
                                {stu ? (
                                  <>
                                    <div className="flex items-start justify-between gap-1">
                                      <p className="font-bold text-[11px] text-slate-900 leading-tight line-clamp-2">
                                        {stu.name}
                                      </p>
                                      <span className="font-mono text-[9px] font-bold text-slate-500 shrink-0">
                                        #{stu.rollNo}
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1 mt-1.5">
                                      {isX && (
                                        <span className="rounded bg-amber-200 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-amber-950">
                                          {report?.fingerprintProfile?.matchedXPatterns.join(',') || 'X'} · 1:1
                                        </span>
                                      )}
                                      {report?.vak.dominantStyle && (
                                        <span className="rounded bg-white/90 border border-slate-200 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700">
                                          {report.vak.dominantStyle}
                                        </span>
                                      )}
                                      {!isX && !report?.vak.dominantStyle && (
                                        <span className="text-[9px] text-slate-500">
                                          Att {stu.attendancePct}%
                                        </span>
                                      )}
                                    </div>
                                  </>
                                ) : (
                                  <div className="h-full flex items-center justify-center text-[10px] text-slate-400 font-medium">
                                    Empty Seat ({seat.benchSeat})
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E5D7C3] text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              Last updated by {plan.updatedBy} · {plan.updatedAt.slice(0, 10)}
            </span>
            <span>Drag-and-drop or click any two seats to rearrange benches</span>
          </div>
        </div>
      )}
    </div>
  );
};
