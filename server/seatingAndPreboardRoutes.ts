import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import {
  buildAutoSeatingPlan,
  type ClassSeatingPlanRecord,
} from '../src/utils/classSeatingPlanEngine.ts';
import {
  createInitialBoardPreboardPlan,
  type BoardClassSection,
  type BoardPreboardPlanState,
  type BoardSyllabusChapterTask,
  type RevisionTaskStatus,
} from '../src/utils/boardPreboardPlanEngine.ts';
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

type ExtendedDb = ReturnType<typeof getDb> & {
  classSeatingPlans?: Record<string, Record<string, ClassSeatingPlanRecord>>;
  boardPreboardPlans?: Record<string, BoardPreboardPlanState>;
};

const STAFF_ROLES: UserRole[] = ['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher'];

export function registerSeatingAndPreboardRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  // ============================================================================
  // VISUAL CLASS SEATING PLANS (PER SCHOOL × CLASS SECTION)
  // ============================================================================
  app.get(
    '/api/seating-plans',
    requireAuth,
    requireRoles([...STAFF_ROLES, 'counsellor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb() as ExtendedDb;
      const schoolId = req.activeSchoolId || db.schools[0]?.id;
      if (!schoolId) {
        res.status(400).json({ error: 'No active school context.' });
        return;
      }
      if (!db.classSeatingPlans) db.classSeatingPlans = {};
      const byClass = db.classSeatingPlans[schoolId] || {};
      res.json({ plans: byClass });
    },
  );

  app.put(
    '/api/seating-plans/:classSection',
    requireAuth,
    requireRoles(STAFF_ROLES),
    (req: AuthedRequest, res: Response) => {
      const db = getDb() as ExtendedDb;
      const schoolId = req.activeSchoolId || db.schools[0]?.id;
      const classSection = decodeURIComponent(String(req.params.classSection || '')).trim();
      if (!schoolId || !classSection) {
        res.status(400).json({ error: 'School context and classSection are required.' });
        return;
      }

      const incoming = req.body as Partial<ClassSeatingPlanRecord>;
      const fallback = buildAutoSeatingPlan({
        schoolId,
        classSection,
        students: db.students || [],
        visParsedReports: db.visParsedReports || {},
        updatedBy: req.user?.name || 'Class Teacher',
      });

      const savedPlan: ClassSeatingPlanRecord = {
        ...fallback,
        rows: Math.max(2, Math.min(10, Number(incoming.rows) || fallback.rows)),
        columns: Math.max(2, Math.min(6, Number(incoming.columns) || fallback.columns)),
        seatsPerBench: incoming.seatsPerBench === 1 ? 1 : 2,
        strategy: incoming.strategy || 'custom_manual',
        seats: Array.isArray(incoming.seats) && incoming.seats.length > 0 ? incoming.seats : fallback.seats,
        updatedAt: new Date().toISOString(),
        updatedBy: req.user?.name || 'Staff',
      };

      if (!db.classSeatingPlans) db.classSeatingPlans = {};
      if (!db.classSeatingPlans[schoolId]) db.classSeatingPlans[schoolId] = {};
      db.classSeatingPlans[schoolId][classSection] = savedPlan;

      if (req.user) {
        appendAuditLog({
          schoolId,
          actor: req.user,
          action: 'SAVED_CLASS_SEATING_PLAN',
          entityType: 'ClassSeatingPlan',
          entityId: savedPlan.id,
          detail: `Saved visual seating plan for Class ${classSection} (${savedPlan.rows}×${savedPlan.columns}, strategy: ${savedPlan.strategy}).`,
        });
      }
      saveDb(undefined, { schoolId });
      res.json({ plan: savedPlan });
    },
  );

  // ============================================================================
  // CLASS 10 & 12 BOARD PRE-BOARD EXECUTABLE PLAN & PROGRESS TRACKER
  // ============================================================================
  function getOrInitBoardPlan(db: ExtendedDb, schoolId: string): BoardPreboardPlanState {
    if (!db.boardPreboardPlans) db.boardPreboardPlans = {};
    if (!db.boardPreboardPlans[schoolId]) {
      db.boardPreboardPlans[schoolId] = createInitialBoardPreboardPlan(schoolId);
    }
    return db.boardPreboardPlans[schoolId];
  }

  app.get('/api/board-preboard-plan', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb() as ExtendedDb;
    const schoolId = req.activeSchoolId || db.schools[0]?.id;
    if (!schoolId) {
      res.status(400).json({ error: 'No active school context.' });
      return;
    }
    const plan = getOrInitBoardPlan(db, schoolId);
    res.json({ plan });
  });

  // Staff: Add a new executable syllabus revision task for Class 10 or 12
  app.post(
    '/api/board-preboard-plan/tasks',
    requireAuth,
    requireRoles(STAFF_ROLES),
    (req: AuthedRequest, res: Response) => {
      const db = getDb() as ExtendedDb;
      const schoolId = req.activeSchoolId || db.schools[0]?.id;
      if (!schoolId) {
        res.status(400).json({ error: 'No active school context.' });
        return;
      }
      const plan = getOrInitBoardPlan(db, schoolId);
      const body = (req.body || {}) as Partial<BoardSyllabusChapterTask>;
      const validClasses: BoardClassSection[] = ['10-A', '12-Science', '12-Commerce', '12-Arts'];
      const classSection = validClasses.includes(body.classSection as BoardClassSection)
        ? (body.classSection as BoardClassSection)
        : '10-A';

      if (!body.subject?.trim() || !body.chapterTitle?.trim()) {
        res.status(400).json({ error: 'Subject and chapter/unit title are required.' });
        return;
      }

      const task: BoardSyllabusChapterTask = {
        id: `bpb-custom-${Date.now().toString(36)}`,
        classSection,
        subject: body.subject.trim(),
        chapterTitle: body.chapterTitle.trim(),
        teacherName: body.teacherName?.trim() || req.user?.name || 'Board Faculty',
        pb1TargetDate: body.pb1TargetDate || '2026-12-18',
        pb2TargetDate: body.pb2TargetDate || '2027-01-14',
        pb1StaffStatus: 'Not Started',
        pb2StaffStatus: 'Not Started',
        mockPaperAssigned: Boolean(body.mockPaperAssigned),
        notes: body.notes?.trim() || undefined,
      };
      plan.tasks.push(task);
      plan.updatedAt = new Date().toISOString();
      plan.updatedBy = req.user?.name || 'Faculty';

      if (req.user) {
        appendAuditLog({
          schoolId,
          actor: req.user,
          action: 'ADDED_PREBOARD_TASK',
          entityType: 'BoardPreboardPlan',
          entityId: task.id,
          detail: `Added Class ${task.classSection} ${task.subject} revision task: ${task.chapterTitle}.`,
        });
      }
      saveDb(undefined, { schoolId });
      res.status(201).json({ task, plan });
    },
  );

  // Staff: Update Pre-Board 1 / Pre-Board 2 revision status or target dates for a chapter task
  app.patch(
    '/api/board-preboard-plan/tasks/:taskId',
    requireAuth,
    requireRoles(STAFF_ROLES),
    (req: AuthedRequest, res: Response) => {
      const db = getDb() as ExtendedDb;
      const schoolId = req.activeSchoolId || db.schools[0]?.id;
      if (!schoolId) {
        res.status(400).json({ error: 'No active school context.' });
        return;
      }
      const plan = getOrInitBoardPlan(db, schoolId);
      const task = plan.tasks.find((t) => t.id === req.params.taskId);
      if (!task) {
        res.status(404).json({ error: 'Pre-Board syllabus task not found.' });
        return;
      }

      const body = (req.body || {}) as Partial<BoardSyllabusChapterTask>;
      const validStatuses: RevisionTaskStatus[] = ['Not Started', 'In Progress', 'Revised & Tested'];
      if (body.pb1StaffStatus && validStatuses.includes(body.pb1StaffStatus)) {
        task.pb1StaffStatus = body.pb1StaffStatus;
      }
      if (body.pb2StaffStatus && validStatuses.includes(body.pb2StaffStatus)) {
        task.pb2StaffStatus = body.pb2StaffStatus;
      }
      if (typeof body.pb1TargetDate === 'string' && body.pb1TargetDate) {
        task.pb1TargetDate = body.pb1TargetDate;
      }
      if (typeof body.pb2TargetDate === 'string' && body.pb2TargetDate) {
        task.pb2TargetDate = body.pb2TargetDate;
      }
      if (typeof body.mockPaperAssigned === 'boolean') {
        task.mockPaperAssigned = body.mockPaperAssigned;
      }
      if (typeof body.notes === 'string') {
        task.notes = body.notes.trim() || undefined;
      }

      plan.updatedAt = new Date().toISOString();
      plan.updatedBy = req.user?.name || 'Faculty';
      saveDb(undefined, { schoolId });
      res.json({ task, plan });
    },
  );

  // Student or Staff: Toggle chapter mastery for Pre-Board 1 / Pre-Board 2 & log mock score / weak topics
  app.post(
    '/api/board-preboard-plan/student-progress',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const db = getDb() as ExtendedDb;
      const schoolId = req.activeSchoolId || db.schools[0]?.id;
      if (!schoolId) {
        res.status(400).json({ error: 'No active school context.' });
        return;
      }
      const plan = getOrInitBoardPlan(db, schoolId);
      const body = (req.body || {}) as {
        studentId?: string;
        classSection?: BoardClassSection;
        pb1CompletedTaskIds?: string[];
        pb2CompletedTaskIds?: string[];
        pb1MockScorePct?: number;
        pb2MockScorePct?: number;
        weakTopicsNote?: string;
      };

      const targetStudentId =
        req.user?.role === 'student'
          ? req.user.linkedStudentIds?.[0] || body.studentId
          : body.studentId;
      if (!targetStudentId) {
        res.status(400).json({ error: 'studentId is required.' });
        return;
      }

      const prev = plan.studentProgress[targetStudentId];
      plan.studentProgress[targetStudentId] = {
        studentId: targetStudentId,
        classSection: body.classSection || prev?.classSection || '10-A',
        pb1CompletedTaskIds: Array.isArray(body.pb1CompletedTaskIds)
          ? body.pb1CompletedTaskIds
          : prev?.pb1CompletedTaskIds || [],
        pb2CompletedTaskIds: Array.isArray(body.pb2CompletedTaskIds)
          ? body.pb2CompletedTaskIds
          : prev?.pb2CompletedTaskIds || [],
        pb1MockScorePct:
          typeof body.pb1MockScorePct === 'number' ? body.pb1MockScorePct : prev?.pb1MockScorePct,
        pb2MockScorePct:
          typeof body.pb2MockScorePct === 'number' ? body.pb2MockScorePct : prev?.pb2MockScorePct,
        weakTopicsNote:
          typeof body.weakTopicsNote === 'string' ? body.weakTopicsNote.trim() : prev?.weakTopicsNote,
        updatedAt: new Date().toISOString(),
      };

      plan.updatedAt = new Date().toISOString();
      saveDb(undefined, { schoolId });
      res.json({ progress: plan.studentProgress[targetStudentId], plan });
    },
  );
}
