import type { Express, NextFunction, Request, Response } from 'express';
import type {
  FeeMonthKey,
  StudentRecord,
  StudentTransferApprovalRequest,
  StudentTransferRecord,
  StudentTransferType,
  UserAccount,
  UserRole,
} from '../src/types';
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

const ALLOWED_TRANSFER_TYPES = new Set<StudentTransferType>([
  'section_shift',
  'promote_next_class',
  'bridge_class',
]);

const TOP_MANAGEMENT_ROLES = new Set<UserRole>(['super_admin', 'school_admin', 'principal']);

const LABEL_MAP: Record<StudentTransferType, string> = {
  section_shift: 'Section Shift',
  promote_next_class: 'Class Promotion',
  bridge_class: 'Bridge Class Transfer',
};

function executeStudentTransfer(
  student: StudentRecord,
  params: {
    transferType: StudentTransferType;
    targetClassSection: string;
    newRollNo?: string;
    stream?: string;
    reason?: string;
    actorName: string;
  },
): StudentTransferRecord {
  const fromClassSection = student.classSection;
  const previousRollNo = student.rollNo;
  const newRollNo = params.newRollNo?.trim() || student.rollNo;
  const stream = params.stream?.trim() || student.stream;

  student.classSection = params.targetClassSection;
  student.rollNo = newRollNo;
  if (stream) student.stream = stream;

  const record: StudentTransferRecord = {
    id: `tr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    transferType: params.transferType,
    fromClassSection,
    toClassSection: params.targetClassSection,
    previousRollNo,
    newRollNo,
    stream,
    reason: params.reason || undefined,
    transferredBy: params.actorName,
    transferredAt: new Date().toISOString(),
  };
  student.transferHistory = [record, ...(student.transferHistory || [])].slice(0, 20);
  return record;
}

export function registerStudentTransferRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  /** Directly add a new student into any class/section (including Bridge Classes) */
  app.post(
    '/api/students/quick-add',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as {
        name?: string;
        classSection?: string;
        rollNo?: string;
        admissionNo?: string;
        guardianName?: string;
        guardianPhone?: string;
        house?: string;
        totalFeeAnnualInr?: number;
      };

      const name = String(body.name || '').trim().slice(0, 80);
      const classSection = String(body.classSection || '').trim().slice(0, 60);
      if (!name || !classSection) {
        res.status(400).json({ error: 'Student name and target class/section are required.' });
        return;
      }

      const db = getDb();
      const classRosterCount = db.students.filter(
        (s) => s.schoolId === schoolId && s.classSection === classSection,
      ).length;

      const id = `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      const rollNo = String(body.rollNo || '').trim() || String(classRosterCount + 1).padStart(2, '0');
      const admissionNo =
        String(body.admissionNo || '').trim() ||
        `ADM-${new Date().getFullYear()}-${String(db.students.length + 1).padStart(4, '0')}`;
      const guardianName = String(body.guardianName || '').trim() || 'Parent / Guardian';
      const guardianPhone = String(body.guardianPhone || '').trim() || '+91-9800000000';
      const house = String(body.house || '').trim() || 'Raman House';
      const annualFee = Math.max(0, Math.round(Number(body.totalFeeAnnualInr) || 36000));

      const newStudent: StudentRecord = {
        id,
        schoolId,
        admissionNo,
        rollNo,
        name,
        classSection,
        house,
        guardianName,
        guardianPhone,
        udiseStudentId: `UDISE-${id.slice(-6).toUpperCase()}`,
        haryanaMisId: `MIS-${id.slice(-6).toUpperCase()}`,
        attendancePct: 100,
        feeBalanceInr: annualFee,
        totalFeeAnnualInr: annualFee,
        reportApprovalStatus: 'Draft',
        formulaVersion: 'v2.4',
        documents: [],
        responsibilities: [],
        achievements: [],
        confidentialCounsellorNote: '',
      };

      db.students.push(newStudent);

      // Also create a linked FeeLedgerAccount so Finance & Commitments see this student immediately
      if (!db.feeAccounts) db.feeAccounts = [];
      const zeroMonths: Record<FeeMonthKey, number> = {
        April: 0,
        May: 0,
        June: 0,
        July: 0,
        August: 0,
        September: 0,
        October: 0,
        November: 0,
        December: 0,
        January: 0,
        February: 0,
        March: 0,
      };
      db.feeAccounts.push({
        id: `fee-${id}`,
        schoolId,
        studentId: id,
        admissionType: 'NEW',
        admissionNo,
        studentName: name,
        fatherName: guardianName,
        className: classSection,
        rawClass: classSection,
        contactNo: guardianPhone,
        address: 'On Campus Record',
        remarks: `Enrolled directly into Class ${classSection} by ${actor.name}`,
        lastYearBalanceInr: 0,
        yearlyDemandInr: annualFee,
        perMonthInr: Math.round(annualFee / 12),
        monthlyPaidInr: zeroMonths,
        paidAmountInr: 0,
        settleAmountInr: 0,
        balanceFeesInr: annualFee,
        fineInr: 0,
        scheduleCadence: 'Monthly',
        expectedScheduleNote: 'Standard monthly installment schedule',
      });

      appendAuditLog({
        schoolId,
        actor,
        action: 'STUDENT_QUICK_ENROLL',
        entityType: 'StudentRecord',
        entityId: id,
        detail: `Added student ${name} (Roll ${rollNo}) directly into Class ${classSection}.`,
      });
      saveDb();

      res.status(201).json({ student: newStudent });
    },
  );

  /** List pending student shift / promotion approval requests for the active school */
  app.get(
    '/api/student-transfers/pending',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const db = getDb();
      const all = (db.studentTransferRequests || []).filter(
        (r) => r.status === 'Pending Approval' && (actor.role === 'super_admin' || r.schoolId === schoolId),
      );
      res.json({ requests: all, isTopManagement: TOP_MANAGEMENT_ROLES.has(actor.role) });
    },
  );

  /** Single student shift / promotion / bridge transfer:
   *  - Top Management (school_admin / principal / super_admin): executes immediately (unless queueForApproval=true)
   *  - Coordinator / Teacher: automatically queues a Pending Approval request for Top Management */
  app.post(
    '/api/students/:studentId/transfer',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const studentId = String(req.params.studentId || '').trim();
      const body = (req.body || {}) as {
        transferType?: StudentTransferType;
        targetClassSection?: string;
        newRollNo?: string;
        stream?: string;
        reason?: string;
        queueForApproval?: boolean;
      };

      const transferType = body.transferType;
      const targetClassSection = String(body.targetClassSection || '').trim().slice(0, 60);
      if (!transferType || !ALLOWED_TRANSFER_TYPES.has(transferType)) {
        res.status(400).json({ error: 'Invalid transferType. Must be section_shift, promote_next_class, or bridge_class.' });
        return;
      }
      if (!targetClassSection) {
        res.status(400).json({ error: 'Target class / section is required.' });
        return;
      }

      const db = getDb();
      const student = db.students.find((s) => s.id === studentId);
      if (!student) {
        res.status(404).json({ error: 'Student not found.' });
        return;
      }

      const effectiveSchoolId = req.activeSchoolId || actor.schoolId;
      if (actor.role !== 'super_admin' && student.schoolId !== effectiveSchoolId) {
        res.status(403).json({ error: 'Access denied. You can only transfer students in your own school.' });
        return;
      }

      const isTopManagement = TOP_MANAGEMENT_ROLES.has(actor.role);
      const reason = String(body.reason || '').trim().slice(0, 240);
      const newRollNo = String(body.newRollNo || '').trim() || undefined;
      const stream = typeof body.stream === 'string' && body.stream.trim() ? body.stream.trim().slice(0, 40) : undefined;

      // Non-top-management roles ALWAYS require Top Management approval
      if (!isTopManagement || body.queueForApproval) {
        if (!db.studentTransferRequests) db.studentTransferRequests = [];
        const reqItem: StudentTransferApprovalRequest = {
          id: `treq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          schoolId: student.schoolId,
          studentId: student.id,
          studentName: student.name,
          transferType,
          fromClassSection: student.classSection,
          toClassSection: targetClassSection,
          newRollNo,
          stream,
          reason: reason || undefined,
          status: 'Pending Approval',
          requestedBy: actor.name,
          requestedByRole: actor.role,
          requestedAt: new Date().toISOString(),
        };
        db.studentTransferRequests.unshift(reqItem);
        appendAuditLog({
          schoolId: student.schoolId,
          actor,
          action: 'STUDENT_TRANSFER_REQUESTED',
          entityType: 'StudentTransferApprovalRequest',
          entityId: reqItem.id,
          detail: `Requested Top-Management approval for ${LABEL_MAP[transferType]}: ${student.name} (${student.classSection} → ${targetClassSection}).`,
        });
        saveDb();
        res.status(202).json({
          pendingApproval: true,
          request: reqItem,
          message: `Shift request submitted for Top Management approval (${student.name}: ${student.classSection} → ${targetClassSection}).`,
        });
        return;
      }

      const record = executeStudentTransfer(student, {
        transferType,
        targetClassSection,
        newRollNo,
        stream,
        reason,
        actorName: actor.name,
      });

      appendAuditLog({
        schoolId: student.schoolId,
        actor,
        action: 'STUDENT_CLASS_TRANSFER',
        entityType: 'StudentRecord',
        entityId: student.id,
        detail: `${LABEL_MAP[transferType]}: ${student.name} moved from ${record.fromClassSection} → ${targetClassSection}${reason ? ` (${reason})` : ''}.`,
      });
      saveDb();

      res.json({ pendingApproval: false, student, transfer: record });
    },
  );

  /** Queue a batch (selected students or whole class) shift/promotion request for Top-Management approval */
  app.post(
    '/api/student-transfers/request-batch',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const body = (req.body || {}) as {
        studentIds?: string[];
        transferType?: StudentTransferType;
        targetClassSection?: string;
        reason?: string;
        executeImmediatelyIfTopMgmt?: boolean;
      };

      const transferType = body.transferType;
      const targetClassSection = String(body.targetClassSection || '').trim().slice(0, 60);
      const studentIds = Array.isArray(body.studentIds) ? body.studentIds : [];
      if (!transferType || !ALLOWED_TRANSFER_TYPES.has(transferType) || !targetClassSection || studentIds.length === 0) {
        res.status(400).json({ error: 'studentIds, valid transferType, and targetClassSection are required.' });
        return;
      }

      const db = getDb();
      const targets = db.students.filter(
        (s) => studentIds.includes(s.id) && (actor.role === 'super_admin' || s.schoolId === schoolId),
      );
      if (targets.length === 0) {
        res.status(404).json({ error: 'No matching students found in your school.' });
        return;
      }

      const isTopManagement = TOP_MANAGEMENT_ROLES.has(actor.role);
      const reason = String(body.reason || '').trim().slice(0, 240);

      if (isTopManagement && body.executeImmediatelyIfTopMgmt) {
        targets.forEach((stu) => {
          executeStudentTransfer(stu, {
            transferType,
            targetClassSection,
            reason: reason || `Whole-class / batch ${LABEL_MAP[transferType]}`,
            actorName: actor.name,
          });
        });
        appendAuditLog({
          schoolId: targets[0].schoolId,
          actor,
          action: 'STUDENT_BATCH_TRANSFER_APPROVED',
          entityType: 'StudentRecord',
          entityId: targets[0].classSection,
          detail: `Top Management directly executed ${LABEL_MAP[transferType]} for ${targets.length} student(s) → ${targetClassSection}.`,
        });
        saveDb();
        res.json({ pendingApproval: false, executedCount: targets.length });
        return;
      }

      if (!db.studentTransferRequests) db.studentTransferRequests = [];
      const batchId = `batch-${Date.now().toString(36)}`;
      const created: StudentTransferApprovalRequest[] = targets.map((stu, idx) => ({
        id: `treq-${Date.now().toString(36)}-${idx}`,
        batchId,
        schoolId: stu.schoolId,
        studentId: stu.id,
        studentName: stu.name,
        transferType,
        fromClassSection: stu.classSection,
        toClassSection: targetClassSection,
        reason: reason || undefined,
        status: 'Pending Approval',
        requestedBy: actor.name,
        requestedByRole: actor.role,
        requestedAt: new Date().toISOString(),
      }));
      db.studentTransferRequests.unshift(...created);

      appendAuditLog({
        schoolId: targets[0].schoolId,
        actor,
        action: 'STUDENT_BATCH_TRANSFER_REQUESTED',
        entityType: 'StudentTransferApprovalRequest',
        entityId: batchId,
        detail: `Submitted batch ${LABEL_MAP[transferType]} for ${created.length} student(s) from ${targets[0].classSection} → ${targetClassSection} for Top-Management approval.`,
      });
      saveDb();

      res.status(202).json({
        pendingApproval: true,
        batchId,
        queuedCount: created.length,
        requests: created,
      });
    },
  );

  /** Top Management ONE-CLICK Whole-Class (or single request) Approval */
  app.post(
    '/api/student-transfers/approve-class',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const body = (req.body || {}) as {
        fromClassSection?: string;
        batchId?: string;
        requestId?: string;
      };

      const db = getDb();
      const pending = (db.studentTransferRequests || []).filter((r) => {
        if (r.status !== 'Pending Approval') return false;
        if (actor.role !== 'super_admin' && r.schoolId !== schoolId) return false;
        if (body.requestId) return r.id === body.requestId;
        if (body.batchId) return r.batchId === body.batchId;
        if (body.fromClassSection) return r.fromClassSection === body.fromClassSection;
        return true;
      });

      if (pending.length === 0) {
        res.status(404).json({ error: 'No matching pending shift requests found.' });
        return;
      }

      let approvedCount = 0;
      const now = new Date().toISOString();
      for (const item of pending) {
        const stu = db.students.find((s) => s.id === item.studentId);
        if (stu) {
          executeStudentTransfer(stu, {
            transferType: item.transferType,
            targetClassSection: item.toClassSection,
            newRollNo: item.newRollNo,
            stream: item.stream,
            reason: item.reason,
            actorName: `${actor.name} (Approved req by ${item.requestedBy})`,
          });
          approvedCount += 1;
        }
        item.status = 'Approved';
        item.decidedBy = actor.name;
        item.decidedAt = now;
      }

      appendAuditLog({
        schoolId: pending[0].schoolId,
        actor,
        action: 'WHOLE_CLASS_TRANSFER_APPROVED',
        entityType: 'StudentTransferApprovalRequest',
        entityId: body.fromClassSection || body.batchId || body.requestId || 'ALL',
        detail: `Top Management approved ${approvedCount} student shift/promotion request(s) in one click.`,
      });
      saveDb();

      res.json({ approvedCount });
    },
  );

  /** Top Management Reject pending shift request or whole class batch */
  app.post(
    '/api/student-transfers/reject',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const body = (req.body || {}) as {
        fromClassSection?: string;
        batchId?: string;
        requestId?: string;
      };

      const db = getDb();
      const pending = (db.studentTransferRequests || []).filter((r) => {
        if (r.status !== 'Pending Approval') return false;
        if (actor.role !== 'super_admin' && r.schoolId !== schoolId) return false;
        if (body.requestId) return r.id === body.requestId;
        if (body.batchId) return r.batchId === body.batchId;
        if (body.fromClassSection) return r.fromClassSection === body.fromClassSection;
        return false;
      });

      const now = new Date().toISOString();
      pending.forEach((item) => {
        item.status = 'Rejected';
        item.decidedBy = actor.name;
        item.decidedAt = now;
      });
      saveDb();

      res.json({ rejectedCount: pending.length });
    },
  );
}
