import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import type {
  AvailabilityCellOverrideStatus,
  TeacherAvailabilityConfig,
  TeacherAvailabilityOverride,
} from '../src/types/idCardAndFamily.ts';
import { getDb, saveDb } from './store.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface RouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  requireRoles: (roles: UserRole[]) => (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

export function registerTimetableAvailabilityAndFamilyEditRoutes(
  app: Express,
  deps: RouteDeps,
): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  /** Get Teacher Availability Overrides & Configs for the active school */
  app.get(
    '/api/timetable/availability',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }
      const db = getDb();
      res.json({
        overrides: (db.teacherAvailabilityOverrides || []).filter((o) => o.schoolId === schoolId),
        configs: (db.teacherAvailabilityConfigs || []).filter((c) => c.schoolId === schoolId),
      });
    },
  );

  /** Set or release a Teacher Availability cell override (Unavailable / Reserved / Not Working / Release) */
  app.post(
    '/api/timetable/availability/override',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as {
        teacherName?: string;
        day?: string;
        period?: number;
        status?: AvailabilityCellOverrideStatus | 'Release';
        reason?: string;
      };

      const teacherName = String(body.teacherName || '').trim();
      const day = String(body.day || '').trim();
      const period = Number(body.period);
      if (!teacherName || !day || !Number.isFinite(period)) {
        res.status(400).json({ error: 'teacherName, day, and period are required.' });
        return;
      }

      const db = getDb();
      if (!db.teacherAvailabilityOverrides) db.teacherAvailabilityOverrides = [];
      db.teacherAvailabilityOverrides = db.teacherAvailabilityOverrides.filter(
        (o) =>
          !(
            o.schoolId === schoolId &&
            o.teacherName.toLowerCase() === teacherName.toLowerCase() &&
            o.day === day &&
            o.period === period
          ),
      );

      if (body.status && body.status !== 'Release') {
        const entry: TeacherAvailabilityOverride = {
          id: `tav-${Date.now().toString(36)}`,
          schoolId,
          teacherName,
          day,
          period,
          status: body.status,
          reason: body.reason?.trim().slice(0, 160) || undefined,
          updatedBy: actor.name,
          updatedAt: new Date().toISOString(),
        };
        db.teacherAvailabilityOverrides.unshift(entry);
        appendAuditLog({
          schoolId,
          actor,
          action: 'TEACHER_AVAILABILITY_UPDATED',
          entityType: 'TeacherAvailabilityOverride',
          entityId: entry.id,
          detail: `Marked ${teacherName} ${day} P${period} as ${body.status}${entry.reason ? ` (${entry.reason})` : ''}.`,
        });
      }

      saveDb();
      res.json({
        overrides: db.teacherAvailabilityOverrides.filter((o) => o.schoolId === schoolId),
      });
    },
  );

  /** Clickable Availability Matrix: Assign / Change Timetable Slot with strict Double-Booking Prevention */
  app.post(
    '/api/timetable/availability/assign-slot',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as {
        teacherName?: string;
        day?: string;
        period?: number;
        classSection?: string;
        subject?: string;
        room?: string;
        clearSlot?: boolean;
      };

      const teacherName = String(body.teacherName || '').trim();
      const day = String(body.day || '').trim();
      const period = Number(body.period);
      if (!teacherName || !day || !Number.isFinite(period)) {
        res.status(400).json({ error: 'teacherName, day, and period are required.' });
        return;
      }

      const db = getDb();
      if (body.clearSlot) {
        db.timetable = db.timetable.filter(
          (s) =>
            !(
              s.schoolId === schoolId &&
              s.day === day &&
              s.period === period &&
              s.teacherName.toLowerCase() === teacherName.toLowerCase()
            ),
        );
        saveDb();
        res.json({ cleared: true });
        return;
      }

      const classSection = String(body.classSection || '').trim();
      const subject = String(body.subject || '').trim();
      const room = String(body.room || '').trim() || `Room ${classSection}`;
      if (!classSection || !subject) {
        res.status(400).json({ error: 'classSection and subject are required.' });
        return;
      }

      // 1. Prevent Teacher Double-Booking on same day & period (replace existing slot for same teacher only if explicitly updating)
      const classConflict = db.timetable.find(
        (s) =>
          s.schoolId === schoolId &&
          s.day === day &&
          s.period === period &&
          s.classSection.toLowerCase() === classSection.toLowerCase() &&
          s.teacherName.toLowerCase() !== teacherName.toLowerCase(),
      );
      if (classConflict) {
        res.status(409).json({
          error: `Class conflict: Class ${classSection} already has ${classConflict.subject} with ${classConflict.teacherName} on ${day} P${period}.`,
        });
        return;
      }

      const roomConflict = db.timetable.find(
        (s) =>
          s.schoolId === schoolId &&
          s.day === day &&
          s.period === period &&
          s.room?.toLowerCase() === room.toLowerCase() &&
          s.teacherName.toLowerCase() !== teacherName.toLowerCase(),
      );
      if (roomConflict) {
        res.status(409).json({
          error: `Room conflict: ${room} is already occupied by Class ${roomConflict.classSection} (${roomConflict.teacherName}) on ${day} P${period}.`,
        });
        return;
      }

      // Check unavailable override
      const unavailable = (db.teacherAvailabilityOverrides || []).find(
        (o) =>
          o.schoolId === schoolId &&
          o.teacherName.toLowerCase() === teacherName.toLowerCase() &&
          o.day === day &&
          o.period === period &&
          (o.status === 'Unavailable' || o.status === 'Not Working'),
      );
      if (unavailable) {
        res.status(409).json({
          error: `${teacherName} is marked ${unavailable.status} on ${day} P${period}. Release the block before assigning.`,
        });
        return;
      }

      // Remove previous slot for this teacher at (day, period) to prevent double-booking
      db.timetable = db.timetable.filter(
        (s) =>
          !(
            s.schoolId === schoolId &&
            s.day === day &&
            s.period === period &&
            s.teacherName.toLowerCase() === teacherName.toLowerCase()
          ),
      );

      const newSlot = {
        id: `tt-av-${Date.now().toString(36)}`,
        schoolId,
        day: day as (typeof db.timetable)[number]['day'],
        period,
        timeRange: `P${period}`,
        classSection,
        subject,
        teacherName,
        room,
      };
      db.timetable.push(newSlot);

      appendAuditLog({
        schoolId,
        actor,
        action: 'TIMETABLE_SLOT_ASSIGNED_VIA_AVAILABILITY',
        entityType: 'TimetableSlot',
        entityId: newSlot.id,
        detail: `Assigned ${teacherName} → Class ${classSection} (${subject}, ${room}) on ${day} P${period}.`,
      });
      saveDb();

      res.json({ slot: newSlot });
    },
  );

  /** Update Teacher Availability Configuration (working days, max daily/weekly periods) */
  app.put(
    '/api/timetable/availability/config',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as Partial<TeacherAvailabilityConfig>;
      const teacherName = String(body.teacherName || '').trim();
      if (!teacherName) {
        res.status(400).json({ error: 'teacherName is required.' });
        return;
      }

      const db = getDb();
      if (!db.teacherAvailabilityConfigs) db.teacherAvailabilityConfigs = [];
      db.teacherAvailabilityConfigs = db.teacherAvailabilityConfigs.filter(
        (c) => !(c.schoolId === schoolId && c.teacherName.toLowerCase() === teacherName.toLowerCase()),
      );

      const cfg: TeacherAvailabilityConfig = {
        schoolId,
        teacherName,
        workingDays: Array.isArray(body.workingDays) && body.workingDays.length > 0
          ? body.workingDays
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        maxDailyPeriods: Math.max(1, Math.min(8, Number(body.maxDailyPeriods) || 6)),
        maxWeeklyPeriods: Math.max(4, Math.min(48, Number(body.maxWeeklyPeriods) || 36)),
        preferredPeriods: Array.isArray(body.preferredPeriods) ? body.preferredPeriods : [],
        updatedBy: actor.name,
        updatedAt: new Date().toISOString(),
      };
      db.teacherAvailabilityConfigs.push(cfg);
      saveDb();

      res.json({ config: cfg });
    },
  );

  /** Direct Edit of Original Student Record from Family Management (Single Source of Truth + Uniqueness Check + Audit Log) */
  app.patch(
    '/api/students/:studentId/profile',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const db = getDb();
      const student = db.students.find(
        (s) => s.id === req.params.studentId && (actor.role === 'super_admin' || s.schoolId === schoolId),
      );
      if (!student) {
        res.status(404).json({ error: 'Student record not found.' });
        return;
      }

      const body = (req.body || {}) as {
        name?: string;
        admissionNo?: string;
        rollNo?: string;
        classSection?: string;
        guardianName?: string;
        guardianPhone?: string;
        guardianEmail?: string;
        address?: string;
        house?: string;
      };

      // Validate admissionNo uniqueness within school
      if (typeof body.admissionNo === 'string' && body.admissionNo.trim()) {
        const nextAdm = body.admissionNo.trim();
        const dup = db.students.find(
          (s) =>
            s.schoolId === student.schoolId &&
            s.id !== student.id &&
            s.admissionNo.toLowerCase() === nextAdm.toLowerCase(),
        );
        if (dup) {
          res.status(409).json({ error: `Admission number "${nextAdm}" is already assigned to ${dup.name}.` });
          return;
        }
        student.admissionNo = nextAdm;
      }

      const addressChanged =
        typeof body.address === 'string' &&
        body.address.trim() !== (student.address || '').trim();

      if (typeof body.name === 'string' && body.name.trim()) student.name = body.name.trim().slice(0, 80);
      if (typeof body.rollNo === 'string' && body.rollNo.trim()) student.rollNo = body.rollNo.trim().slice(0, 20);
      if (typeof body.classSection === 'string' && body.classSection.trim()) {
        student.classSection = body.classSection.trim().slice(0, 50);
      }
      if (typeof body.guardianName === 'string' && body.guardianName.trim()) {
        student.guardianName = body.guardianName.trim().slice(0, 80);
      }
      if (typeof body.guardianPhone === 'string' && body.guardianPhone.trim()) {
        student.guardianPhone = body.guardianPhone.trim().slice(0, 24);
      }
      if (typeof body.guardianEmail === 'string') {
        student.guardianEmail = body.guardianEmail.trim().slice(0, 100);
      }
      if (typeof body.address === 'string') {
        student.address = body.address.trim().slice(0, 240);
      }
      if (typeof body.house === 'string' && body.house.trim()) {
        student.house = body.house.trim().slice(0, 40);
      }

      // Sync to linked FeeLedgerAccount (single source of truth)
      const linkedFee = (db.feeAccounts || []).find((f) => f.studentId === student.id);
      if (linkedFee) {
        linkedFee.studentName = student.name;
        linkedFee.admissionNo = student.admissionNo;
        linkedFee.className = student.classSection;
        linkedFee.fatherName = student.guardianName;
        linkedFee.contactNo = student.guardianPhone;
        if (student.address) linkedFee.address = student.address;
      }

      // Flag existing ID card for regeneration when core identity changes
      const linkedCard = (db.idCardRecords || []).find(
        (c) => c.holderType === 'student' && c.holderId === student.id,
      );
      if (linkedCard) {
        linkedCard.needsRegeneration = true;
      }

      appendAuditLog({
        schoolId: student.schoolId,
        actor,
        action: 'STUDENT_PROFILE_EDITED_VIA_FAMILY',
        entityType: 'StudentRecord',
        entityId: student.id,
        detail: `Updated ${student.name} (Adm ${student.admissionNo}, Cl. ${student.classSection})${addressChanged ? ' — address changed (flag transport pickup review)' : ''}.`,
      });
      saveDb();

      res.json({ student, addressChangedFlagForTransport: addressChanged });
    },
  );
}
