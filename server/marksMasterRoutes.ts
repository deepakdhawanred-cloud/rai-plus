import type { Express, NextFunction, Request, Response } from 'express';
import type { DevelopmentEvidence, ExamMark, UserAccount, UserRole } from '../src/types';
import type {
  AssessmentDefinition,
  ClassMarksheetRecord,
  ExamWeightageScheme,
  MarkChangeAuditEntry,
  MarkEntryStatus,
  MarksMasterCategory,
  MarksMasterState,
  MarksheetWorkflowStatus,
} from '../src/types/marksMaster';
import type { DatabaseState } from './seedData.ts';
import { getDb, saveDb } from './store.ts';
import {
  canTeacherAccessSubjectResource,
  computeTeacherTeachingScope,
} from '../src/utils/roleVisibilityAudit.ts';
import {
  DEFAULT_EXAM_WEIGHTS,
  DEFAULT_GRADE_SCALE,
  evaluateGrade,
  formatMarkDisplay,
  mapMasterCategoryToLegacy,
  resolveSchemeForClass,
} from '../src/utils/marksMasterEngine.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface MarksMasterRouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  requireRoles: (
    roles: UserRole[],
  ) => (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

const VALID_CATEGORIES = new Set<MarksMasterCategory>([
  'CT',
  'UT',
  'Semester',
  'Annual',
  'Internal',
  'Custom',
]);

const MANAGEMENT_ROLES = new Set<UserRole>([
  'super_admin',
  'school_admin',
  'principal',
  'coordinator',
]);

const APPROVER_ROLES = new Set<UserRole>(['super_admin', 'school_admin', 'principal']);

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function buildSheetId(
  schoolId: string,
  session: string,
  classSection: string,
  subject: string,
  assessmentId: string,
): string {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `sheet-${slug(schoolId)}-${slug(session)}-${slug(classSection)}-${slug(subject)}-${slug(assessmentId)}`;
}

export function ensureMarksMasterInitialized(db: DatabaseState, schoolId: string): boolean {
  if (!db.marksMasterBySchool) {
    db.marksMasterBySchool = {};
  }
  if (db.marksMasterBySchool[schoolId]) {
    return false;
  }

  const school = db.schools.find((s) => s.id === schoolId);
  const session = school?.session || '2026-27';
  const now = new Date().toISOString();

  const defaultAssessments: AssessmentDefinition[] = [
    {
      id: `asmt-${schoolId}-ct1`,
      schoolId,
      academicSession: session,
      category: 'CT',
      code: 'CT-1',
      name: 'Class Test 1',
      term: 'Term 1',
      maxMarks: 20,
      passingMarks: 7,
      allowNegativeMarks: false,
      weightagePct: 5,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2026-07-20',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-ct2`,
      schoolId,
      academicSession: session,
      category: 'CT',
      code: 'CT-2',
      name: 'Class Test 2',
      term: 'Term 1',
      maxMarks: 20,
      passingMarks: 7,
      allowNegativeMarks: false,
      weightagePct: 5,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2026-08-25',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-ut1`,
      schoolId,
      academicSession: session,
      category: 'UT',
      code: 'UT-1',
      name: 'Unit Test 1 (UT-1)',
      term: 'Term 1',
      maxMarks: 40,
      passingMarks: 14,
      allowNegativeMarks: false,
      weightagePct: 5,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2026-08-10',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-ut2`,
      schoolId,
      academicSession: session,
      category: 'UT',
      code: 'UT-2',
      name: 'Unit Test 2 (UT-2)',
      term: 'Term 1',
      maxMarks: 40,
      passingMarks: 14,
      allowNegativeMarks: false,
      weightagePct: 5,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2026-10-18',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-ut3`,
      schoolId,
      academicSession: session,
      category: 'UT',
      code: 'UT-3',
      name: 'Unit Test 3 (UT-3)',
      term: 'Term 2',
      maxMarks: 40,
      passingMarks: 14,
      allowNegativeMarks: false,
      weightagePct: 5,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2026-12-15',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-ut4`,
      schoolId,
      academicSession: session,
      category: 'UT',
      code: 'UT-4',
      name: 'Unit Test 4 (UT-4)',
      term: 'Term 2',
      maxMarks: 40,
      passingMarks: 14,
      allowNegativeMarks: false,
      weightagePct: 5,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2027-01-20',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-sem1`,
      schoolId,
      academicSession: session,
      category: 'Semester',
      code: 'SEM-1',
      name: 'Half-Yearly / Semester 1 Exam',
      term: 'Term 1',
      maxMarks: 80,
      passingMarks: 27,
      allowNegativeMarks: false,
      weightagePct: 25,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2026-09-25',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-sem2`,
      schoolId,
      academicSession: session,
      category: 'Semester',
      code: 'SEM-2',
      name: 'Semester 2 Exam',
      term: 'Term 2',
      maxMarks: 80,
      passingMarks: 27,
      allowNegativeMarks: false,
      weightagePct: 25,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2027-02-10',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-annual`,
      schoolId,
      academicSession: session,
      category: 'Annual',
      code: 'ANNUAL',
      name: 'Annual Examination',
      term: 'Annual',
      maxMarks: 80,
      passingMarks: 27,
      allowNegativeMarks: false,
      weightagePct: 40,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2027-03-05',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
    {
      id: `asmt-${schoolId}-internal`,
      schoolId,
      academicSession: session,
      category: 'Internal',
      code: 'INT-1',
      name: 'Internal Assessment (Projects / Practicals / Notebook)',
      term: 'Annual',
      maxMarks: 20,
      passingMarks: 7,
      allowNegativeMarks: false,
      weightagePct: 10,
      applicableClasses: ['ALL'],
      applicableSubjects: ['ALL'],
      examDate: '2027-02-20',
      active: true,
      createdBy: 'System Default',
      createdAt: now,
    },
  ];

  const defaultScheme: ExamWeightageScheme = {
    id: `scheme-${schoolId}-${session}`,
    schoolId,
    academicSession: session,
    name: `${school?.board || 'CBSE'} Balanced Weighted Scheme (${session})`,
    board: school?.board || 'CBSE',
    applicableClasses: ['ALL'],
    weights: { ...DEFAULT_EXAM_WEIGHTS },
    passingOverallPct: 33,
    passingSubjectPct: 33,
    gradeScale: DEFAULT_GRADE_SCALE,
    approvedBy: 'Principal',
    approvedAt: now,
    isDefault: true,
  };

  db.marksMasterBySchool[schoolId] = {
    assessments: defaultAssessments,
    schemes: [defaultScheme],
    sheets: [],
    changeLogs: [],
  };

  return true;
}

function getSchoolMarksMaster(db: DatabaseState, schoolId: string): MarksMasterState {
  ensureMarksMasterInitialized(db, schoolId);
  return db.marksMasterBySchool![schoolId];
}

function syncNumericEvidence(
  db: DatabaseState,
  schoolId: string,
  mark: ExamMark,
  enteredBy: string,
) {
  if ((mark.markStatus || 'numeric') !== 'numeric' || mark.maxMarks <= 0) return;
  const pct = Math.max(0, Math.min(100, Math.round((mark.obtainedMarks / mark.maxMarks) * 100)));
  const sourceKey = `exam:${mark.studentId}:${(mark.masterCategory || 'custom').toLowerCase()}:${mark.examName.toLowerCase()}:${mark.subject.toLowerCase()}`;
  const ev: DevelopmentEvidence = {
    id: `ev-${mark.id}`,
    schoolId,
    studentId: mark.studentId,
    sourceKey,
    sourceType: 'exam',
    subject: mark.subject,
    date: mark.date,
    summary: `${mark.masterCategory || mark.examType || 'Exam'} · ${mark.examName} (${mark.subject}): ${mark.obtainedMarks}/${mark.maxMarks} (${pct}%)`,
    olqContributions: {
      effective_intelligence: Math.max(55, Math.min(96, pct)),
      reasoning_ability: Math.max(55, Math.min(96, pct)),
    },
    componentContributions: { academic: pct },
    learningSignals: {},
    enteredBy,
    validated: true,
  };
  const idx = db.evidence.findIndex(
    (e) => e.schoolId === schoolId && (e.id === ev.id || e.sourceKey === sourceKey),
  );
  if (idx >= 0) db.evidence[idx] = ev;
  else db.evidence.unshift(ev);
}

export function registerMarksMasterRoutes(app: Express, deps: MarksMasterRouteDeps) {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  // 1. Get Marks Master state for active school
  app.get('/api/marks-master/state', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const schoolId = req.activeSchoolId!;
    const mutated = ensureMarksMasterInitialized(db, schoolId);
    if (mutated) saveDb();
    const state = getSchoolMarksMaster(db, schoolId);
    const isFamily = req.user!.role === 'parent' || req.user!.role === 'student';

    if (isFamily) {
      res.json({
        assessments: state.assessments.filter((a) => a.active),
        schemes: state.schemes,
        sheets: state.sheets.filter((s) => s.status === 'Published'),
        changeLogs: [],
      });
      return;
    }

    res.json(state);
  });

  // 2. Create or Update Assessment Definition (Management only)
  app.post(
    '/api/marks-master/assessments',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const body = req.body as Partial<AssessmentDefinition>;
      const category = body.category as MarksMasterCategory;
      if (!VALID_CATEGORIES.has(category)) {
        res.status(400).json({ error: 'Valid category (CT, UT, Semester, Annual, Internal, Custom) is required.' });
        return;
      }
      const name = sanitizeText(body.name, 90);
      const code = sanitizeText(body.code, 24) || name.slice(0, 12).toUpperCase().replace(/\s+/g, '-');
      const academicSession = sanitizeText(body.academicSession, 20) || '2026-27';
      const maxMarks = Number(body.maxMarks);
      const passingMarks = Number(body.passingMarks);

      if (!name) {
        res.status(400).json({ error: 'Assessment name is required.' });
        return;
      }
      if (!Number.isFinite(maxMarks) || maxMarks < 1 || maxMarks > 1000) {
        res.status(400).json({ error: 'Maximum marks must be between 1 and 1000.' });
        return;
      }
      if (!Number.isFinite(passingMarks) || passingMarks < 0 || passingMarks > maxMarks) {
        res.status(400).json({ error: 'Passing marks must be between 0 and maximum marks.' });
        return;
      }

      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const state = getSchoolMarksMaster(db, schoolId);
      const now = new Date().toISOString();

      const existingIdx = body.id ? state.assessments.findIndex((a) => a.id === body.id) : -1;
      const record: AssessmentDefinition = {
        id:
          existingIdx >= 0
            ? state.assessments[existingIdx].id
            : `asmt-${schoolId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        schoolId,
        academicSession,
        category,
        code,
        name,
        term: sanitizeText(body.term, 30) || 'Term 1',
        maxMarks,
        passingMarks,
        allowNegativeMarks: Boolean(body.allowNegativeMarks),
        minNegativeMarks: body.allowNegativeMarks ? Number(body.minNegativeMarks ?? -maxMarks) : 0,
        weightagePct: Math.max(0, Math.min(100, Number(body.weightagePct ?? 10))),
        applicableClasses:
          Array.isArray(body.applicableClasses) && body.applicableClasses.length > 0
            ? body.applicableClasses.map((c) => sanitizeText(c, 30)).filter(Boolean)
            : ['ALL'],
        applicableSubjects:
          Array.isArray(body.applicableSubjects) && body.applicableSubjects.length > 0
            ? body.applicableSubjects.map((s) => sanitizeText(s, 50)).filter(Boolean)
            : ['ALL'],
        examDate:
          typeof body.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.examDate)
            ? body.examDate
            : now.slice(0, 10),
        active: body.active !== false,
        createdBy: existingIdx >= 0 ? state.assessments[existingIdx].createdBy : req.user!.name,
        createdAt: existingIdx >= 0 ? state.assessments[existingIdx].createdAt : now,
      };

      if (existingIdx >= 0) state.assessments[existingIdx] = record;
      else state.assessments.push(record);

      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: existingIdx >= 0 ? 'UPDATED_ASSESSMENT_DEFINITION' : 'CREATED_ASSESSMENT_DEFINITION',
        entityType: 'AssessmentDefinition',
        entityId: record.id,
        detail: `${record.category} · ${record.name} (Max ${record.maxMarks}, Pass ${record.passingMarks}, Session ${record.academicSession})`,
      });
      saveDb();
      res.status(existingIdx >= 0 ? 200 : 201).json({ assessment: record });
    },
  );

  // 3. Create or Update Examination Weightage Scheme (Management only)
  app.post(
    '/api/marks-master/schemes',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const body = req.body as Partial<ExamWeightageScheme> & { approve?: boolean };
      const name = sanitizeText(body.name, 100);
      if (!name) {
        res.status(400).json({ error: 'Scheme name is required.' });
        return;
      }

      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const state = getSchoolMarksMaster(db, schoolId);
      const now = new Date().toISOString();

      const weights: Record<MarksMasterCategory, number> = {
        CT: Math.max(0, Math.min(100, Number(body.weights?.CT ?? 10))),
        UT: Math.max(0, Math.min(100, Number(body.weights?.UT ?? 15))),
        Semester: Math.max(0, Math.min(100, Number(body.weights?.Semester ?? 25))),
        Annual: Math.max(0, Math.min(100, Number(body.weights?.Annual ?? 40))),
        Internal: Math.max(0, Math.min(100, Number(body.weights?.Internal ?? 10))),
        Custom: Math.max(0, Math.min(100, Number(body.weights?.Custom ?? 0))),
      };

      const totalW = Object.values(weights).reduce((s, n) => s + n, 0);
      if (totalW <= 0) {
        res.status(400).json({ error: 'Total examination weightage must be greater than 0%.' });
        return;
      }

      const existingIdx = body.id ? state.schemes.findIndex((s) => s.id === body.id) : -1;
      const scheme: ExamWeightageScheme = {
        id:
          existingIdx >= 0
            ? state.schemes[existingIdx].id
            : `scheme-${schoolId}-${Date.now().toString(36)}`,
        schoolId,
        academicSession: sanitizeText(body.academicSession, 20) || '2026-27',
        name,
        board: sanitizeText(body.board, 30) || 'CBSE',
        applicableClasses:
          Array.isArray(body.applicableClasses) && body.applicableClasses.length > 0
            ? body.applicableClasses.map((c) => sanitizeText(c, 30)).filter(Boolean)
            : ['ALL'],
        weights,
        passingOverallPct: Math.max(1, Math.min(100, Number(body.passingOverallPct ?? 33))),
        passingSubjectPct: Math.max(1, Math.min(100, Number(body.passingSubjectPct ?? 33))),
        gradeScale:
          Array.isArray(body.gradeScale) && body.gradeScale.length >= 2
            ? body.gradeScale
            : DEFAULT_GRADE_SCALE,
        approvedBy: body.approve
          ? req.user!.name
          : existingIdx >= 0
            ? state.schemes[existingIdx].approvedBy
            : undefined,
        approvedAt: body.approve
          ? now
          : existingIdx >= 0
            ? state.schemes[existingIdx].approvedAt
            : undefined,
        isDefault: Boolean(body.isDefault),
      };

      if (scheme.isDefault) {
        for (const s of state.schemes) {
          if (s.academicSession === scheme.academicSession) s.isDefault = false;
        }
      }

      if (existingIdx >= 0) state.schemes[existingIdx] = scheme;
      else state.schemes.push(scheme);

      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: 'SAVED_EXAM_WEIGHTAGE_SCHEME',
        entityType: 'ExamWeightageScheme',
        entityId: scheme.id,
        detail: `${scheme.name} (CT:${weights.CT}% UT:${weights.UT}% Sem:${weights.Semester}% Annual:${weights.Annual}% Int:${weights.Internal}%)`,
      });
      saveDb();
      res.status(existingIdx >= 0 ? 200 : 201).json({ scheme });
    },
  );

  // 4. Bulk Save Class Master Marksheet (Transaction-safe, validated, audit-logged)
  app.post(
    '/api/marks-master/sheet/save',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const body = req.body as {
        academicSession?: string;
        classSection?: string;
        subject?: string;
        assessmentId?: string;
        changeReason?: string;
        rows?: Array<{
          studentId: string;
          markStatus: MarkEntryStatus;
          obtainedMarks?: number | null;
          remarks?: string;
          conceptualGap?: string;
        }>;
      };

      const academicSession = sanitizeText(body.academicSession, 20) || '2026-27';
      const classSection = sanitizeText(body.classSection, 40);
      const subject = sanitizeText(body.subject, 60);
      const assessmentId = sanitizeText(body.assessmentId, 80);
      const changeReason = sanitizeText(body.changeReason, 300);

      if (!classSection || !subject || !assessmentId) {
        res.status(400).json({ error: 'Class section, subject, and assessmentId are required.' });
        return;
      }
      if (!Array.isArray(body.rows) || body.rows.length === 0 || body.rows.length > 250) {
        res.status(400).json({ error: 'Provide between 1 and 250 student rows.' });
        return;
      }

      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const state = getSchoolMarksMaster(db, schoolId);
      const assessment = state.assessments.find((a) => a.id === assessmentId);
      if (!assessment) {
        res.status(404).json({ error: 'Selected assessment definition not found.' });
        return;
      }

      // Enforce teacher class/subject scope
      if (req.user!.role === 'teacher') {
        const teacherScope = computeTeacherTeachingScope(
          req.user!,
          db.timetable.filter((t) => t.schoolId === schoolId),
        );
        const isClassTeacher =
          req.user!.classTeacherOf?.toLowerCase() === classSection.toLowerCase();
        if (!isClassTeacher && !canTeacherAccessSubjectResource(teacherScope, classSection, subject)) {
          res.status(403).json({
            error:
              'Unauthorized class/subject: teachers may only enter or edit marks for their assigned classes and subjects.',
          });
          return;
        }
      }

      const sheetId = buildSheetId(schoolId, academicSession, classSection, subject, assessmentId);
      const existingSheet = state.sheets.find((s) => s.id === sheetId);
      const isPostApproval =
        existingSheet?.status === 'Approved' ||
        existingSheet?.status === 'Published' ||
        existingSheet?.status === 'Reopened for Correction';

      if (
        (existingSheet?.status === 'Approved' || existingSheet?.status === 'Published') &&
        !MANAGEMENT_ROLES.has(req.user!.role)
      ) {
        res.status(403).json({
          error: `Marksheet is ${existingSheet.status}. Ask Principal/Exam Admin to reopen it for correction before editing.`,
        });
        return;
      }

      if (isPostApproval && changeReason.length < 5) {
        res.status(400).json({
          error:
            'A mandatory correction reason (minimum 5 characters) is required when editing an approved, published, or reopened marksheet.',
        });
        return;
      }

      const scheme = resolveSchemeForClass(state.schemes, classSection, academicSession);

      // Phase 1: Validate ALL rows atomically before mutating DB (transaction-safe)
      const validationErrors: string[] = [];
      const validatedOps: Array<{
        studentId: string;
        studentName: string;
        markStatus: MarkEntryStatus;
        obtainedMarks: number;
        remarks?: string;
        conceptualGap?: string;
      }> = [];

      for (const row of body.rows) {
        const student = db.students.find(
          (s) => s.id === row.studentId && s.schoolId === schoolId,
        );
        if (!student) {
          validationErrors.push(`Student ${row.studentId} not found in this school.`);
          continue;
        }
        const status: MarkEntryStatus = row.markStatus || 'pending';
        if (!['numeric', 'absent', 'exempt', 'na', 'pending'].includes(status)) {
          validationErrors.push(`Invalid mark status for ${student.name}.`);
          continue;
        }
        let obtained = 0;
        if (status === 'numeric') {
          const val = Number(row.obtainedMarks);
          if (!Number.isFinite(val)) {
            validationErrors.push(`Numeric mark required for ${student.name}.`);
            continue;
          }
          if (val > assessment.maxMarks) {
            validationErrors.push(
              `${student.name}: ${val} exceeds maximum marks (${assessment.maxMarks}).`,
            );
            continue;
          }
          if (val < 0 && !assessment.allowNegativeMarks) {
            validationErrors.push(
              `${student.name}: Negative marks are not allowed for ${assessment.name}.`,
            );
            continue;
          }
          if (assessment.allowNegativeMarks && val < (assessment.minNegativeMarks ?? -assessment.maxMarks)) {
            validationErrors.push(
              `${student.name}: Below configured minimum negative marks.`,
            );
            continue;
          }
          obtained = Number(val.toFixed(2));
        }

        validatedOps.push({
          studentId: student.id,
          studentName: student.name,
          markStatus: status,
          obtainedMarks: obtained,
          remarks: sanitizeText(row.remarks, 240) || undefined,
          conceptualGap: sanitizeText(row.conceptualGap, 180) || undefined,
        });
      }

      if (validationErrors.length > 0) {
        res.status(400).json({
          error: validationErrors[0],
          validationErrors,
        });
        return;
      }

      // Phase 2: Commit validated rows into canonical db.examMarks
      const now = new Date().toISOString();
      const savedMarks: ExamMark[] = [];
      const newChangeLogs: MarkChangeAuditEntry[] = [];
      const targetStatus: MarksheetWorkflowStatus = existingSheet
        ? existingSheet.status === 'Not Entered'
          ? 'Draft'
          : existingSheet.status
        : 'Draft';
      const pubStatus: 'Published' | 'Unpublished' =
        targetStatus === 'Published' ? 'Published' : 'Unpublished';

      for (const op of validatedOps) {
        const existingIdx = db.examMarks.findIndex(
          (m) =>
            m.schoolId === schoolId &&
            m.studentId === op.studentId &&
            ((m.assessmentId && m.assessmentId === assessment.id) ||
              (m.examName.toLowerCase() === assessment.name.toLowerCase() &&
                (m.academicSession || academicSession) === academicSession)) &&
            m.subject.toLowerCase() === subject.toLowerCase(),
        );
        const existingMark = existingIdx >= 0 ? db.examMarks[existingIdx] : null;

        // Missing/Pending marks never become zero: if pending and no record exists, skip creating a zero mark
        if (op.markStatus === 'pending') {
          if (existingMark) {
            const prevDisplay = formatMarkDisplay(existingMark);
            existingMark.markStatus = 'pending';
            existingMark.obtainedMarks = 0;
            existingMark.resultStatus = 'Pending';
            existingMark.gradeCode = undefined;
            existingMark.updatedAt = now;
            if (isPostApproval && prevDisplay !== 'Pending') {
              newChangeLogs.push({
                id: `mchg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
                schoolId,
                markId: existingMark.id,
                sheetId,
                studentId: op.studentId,
                studentName: op.studentName,
                assessmentId: assessment.id,
                assessmentName: assessment.name,
                subject,
                previousValue: prevDisplay,
                newValue: 'Pending',
                changedBy: req.user!.name,
                changedByRole: req.user!.role,
                changedAt: now,
                reason: changeReason,
                postApprovalChange: true,
              });
            }
          }
          continue;
        }

        const pct =
          op.markStatus === 'numeric'
            ? (op.obtainedMarks / assessment.maxMarks) * 100
            : null;
        const gradeObj = pct !== null ? evaluateGrade(pct, scheme.gradeScale) : null;
        const resultStatus: ExamMark['resultStatus'] =
          op.markStatus === 'absent'
            ? 'Absent'
            : op.markStatus === 'exempt'
              ? 'Exempt'
              : op.markStatus === 'na'
                ? 'N/A'
                : op.obtainedMarks >= assessment.passingMarks
                  ? 'Pass'
                  : 'Fail';

        const markRecord: ExamMark = {
          id:
            existingMark?.id ||
            `mk-${op.studentId}-${assessment.id}-${subject.toLowerCase().replace(/[^a-z0-9]+/g, '')}`,
          schoolId,
          studentId: op.studentId,
          examName: assessment.name,
          examType: mapMasterCategoryToLegacy(assessment.category),
          term: assessment.term,
          subject,
          maxMarks: assessment.maxMarks,
          obtainedMarks: op.markStatus === 'numeric' ? op.obtainedMarks : 0,
          date: assessment.examDate,
          conceptualGap: op.conceptualGap,
          remarks: op.remarks,
          enteredBy: existingMark?.enteredBy || req.user!.name,
          updatedAt: now,
          assessmentId: assessment.id,
          academicSession,
          classSectionSnapshot: existingMark?.classSectionSnapshot || classSection,
          teacherId: existingMark?.teacherId || req.user!.id,
          masterCategory: assessment.category,
          passingMarks: assessment.passingMarks,
          markStatus: op.markStatus,
          sheetId,
          approvalStatus: targetStatus,
          publicationStatus: pubStatus,
          gradeCode: gradeObj?.grade,
          resultStatus,
        };

        if (existingMark) {
          const prevDisplay = formatMarkDisplay(existingMark);
          const nextDisplay = formatMarkDisplay(markRecord);
          if (prevDisplay !== nextDisplay) {
            newChangeLogs.push({
              id: `mchg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
              schoolId,
              markId: markRecord.id,
              sheetId,
              studentId: op.studentId,
              studentName: op.studentName,
              assessmentId: assessment.id,
              assessmentName: assessment.name,
              subject,
              previousValue: prevDisplay,
              newValue: nextDisplay,
              changedBy: req.user!.name,
              changedByRole: req.user!.role,
              changedAt: now,
              reason: changeReason || 'Draft marks update',
              postApprovalChange: isPostApproval,
            });
          }
          db.examMarks[existingIdx] = markRecord;
        } else {
          db.examMarks.unshift(markRecord);
        }

        savedMarks.push(markRecord);
        syncNumericEvidence(db, schoolId, markRecord, req.user!.name);
      }

      // Update or create ClassMarksheetRecord
      const numericSaved = savedMarks.filter((m) => (m.markStatus || 'numeric') === 'numeric');
      const avgPct =
        numericSaved.length > 0
          ? Math.round(
              numericSaved.reduce((s, m) => s + (m.obtainedMarks / m.maxMarks) * 100, 0) /
                numericSaved.length,
            )
          : null;

      let sheetRecord: ClassMarksheetRecord;
      if (existingSheet) {
        existingSheet.status = targetStatus;
        existingSheet.updatedAt = now;
        existingSheet.maxMarks = assessment.maxMarks;
        existingSheet.passingMarks = assessment.passingMarks;
        if (isPostApproval) {
          existingSheet.version += 1;
          existingSheet.versions.push({
            version: existingSheet.version,
            status: targetStatus,
            savedAt: now,
            savedBy: req.user!.name,
            reason: changeReason,
            entriesCount: savedMarks.length,
            avgPct,
          });
        }
        sheetRecord = existingSheet;
      } else {
        sheetRecord = {
          id: sheetId,
          schoolId,
          academicSession,
          classSection,
          subject,
          assessmentId: assessment.id,
          assessmentName: assessment.name,
          category: assessment.category,
          teacherId: req.user!.id,
          teacherName: req.user!.name,
          maxMarks: assessment.maxMarks,
          passingMarks: assessment.passingMarks,
          status: targetStatus,
          version: 1,
          versions: [
            {
              version: 1,
              status: targetStatus,
              savedAt: now,
              savedBy: req.user!.name,
              entriesCount: savedMarks.length,
              avgPct,
            },
          ],
          updatedAt: now,
        };
        state.sheets.unshift(sheetRecord);
      }

      if (newChangeLogs.length > 0) {
        state.changeLogs.unshift(...newChangeLogs);
        if (state.changeLogs.length > 1000) state.changeLogs.length = 1000;
      }

      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: isPostApproval ? 'EDITED_MARKS_POST_APPROVAL' : 'SAVED_CLASS_MARKSHEET',
        entityType: 'ClassMarksheetRecord',
        entityId: sheetId,
        detail: `Saved ${savedMarks.length} marks for Class ${classSection} · ${subject} · ${assessment.name}${changeReason ? ` (Reason: ${changeReason})` : ''}`,
      });
      saveDb();

      res.json({
        sheet: sheetRecord,
        savedCount: savedMarks.length,
        changeLogsAdded: newChangeLogs.length,
      });
    },
  );

  // 5. Marksheet Workflow Transitions (Submit -> Verify -> Approve -> Publish / Reopen)
  app.post(
    '/api/marks-master/sheet/workflow',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const { sheetId, action, reason } = req.body as {
        sheetId?: string;
        action?: 'submit' | 'verify' | 'approve' | 'publish' | 'reopen';
        reason?: string;
      };

      if (!sheetId || !action) {
        res.status(400).json({ error: 'sheetId and action are required.' });
        return;
      }

      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const state = getSchoolMarksMaster(db, schoolId);
      const sheet = state.sheets.find((s) => s.id === sheetId);
      if (!sheet) {
        res.status(404).json({ error: 'Marksheet not found. Save draft marks first.' });
        return;
      }

      const role = req.user!.role;
      const now = new Date().toISOString();
      const cleanReason = sanitizeText(reason, 300);

      if (action === 'submit') {
        sheet.status = 'Submitted';
        sheet.submittedBy = req.user!.name;
        sheet.submittedAt = now;
      } else if (action === 'verify') {
        if (!MANAGEMENT_ROLES.has(role)) {
          res.status(403).json({ error: 'Only Examination Coordinator or Principal can verify marksheets.' });
          return;
        }
        sheet.status = 'Under Review';
        sheet.verifiedBy = req.user!.name;
        sheet.verifiedAt = now;
      } else if (action === 'approve') {
        if (!APPROVER_ROLES.has(role)) {
          res.status(403).json({ error: 'Only Principal or School Admin can approve marksheets.' });
          return;
        }
        sheet.status = 'Approved';
        sheet.approvedBy = req.user!.name;
        sheet.approvedAt = now;
      } else if (action === 'publish') {
        if (!APPROVER_ROLES.has(role)) {
          res.status(403).json({ error: 'Only Principal or School Admin can publish results to Parent Portal.' });
          return;
        }
        sheet.status = 'Published';
        sheet.publishedBy = req.user!.name;
        sheet.publishedAt = now;
      } else if (action === 'reopen') {
        if (!MANAGEMENT_ROLES.has(role)) {
          res.status(403).json({ error: 'Only authorized management can reopen a marksheet.' });
          return;
        }
        if (cleanReason.length < 5) {
          res.status(400).json({ error: 'A mandatory reason (minimum 5 characters) is required to reopen a marksheet.' });
          return;
        }
        sheet.status = 'Reopened for Correction';
        sheet.reopenReason = cleanReason;
        sheet.reopenedBy = req.user!.name;
        sheet.reopenedAt = now;
      } else {
        res.status(400).json({ error: 'Unsupported workflow action.' });
        return;
      }

      // Propagate approval & publication status to all canonical ExamMarks in this sheet
      const sheetMarks = db.examMarks.filter(
        (m) => m.schoolId === schoolId && m.sheetId === sheet.id,
      );
      const isPublished = sheet.status === 'Published';
      for (const m of sheetMarks) {
        m.approvalStatus = sheet.status;
        m.publicationStatus = isPublished ? 'Published' : 'Unpublished';
        m.updatedAt = now;
      }

      const numericSheetMarks = sheetMarks.filter((m) => (m.markStatus || 'numeric') === 'numeric');
      const avgPct =
        numericSheetMarks.length > 0
          ? Math.round(
              numericSheetMarks.reduce((s, m) => s + (m.obtainedMarks / m.maxMarks) * 100, 0) /
                numericSheetMarks.length,
            )
          : null;

      sheet.version += 1;
      sheet.updatedAt = now;
      sheet.versions.push({
        version: sheet.version,
        status: sheet.status,
        savedAt: now,
        savedBy: req.user!.name,
        reason: cleanReason || `Workflow action: ${action}`,
        entriesCount: sheetMarks.length,
        avgPct,
      });

      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: `MARKSHEET_${action.toUpperCase()}`,
        entityType: 'ClassMarksheetRecord',
        entityId: sheet.id,
        detail: `Class ${sheet.classSection} · ${sheet.subject} · ${sheet.assessmentName} -> ${sheet.status}${cleanReason ? ` (${cleanReason})` : ''}`,
      });
      saveDb();
      res.json({ sheet, updatedMarksCount: sheetMarks.length });
    },
  );
}
