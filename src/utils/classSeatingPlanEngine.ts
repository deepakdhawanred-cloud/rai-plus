import type { StudentRecord, VisParsedReportProfile } from '../types';

export interface ClassSeatAssignment {
  seatKey: string; // e.g., "R1-C1-L" (Row 1, Column 1, Left seat)
  row: number; // 1..rows (1 = front row closest to Teacher/Board)
  col: number; // 1..columns (bench column across classroom)
  benchSeat: 'L' | 'R'; // Left or Right seat on dual-desk bench (or 'L' for single)
  studentId: string | null;
  focusTag?: string;
}

export interface ClassSeatingPlanRecord {
  id: string;
  schoolId: string;
  classSection: string;
  rows: number;
  columns: number;
  seatsPerBench: 1 | 2;
  strategy: 'brain_testing_dmit' | 'roll_order' | 'custom_manual';
  seats: ClassSeatAssignment[];
  updatedAt: string;
  updatedBy: string;
}

export function buildSeatKey(row: number, col: number, benchSeat: 'L' | 'R'): string {
  return `R${row}-C${col}-${benchSeat}`;
}

export function generateEmptySeatingGrid(
  rows: number,
  columns: number,
  seatsPerBench: 1 | 2 = 2,
): ClassSeatAssignment[] {
  const seats: ClassSeatAssignment[] = [];
  for (let r = 1; r <= rows; r += 1) {
    for (let c = 1; c <= columns; c += 1) {
      seats.push({
        seatKey: buildSeatKey(r, c, 'L'),
        row: r,
        col: c,
        benchSeat: 'L',
        studentId: null,
      });
      if (seatsPerBench === 2) {
        seats.push({
          seatKey: buildSeatKey(r, c, 'R'),
          row: r,
          col: c,
          benchSeat: 'R',
          studentId: null,
        });
      }
    }
  }
  return seats;
}

/**
 * Brain-Testing / DMIT Smart Seating Plan Generator (VIS Signature USP):
 * 1. Places Reflective X-series (X, X1, X2, X2.1, X2.2) learners needing 1-on-1 focus & guided pressure
 *    in the Front-Center high-attention rows (Rows 1–2).
 * 2. Pairs reflective/remedial learners with steady/high-attendance peer buddies on dual benches.
 * 3. Places Visual learners with unobstructed sightlines to the digital panel/board.
 */
export function buildAutoSeatingPlan(params: {
  schoolId: string;
  classSection: string;
  students: StudentRecord[];
  visParsedReports?: Record<string, VisParsedReportProfile>;
  rows?: number;
  columns?: number;
  seatsPerBench?: 1 | 2;
  strategy?: 'brain_testing_dmit' | 'roll_order';
  updatedBy?: string;
}): ClassSeatingPlanRecord {
  const {
    schoolId,
    classSection,
    students,
    visParsedReports = {},
    seatsPerBench = 2,
    strategy = 'brain_testing_dmit',
    updatedBy = 'Class Teacher',
  } = params;

  const classStudents = students
    .filter((s) => s.schoolId === schoolId && s.classSection === classSection)
    .sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }));

  const columns = params.columns || 3;
  const minRows = Math.max(4, Math.ceil(classStudents.length / (columns * seatsPerBench)));
  const rows = Math.max(params.rows || minRows, minRows);
  const seats = generateEmptySeatingGrid(rows, columns, seatsPerBench);

  const isReflectiveX = (stu: StudentRecord): boolean => {
    const rep = stu.visReportFileId ? visParsedReports[stu.visReportFileId] : undefined;
    return Boolean(rep?.fingerprintProfile?.hasExpandableXSeries);
  };

  const getVakStyle = (stu: StudentRecord): string | null => {
    const rep = stu.visReportFileId ? visParsedReports[stu.visReportFileId] : undefined;
    return rep?.vak?.dominantStyle || null;
  };

  let ordered: Array<{ student: StudentRecord; focusTag?: string }> = [];

  if (strategy === 'roll_order') {
    ordered = classStudents.map((s) => ({
      student: s,
      focusTag: isReflectiveX(s) ? '1-on-1 Reflective (X)' : undefined,
    }));
  } else {
    const frontFocus: StudentRecord[] = [];
    const visualPriority: StudentRecord[] = [];
    const peerBuddies: StudentRecord[] = [];

    for (const stu of classStudents) {
      if (isReflectiveX(stu) || stu.attendancePct < 80) {
        frontFocus.push(stu);
      } else if (getVakStyle(stu) === 'Visual') {
        visualPriority.push(stu);
      } else {
        peerBuddies.push(stu);
      }
    }

    // Interleave frontFocus learners with steady peerBuddies on dual desks so every reflective learner gets a strong bench partner
    const paired: Array<{ student: StudentRecord; focusTag?: string }> = [];
    let bIdx = 0;
    for (const f of frontFocus) {
      paired.push({
        student: f,
        focusTag: isReflectiveX(f) ? 'Front Focus · 1-on-1 (X-Series)' : 'Front Focus · Attendance Support',
      });
      if (seatsPerBench === 2 && bIdx < peerBuddies.length) {
        paired.push({ student: peerBuddies[bIdx], focusTag: 'Study Buddy Partner' });
        bIdx += 1;
      }
    }
    for (const v of visualPriority) {
      paired.push({ student: v, focusTag: 'Visual Board Sightline' });
    }
    while (bIdx < peerBuddies.length) {
      paired.push({ student: peerBuddies[bIdx] });
      bIdx += 1;
    }
    ordered = paired;
  }

  for (let i = 0; i < ordered.length && i < seats.length; i += 1) {
    seats[i].studentId = ordered[i].student.id;
    seats[i].focusTag = ordered[i].focusTag;
  }

  return {
    id: `seatplan-${schoolId}-${classSection.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    schoolId,
    classSection,
    rows,
    columns,
    seatsPerBench,
    strategy,
    seats,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };
}

export function swapSeatsInPlan(
  plan: ClassSeatingPlanRecord,
  seatKeyA: string,
  seatKeyB: string,
  updatedBy: string,
): ClassSeatingPlanRecord {
  if (seatKeyA === seatKeyB) return plan;
  const nextSeats = plan.seats.map((s) => ({ ...s }));
  const a = nextSeats.find((s) => s.seatKey === seatKeyA);
  const b = nextSeats.find((s) => s.seatKey === seatKeyB);
  if (!a || !b) return plan;

  const tmpStu = a.studentId;
  const tmpTag = a.focusTag;
  a.studentId = b.studentId;
  a.focusTag = b.focusTag;
  b.studentId = tmpStu;
  b.focusTag = tmpTag;

  return {
    ...plan,
    strategy: 'custom_manual',
    seats: nextSeats,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };
}
