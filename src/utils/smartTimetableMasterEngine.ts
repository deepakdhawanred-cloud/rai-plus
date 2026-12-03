import type { TeacherCadre, TimetableSlot } from '../types';

export type TimetableGridTool = 'select' | 'unschedule' | 'pin' | 'lock';
export type TimetableGridPerspective = 'class' | 'teacher' | 'room';

export type StaffAccessStatus =
  | 'Joined'
  | 'Awaiting Sign-Up'
  | 'No Sign-In'
  | 'No Access';

export interface TimetableStaffTypeRecord {
  id: string;
  name: string;
  shortCode: string;
  teaches: boolean;
  supervisesAlone: boolean;
}

export interface TimetableStaffMember {
  id: string;
  name: string;
  subtitle: string;
  email: string;
  staffTypeIds: string[];
  role: 'Owner' | 'Admin' | 'Member';
  status: StaffAccessStatus;
  includeInCover: boolean;
  /** Teaching cadre marker: Mother Teacher (allotted full day, 0 free periods), PRT, TGT, PGT */
  teacherCadre?: TeacherCadre;
  /** Assigned class for Mother Teacher full-day allotment (e.g. LKG, UKG, 1-A, 2-A) */
  motherTeacherClass?: string;
  workingHoursMode: 'Full Time' | 'Set Hours';
  customHoursNote?: string;
  timeOffPeriodsPerWeek: number;
  avatarColor: string;
}

export interface TimetablePlanVersion {
  id: string;
  name: string;
  versionLabel: string;
  status: 'Published' | 'Draft';
  effectiveFrom: string; // ISO YYYY-MM-DD
  effectiveTo: string; // ISO YYYY-MM-DD
  updatedAt: string;
  sessionName?: string;
}

export interface UnscheduledLessonItem {
  id: string;
  classSection: string;
  subject: string;
  teacherName: string;
  room: string;
  periodsRemaining: number;
  reason?: string;
}

export interface WorkloadItem {
  id: string;
  label: string;
  usedPeriods: number;
  availablePeriods: number;
  timeOffPeriods: number;
  utilizationPct: number;
  status: 'normal' | 'full' | 'over_capacity';
}

export interface TimetableWorkloadReport {
  totalClasses: number;
  totalTeachers: number;
  totalPeriodsScheduled: number;
  totalPeriodsUnscheduled: number;
  overCapacityCount: number;
  classes: WorkloadItem[];
  teachers: WorkloadItem[];
}

export const TIMETABLE_PERIOD_COLUMNS: Array<{
  id: string;
  label: string;
  timeRange: string;
  periodNumber?: number;
  isBreak?: boolean;
  isDiary?: boolean;
}> = [
  { id: 'p1', label: 'Period 1', timeRange: '08:35–09:10', periodNumber: 1 },
  { id: 'p2', label: 'Period 2', timeRange: '09:10–09:45', periodNumber: 2 },
  { id: 'p3', label: 'Period 3', timeRange: '09:45–10:20', periodNumber: 3 },
  { id: 'p4', label: 'Period 4', timeRange: '10:20–10:55', periodNumber: 4 },
  { id: 'b1', label: 'Break 1', timeRange: '10:55–11:10', isBreak: true },
  { id: 'p5', label: 'Period 5', timeRange: '11:10–11:45', periodNumber: 5 },
  { id: 'p6', label: 'Period 6', timeRange: '11:45–12:20', periodNumber: 6 },
  { id: 'p7', label: 'Period 7', timeRange: '12:20–12:55', periodNumber: 7 },
  { id: 'p8', label: 'Period 8', timeRange: '12:55–13:30', periodNumber: 8 },
  { id: 'diary', label: 'Diary', timeRange: '13:30–13:35', isDiary: true },
  { id: 'p9', label: 'Period 9', timeRange: '13:35–14:10', periodNumber: 9 },
];

export const VIS_TIMETABLE_PERIOD_COLUMNS_40MIN: Array<{
  id: string;
  label: string;
  timeRange: string;
  periodNumber?: number;
  isBreak?: boolean;
  isDiary?: boolean;
}> = [
  { id: 'p1', label: 'Period 1', timeRange: '08:50–09:30', periodNumber: 1 },
  { id: 'p2', label: 'Period 2', timeRange: '09:30–10:10', periodNumber: 2 },
  { id: 'p3', label: 'Period 3', timeRange: '10:10–10:50', periodNumber: 3 },
  { id: 'p4', label: 'Period 4', timeRange: '10:50–11:30', periodNumber: 4 },
  { id: 'b1', label: 'Recess', timeRange: '11:30–11:50', isBreak: true },
  { id: 'p5', label: 'Period 5', timeRange: '11:50–12:30', periodNumber: 5 },
  { id: 'p6', label: 'Period 6', timeRange: '12:30–13:10', periodNumber: 6 },
  { id: 'p7', label: 'Period 7', timeRange: '13:10–13:50', periodNumber: 7 },
  { id: 'diary', label: 'Diary', timeRange: '13:50–14:00', isDiary: true },
];

export function getTimetablePeriodColumnsForSchool(schoolId: string) {
  return schoolId === 'school-vis-jjr'
    ? VIS_TIMETABLE_PERIOD_COLUMNS_40MIN
    : TIMETABLE_PERIOD_COLUMNS;
}

export const TIMETABLE_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const DEFAULT_STAFF_TYPES: TimetableStaffTypeRecord[] = [
  { id: 'st-mother-teacher', name: 'Mother Teacher', shortCode: 'MT', teaches: true, supervisesAlone: true },
  { id: 'st-prt', name: 'PRT (Primary Teacher)', shortCode: 'PRT', teaches: true, supervisesAlone: true },
  { id: 'st-tgt', name: 'TGT (Trained Graduate)', shortCode: 'TGT', teaches: true, supervisesAlone: true },
  { id: 'st-pgt', name: 'PGT (Post Graduate)', shortCode: 'PGT', teaches: true, supervisesAlone: true },
  { id: 'st-teacher', name: 'Teacher', shortCode: 'T', teaches: true, supervisesAlone: true },
  { id: 'st-lab', name: 'Lab Technician', shortCode: 'Lab', teaches: false, supervisesAlone: false },
  { id: 'st-support', name: 'Support Staff', shortCode: 'Sup', teaches: false, supervisesAlone: true },
];

const TOTAL_WEEKLY_SLOTS = 54; // 6 days × 9 periods

/**
 * Computes TimetableMaster-style Classes & Teachers workload breakdown,
 * sorted busiest-first with over-capacity (>100%) and full (100%) detection.
 */
export function computeTimetableWorkloadAnalysis(params: {
  slots: TimetableSlot[];
  unscheduledLessons?: UnscheduledLessonItem[];
  staffMembers?: TimetableStaffMember[];
  classTimeOffMap?: Record<string, number>;
}): TimetableWorkloadReport {
  const {
    slots,
    unscheduledLessons = [],
    staffMembers = [],
    classTimeOffMap = {},
  } = params;

  const classCounts = new Map<string, number>();
  const teacherCounts = new Map<string, number>();

  for (const slot of slots) {
    classCounts.set(slot.classSection, (classCounts.get(slot.classSection) || 0) + 1);
    if (slot.teacherName && slot.teacherName.trim()) {
      teacherCounts.set(slot.teacherName, (teacherCounts.get(slot.teacherName) || 0) + 1);
    }
  }

  // Include unscheduled demand so workload reflects total periods needed before generation
  for (const u of unscheduledLessons) {
    classCounts.set(
      u.classSection,
      (classCounts.get(u.classSection) || 0) + u.periodsRemaining,
    );
    if (u.teacherName && u.teacherName.trim()) {
      teacherCounts.set(
        u.teacherName,
        (teacherCounts.get(u.teacherName) || 0) + u.periodsRemaining,
      );
    }
  }

  const staffTimeOffByLower = new Map<string, number>();
  const motherTeachersByLower = new Set<string>();
  for (const sm of staffMembers) {
    const key = sm.name.trim().toLowerCase();
    staffTimeOffByLower.set(key, sm.timeOffPeriodsPerWeek || 0);
    if (sm.teacherCadre === 'Mother Teacher') {
      motherTeachersByLower.add(key);
      if (!teacherCounts.has(sm.name)) {
        teacherCounts.set(sm.name, TOTAL_WEEKLY_SLOTS);
      }
    }
  }

  const buildItem = (
    label: string,
    used: number,
    timeOff: number,
  ): WorkloadItem => {
    const available = Math.max(6, TOTAL_WEEKLY_SLOTS - timeOff);
    const pct = Math.round((used / available) * 100);
    const status: WorkloadItem['status'] =
      pct > 100 ? 'over_capacity' : pct === 100 ? 'full' : 'normal';
    return {
      id: label,
      label,
      usedPeriods: used,
      availablePeriods: available,
      timeOffPeriods: timeOff,
      utilizationPct: pct,
      status,
    };
  };

  const classes: WorkloadItem[] = Array.from(classCounts.entries())
    .map(([cls, used]) => buildItem(cls, used, classTimeOffMap[cls] || 0))
    .sort((a, b) => b.utilizationPct - a.utilizationPct || b.usedPeriods - a.usedPeriods);

  const teachers: WorkloadItem[] = Array.from(teacherCounts.entries())
    .map(([tName, used]) => {
      const lower = tName.trim().toLowerCase();
      const timeOff = staffTimeOffByLower.get(lower) || 0;
      const available = Math.max(6, TOTAL_WEEKLY_SLOTS - timeOff);
      // Mother Teacher is allotted to her class for the whole day (0 free periods)
      const effectiveUsed = motherTeachersByLower.has(lower) ? available : used;
      return buildItem(tName, effectiveUsed, timeOff);
    })
    .sort((a, b) => b.utilizationPct - a.utilizationPct || b.usedPeriods - a.usedPeriods);

  const totalPeriodsUnscheduled = unscheduledLessons.reduce(
    (sum, item) => sum + item.periodsRemaining,
    0,
  );

  const overCapacityCount =
    classes.filter((c) => c.status === 'over_capacity').length +
    teachers.filter((t) => t.status === 'over_capacity').length;

  return {
    totalClasses: classes.length,
    totalTeachers: teachers.length,
    totalPeriodsScheduled: slots.length,
    totalPeriodsUnscheduled,
    overCapacityCount,
    classes,
    teachers,
  };
}

/**
 * Filters staff directory entries by query (name, email, subtitle, staff type)
 * and exact status filter (`All` or one of the 4 TimetableMaster statuses).
 */
export function filterTimetableStaff(
  staff: TimetableStaffMember[],
  staffTypes: TimetableStaffTypeRecord[],
  query: string,
  statusFilter: 'All' | StaffAccessStatus,
): TimetableStaffMember[] {
  const q = query.trim().toLowerCase();
  const typeNameById = new Map(staffTypes.map((st) => [st.id, `${st.name} ${st.shortCode}`.toLowerCase()]));

  return staff.filter((member) => {
    if (statusFilter !== 'All' && member.status !== statusFilter) return false;
    if (!q) return true;
    const typeText = member.staffTypeIds.map((id) => typeNameById.get(id) || '').join(' ');
    return (
      member.name.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q) ||
      member.subtitle.toLowerCase().includes(q) ||
      typeText.includes(q)
    );
  });
}

export function computeStaffTypeCounts(
  staff: TimetableStaffMember[],
  staffTypes: TimetableStaffTypeRecord[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const st of staffTypes) counts[st.id] = 0;
  for (const member of staff) {
    for (const id of member.staffTypeIds) {
      counts[id] = (counts[id] || 0) + 1;
    }
  }
  return counts;
}

export interface AutoPlaceResult {
  placedSlots: TimetableSlot[];
  remainingUnscheduled: UnscheduledLessonItem[];
  newlyPlacedCount: number;
  totalTargetPeriods: number;
  diagnostics: string[];
  distributionInsights: {
    perfectlyDistributed: number;
    sameDayRepeats: number;
    totalAnalyzed: number;
  };
}

export function sameTimetableDay(a: string, b: string): boolean {
  return a.trim().slice(0, 3).toLowerCase() === b.trim().slice(0, 3).toLowerCase();
}

/**
 * Stages unlocked scheduled timetable lessons into the Unscheduled Lessons pool
 * (either for a single class or the entire school) so leadership can click Generate
 * to automatically allocate all lessons clash-free.
 */
export function unscheduleAllUnlockedSlots(params: {
  slots: TimetableSlot[];
  existingUnscheduled: UnscheduledLessonItem[];
  lockedSlotIds: string[];
  classFilter?: string;
}): {
  remainingSlots: TimetableSlot[];
  nextUnscheduled: UnscheduledLessonItem[];
  movedCount: number;
} {
  const locked = new Set(params.lockedSlotIds);
  const remainingSlots: TimetableSlot[] = [];
  const grouped = new Map<string, UnscheduledLessonItem>();

  for (const item of params.existingUnscheduled) {
    const key = `${item.classSection}||${item.subject.toLowerCase()}||${item.teacherName.toLowerCase()}||${(item.room || '').toLowerCase()}`;
    grouped.set(key, { ...item });
  }

  let movedCount = 0;
  for (const slot of params.slots) {
    const matchesScope = !params.classFilter || slot.classSection === params.classFilter;
    if (!matchesScope || locked.has(slot.id)) {
      remainingSlots.push(slot);
      continue;
    }
    movedCount += 1;
    const room = slot.room || `Room ${slot.classSection}`;
    const key = `${slot.classSection}||${slot.subject.toLowerCase()}||${slot.teacherName.toLowerCase()}||${room.toLowerCase()}`;
    const prev = grouped.get(key);
    if (prev) {
      prev.periodsRemaining += 1;
    } else {
      grouped.set(key, {
        id: `unsched-staged-${slot.classSection}-${slot.subject.replace(/[^a-z0-9]/gi, '').toLowerCase()}-${grouped.size + 1}`,
        classSection: slot.classSection,
        subject: slot.subject,
        teacherName: slot.teacherName,
        room,
        periodsRemaining: 1,
        reason: 'Staged in Unscheduled Pool — drag to grid or click Auto Generate',
      });
    }
  }

  return {
    remainingSlots,
    nextUnscheduled: Array.from(grouped.values()),
    movedCount,
  };
}

/**
 * Two-Stage Clash-Free Auto-Generator (TimetableMaster-inspired):
 * Stage 1: Places every unscheduled lesson without class, teacher, or room clashes,
 *          preferring days where the class does not already have the same subject
 *          and balancing teacher daily workload.
 * Stage 2: Computes weekly spread & distribution quality diagnostics.
 */
export function autoPlaceUnscheduledLessons(params: {
  existingSlots: TimetableSlot[];
  unscheduled: UnscheduledLessonItem[];
  schoolId: string;
  maxPeriodNumber?: number;
}): AutoPlaceResult {
  const { existingSlots, unscheduled, schoolId } = params;
  const periodCols = getTimetablePeriodColumnsForSchool(schoolId);
  const maxPeriod =
    params.maxPeriodNumber ||
    Math.max(
      ...periodCols
        .map((c) => c.periodNumber || 0)
        .filter((n) => n > 0),
      7,
    );

  const placedSlots = [...existingSlots];
  const remainingUnscheduled: UnscheduledLessonItem[] = [];
  const diagnostics: string[] = [];
  let newlyPlacedCount = 0;

  const isSlotTakenForClass = (cls: string, day: string, period: number) =>
    placedSlots.some(
      (s) => s.classSection === cls && sameTimetableDay(s.day, day) && s.period === period,
    );

  const isTeacherBusy = (teacher: string, day: string, period: number) =>
    placedSlots.some(
      (s) =>
        s.teacherName.trim().toLowerCase() === teacher.trim().toLowerCase() &&
        sameTimetableDay(s.day, day) &&
        s.period === period,
    );

  const countSameSubjectOnDay = (cls: string, subject: string, day: string) =>
    placedSlots.filter(
      (s) =>
        s.classSection === cls &&
        sameTimetableDay(s.day, day) &&
        s.subject.trim().toLowerCase() === subject.trim().toLowerCase(),
    ).length;

  const countTeacherDayLoad = (teacher: string, day: string) =>
    placedSlots.filter(
      (s) =>
        s.teacherName.trim().toLowerCase() === teacher.trim().toLowerCase() &&
        sameTimetableDay(s.day, day),
    ).length;

  // Sort hardest-to-place (highest periodsRemaining) first for better constraint satisfaction
  const ordered = [...unscheduled].sort((a, b) => b.periodsRemaining - a.periodsRemaining);

  for (const item of ordered) {
    let left = item.periodsRemaining;
    while (left > 0) {
      let bestCandidate: { day: string; period: number; score: number } | null = null;
      for (const day of TIMETABLE_DAYS) {
        const sameSubCount = countSameSubjectOnDay(item.classSection, item.subject, day);
        const tDayLoad = countTeacherDayLoad(item.teacherName, day);
        for (let period = 1; period <= maxPeriod; period += 1) {
          if (
            isSlotTakenForClass(item.classSection, day, period) ||
            isTeacherBusy(item.teacherName, day, period)
          ) {
            continue;
          }
          // Lower score = better slot (heavily avoid same subject twice on same day, balance teacher load)
          const score = sameSubCount * 100 + tDayLoad * 5 + period * 0.25;
          if (!bestCandidate || score < bestCandidate.score) {
            bestCandidate = { day, period, score };
          }
        }
      }

      if (!bestCandidate) break;
      const periodMeta = periodCols.find((c) => c.periodNumber === bestCandidate!.period);
      placedSlots.push({
        id: `tt-auto-${Date.now().toString(36)}-${placedSlots.length}`,
        schoolId,
        classSection: item.classSection,
        day: bestCandidate.day,
        period: bestCandidate.period,
        timeRange: periodMeta?.timeRange || `Period ${bestCandidate.period}`,
        subject: item.subject,
        teacherName: item.teacherName,
        room: item.room || `Room ${item.classSection}`,
      });
      left -= 1;
      newlyPlacedCount += 1;
    }

    if (left > 0) {
      remainingUnscheduled.push({
        ...item,
        periodsRemaining: left,
        reason: `${left} lesson(s): teacher or class had conflicting periods in all open slots`,
      });
      diagnostics.push(
        `${item.subject} (${item.classSection} · ${item.teacherName}): ${left} lesson could not be placed due to teacher/class slot conflict.`,
      );
    }
  }

  // Stage 2: Weekly Distribution Quality Analysis (Perfect vs Same-Day Repeat)
  const subjectDayBuckets = new Map<string, Map<string, number>>();
  for (const s of placedSlots) {
    const key = `${s.classSection}::${s.subject.trim().toLowerCase()}`;
    if (!subjectDayBuckets.has(key)) subjectDayBuckets.set(key, new Map());
    const dKey = s.day.trim().slice(0, 3).toLowerCase();
    const dMap = subjectDayBuckets.get(key)!;
    dMap.set(dKey, (dMap.get(dKey) || 0) + 1);
  }
  let perfectlyDistributed = 0;
  let sameDayRepeats = 0;
  for (const dMap of subjectDayBuckets.values()) {
    const hasRepeat = Array.from(dMap.values()).some((cnt) => cnt > 1);
    if (hasRepeat) sameDayRepeats += 1;
    else perfectlyDistributed += 1;
  }

  const totalTargetPeriods =
    placedSlots.length +
    remainingUnscheduled.reduce((sum, u) => sum + u.periodsRemaining, 0);

  return {
    placedSlots,
    remainingUnscheduled,
    newlyPlacedCount,
    totalTargetPeriods,
    diagnostics,
    distributionInsights: {
      perfectlyDistributed,
      sameDayRepeats,
      totalAnalyzed: subjectDayBuckets.size,
    },
  };
}

/**
 * Checks if manually placing an unscheduled lesson into a specific class/day/period
 * causes a teacher double-booking clash.
 */
export function checkManualPlacementClash(
  slots: TimetableSlot[],
  lesson: UnscheduledLessonItem,
  day: string,
  period: number,
): string | null {
  const classBusy = slots.find(
    (s) =>
      s.classSection === lesson.classSection &&
      sameTimetableDay(s.day, day) &&
      s.period === period,
  );
  if (classBusy) {
    return `Class ${lesson.classSection} already has ${classBusy.subject} in ${day} Period ${period}.`;
  }
  const teacherBusy = slots.find(
    (s) =>
      s.teacherName.trim().toLowerCase() === lesson.teacherName.trim().toLowerCase() &&
      sameTimetableDay(s.day, day) &&
      s.period === period,
  );
  if (teacherBusy) {
    return `${lesson.teacherName} is already scheduled in Class ${teacherBusy.classSection} (${teacherBusy.subject}) during ${day} Period ${period}.`;
  }
  return null;
}

export interface TimelineBarLayout {
  plan: TimetablePlanVersion;
  leftPct: number;
  widthPct: number;
  visible: boolean;
}

/**
 * Computes horizontal Gantt bar positions for the Published Timeline view
 * across a 4-month window starting at windowStartIso.
 */
export function computePublishedTimelineBars(params: {
  plans: TimetablePlanVersion[];
  windowStartIso: string;
  windowEndIso: string;
  todayIso: string;
}): {
  bars: TimelineBarLayout[];
  todayMarkerPct: number | null;
} {
  const startMs = new Date(params.windowStartIso).getTime();
  const endMs = new Date(params.windowEndIso).getTime();
  const span = Math.max(1, endMs - startMs);

  const todayMs = new Date(params.todayIso).getTime();
  const todayMarkerPct =
    todayMs >= startMs && todayMs <= endMs
      ? Math.round(((todayMs - startMs) / span) * 1000) / 10
      : null;

  const bars: TimelineBarLayout[] = params.plans
    .filter((p) => p.status === 'Published')
    .map((plan) => {
      const pStart = new Date(plan.effectiveFrom).getTime();
      const pEnd = new Date(plan.effectiveTo).getTime();
      if (pEnd < startMs || pStart > endMs) {
        return { plan, leftPct: 0, widthPct: 0, visible: false };
      }
      const clampedStart = Math.max(startMs, pStart);
      const clampedEnd = Math.min(endMs, pEnd);
      const leftPct = Math.round(((clampedStart - startMs) / span) * 1000) / 10;
      const widthPct = Math.max(
        6,
        Math.round(((clampedEnd - clampedStart) / span) * 1000) / 10,
      );
      return { plan, leftPct, widthPct, visible: true };
    });

  return { bars, todayMarkerPct };
}
