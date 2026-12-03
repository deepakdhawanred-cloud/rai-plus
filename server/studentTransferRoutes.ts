import type { Express, NextFunction, Request, Response } from 'express';
import type { StudentTransferRecord, StudentTransferType, UserAccount, UserRole } from '../src/types';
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

export function registerStudentTransferRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  app.post(
    '/api/students/:studentId/transfer',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const studentId = String(req.params.studentId || '').trim();
      const body = (req.body || {}) as {
        transferType?: StudentTransferType;
        targetClassSection?: string;
        newRollNo?: string;
        stream?: string;
        reason?: string;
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

      const fromClassSection = student.classSection;
      const previousRollNo = student.rollNo;
      const newRollNo = String(body.newRollNo || '').trim() || student.rollNo;
      const stream = typeof body.stream === 'string' && body.stream.trim() ? body.stream.trim().slice(0, 40) : student.stream;
      const reason = String(body.reason || '').trim().slice(0, 240);

      student.classSection = targetClassSection;
      student.rollNo = newRollNo;
      if (stream) student.stream = stream;

      const record: StudentTransferRecord = {
        id: `tr-${Date.now().toString(36)}`,
        transferType,
        fromClassSection,
        toClassSection: targetClassSection,
        previousRollNo,
        newRollNo,
        stream,
        reason: reason || undefined,
        transferredBy: actor.name,
        transferredAt: new Date().toISOString(),
      };
      student.transferHistory = [record, ...(student.transferHistory || [])].slice(0, 20);

      const labelMap: Record<StudentTransferType, string> = {
        section_shift: 'Section Shift',
        promote_next_class: 'Class Promotion',
        bridge_class: 'Bridge Class Transfer',
      };

      appendAuditLog({
        schoolId: student.schoolId,
        actor,
        action: 'STUDENT_CLASS_TRANSFER',
        entityType: 'StudentRecord',
        entityId: student.id,
        detail: `${labelMap[transferType]}: ${student.name} moved from ${fromClassSection} → ${targetClassSection}${reason ? ` (${reason})` : ''}.`,
      });
      saveDb();

      res.json({ student, transfer: record });
    },
  );
}
