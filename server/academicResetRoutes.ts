import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type { ExamMark, UserAccount } from '../src/types';
import type { ClassMarksheetRecord } from '../src/types/marksMaster';
import { getDb, saveDb } from './store.ts';
import { ensureMarksMasterInitialized } from './marksMasterRoutes.ts';
import { ensureRbacGovernanceInitialized, requirePermission } from './rbacGovernanceRoutes.ts';
import { hasRbacPermission } from '../src/utils/rbacPermissionEngine.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

export type AcademicResetOperation =
  | 'archive_and_reopen'
  | 'clear_after_backup'
  | 'reopen_without_clearing';

export interface AcademicResetFilter {
  academicSession?: string;
  classSection?: string;
  section?: string;
  subject?: string;
  assessmentId?: string;
  examCategory?: string; // CT | UT | Semester | Annual | Internal | Custom | ALL
  studentId?: string;
  teacherId?: string;
}

export interface AcademicResetBackupRecord {
  id: string;
  schoolId: string;
  operation: AcademicResetOperation;
  filter: AcademicResetFilter;
  reason: string;
  executedById: string;
  executedByName: string;
  executedByRole: string;
  executedAt: string;
  affectedSheetCount: number;
  affectedStudentEntryCount: number;
  affectedLegacyExamMarkCount: number;
  affectedReportCardCount: number;
  restoredAt?: string | null;
  restoredBy?: string | null;
  snapshot: {
    sheets: ClassMarksheetRecord[];
    examMarks: ExamMark[];
    studentReportStatuses: Array<{
      studentId: string;
      reportApprovalStatus: 'Approved' | 'Draft' | 'Pending Approval';
    }>;
  };
}

interface AcademicResetRouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

function matchSheetFilter(sheet: ClassMarksheetRecord, filter: AcademicResetFilter): boolean {
  if (filter.academicSession && filter.academicSession !== 'ALL' && sheet.academicSession !== filter.academicSession) {
    return false;
  }
  if (filter.classSection && filter.classSection !== 'ALL' && sheet.classSection !== filter.classSection) {
    return false;
  }
  if (filter.section && filter.section !== 'ALL') {
    const sec = sheet.classSection.split('-')[1]?.trim().toLowerCase() || '';
    if (sec !== filter.section.trim().toLowerCase()) return false;
  }
  if (filter.subject && filter.subject !== 'ALL' && sheet.subject.toLowerCase() !== filter.subject.toLowerCase()) {
    return false;
  }
  if (filter.assessmentId && filter.assessmentId !== 'ALL' && sheet.assessmentId !== filter.assessmentId) {
    return false;
  }
  if (filter.examCategory && filter.examCategory !== 'ALL') {
    if (sheet.category.toLowerCase() !== filter.examCategory.toLowerCase()) return false;
  }
  if (filter.teacherId && filter.teacherId !== 'ALL' && sheet.teacherId !== filter.teacherId) {
    return false;
  }
  return true;
}

function computeAffectedScope(schoolId: string, filter: AcademicResetFilter) {
  const db = getDb();
  ensureMarksMasterInitialized(db, schoolId);
  const mm = db.marksMasterBySchool![schoolId];

  const matchedSheets = mm.sheets.filter((s) => matchSheetFilter(s, filter));
  const matchedSheetIds = new Set(matchedSheets.map((s) => s.id));
  const studentFilter = filter.studentId && filter.studentId !== 'ALL' ? filter.studentId : null;

  const schoolStudents = db.students.filter((s) => s.schoolId === schoolId);
  const studentById = new Map(schoolStudents.map((s) => [s.id, s]));

  const matchedExamMarks = db.examMarks.filter((em) => {
    const stu = studentById.get(em.studentId);
    if (!stu) return false;
    if (studentFilter && em.studentId !== studentFilter) return false;
    if (filter.academicSession && filter.academicSession !== 'ALL' && em.academicSession && em.academicSession !== filter.academicSession) {
      return false;
    }
    if (filter.classSection && filter.classSection !== 'ALL' && stu.classSection !== filter.classSection) {
      return false;
    }
    if (filter.section && filter.section !== 'ALL') {
      const sec = stu.classSection.split('-')[1]?.trim().toLowerCase() || '';
      if (sec !== filter.section.trim().toLowerCase()) return false;
    }
    if (filter.subject && filter.subject !== 'ALL' && em.subject.toLowerCase() !== filter.subject.toLowerCase()) {
      return false;
    }
    if (filter.assessmentId && filter.assessmentId !== 'ALL') {
      if (em.assessmentId && em.assessmentId !== filter.assessmentId) return false;
      if (!em.assessmentId && matchedSheetIds.size > 0 && (!em.sheetId || !matchedSheetIds.has(em.sheetId))) {
        return false;
      }
    }
    if (filter.examCategory && filter.examCategory !== 'ALL') {
      const catMatch =
        (em.masterCategory && em.masterCategory.toLowerCase() === filter.examCategory.toLowerCase()) ||
        (em.sheetId && matchedSheetIds.has(em.sheetId));
      if (!catMatch) return false;
    }
    return true;
  });

  const affectedStudentIds = new Set<string>(matchedExamMarks.map((m) => m.studentId));
  for (const sheet of matchedSheets) {
    for (const stu of schoolStudents) {
      if (stu.classSection === sheet.classSection) {
        if (!studentFilter || stu.id === studentFilter) {
          affectedStudentIds.add(stu.id);
        }
      }
    }
  }

  const affectedStudents = schoolStudents.filter((s) => affectedStudentIds.has(s.id));

  return {
    mm,
    matchedSheets,
    matchedExamMarks,
    affectedStudentEntryCount: matchedExamMarks.length,
    affectedStudents,
  };
}

export function registerAcademicResetRoutes(app: Express, deps: AcademicResetRouteDeps) {
  const { requireAuth, appendAuditLog } = deps;

  /** Overview: filter metadata + backup history */
  app.get(
    '/api/academic-reset/overview',
    requireAuth,
    requirePermission('academic_reset.view'),
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId || req.user?.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Select an active school to manage Academic Data Reset.' });
        return;
      }

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      ensureMarksMasterInitialized(db, schoolId);
      const mm = db.marksMasterBySchool![schoolId];

      const schoolStudents = db.students.filter((s) => s.schoolId === schoolId);
      const schoolTeachers = db.users.filter((u) => u.schoolId === schoolId && u.role === 'teacher');
      const classSections = Array.from(new Set(schoolStudents.map((s) => s.classSection))).sort();
      const subjects = Array.from(
        new Set([
          ...mm.sheets.map((m) => m.subject),
          ...db.examMarks
            .filter((em) => schoolStudents.some((s) => s.id === em.studentId))
            .map((em) => em.subject),
        ]),
      ).sort();

      const backups = (db.academicResetBackupsBySchool?.[schoolId] || []).map((b) => ({
        ...b,
        snapshot: undefined,
      }));

      res.json({
        schoolId,
        sessions: [db.schools.find((s) => s.id === schoolId)?.session || '2026-27'],
        classSections,
        subjects,
        assessments: mm.assessments,
        teachers: schoolTeachers.map((t) => ({ id: t.id, name: t.name })),
        students: schoolStudents.slice(0, 200).map((s) => ({
          id: s.id,
          name: s.name,
          classSection: s.classSection,
          rollNo: s.rollNo,
        })),
        totalMarksheets: mm.sheets.length,
        backups,
        capabilities: {
          canArchive: hasRbacPermission(req.user, 'academic_reset.archive', policy),
          canClear: hasRbacPermission(req.user, 'academic_reset.clear', policy),
          canReopen: hasRbacPermission(req.user, 'academic_reset.reopen', policy),
          canRestore: hasRbacPermission(req.user, 'academic_reset.restore', policy),
          canPermanentDelete: hasRbacPermission(req.user, 'academic_reset.permanent_delete', policy),
        },
      });
    },
  );

  /** Dry-run Preview of affected records BEFORE any reset/reopen */
  app.post(
    '/api/academic-reset/preview',
    requireAuth,
    requirePermission('academic_reset.view'),
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId || req.user?.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school is required.' });
        return;
      }
      const filter = (req.body?.filter || {}) as AcademicResetFilter;
      const scope = computeAffectedScope(schoolId, filter);

      res.json({
        affectedSheetCount: scope.matchedSheets.length,
        affectedStudentEntryCount: scope.affectedStudentEntryCount,
        affectedLegacyExamMarkCount: scope.matchedExamMarks.length,
        affectedReportCardCount: scope.affectedStudents.length,
        sampleSheets: scope.matchedSheets.slice(0, 12).map((s) => ({
          id: s.id,
          classSection: s.classSection,
          subject: s.subject,
          assessmentName: s.assessmentName,
          category: s.category,
          status: s.status,
          version: s.version,
        })),
        untouchedGuarantee:
          'Admissions, Fees, Attendance, Transport, Payroll & Student Profiles will NOT be modified.',
      });
    },
  );

  /** Execute one of the 3 Principal Academic Data Reset operations (with mandatory backup, reason & confirmation) */
  app.post(
    '/api/academic-reset/execute',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school is required.' });
        return;
      }

      const body = req.body as {
        operation?: AcademicResetOperation;
        filter?: AcademicResetFilter;
        reason?: string;
        confirmationText?: string;
      };

      const operation = body.operation;
      if (
        operation !== 'archive_and_reopen' &&
        operation !== 'clear_after_backup' &&
        operation !== 'reopen_without_clearing'
      ) {
        res.status(400).json({
          error: 'Invalid operation. Must be archive_and_reopen, clear_after_backup, or reopen_without_clearing.',
        });
        return;
      }

      const requiredPerm =
        operation === 'archive_and_reopen'
          ? 'academic_reset.archive'
          : operation === 'clear_after_backup'
            ? 'academic_reset.clear'
            : 'academic_reset.reopen';

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      if (!hasRbacPermission(actor, requiredPerm, policy)) {
        res.status(403).json({
          error: `Access denied. Permission '${requiredPerm}' is required for ${operation}.`,
          code: 'RBAC_PERMISSION_DENIED',
          requiredPermission: requiredPerm,
        });
        return;
      }

      const reason = String(body.reason || '').trim();
      if (reason.length < 8) {
        res.status(400).json({ error: 'A detailed reason (minimum 8 characters) is required before executing this action.' });
        return;
      }

      const expectedConfirm =
        operation === 'clear_after_backup'
          ? 'CONFIRM CLEAR'
          : operation === 'archive_and_reopen'
            ? 'CONFIRM ARCHIVE'
            : 'CONFIRM REOPEN';
      if (String(body.confirmationText || '').trim().toUpperCase() !== expectedConfirm) {
        res.status(400).json({
          error: `Explicit confirmation required. Please type '${expectedConfirm}' to proceed.`,
        });
        return;
      }

      const filter = (body.filter || {}) as AcademicResetFilter;
      const scope = computeAffectedScope(schoolId, filter);
      const now = new Date().toISOString();

      // 1. ALWAYS generate an immutable backup snapshot BEFORE any mutation
      const backupId = `acad-bkp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const backupRecord: AcademicResetBackupRecord = {
        id: backupId,
        schoolId,
        operation,
        filter,
        reason,
        executedById: actor.id,
        executedByName: actor.name,
        executedByRole: actor.role,
        executedAt: now,
        affectedSheetCount: scope.matchedSheets.length,
        affectedStudentEntryCount: scope.affectedStudentEntryCount,
        affectedLegacyExamMarkCount: scope.matchedExamMarks.length,
        affectedReportCardCount: scope.affectedStudents.length,
        restoredAt: null,
        restoredBy: null,
        snapshot: {
          sheets: JSON.parse(JSON.stringify(scope.matchedSheets)),
          examMarks: JSON.parse(JSON.stringify(scope.matchedExamMarks)),
          studentReportStatuses: scope.affectedStudents.map((s) => ({
            studentId: s.id,
            reportApprovalStatus: s.reportApprovalStatus,
          })),
        },
      };

      if (!db.academicResetBackupsBySchool) db.academicResetBackupsBySchool = {};
      if (!db.academicResetBackupsBySchool[schoolId]) db.academicResetBackupsBySchool[schoolId] = [];
      db.academicResetBackupsBySchool[schoolId].unshift(backupRecord);

      // 2. Apply ONLY the requested academic operation (never touching fees/admissions/attendance/transport!)
      if (operation === 'reopen_without_clearing') {
        for (const sheet of scope.matchedSheets) {
          sheet.status = 'Draft';
          sheet.reopenedBy = actor.name;
          sheet.reopenedAt = now;
          sheet.reopenReason = reason;
          sheet.updatedAt = now;
          sheet.version = (sheet.version || 1) + 1;
        }
        for (const stu of scope.affectedStudents) {
          stu.reportApprovalStatus = 'Pending Approval';
        }
      } else if (operation === 'archive_and_reopen') {
        for (const sheet of scope.matchedSheets) {
          sheet.status = 'Draft';
          sheet.reopenedBy = actor.name;
          sheet.reopenedAt = now;
          sheet.reopenReason = `Archived (${backupId}) & Reopened: ${reason}`;
          sheet.publishedAt = undefined;
          sheet.approvedAt = undefined;
          sheet.updatedAt = now;
          sheet.version = (sheet.version || 1) + 1;
        }
        for (const stu of scope.affectedStudents) {
          stu.reportApprovalStatus = 'Pending Approval';
        }
      } else if (operation === 'clear_after_backup') {
        for (const sheet of scope.matchedSheets) {
          sheet.status = 'Draft';
          sheet.publishedAt = undefined;
          sheet.approvedAt = undefined;
          sheet.reopenedBy = actor.name;
          sheet.reopenedAt = now;
          sheet.reopenReason = `Cleared after backup (${backupId}): ${reason}`;
          sheet.updatedAt = now;
          sheet.version = (sheet.version || 1) + 1;
        }
        const markIdsToClear = new Set(scope.matchedExamMarks.map((m) => m.id));
        if (markIdsToClear.size > 0) {
          db.examMarks = db.examMarks.filter((m) => !markIdsToClear.has(m.id));
        }
        for (const stu of scope.affectedStudents) {
          stu.reportApprovalStatus = 'Pending Approval';
        }
      }

      appendAuditLog({
        schoolId,
        actor,
        action: `academic_reset_${operation}`,
        entityType: 'academic_reset_backup',
        entityId: backupId,
        detail: `${operation} executed by ${actor.name}. Sheets: ${scope.matchedSheets.length}, Marks: ${scope.matchedExamMarks.length}. Reason: ${reason}`,
      });

      saveDb(db);
      res.json({
        ok: true,
        backupId,
        operation,
        affectedSheetCount: scope.matchedSheets.length,
        affectedStudentEntryCount: scope.affectedStudentEntryCount,
        affectedLegacyExamMarkCount: scope.matchedExamMarks.length,
        affectedReportCardCount: scope.affectedStudents.length,
      });
    },
  );

  /** Super Admin Restore from Backup Snapshot */
  app.post(
    '/api/academic-reset/backups/:backupId/restore',
    requireAuth,
    requirePermission('academic_reset.restore'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const backupId = String(req.params.backupId || '').trim();
      if (!schoolId) {
        res.status(400).json({ error: 'Active school is required.' });
        return;
      }

      const db = getDb();
      const backups = db.academicResetBackupsBySchool?.[schoolId] || [];
      const backup = backups.find((b) => b.id === backupId);
      if (!backup) {
        res.status(404).json({ error: 'Backup snapshot not found.' });
        return;
      }

      ensureMarksMasterInitialized(db, schoolId);
      const mm = db.marksMasterBySchool![schoolId];

      const byId = new Map(mm.sheets.map((s) => [s.id, s]));
      for (const savedSheet of backup.snapshot.sheets) {
        byId.set(savedSheet.id, JSON.parse(JSON.stringify(savedSheet)));
      }
      mm.sheets = Array.from(byId.values());

      const existingIds = new Set(db.examMarks.map((m) => m.id));
      for (const savedMark of backup.snapshot.examMarks) {
        if (!existingIds.has(savedMark.id)) {
          db.examMarks.push(JSON.parse(JSON.stringify(savedMark)));
        }
      }

      for (const st of backup.snapshot.studentReportStatuses) {
        const stu = db.students.find((s) => s.id === st.studentId && s.schoolId === schoolId);
        if (stu) stu.reportApprovalStatus = st.reportApprovalStatus;
      }

      const now = new Date().toISOString();
      backup.restoredAt = now;
      backup.restoredBy = actor.name;

      appendAuditLog({
        schoolId,
        actor,
        action: 'academic_reset_restored',
        entityType: 'academic_reset_backup',
        entityId: backupId,
        detail: `Restored ${backup.snapshot.sheets.length} marksheets and ${backup.snapshot.examMarks.length} exam marks from backup ${backupId}.`,
      });

      saveDb(db);
      res.json({
        ok: true,
        backupId,
        restoredSheetCount: backup.snapshot.sheets.length,
        restoredLegacyMarkCount: backup.snapshot.examMarks.length,
      });
    },
  );

  /** Super Admin Permanent Deletion of Backup Snapshot */
  app.delete(
    '/api/academic-reset/backups/:backupId',
    requireAuth,
    requirePermission('academic_reset.permanent_delete'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const backupId = String(req.params.backupId || '').trim();
      if (!schoolId) {
        res.status(400).json({ error: 'Active school is required.' });
        return;
      }

      const db = getDb();
      const backups = db.academicResetBackupsBySchool?.[schoolId] || [];
      const idx = backups.findIndex((b) => b.id === backupId);
      if (idx === -1) {
        res.status(404).json({ error: 'Backup snapshot not found.' });
        return;
      }

      backups.splice(idx, 1);
      appendAuditLog({
        schoolId,
        actor,
        action: 'academic_reset_backup_deleted',
        entityType: 'academic_reset_backup',
        entityId: backupId,
        detail: `Super Admin ${actor.name} permanently deleted academic reset backup ${backupId}.`,
      });

      saveDb(db);
      res.json({ ok: true, deletedBackupId: backupId });
    },
  );
}
