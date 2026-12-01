import type { Express, NextFunction, Request, Response } from 'express';
import type {
  ContentEditIssueType,
  ContentEditQueryRecord,
  ContentEditQueryStatus,
  StudentRecord,
  TimetableSlot,
  UserAccount,
  UserRole,
} from '../src/types';
import type { DatabaseState } from './seedData.ts';
import { getDb, saveDb } from './store.ts';
import { teacherMatchesSlot } from '../src/utils/academicOperationsEngine.ts';
import { evaluateIndividualSubscriptionAccess } from '../src/utils/trialAccessEngine.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface RouteDeps {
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

export type LearningPortalRole = 'admin' | 'teacher' | 'student';

export interface LearningPortalRestrictions {
  raiRole: UserRole;
  portalRole: LearningPortalRole;
  displayRoleLabel: string;
  allowedClasses: string[];
  lockedClass: string | null;
  lockedSection: string | null;
  allowedSubjects: string[] | null;
  readOnly: boolean;
  canSwitchViewAs: boolean;
  allowedPreviewRoles: LearningPortalRole[];
  canAccessMonitor: boolean;
  canAccessSetup: boolean;
  canEditCoverage: boolean;
  canEditLessonFormats: boolean;
  profileLockedByErp: boolean;
  defaultHash: string;
  childName?: string;
}

const PORTAL_CLASSES = ['6', '7', '8', '9', '10', '11', '12'] as const;
const MAX_DOC_BYTES = 256 * 1024;
const ALLOWED_COLLECTIONS = new Set(['progress', 'coverage', 'profiles', 'settings']);
const VALID_DOC_PATH_RE =
  /^(config\/school|(?:profiles|progress|coverage|settings)\/[A-Za-z0-9._-]{1,96})$/;

export function mapRaiRoleToPortalRole(role: UserRole): LearningPortalRole {
  if (
    role === 'super_admin' ||
    role === 'school_admin' ||
    role === 'principal' ||
    role === 'coordinator'
  ) {
    return 'admin';
  }
  if (role === 'teacher') {
    return 'teacher';
  }
  return 'student';
}

export function isValidLearningPortalDocPath(docPath: string): boolean {
  if (typeof docPath !== 'string') return false;
  return VALID_DOC_PATH_RE.test(docPath);
}

export function parseClassSection(raw?: string): { cls: string; section: string } {
  if (!raw || typeof raw !== 'string') {
    return { cls: '10', section: 'A' };
  }
  const trimmed = raw.trim();
  const match = trimmed.match(/\b(1[0-2]|[6-9])\s*[-– ]*\s*([A-Za-z0-9]{1,3})?/);
  if (match) {
    return {
      cls: match[1],
      section: (match[2] || 'A').toUpperCase(),
    };
  }
  return { cls: '10', section: 'A' };
}

export function deriveDefaultSectionsForSchool(
  students: StudentRecord[],
): Record<string, string[]> {
  const map: Record<string, Set<string>> = {};
  for (const c of PORTAL_CLASSES) {
    map[c] = new Set<string>();
  }
  for (const student of students) {
    const { cls, section } = parseClassSection(student.classSection);
    if (map[cls] && section) {
      map[cls].add(section);
    }
  }
  const out: Record<string, string[]> = {};
  for (const c of PORTAL_CLASSES) {
    const sorted = Array.from(map[c]).sort();
    out[c] = sorted.length > 0 ? sorted : ['A'];
  }
  return out;
}

/**
 * Computes strict automatic role-based viewing & restriction policies for the Learning Portal.
 */
export function computeLearningPortalRestrictions(params: {
  user: UserAccount;
  linkedStudent?: StudentRecord;
  schoolTimetable?: TimetableSlot[];
  independentClassLevel?: string;
}): LearningPortalRestrictions {
  const { user, linkedStudent, schoolTimetable = [], independentClassLevel } = params;
  const portalRole = mapRaiRoleToPortalRole(user.role);

  if (portalRole === 'admin') {
    const label =
      user.role === 'principal'
        ? 'Principal (Admin)'
        : user.role === 'coordinator'
          ? 'Coordinator (Admin)'
          : 'School Admin';
    return {
      raiRole: user.role,
      portalRole: 'admin',
      displayRoleLabel: label,
      allowedClasses: [...PORTAL_CLASSES],
      lockedClass: null,
      lockedSection: null,
      allowedSubjects: null,
      readOnly: false,
      canSwitchViewAs: true,
      allowedPreviewRoles: ['admin', 'teacher', 'student'],
      canAccessMonitor: true,
      canAccessSetup: true,
      canEditCoverage: true,
      canEditLessonFormats: true,
      profileLockedByErp: false,
      defaultHash: '#home',
    };
  }

  if (portalRole === 'teacher') {
    const assignedSlots = schoolTimetable.filter((s) =>
      teacherMatchesSlot(s.teacherName, user.name),
    );
    const assignedClsSet = new Set<string>();
    const assignedSubSet = new Set<string>();

    if (user.classTeacherOf) {
      const parsed = parseClassSection(user.classTeacherOf);
      if ((PORTAL_CLASSES as readonly string[]).includes(parsed.cls)) {
        assignedClsSet.add(parsed.cls);
      }
    }
    for (const s of assignedSlots) {
      const parsed = parseClassSection(s.classSection);
      if ((PORTAL_CLASSES as readonly string[]).includes(parsed.cls)) {
        assignedClsSet.add(parsed.cls);
      }
      if (s.subject?.trim()) assignedSubSet.add(s.subject.trim());
    }

    const allowedClasses =
      assignedClsSet.size > 0
        ? PORTAL_CLASSES.filter((c) => assignedClsSet.has(c))
        : [...PORTAL_CLASSES];
    const allowedSubjects = assignedSubSet.size > 0 ? Array.from(assignedSubSet).sort() : null;

    return {
      raiRole: user.role,
      portalRole: 'teacher',
      displayRoleLabel: user.subjectSpecialty
        ? `Teacher · ${user.subjectSpecialty}`
        : 'Teacher',
      allowedClasses,
      lockedClass: null,
      lockedSection: null,
      allowedSubjects,
      readOnly: false,
      canSwitchViewAs: true,
      allowedPreviewRoles: ['teacher', 'student'],
      canAccessMonitor: true,
      canAccessSetup: false,
      canEditCoverage: true,
      canEditLessonFormats: true,
      profileLockedByErp: false,
      defaultHash: '#home',
    };
  }

  // Independent Student Hub / Counselling Client account (strictly locked to their registered class, isolated from schools!)
  if (user.role === 'independent_student' || user.role === 'counselling_client') {
    const indParsed = parseClassSection(independentClassLevel || user.designation || 'Class 10');
    return {
      raiRole: user.role,
      portalRole: 'student',
      displayRoleLabel: `Independent Learner · Class ${indParsed.cls}`,
      allowedClasses: [indParsed.cls],
      lockedClass: indParsed.cls,
      lockedSection: 'A',
      allowedSubjects: null,
      readOnly: false,
      canSwitchViewAs: false,
      allowedPreviewRoles: [],
      canAccessMonitor: false,
      canAccessSetup: false,
      canEditCoverage: false,
      canEditLessonFormats: false,
      profileLockedByErp: true,
      defaultHash: '#home',
    };
  }

  // Student or Parent (strictly locked to enrolled/child class & section)
  const parsed = parseClassSection(linkedStudent?.classSection || user.classTeacherOf);
  const isParent = user.role === 'parent';

  if (isParent) {
    const childFirst = linkedStudent?.name ? linkedStudent.name.split(' ')[0] : 'Child';
    return {
      raiRole: user.role,
      portalRole: 'student',
      displayRoleLabel: `Parent (Read-Only) · ${childFirst} · Class ${parsed.cls}-${parsed.section}`,
      allowedClasses: [parsed.cls],
      lockedClass: parsed.cls,
      lockedSection: parsed.section,
      allowedSubjects: null,
      readOnly: true,
      canSwitchViewAs: false,
      allowedPreviewRoles: [],
      canAccessMonitor: false,
      canAccessSetup: false,
      canEditCoverage: false,
      canEditLessonFormats: false,
      profileLockedByErp: true,
      defaultHash: '#me',
      childName: linkedStudent?.name,
    };
  }

  return {
    raiRole: user.role,
    portalRole: 'student',
    displayRoleLabel: `Student · Class ${parsed.cls}-${parsed.section}`,
    allowedClasses: [parsed.cls],
    lockedClass: parsed.cls,
    lockedSection: parsed.section,
    allowedSubjects: null,
    readOnly: false,
    canSwitchViewAs: false,
    allowedPreviewRoles: [],
    canAccessMonitor: false,
    canAccessSetup: false,
    canEditCoverage: false,
    canEditLessonFormats: false,
    profileLockedByErp: true,
    defaultHash: '#home',
  };
}

export function canReadLearningPortalDoc(
  user: Pick<UserAccount, 'id' | 'role'>,
  docPath: string,
): boolean {
  if (!isValidLearningPortalDocPath(docPath)) return false;
  const portalRole = mapRaiRoleToPortalRole(user.role);
  if (portalRole === 'admin' || portalRole === 'teacher') return true;
  if (
    docPath === 'config/school' ||
    docPath.startsWith('coverage/') ||
    docPath.startsWith('settings/')
  ) {
    return true;
  }
  return docPath === `profiles/${user.id}` || docPath === `progress/${user.id}`;
}

export function canWriteLearningPortalDoc(
  user: Pick<UserAccount, 'id' | 'role'>,
  docPath: string,
): boolean {
  if (!isValidLearningPortalDocPath(docPath)) return false;
  // Parents have strict read-only visibility into their child's portal
  if (user.role === 'parent') return false;
  const portalRole = mapRaiRoleToPortalRole(user.role);
  if (docPath === 'config/school') {
    return portalRole === 'admin';
  }
  if (docPath.startsWith('coverage/') || docPath.startsWith('settings/')) {
    return portalRole === 'admin' || portalRole === 'teacher';
  }
  if (docPath.startsWith('profiles/') || docPath.startsWith('progress/')) {
    const ownerId = docPath.slice(docPath.indexOf('/') + 1);
    return ownerId === user.id || portalRole === 'admin';
  }
  return false;
}

function getSchoolDocsMap(db: DatabaseState, schoolId: string): Record<string, unknown> {
  if (!db.learningPortalDocs || typeof db.learningPortalDocs !== 'object') {
    db.learningPortalDocs = {};
  }
  if (!db.learningPortalDocs[schoolId] || typeof db.learningPortalDocs[schoolId] !== 'object') {
    db.learningPortalDocs[schoolId] = {};
  }
  return db.learningPortalDocs[schoolId];
}

function findLinkedStudentForUser(
  db: DatabaseState,
  schoolId: string,
  user: UserAccount,
): StudentRecord | undefined {
  const linkedIds = Array.isArray(user.linkedStudentIds) ? user.linkedStudentIds : [];
  if (linkedIds.length > 0) {
    const direct = db.students.find(
      (s) => s.schoolId === schoolId && linkedIds.includes(s.id),
    );
    if (direct) return direct;
  }
  if (user.role === 'student') {
    const lowerName = user.name.trim().toLowerCase();
    return db.students.find(
      (s) => s.schoolId === schoolId && s.name.trim().toLowerCase() === lowerName,
    );
  }
  return undefined;
}

function findLinkedStudentUserIdForParent(
  db: DatabaseState,
  schoolId: string,
  linkedStudent?: StudentRecord,
): string | null {
  if (!linkedStudent) return null;
  const stuUser = db.users.find(
    (u) =>
      u.schoolId === schoolId &&
      u.role === 'student' &&
      (u.linkedStudentIds?.includes(linkedStudent.id) ||
        u.name.trim().toLowerCase() === linkedStudent.name.trim().toLowerCase()),
  );
  return stuUser?.id || null;
}

const STANDALONE_PORTAL_NAMESPACE = 'standalone-student-hub';

function isIndependentHubUser(user: Pick<UserAccount, 'role'>): boolean {
  return user.role === 'independent_student' || user.role === 'counselling_client';
}

function resolveLearningPortalSchoolNamespace(
  req: AuthedRequest,
  db: DatabaseState,
  user: UserAccount,
): string {
  if (isIndependentHubUser(user)) {
    return STANDALONE_PORTAL_NAMESPACE;
  }
  return req.activeSchoolId || user.schoolId || db.schools[0]?.id || 'school-vis-jjr';
}

function resolveIndependentClassLevelForUser(db: DatabaseState, user: UserAccount): string {
  const profile = (db.individualProfiles || []).find((p) => p.userId === user.id);
  return profile?.classOrEducationLevel || user.designation || 'Class 10';
}

function checkIndependentPortalAccess(
  db: DatabaseState,
  user: UserAccount,
  res: Response,
): boolean {
  if (!isIndependentHubUser(user)) return true;
  const access = evaluateIndividualSubscriptionAccess({
    user,
    subscriptions: db.hubSubscriptions || [],
    platformOrders: db.paymentOrders || [],
    serverNowMs: Date.now(),
  });
  if (!access.hasAccess) {
    res.status(402).json({
      error: access.bannerDetail,
      code: 'SUBSCRIPTION_SUSPENDED',
      accessState: access,
    });
    return false;
  }
  return true;
}

export function registerLearningPortalRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, appendAuditLog } = deps;

  // Authenticated portal identity + active school metadata + automatic role restrictions
  app.get('/api/learning-portal/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const user = req.user!;
    if (!checkIndependentPortalAccess(db, user, res)) return;

    const isIndependent = isIndependentHubUser(user);
    const schoolId = resolveLearningPortalSchoolNamespace(req, db, user);
    const school = isIndependent
      ? null
      : db.schools.find((s) => s.id === schoolId) || db.schools[0];
    const linkedStudent = isIndependent ? undefined : findLinkedStudentForUser(db, schoolId, user);
    const independentClassLevel = isIndependent
      ? resolveIndependentClassLevelForUser(db, user)
      : undefined;
    const schoolTimetable = isIndependent
      ? []
      : db.timetable.filter((t) => t.schoolId === schoolId);
    const restrictions = computeLearningPortalRestrictions({
      user,
      linkedStudent,
      schoolTimetable,
      independentClassLevel,
    });
    const parsed = parseClassSection(
      isIndependent ? independentClassLevel : linkedStudent?.classSection,
    );

    res.json({
      id: user.id,
      name: linkedStudent && user.role === 'student' ? linkedStudent.name : user.name,
      role: restrictions.portalRole,
      raiRole: user.role,
      schoolId,
      schoolName: isIndependent
        ? 'Rai Plus Independent Learning Hub'
        : school?.name || 'Rai Plus School',
      schoolBoard: isIndependent ? 'NCERT / CBSE / HBSE' : school?.board || 'HBSE',
      schoolSession: school?.session || '2026-27',
      cls: isIndependent
        ? parsed.cls
        : linkedStudent
          ? parsed.cls
          : restrictions.allowedClasses[0],
      section: isIndependent ? 'A' : linkedStudent ? parsed.section : undefined,
      roll: linkedStudent?.rollNo || undefined,
      restrictions,
    });
  });

  // Read single document within the active school's (or standalone hub's) isolated namespace
  app.get('/api/learning-portal/doc', requireAuth, (req: AuthedRequest, res: Response) => {
    const docPath = typeof req.query.path === 'string' ? req.query.path.trim() : '';
    if (!isValidLearningPortalDocPath(docPath)) {
      res.status(400).json({ error: 'Invalid Learning Portal document path.' });
      return;
    }
    const user = req.user!;
    if (!canReadLearningPortalDoc(user, docPath)) {
      res.status(403).json({ error: 'You do not have permission to read this Learning Portal document.' });
      return;
    }

    const db = getDb();
    if (!checkIndependentPortalAccess(db, user, res)) return;

    const isIndependent = isIndependentHubUser(user);
    const schoolId = resolveLearningPortalSchoolNamespace(req, db, user);
    const docs = getSchoolDocsMap(db, schoolId);

    // If a parent reads progress/<parentId>, transparently serve their linked child's live progress
    if (user.role === 'parent' && docPath === `progress/${user.id}`) {
      const linkedStudent = findLinkedStudentForUser(db, schoolId, user);
      const childUserId = findLinkedStudentUserIdForParent(db, schoolId, linkedStudent);
      if (childUserId && Object.prototype.hasOwnProperty.call(docs, `progress/${childUserId}`)) {
        res.json({ exists: true, data: docs[`progress/${childUserId}`] });
        return;
      }
    }

    if (docPath === 'config/school' && isIndependent) {
      res.json({
        exists: true,
        data: {
          sections: {
            '6': ['A'],
            '7': ['A'],
            '8': ['A'],
            '9': ['A'],
            '10': ['A'],
            '11': ['A'],
            '12': ['A'],
          },
        },
      });
      return;
    }

    if (Object.prototype.hasOwnProperty.call(docs, docPath)) {
      const existing = docs[docPath];
      if (docPath === 'config/school' && existing && typeof existing === 'object') {
        const schoolStudents = db.students.filter((s) => s.schoolId === schoolId);
        const defaults = deriveDefaultSectionsForSchool(schoolStudents);
        const existingObj = existing as { sections?: Record<string, string[]> };
        res.json({
          exists: true,
          data: {
            ...existingObj,
            sections: { ...defaults, ...(existingObj.sections || {}) },
          },
        });
        return;
      }
      if (isIndependent && docPath === `profiles/${user.id}` && existing && typeof existing === 'object') {
        const parsedInd = parseClassSection(resolveIndependentClassLevelForUser(db, user));
        res.json({
          exists: true,
          data: { ...(existing as Record<string, unknown>), cls: parsedInd.cls, section: 'A' },
        });
        return;
      }
      res.json({ exists: true, data: existing });
      return;
    }

    if (docPath === 'config/school') {
      const schoolStudents = db.students.filter((s) => s.schoolId === schoolId);
      res.json({
        exists: true,
        data: {
          sections: deriveDefaultSectionsForSchool(schoolStudents),
        },
      });
      return;
    }

    if (docPath === `profiles/${user.id}`) {
      if (isIndependent) {
        const parsedInd = parseClassSection(resolveIndependentClassLevelForUser(db, user));
        res.json({
          exists: true,
          data: {
            cls: parsedInd.cls,
            section: 'A',
            roll: '',
            t: Date.now(),
          },
        });
        return;
      }
      const linkedStudent = findLinkedStudentForUser(db, schoolId, user);
      if (linkedStudent) {
        const { cls, section } = parseClassSection(linkedStudent.classSection);
        res.json({
          exists: true,
          data: {
            cls,
            section,
            roll: String(linkedStudent.rollNo || '').replace(/\D/g, ''),
            t: Date.now(),
          },
        });
        return;
      }
    }

    res.json({ exists: false, data: null });
  });

  // Upsert single document with strict multi-tenant & role guards
  app.put('/api/learning-portal/doc', requireAuth, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as { path?: unknown; data?: unknown };
    const docPath = typeof body.path === 'string' ? body.path.trim() : '';
    if (!isValidLearningPortalDocPath(docPath)) {
      res.status(400).json({ error: 'Invalid Learning Portal document path.' });
      return;
    }
    const user = req.user!;
    if (!canWriteLearningPortalDoc(user, docPath)) {
      res.status(403).json({
        error:
          user.role === 'parent'
            ? 'Parent view is read-only and cannot modify student or school records.'
            : 'You do not have permission to modify this Learning Portal document.',
      });
      return;
    }
    if (body.data === undefined || body.data === null || typeof body.data !== 'object') {
      res.status(400).json({ error: 'Document payload must be a JSON object.' });
      return;
    }
    const serialized = JSON.stringify(body.data);
    if (Buffer.byteLength(serialized, 'utf-8') > MAX_DOC_BYTES) {
      res.status(413).json({ error: 'Learning Portal document exceeds 256 KB limit.' });
      return;
    }

    const db = getDb();
    if (!checkIndependentPortalAccess(db, user, res)) return;

    const isIndependent = isIndependentHubUser(user);
    const schoolId = resolveLearningPortalSchoolNamespace(req, db, user);
    const docs = getSchoolDocsMap(db, schoolId);
    const parsedPayload = JSON.parse(serialized) as Record<string, unknown>;

    // Enforce locked class & section on student/independent self-writes so learners cannot spoof grades
    if (
      (user.role === 'student' || isIndependent) &&
      (docPath === `profiles/${user.id}` || docPath === `progress/${user.id}`)
    ) {
      if (isIndependent) {
        const parsedInd = parseClassSection(resolveIndependentClassLevelForUser(db, user));
        parsedPayload.cls = parsedInd.cls;
        parsedPayload.section = 'A';
      } else {
        const linkedStudent = findLinkedStudentForUser(db, schoolId, user);
        if (linkedStudent) {
          const enrolled = parseClassSection(linkedStudent.classSection);
          parsedPayload.cls = enrolled.cls;
          parsedPayload.section = enrolled.section;
        }
      }
    }

    docs[docPath] = parsedPayload;

    if (
      docPath === 'config/school' ||
      docPath.startsWith('coverage/') ||
      docPath.startsWith('settings/')
    ) {
      appendAuditLog({
        schoolId,
        actor: user,
        action: 'LEARNING_PORTAL_UPDATE',
        entityType: 'learning_portal',
        entityId: docPath,
        detail: `Updated Learning Portal document ${docPath}`,
      });
    }

    saveDb(undefined, { schoolId });
    res.json({ ok: true, path: docPath });
  });

  // Collection query (used by Syllabus Monitor to aggregate class mastery)
  app.get('/api/learning-portal/collection', requireAuth, (req: AuthedRequest, res: Response) => {
    const coll = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    if (!ALLOWED_COLLECTIONS.has(coll)) {
      res.status(400).json({ error: 'Unsupported Learning Portal collection.' });
      return;
    }
    const user = req.user!;
    const portalRole = mapRaiRoleToPortalRole(user.role);
    if ((coll === 'progress' || coll === 'profiles') && portalRole === 'student') {
      res.status(403).json({ error: 'Only teachers and school leadership can view class-wide student progress.' });
      return;
    }

    const db = getDb();
    if (!checkIndependentPortalAccess(db, user, res)) return;
    const schoolId = resolveLearningPortalSchoolNamespace(req, db, user);
    const docs = getSchoolDocsMap(db, schoolId);
    const prefix = `${coll}/`;
    const out: Array<Record<string, unknown>> = [];
    for (const [key, val] of Object.entries(docs)) {
      if (key.startsWith(prefix) && val && typeof val === 'object') {
        const id = key.slice(prefix.length);
        out.push({ id, ...(val as Record<string, unknown>) });
      }
    }
    res.json({ docs: out });
  });

  // Display name lookup scoped strictly to the active school
  app.post('/api/learning-portal/names', requireAuth, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as { ids?: unknown };
    const rawIds = Array.isArray(body.ids)
      ? body.ids.filter((x): x is string => typeof x === 'string').slice(0, 200)
      : [];
    const user = req.user!;
    const portalRole = mapRaiRoleToPortalRole(user.role);
    const db = getDb();
    const schoolId = resolveLearningPortalSchoolNamespace(req, db, user);

    const names: Record<string, string> = {};
    for (const id of rawIds) {
      if (portalRole === 'student' && id !== user.id) continue;
      const foundUser = db.users.find(
        (u) => u.id === id && (u.schoolId === schoolId || u.schoolId === null),
      );
      if (foundUser) {
        const linked = findLinkedStudentForUser(db, schoolId, foundUser);
        names[id] = linked && foundUser.role === 'student' ? linked.name : foundUser.name;
      }
    }
    res.json({ names });
  });

  // ---------------- TEACHER CONTENT EDIT QUERIES ----------------
  const QUERY_ALLOWED_ROLES: UserRole[] = [
    'teacher',
    'coordinator',
    'principal',
    'school_admin',
    'super_admin',
  ];
  const QUERY_REVIEWER_ROLES: UserRole[] = [
    'coordinator',
    'principal',
    'school_admin',
    'super_admin',
  ];
  const VALID_ISSUE_TYPES = new Set<ContentEditIssueType>([
    'Typo / Spelling Error',
    'Factual / Formula Correction',
    'Diagram / Visual Update',
    'Missing Content / Question',
    'Hindi / Translation Fix',
    'Broken Animation / Layout',
    'Other',
  ]);
  const VALID_STATUSES = new Set<ContentEditQueryStatus>([
    'Open',
    'In Review',
    'Resolved',
    'Dismissed',
  ]);

  app.get('/api/learning-portal/content-queries', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.user!;
    if (!QUERY_ALLOWED_ROLES.includes(user.role)) {
      res.status(403).json({ error: 'Only teachers and academic staff can view content edit queries.' });
      return;
    }
    const db = getDb();
    if (!Array.isArray(db.contentEditQueries)) db.contentEditQueries = [];
    const schoolId = req.activeSchoolId || user.schoolId || null;

    let rows = db.contentEditQueries;
    if (user.role === 'super_admin') {
      // Super Admin sees all queries across schools (or filtered by activeSchoolId if selected)
      if (schoolId) {
        rows = rows.filter((q) => q.schoolId === schoolId || q.schoolId === null);
      }
    } else if (QUERY_REVIEWER_ROLES.includes(user.role)) {
      const allowedSchools = Array.isArray(user.authorizedSchoolIds) && user.authorizedSchoolIds.length > 0
        ? new Set(user.authorizedSchoolIds)
        : new Set(schoolId ? [schoolId] : []);
      rows = rows.filter((q) => q.schoolId && allowedSchools.has(q.schoolId));
    } else {
      // Teachers see their own raised queries in their school
      rows = rows.filter((q) => q.raisedByUserId === user.id);
    }

    res.json({
      queries: [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      canReview: QUERY_REVIEWER_ROLES.includes(user.role),
    });
  });

  app.post('/api/learning-portal/content-queries', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.user!;
    if (!QUERY_ALLOWED_ROLES.includes(user.role)) {
      res.status(403).json({ error: 'Only teachers and academic staff can raise content edit queries.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const chapterTitle = typeof body.chapterTitle === 'string' ? body.chapterTitle.trim() : '';
    if (!description || description.length < 5) {
      res.status(400).json({ error: 'Please describe what needs to be edited (at least 5 characters).' });
      return;
    }
    if (!chapterTitle) {
      res.status(400).json({ error: 'Chapter or page title is required.' });
      return;
    }

    const issueType: ContentEditIssueType = VALID_ISSUE_TYPES.has(body.issueType as ContentEditIssueType)
      ? (body.issueType as ContentEditIssueType)
      : 'Other';
    const priority: 'Normal' | 'High' | 'Urgent' =
      body.priority === 'High' || body.priority === 'Urgent' ? body.priority : 'Normal';
    const validSurfaces = new Set([
      'Lesson & Visuals',
      'Animated Storyboard',
      'Study Games + Lab',
      'Class 10 Revision Hub',
      'Hub Directory',
    ]);
    const pageSurface = validSurfaces.has(String(body.pageSurface || ''))
      ? (body.pageSurface as ContentEditQueryRecord['pageSurface'])
      : 'Lesson & Visuals';

    const nowIso = new Date().toISOString();
    const schoolId = req.activeSchoolId || user.schoolId || null;
    const record: ContentEditQueryRecord = {
      id: `ceq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      schoolId,
      raisedByUserId: user.id,
      raisedByName: user.name,
      raisedByRole: user.role,
      classLevel: typeof body.classLevel === 'string' && body.classLevel.trim() ? body.classLevel.trim().slice(0, 32) : 'All',
      subject: typeof body.subject === 'string' && body.subject.trim() ? body.subject.trim().slice(0, 64) : 'General',
      chapterId: typeof body.chapterId === 'string' && body.chapterId.trim() ? body.chapterId.trim().slice(0, 64) : undefined,
      chapterTitle: chapterTitle.slice(0, 160),
      pageSurface,
      pageReference:
        typeof body.pageReference === 'string' && body.pageReference.trim()
          ? body.pageReference.trim().slice(0, 160)
          : `${pageSurface} · ${chapterTitle.slice(0, 80)}`,
      issueType,
      priority,
      description: description.slice(0, 2000),
      suggestedEdit:
        typeof body.suggestedEdit === 'string' && body.suggestedEdit.trim()
          ? body.suggestedEdit.trim().slice(0, 2000)
          : undefined,
      status: 'Open',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const db = getDb();
    if (!Array.isArray(db.contentEditQueries)) db.contentEditQueries = [];
    db.contentEditQueries.unshift(record);

    deps.appendAuditLog({
      schoolId,
      actor: user,
      action: 'CONTENT_EDIT_QUERY_RAISED',
      entityType: 'ContentEditQuery',
      entityId: record.id,
      detail: `Raised ${record.priority} content edit query on Class ${record.classLevel} ${record.subject} · ${record.chapterTitle} (${record.issueType})`,
    });

    saveDb(undefined, { schoolId });
    res.status(201).json({ query: record });
  });

  app.patch('/api/learning-portal/content-queries/:id', requireAuth, (req: AuthedRequest, res: Response) => {
    const user = req.user!;
    if (!QUERY_REVIEWER_ROLES.includes(user.role)) {
      res.status(403).json({ error: 'Only Principal, Coordinator, School Admin, or Super Admin can update query status.' });
      return;
    }
    const db = getDb();
    if (!Array.isArray(db.contentEditQueries)) db.contentEditQueries = [];
    const target = db.contentEditQueries.find((q) => q.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Content edit query not found.' });
      return;
    }
    const schoolId = req.activeSchoolId || user.schoolId || null;
    if (user.role !== 'super_admin' && target.schoolId && schoolId && target.schoolId !== schoolId) {
      const allowedSchools = Array.isArray(user.authorizedSchoolIds) ? user.authorizedSchoolIds : [];
      if (!allowedSchools.includes(target.schoolId)) {
        res.status(403).json({ error: 'Cannot update content edit queries from another school.' });
        return;
      }
    }

    const body = (req.body || {}) as Record<string, unknown>;
    if (typeof body.status === 'string' && VALID_STATUSES.has(body.status as ContentEditQueryStatus)) {
      target.status = body.status as ContentEditQueryStatus;
    }
    if (typeof body.resolutionNote === 'string') {
      target.resolutionNote = body.resolutionNote.trim().slice(0, 1000) || undefined;
    }
    target.resolvedByName = user.name;
    target.updatedAt = new Date().toISOString();

    deps.appendAuditLog({
      schoolId: target.schoolId,
      actor: user,
      action: 'CONTENT_EDIT_QUERY_UPDATED',
      entityType: 'ContentEditQuery',
      entityId: target.id,
      detail: `Marked content edit query ${target.id} as ${target.status}`,
    });

    saveDb(undefined, { schoolId: target.schoolId });
    res.json({ query: target });
  });
}
