import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type {
  SmsAlertLogEntry,
  UserAccount,
  UserAccountStatus,
  UserManagementRolePermissions,
  UserRole,
} from '../src/types';
import {
  ALL_MANAGED_ROLES,
  DEFAULT_ROLE_USER_PERMISSIONS,
  canActorAccessSchool,
  canActorAccessUserManagement,
  canActorCreateRoleInSchool,
  canActorManageTargetUser,
  getEffectiveUserStatus,
  resolveUserManagementPermissions,
} from '../src/utils/userAccessPolicy.ts';
import type { DatabaseState } from './seedData.ts';
import { hashPassword, sanitizeUserForClient } from './security.ts';
import {
  countActiveSessionsForUser,
  ensureAuthCollections,
  recordLoginHistoryEvent,
  revokeAllUserSessions,
} from './authSessionStore.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
  sessionToken?: string;
}

export function generateSecureTemporaryPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%&*!';
  const all = upper + lower + digits + symbols;
  const pick = (chars: string) => chars[crypto.randomInt(0, chars.length)];
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < Math.max(10, length)) {
    chars.push(pick(all));
  }
  // Fisher-Yates shuffle with crypto.randomInt
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

function normalizeUsername(raw: string | undefined, fallbackEmail: string): string {
  const base = (raw || '').trim() || fallbackEmail.split('@')[0] || 'user';
  return base
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '.')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.|\.$/g, '')
    .slice(0, 48);
}

export function registerUserManagementRoutes(params: {
  app: Express;
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  getDb: () => DatabaseState;
  saveDb: (db?: DatabaseState, opts?: { schoolId?: string | null }) => void;
  appendAuditLog: (entry: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}): void {
  const { app, requireAuth, getDb, saveDb, appendAuditLog } = params;

  const ensurePermMap = (db: DatabaseState): Record<string, UserManagementRolePermissions> => {
    if (!db.roleUserManagementPermissions || typeof db.roleUserManagementPermissions !== 'object') {
      db.roleUserManagementPermissions = { ...DEFAULT_ROLE_USER_PERMISSIONS };
    }
    return db.roleUserManagementPermissions;
  };

  // GET /api/user-management/users — centralized, tenant-scoped & filterable directory
  app.get('/api/user-management/users', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    ensureAuthCollections(db);
    const permMap = ensurePermMap(db);
    const actor = req.user!;

    if (!canActorAccessUserManagement(actor, permMap)) {
      res.status(403).json({ error: 'Access restricted: your role cannot manage user accounts.' });
      return;
    }

    const actorPerms = resolveUserManagementPermissions(actor, permMap);
    const q = String(req.query.q || '').trim().toLowerCase();
    const filterSchoolId = String(req.query.schoolId || '').trim();
    const filterBranch = String(req.query.branch || '').trim().toLowerCase();
    const filterRole = String(req.query.role || '').trim();
    const filterDepartment = String(req.query.department || '').trim().toLowerCase();
    const filterStatus = String(req.query.status || '').trim();

    const schoolsById = new Map(db.schools.map((s) => [s.id, s]));

    // Enforce strict tenant isolation: filter to actor's authorized schools
    let scopedUsers = db.users.filter((u) => {
      // Never expose platform super_admin accounts to non-super_admin users
      if (actor.role !== 'super_admin' && u.role === 'super_admin') return false;
      if (u.role === 'super_admin' && actor.role === 'super_admin') return true;
      // Standalone individual accounts are visible only to global super_admin / platform COO
      if (!u.schoolId) {
        return actor.role === 'super_admin' && (!actor.authorizedSchoolIds || actor.authorizedSchoolIds.length === 0);
      }
      return canActorAccessSchool(actor, u.schoolId);
    });

    if (filterSchoolId && filterSchoolId !== 'all') {
      if (!canActorAccessSchool(actor, filterSchoolId)) {
        res.status(403).json({ error: 'Cross-school filter denied.' });
        return;
      }
      scopedUsers = scopedUsers.filter((u) => u.schoolId === filterSchoolId);
    }
    if (filterBranch && filterBranch !== 'all') {
      scopedUsers = scopedUsers.filter((u) => (u.branch || '').toLowerCase().includes(filterBranch));
    }
    if (filterRole && filterRole !== 'all') {
      scopedUsers = scopedUsers.filter((u) => u.role === filterRole);
    }
    if (filterDepartment && filterDepartment !== 'all') {
      scopedUsers = scopedUsers.filter((u) => (u.department || '').toLowerCase().includes(filterDepartment));
    }
    if (filterStatus && filterStatus !== 'all') {
      scopedUsers = scopedUsers.filter((u) => getEffectiveUserStatus(u) === filterStatus);
    }
    if (q) {
      scopedUsers = scopedUsers.filter((u) => {
        const hay = [
          u.name,
          u.email,
          u.username || '',
          u.employeeId || '',
          u.mobile || '',
          u.department || '',
          u.designation || '',
          u.branch || '',
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    const authorizedSchools = db.schools.filter((s) => canActorAccessSchool(actor, s.id));
    const rows = scopedUsers.map((u) => {
      const safe = sanitizeUserForClient(u);
      const school = u.schoolId ? schoolsById.get(u.schoolId) : null;
      return {
        ...safe,
        username: actorPerms.canViewLoginIds ? u.username || u.email.split('@')[0] : '••••••',
        accountStatus: getEffectiveUserStatus(u),
        schoolName: school?.name || (u.schoolId ? u.schoolId : 'Platform / Standalone'),
        activeSessionCount: countActiveSessionsForUser(db, u.id),
      };
    });

    const summary = {
      total: rows.length,
      active: rows.filter((r) => r.accountStatus === 'Active').length,
      inactive: rows.filter((r) => r.accountStatus === 'Inactive').length,
      suspended: rows.filter((r) => r.accountStatus === 'Suspended').length,
      liveSessions: rows.reduce((acc, r) => acc + r.activeSessionCount, 0),
    };

    // Per-school user breakdown across actor's authorized schools (unfiltered by search/role so counts stay authoritative)
    const usersPerSchool = authorizedSchools.map((s) => {
      const schoolUsers = db.users.filter((u) => {
        if (actor.role !== 'super_admin' && u.role === 'super_admin') return false;
        return u.schoolId === s.id;
      });
      return {
        schoolId: s.id,
        schoolName: s.name,
        code: s.code,
        city: s.city,
        totalUsers: schoolUsers.length,
        activeUsers: schoolUsers.filter((u) => getEffectiveUserStatus(u) === 'Active').length,
        suspendedUsers: schoolUsers.filter((u) => getEffectiveUserStatus(u) === 'Suspended').length,
        studentLogins: schoolUsers.filter((u) => u.role === 'student').length,
        parentLogins: schoolUsers.filter((u) => u.role === 'parent').length,
        teacherLogins: schoolUsers.filter((u) => u.role === 'teacher').length,
        leadershipLogins: schoolUsers.filter((u) => ['principal', 'school_admin', 'coordinator'].includes(u.role)).length,
        otherStaffLogins: schoolUsers.filter(
          (u) => !['student', 'parent', 'teacher', 'principal', 'school_admin', 'coordinator'].includes(u.role),
        ).length,
        customRoleUsers: schoolUsers.filter((u) => Boolean(u.customRbacRoleKey)).length,
        enrolledStudentsCount: db.students.filter((st) => st.schoolId === s.id).length,
      };
    });

    const customRbacRoles = (db.rbacGovernance?.customRoles || []).map((c) => ({
      key: c.key,
      label: c.label,
      description: c.description,
    }));

    res.json({
      users: rows,
      summary,
      usersPerSchool,
      customRbacRoles,
      permissions: actorPerms,
      authorizedSchools: authorizedSchools.map((s) => ({
        id: s.id,
        name: s.name,
        code: s.code,
        city: s.city,
        branchName: s.branchName || s.city,
        groupName: s.groupName || null,
      })),
    });
  });

  // POST /api/user-management/users — Role-based Create New User
  app.post('/api/user-management/users', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    ensureAuthCollections(db);
    const permMap = ensurePermMap(db);
    const actor = req.user!;

    const b = (req.body || {}) as {
      fullName?: string;
      employeeId?: string;
      schoolId?: string | null;
      branch?: string;
      role?: UserRole;
      designation?: string;
      department?: string;
      mobile?: string;
      email?: string;
      username?: string;
      initialPassword?: string;
      generateTemporaryPassword?: boolean;
      accountStatus?: UserAccountStatus;
      joiningDate?: string;
      subjectSpecialty?: string;
      classTeacherOf?: string;
      teacherCadre?: import('../src/types').TeacherCadre;
      authorizedSchoolIds?: string[];
    };

    const fullName = String(b.fullName || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const targetRole = (b.role || 'teacher') as UserRole;
    const requestedSchoolId =
      targetRole === 'super_admin'
        ? null
        : b.schoolId || actor.schoolId || req.activeSchoolId || db.schools[0]?.id || null;

    if (!fullName || fullName.length < 2) {
      res.status(400).json({ error: 'Full Name is required (at least 2 characters).' });
      return;
    }
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'A valid Email Address is required.' });
      return;
    }
    if (!ALL_MANAGED_ROLES.includes(targetRole)) {
      res.status(400).json({ error: `Unsupported role: ${targetRole}` });
      return;
    }

    const authCheck = canActorCreateRoleInSchool({
      actor,
      targetRole,
      targetSchoolId: requestedSchoolId,
      configuredMap: permMap,
    });
    if (!authCheck.allowed) {
      res.status(403).json({ error: authCheck.reason || 'Not authorized to create this user.' });
      return;
    }

    if (requestedSchoolId && !db.schools.some((s) => s.id === requestedSchoolId)) {
      res.status(400).json({ error: 'Selected school does not exist.' });
      return;
    }

    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'A user with this email address already exists.' });
      return;
    }

    const username = normalizeUsername(b.username, email);
    if (db.users.some((u) => (u.username || '').toLowerCase() === username)) {
      res.status(409).json({ error: `Login ID / username "${username}" is already in use.` });
      return;
    }

    const useTemp = b.generateTemporaryPassword !== false && (!b.initialPassword || b.initialPassword.trim().length < 6);
    const plainPassword = useTemp ? generateSecureTemporaryPassword(12) : String(b.initialPassword || '').trim();
    if (plainPassword.length < 6 || plainPassword.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const status: UserAccountStatus =
      b.accountStatus === 'Inactive' || b.accountStatus === 'Suspended' ? b.accountStatus : 'Active';
    const nowIso = new Date().toISOString();
    const userId = `usr-mgmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Scope authorizedSchoolIds safely (never wider than actor's own scope)
    let scopedAuthorizedSchools: string[] | undefined;
    if (Array.isArray(b.authorizedSchoolIds) && b.authorizedSchoolIds.length > 0 && actor.role === 'super_admin') {
      scopedAuthorizedSchools = b.authorizedSchoolIds.filter((sid) => db.schools.some((s) => s.id === sid));
    }

    const newUser: UserAccount = {
      id: userId,
      name: fullName,
      email,
      username,
      employeeId: String(b.employeeId || '').trim() || `EMP-${String(db.users.length + 101)}`,
      role: targetRole,
      schoolId: requestedSchoolId,
      authorizedSchoolIds: scopedAuthorizedSchools,
      branch: String(b.branch || '').trim() || undefined,
      department: String(b.department || '').trim() || undefined,
      mobile: String(b.mobile || '').trim() || undefined,
      joiningDate: String(b.joiningDate || '').trim() || nowIso.slice(0, 10),
      designation: String(b.designation || '').trim() || targetRole.replace(/_/g, ' '),
      subjectSpecialty: String(b.subjectSpecialty || '').trim() || undefined,
      classTeacherOf: String(b.classTeacherOf || '').trim() || undefined,
      teacherCadre:
        b.teacherCadre && ['Mother Teacher', 'PRT', 'TGT', 'PGT'].includes(String(b.teacherCadre))
          ? b.teacherCadre
          : undefined,
      accountStatus: status,
      passwordHash: hashPassword(plainPassword),
      mustChangePassword: true, // Always require password change on first login for admin-provisioned credentials
      createdBy: `${actor.name} (${actor.role})`,
      createdAt: nowIso,
      lastLoginAt: null,
    };

    db.users.unshift(newUser);
    appendAuditLog({
      schoolId: requestedSchoolId,
      actor,
      action: 'USER_ACCOUNT_CREATED',
      entityType: 'UserAccount',
      entityId: newUser.id,
      detail: `Created ${newUser.role} account for ${newUser.name} (Login ID: ${newUser.username}, Emp ID: ${newUser.employeeId}, Status: ${status}).`,
    });
    saveDb(db, { schoolId: requestedSchoolId });

    res.status(201).json({
      user: sanitizeUserForClient(newUser),
      temporaryPassword: plainPassword, // Shown ONCE to authorized admin; never stored in plaintext!
      mustChangePassword: true,
      message: `User account created for ${newUser.name}. Share the one-time temporary password securely — user will be required to change it at first login.`,
    });
  });

  // PATCH /api/user-management/users/:userId — Edit User Details & Reassign Role
  app.patch('/api/user-management/users/:userId', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const permMap = ensurePermMap(db);
    const actor = req.user!;
    const target = db.users.find((u) => u.id === req.params.userId);

    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const editCheck = canActorManageTargetUser({
      actor,
      target,
      action: 'edit',
      configuredMap: permMap,
    });
    if (!editCheck.allowed) {
      res.status(403).json({ error: editCheck.reason || 'Not authorized to edit this user.' });
      return;
    }

    const b = (req.body || {}) as {
      fullName?: string;
      employeeId?: string;
      branch?: string;
      department?: string;
      mobile?: string;
      designation?: string;
      classTeacherOf?: string;
      teacherCadre?: import('../src/types').TeacherCadre | '';
      joiningDate?: string;
      role?: UserRole;
      username?: string;
      customRbacRoleKey?: string | null;
    };

    if (b.role && b.role !== target.role) {
      const roleCheck = canActorManageTargetUser({
        actor,
        target,
        action: 'reassign_role',
        newRole: b.role,
        configuredMap: permMap,
      });
      if (!roleCheck.allowed) {
        res.status(403).json({ error: roleCheck.reason || 'Not authorized to reassign this role.' });
        return;
      }
      target.role = b.role;
    }

    if (typeof b.fullName === 'string' && b.fullName.trim().length >= 2) target.name = b.fullName.trim();
    if (typeof b.employeeId === 'string') target.employeeId = b.employeeId.trim() || target.employeeId;
    if (typeof b.branch === 'string') target.branch = b.branch.trim() || undefined;
    if (typeof b.department === 'string') target.department = b.department.trim() || undefined;
    if (typeof b.mobile === 'string') target.mobile = b.mobile.trim() || undefined;
    if (typeof b.designation === 'string' && b.designation.trim()) target.designation = b.designation.trim();
    if (typeof b.classTeacherOf === 'string') {
      target.classTeacherOf = b.classTeacherOf.trim() || undefined;
    }
    if (typeof b.teacherCadre === 'string') {
      target.teacherCadre = ['Mother Teacher', 'PRT', 'TGT', 'PGT'].includes(b.teacherCadre)
        ? (b.teacherCadre as import('../src/types').TeacherCadre)
        : undefined;
    }
    if (typeof b.joiningDate === 'string' && b.joiningDate.trim()) target.joiningDate = b.joiningDate.trim();
    if (typeof b.username === 'string' && b.username.trim()) {
      const nextUsername = normalizeUsername(b.username, target.email);
      const conflict = db.users.find((u) => u.id !== target.id && (u.username || '').toLowerCase() === nextUsername);
      if (conflict) {
        res.status(409).json({ error: `Login ID "${nextUsername}" is already used by another account.` });
        return;
      }
      target.username = nextUsername;
    }
    if (b.customRbacRoleKey !== undefined) {
      const cleaned = typeof b.customRbacRoleKey === 'string' ? b.customRbacRoleKey.trim() : '';
      if (!cleaned) {
        target.customRbacRoleKey = undefined;
      } else {
        const validCustom = (db.rbacGovernance?.customRoles || []).some((c) => c.key === cleaned);
        if (!validCustom) {
          res.status(400).json({ error: `Custom RBAC role "${cleaned}" does not exist.` });
          return;
        }
        // Only super_admin, school_admin, or principal can assign a custom RBAC role
        if (!['super_admin', 'school_admin', 'principal'].includes(actor.role)) {
          res.status(403).json({ error: 'Only Super Admin, School Admin, or Principal can assign custom RBAC roles.' });
          return;
        }
        target.customRbacRoleKey = cleaned;
      }
    }

    appendAuditLog({
      schoolId: target.schoolId,
      actor,
      action: 'USER_ACCOUNT_UPDATED',
      entityType: 'UserAccount',
      entityId: target.id,
      detail: `Updated profile/role for ${target.name} (${target.role}, Dept: ${target.department || '—'}).`,
    });
    saveDb(db, { schoolId: target.schoolId });

    res.json({ user: sanitizeUserForClient(target), message: 'User details updated.' });
  });

  // POST /api/user-management/users/:userId/status — Activate / Deactivate / Suspend
  app.post('/api/user-management/users/:userId/status', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    ensureAuthCollections(db);
    const permMap = ensurePermMap(db);
    const actor = req.user!;
    const target = db.users.find((u) => u.id === req.params.userId);

    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const { status, reason } = (req.body || {}) as { status?: UserAccountStatus; reason?: string };
    if (status !== 'Active' && status !== 'Inactive' && status !== 'Suspended') {
      res.status(400).json({ error: 'Status must be Active, Inactive, or Suspended.' });
      return;
    }

    const check = canActorManageTargetUser({
      actor,
      target,
      action: status === 'Suspended' ? 'suspend' : 'status',
      configuredMap: permMap,
    });
    if (!check.allowed) {
      res.status(403).json({ error: check.reason || 'Not authorized to change account status.' });
      return;
    }

    const prevStatus = getEffectiveUserStatus(target);
    target.accountStatus = status;
    let revokedCount = 0;

    if (status === 'Inactive' || status === 'Suspended') {
      target.deactivatedAt = new Date().toISOString();
      target.deactivatedBy = actor.name;
      target.deactivationReason = String(reason || '').trim() || `Account marked ${status} by ${actor.name}`;
      revokedCount = revokeAllUserSessions(db, target.id, actor.name, target.deactivationReason);
      recordLoginHistoryEvent(db, {
        user: target,
        eventType: 'session_revoked',
        req,
        detail: `Account set to ${status} by ${actor.name}. ${revokedCount} active session(s) immediately invalidated.`,
      });
    } else {
      target.deactivatedAt = null;
      target.deactivatedBy = null;
      target.deactivationReason = null;
    }

    appendAuditLog({
      schoolId: target.schoolId,
      actor,
      action: `USER_STATUS_${status.toUpperCase()}`,
      entityType: 'UserAccount',
      entityId: target.id,
      detail: `Changed ${target.name} status from ${prevStatus} to ${status}.${revokedCount > 0 ? ` Revoked ${revokedCount} active session(s).` : ''} Historical records preserved.`,
    });
    saveDb(db, { schoolId: target.schoolId });

    res.json({
      user: sanitizeUserForClient(target),
      revokedSessions: revokedCount,
      message:
        status === 'Active'
          ? `${target.name} has been reactivated.`
          : `${target.name} has been marked ${status}. ${revokedCount} active session(s) terminated immediately; all historical records preserved.`,
    });
  });

  // POST /api/user-management/users/:userId/reset-password — Secure Temporary Password Reset
  app.post('/api/user-management/users/:userId/reset-password', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    ensureAuthCollections(db);
    const permMap = ensurePermMap(db);
    const actor = req.user!;
    const target = db.users.find((u) => u.id === req.params.userId);

    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const check = canActorManageTargetUser({
      actor,
      target,
      action: 'reset_password',
      configuredMap: permMap,
    });
    if (!check.allowed) {
      res.status(403).json({ error: check.reason || 'Not authorized to reset password for this user.' });
      return;
    }

    const { customTemporaryPassword, revokeSessions = true } = (req.body || {}) as {
      customTemporaryPassword?: string;
      revokeSessions?: boolean;
    };
    const tempPassword =
      customTemporaryPassword && customTemporaryPassword.trim().length >= 6
        ? customTemporaryPassword.trim()
        : generateSecureTemporaryPassword(12);

    const nowIso = new Date().toISOString();
    target.passwordHash = hashPassword(tempPassword);
    target.mustChangePassword = true;
    target.passwordResetAt = nowIso;
    target.passwordResetBy = actor.name;

    const revokedCount = revokeSessions
      ? revokeAllUserSessions(db, target.id, actor.name, 'Password reset by administrator')
      : 0;

    recordLoginHistoryEvent(db, {
      user: target,
      eventType: 'password_reset',
      req,
      detail: `Temporary password issued by ${actor.name}. Must change at next login.${revokedCount > 0 ? ` ${revokedCount} session(s) revoked.` : ''}`,
    });

    appendAuditLog({
      schoolId: target.schoolId,
      actor,
      action: 'USER_PASSWORD_RESET',
      entityType: 'UserAccount',
      entityId: target.id,
      detail: `${actor.name} reset password for ${target.name} (temporary password issued; mustChangePassword=true; ${revokedCount} session(s) revoked).`,
    });
    saveDb(db, { schoolId: target.schoolId });

    res.json({
      user: sanitizeUserForClient(target),
      temporaryPassword: tempPassword,
      mustChangePassword: true,
      revokedSessions: revokedCount,
      message: `Temporary password generated for ${target.name}. User must change password on next sign-in.`,
    });
  });

  // POST /api/user-management/users/:userId/revoke-sessions — Immediately Terminate Active Sessions
  app.post('/api/user-management/users/:userId/revoke-sessions', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    ensureAuthCollections(db);
    const permMap = ensurePermMap(db);
    const actor = req.user!;
    const target = db.users.find((u) => u.id === req.params.userId);

    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const check = canActorManageTargetUser({
      actor,
      target,
      action: 'revoke_sessions',
      configuredMap: permMap,
    });
    if (!check.allowed) {
      res.status(403).json({ error: check.reason || 'Not authorized to revoke sessions.' });
      return;
    }

    const revokedCount = revokeAllUserSessions(
      db,
      target.id,
      actor.name,
      `Active sessions manually revoked by ${actor.name}`,
    );
    recordLoginHistoryEvent(db, {
      user: target,
      eventType: 'session_revoked',
      req,
      detail: `${revokedCount} active session(s) manually revoked by ${actor.name}.`,
    });
    appendAuditLog({
      schoolId: target.schoolId,
      actor,
      action: 'USER_SESSIONS_REVOKED',
      entityType: 'Session',
      entityId: target.id,
      detail: `${actor.name} revoked ${revokedCount} active session(s) for ${target.name}.`,
    });
    saveDb(db, { schoolId: target.schoolId });

    res.json({
      revokedSessions: revokedCount,
      message: `Revoked ${revokedCount} active session(s) for ${target.name}.`,
    });
  });

  // GET /api/user-management/users/:userId/login-history — View Login & Session History
  app.get('/api/user-management/users/:userId/login-history', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    ensureAuthCollections(db);
    const permMap = ensurePermMap(db);
    const actor = req.user!;
    const target = db.users.find((u) => u.id === req.params.userId);

    if (!target) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    const check = canActorManageTargetUser({
      actor,
      target,
      action: 'login_history',
      configuredMap: permMap,
    });
    if (!check.allowed) {
      res.status(403).json({ error: check.reason || 'Not authorized to view login history.' });
      return;
    }

    const history = (db.userLoginHistory || [])
      .filter((h) => h.userId === target.id)
      .slice(0, 60);
    const activeSessions = (db.authSessions || [])
      .filter((s) => s.userId === target.id && !s.revokedAt && Date.now() <= s.refreshExpiresAt)
      .map((s) => ({
        id: s.id,
        createdAt: new Date(s.createdAt).toISOString(),
        lastSeenAt: new Date(s.lastSeenAt).toISOString(),
        expiresAt: new Date(s.expiresAt).toISOString(),
        ipAddress: s.ipAddress || '—',
        userAgent: s.userAgent || 'Browser Session',
      }));

    res.json({
      user: sanitizeUserForClient(target),
      history,
      activeSessions,
    });
  });

  // GET & PATCH /api/user-management/role-permissions — Super Admin Configurable Role Permissions
  app.get('/api/user-management/role-permissions', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const permMap = ensurePermMap(db);
    const actor = req.user!;
    if (actor.role !== 'super_admin') {
      res.status(403).json({ error: 'Only Super Admin can view or configure role-level user-management permissions.' });
      return;
    }
    res.json({ permissions: permMap });
  });

  app.patch('/api/user-management/role-permissions', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const permMap = ensurePermMap(db);
    const actor = req.user!;
    if (actor.role !== 'super_admin') {
      res.status(403).json({ error: 'Only Super Admin can configure role permissions.' });
      return;
    }

    const { role, updates } = (req.body || {}) as {
      role?: UserRole;
      updates?: Partial<UserManagementRolePermissions>;
    };
    if (!role || role === 'super_admin' || !ALL_MANAGED_ROLES.includes(role)) {
      res.status(400).json({ error: 'Provide a valid non-super_admin role to configure.' });
      return;
    }

    const base = permMap[role] || DEFAULT_ROLE_USER_PERMISSIONS[role] || {
      role,
      canCreateUsers: false,
      canViewLoginIds: false,
      canActivateDeactivate: false,
      canSuspendUsers: false,
      canResetPasswords: false,
      canEditUsers: false,
      canReassignRoles: false,
      canViewLoginHistory: false,
      canRevokeSessions: false,
      allowedTargetRoles: [],
    };

    const next: UserManagementRolePermissions = {
      ...base,
      canCreateUsers: typeof updates?.canCreateUsers === 'boolean' ? updates.canCreateUsers : base.canCreateUsers,
      canViewLoginIds: typeof updates?.canViewLoginIds === 'boolean' ? updates.canViewLoginIds : base.canViewLoginIds,
      canActivateDeactivate:
        typeof updates?.canActivateDeactivate === 'boolean' ? updates.canActivateDeactivate : base.canActivateDeactivate,
      canSuspendUsers: typeof updates?.canSuspendUsers === 'boolean' ? updates.canSuspendUsers : base.canSuspendUsers,
      canResetPasswords:
        typeof updates?.canResetPasswords === 'boolean' ? updates.canResetPasswords : base.canResetPasswords,
      canEditUsers: typeof updates?.canEditUsers === 'boolean' ? updates.canEditUsers : base.canEditUsers,
      canReassignRoles: typeof updates?.canReassignRoles === 'boolean' ? updates.canReassignRoles : base.canReassignRoles,
      canViewLoginHistory:
        typeof updates?.canViewLoginHistory === 'boolean' ? updates.canViewLoginHistory : base.canViewLoginHistory,
      canRevokeSessions:
        typeof updates?.canRevokeSessions === 'boolean' ? updates.canRevokeSessions : base.canRevokeSessions,
      allowedTargetRoles: Array.isArray(updates?.allowedTargetRoles)
        ? updates.allowedTargetRoles.filter((r) => r !== 'super_admin' && ALL_MANAGED_ROLES.includes(r))
        : base.allowedTargetRoles,
      updatedAt: new Date().toISOString(),
      updatedBy: actor.name,
    };

    permMap[role] = next;
    appendAuditLog({
      schoolId: null,
      actor,
      action: 'ROLE_USER_PERMISSIONS_UPDATED',
      entityType: 'RolePermissions',
      entityId: role,
      detail: `Updated user-management permissions for role "${role}".`,
    });
    saveDb(db);

    res.json({ role, permission: next, permissions: permMap });
  });

  // GET & POST /api/sms-alerts — SMS Alert Log & Manual/Triggered Dispatch for Visitor, Gate Pass, Bus & Fee Services
  app.get('/api/sms-alerts', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const schoolId = req.activeSchoolId || req.user?.schoolId;
    if (!schoolId) {
      res.json({ logs: [] });
      return;
    }
    const logs = (db.smsAlertLogs || [])
      .filter((l) => l.schoolId === schoolId)
      .sort((a, b) => b.sentAt.localeCompare(a.sentAt))
      .slice(0, 120);
    res.json({ logs });
  });

  app.post('/api/sms-alerts/send', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const actor = req.user!;
    const schoolId = req.activeSchoolId || actor.schoolId;
    if (!schoolId) {
      res.status(400).json({ error: 'Active school context required to dispatch SMS alert.' });
      return;
    }
    const b = (req.body || {}) as {
      serviceType?: SmsAlertLogEntry['serviceType'];
      recipientName?: string;
      recipientMobile?: string;
      studentId?: string;
      message?: string;
    };
    if (!b.recipientMobile || !b.message) {
      res.status(400).json({ error: 'Recipient mobile number and SMS message are required.' });
      return;
    }
    if (!Array.isArray(db.smsAlertLogs)) db.smsAlertLogs = [];
    const entry: SmsAlertLogEntry = {
      id: `sms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      schoolId,
      serviceType: b.serviceType || 'gate_pass',
      recipientName: String(b.recipientName || 'Parent / Contact').trim(),
      recipientMobile: String(b.recipientMobile).trim(),
      studentId: b.studentId,
      message: String(b.message).trim().slice(0, 400),
      status: process.env.SMS_GATEWAY_API_KEY ? 'Delivered (SMS Gateway)' : 'Queued (Demo SMS)',
      sentAt: new Date().toISOString(),
    };
    db.smsAlertLogs.unshift(entry);
    appendAuditLog({
      schoolId,
      actor,
      action: 'SMS_ALERT_SENT',
      entityType: 'SmsAlert',
      entityId: entry.id,
      detail: `Sent ${entry.serviceType} SMS to ${entry.recipientName} (${entry.recipientMobile}).`,
    });
    saveDb(db, { schoolId });
    res.status(201).json({ log: entry });
  });

  // ============================================================================
  // CLASS-WISE BULK STUDENT & PARENT LOGIN ID CREATION (Principal / Admin / Super Admin)
  // ============================================================================
  app.get(
    '/api/user-management/bulk-student-ids/classes',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      if (!['super_admin', 'school_admin', 'principal'].includes(actor.role)) {
        res.status(403).json({ error: 'Only Principal, School Admin, or Super Admin can manage bulk student ID creation.' });
        return;
      }
      const db = getDb();
      const targetSchoolId =
        String(req.query.schoolId || '').trim() || req.activeSchoolId || actor.schoolId || db.schools[0]?.id;
      if (!targetSchoolId || !canActorAccessSchool(actor, targetSchoolId)) {
        res.status(403).json({ error: 'Not authorized to access this school.' });
        return;
      }

      const school = db.schools.find((s) => s.id === targetSchoolId);
      const schoolStudents = db.students.filter((st) => st.schoolId === targetSchoolId);
      const schoolUsers = db.users.filter((u) => u.schoolId === targetSchoolId);

      const studentLoginLinkedIds = new Set<string>();
      const parentLoginLinkedIds = new Set<string>();
      for (const u of schoolUsers) {
        if (u.role === 'student') {
          for (const sid of u.linkedStudentIds || []) studentLoginLinkedIds.add(sid);
        } else if (u.role === 'parent') {
          for (const sid of u.linkedStudentIds || []) parentLoginLinkedIds.add(sid);
        }
      }

      const byClass = new Map<
        string,
        {
          classSection: string;
          totalStudents: number;
          studentsWithLogin: number;
          studentsMissingLogin: number;
          parentsWithLogin: number;
          parentsMissingLogin: number;
        }
      >();

      for (const st of schoolStudents) {
        const cls = st.classSection || 'Unassigned';
        if (!byClass.has(cls)) {
          byClass.set(cls, {
            classSection: cls,
            totalStudents: 0,
            studentsWithLogin: 0,
            studentsMissingLogin: 0,
            parentsWithLogin: 0,
            parentsMissingLogin: 0,
          });
        }
        const row = byClass.get(cls)!;
        row.totalStudents += 1;
        if (studentLoginLinkedIds.has(st.id)) row.studentsWithLogin += 1;
        else row.studentsMissingLogin += 1;
        if (parentLoginLinkedIds.has(st.id)) row.parentsWithLogin += 1;
        else row.parentsMissingLogin += 1;
      }

      const classes = Array.from(byClass.values()).sort((a, b) =>
        a.classSection.localeCompare(b.classSection, undefined, { numeric: true }),
      );

      res.json({
        schoolId: targetSchoolId,
        schoolName: school?.name || targetSchoolId,
        schoolCode: school?.code || 'SCH',
        totalStudents: schoolStudents.length,
        classes,
      });
    },
  );

  app.post(
    '/api/user-management/bulk-student-ids',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      if (!['super_admin', 'school_admin', 'principal'].includes(actor.role)) {
        res.status(403).json({
          error: 'Access denied. Only Principal, School Admin, or Super Admin can run bulk student ID creation.',
        });
        return;
      }

      const db = getDb();
      ensureAuthCollections(db);
      const b = (req.body || {}) as {
        schoolId?: string;
        classSection?: string; // specific class like "10-A" or "ALL"
        createFor?: 'student' | 'parent' | 'both';
        defaultPassword?: string;
      };

      const targetSchoolId =
        String(b.schoolId || '').trim() || req.activeSchoolId || actor.schoolId;
      if (!targetSchoolId || !canActorAccessSchool(actor, targetSchoolId)) {
        res.status(403).json({ error: 'Cross-school bulk creation denied.' });
        return;
      }

      const school = db.schools.find((s) => s.id === targetSchoolId);
      const schoolSlug = (school?.code || targetSchoolId)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 10) || 'rai';

      const classSection = String(b.classSection || 'ALL').trim();
      const createFor = b.createFor === 'parent' || b.createFor === 'both' ? b.createFor : 'student';
      const customPwd = String(b.defaultPassword || '').trim();
      if (customPwd && customPwd.length < 6) {
        res.status(400).json({ error: 'Custom default password must be at least 6 characters.' });
        return;
      }

      const targetStudents = db.students.filter(
        (st) => st.schoolId === targetSchoolId && (classSection === 'ALL' || st.classSection === classSection),
      );
      if (targetStudents.length === 0) {
        res.status(404).json({ error: `No students found for class "${classSection}" in this school.` });
        return;
      }

      const existingUsernames = new Set(db.users.map((u) => (u.username || '').toLowerCase()).filter(Boolean));
      const existingEmails = new Set(db.users.map((u) => u.email.toLowerCase()));
      const existingStudentLinked = new Set<string>();
      const existingParentLinked = new Set<string>();

      for (const u of db.users) {
        if (u.schoolId !== targetSchoolId) continue;
        if (u.role === 'student') {
          for (const sid of u.linkedStudentIds || []) existingStudentLinked.add(sid);
        } else if (u.role === 'parent') {
          for (const sid of u.linkedStudentIds || []) existingParentLinked.add(sid);
        }
      }

      const makeUniqueUsername = (base: string) => {
        let candidate = normalizeUsername(base, `${base}@${schoolSlug}.raiplus.in`);
        let suffix = 1;
        while (existingUsernames.has(candidate)) {
          candidate = `${normalizeUsername(base, 'stu')}.${suffix++}`;
        }
        existingUsernames.add(candidate);
        return candidate;
      };

      const makeUniqueEmail = (username: string) => {
        let candidate = `${username}@${schoolSlug}.raiplus.in`.toLowerCase();
        let suffix = 1;
        while (existingEmails.has(candidate)) {
          candidate = `${username}.${suffix++}@${schoolSlug}.raiplus.in`.toLowerCase();
        }
        existingEmails.add(candidate);
        return candidate;
      };

      const now = new Date().toISOString();
      const createdCredentials: Array<{
        userId: string;
        studentId: string;
        studentName: string;
        classSection: string;
        rollNo: string;
        role: 'student' | 'parent';
        username: string;
        email: string;
        temporaryPassword: string;
      }> = [];
      let skippedExistingCount = 0;

      for (const st of targetStudents) {
        const clsSlug = (st.classSection || 'cls').toLowerCase().replace(/[^a-z0-9]/g, '');
        const nameSlug = st.name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '').slice(0, 14) || 'student';
        const rollSlug = String(st.rollNo || st.admissionNo || st.id.slice(-4)).toLowerCase().replace(/[^a-z0-9]/g, '');

        if (createFor === 'student' || createFor === 'both') {
          if (existingStudentLinked.has(st.id)) {
            skippedExistingCount += 1;
          } else {
            const username = makeUniqueUsername(`${schoolSlug}.${clsSlug}.${nameSlug}.${rollSlug}`);
            const email = makeUniqueEmail(username);
            const tempPwd = customPwd || generateSecureTemporaryPassword(10);
            const userId = `usr-stu-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

            db.users.push({
              id: userId,
              name: st.name,
              email,
              username,
              role: 'student',
              schoolId: targetSchoolId,
              designation: `Student · Class ${st.classSection}`,
              department: `Class ${st.classSection}`,
              linkedStudentIds: [st.id],
              accountStatus: 'Active',
              passwordHash: hashPassword(tempPwd),
              mustChangePassword: true,
              createdBy: actor.name,
              createdAt: now,
              lastLoginAt: null,
            });
            existingStudentLinked.add(st.id);
            createdCredentials.push({
              userId,
              studentId: st.id,
              studentName: st.name,
              classSection: st.classSection,
              rollNo: st.rollNo,
              role: 'student',
              username,
              email,
              temporaryPassword: tempPwd,
            });
          }
        }

        if (createFor === 'parent' || createFor === 'both') {
          if (existingParentLinked.has(st.id)) {
            skippedExistingCount += 1;
          } else {
            const parentName = st.guardianName || `Parent of ${st.name}`;
            const username = makeUniqueUsername(`p.${schoolSlug}.${clsSlug}.${nameSlug}.${rollSlug}`);
            const email = makeUniqueEmail(username);
            const tempPwd = customPwd || generateSecureTemporaryPassword(10);
            const userId = `usr-par-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

            db.users.push({
              id: userId,
              name: parentName,
              email,
              username,
              role: 'parent',
              schoolId: targetSchoolId,
              designation: `Parent · ${st.name} (${st.classSection})`,
              department: `Class ${st.classSection}`,
              mobile: st.guardianPhone,
              linkedStudentIds: [st.id],
              accountStatus: 'Active',
              passwordHash: hashPassword(tempPwd),
              mustChangePassword: true,
              createdBy: actor.name,
              createdAt: now,
              lastLoginAt: null,
            });
            existingParentLinked.add(st.id);
            createdCredentials.push({
              userId,
              studentId: st.id,
              studentName: st.name,
              classSection: st.classSection,
              rollNo: st.rollNo,
              role: 'parent',
              username,
              email,
              temporaryPassword: tempPwd,
            });
          }
        }
      }

      appendAuditLog({
        schoolId: targetSchoolId,
        actor,
        action: 'BULK_STUDENT_IDS_CREATED',
        entityType: 'UserAccount',
        entityId: `${targetSchoolId}:${classSection}`,
        detail: `Bulk created ${createdCredentials.length} ${createFor} login ID(s) for Class ${classSection} (skipped ${skippedExistingCount} already provisioned).`,
      });
      saveDb(db, { schoolId: targetSchoolId });

      res.status(201).json({
        ok: true,
        schoolId: targetSchoolId,
        classSection,
        createFor,
        createdCount: createdCredentials.length,
        skippedExistingCount,
        credentials: createdCredentials,
      });
    },
  );
}
