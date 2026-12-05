import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount } from '../src/types';
import {
  ALL_PERMISSION_IDS,
  BUILTIN_ROLE_METADATA,
  RBAC_MODULES,
  buildEffectiveAccessPreview,
  createInitialRbacGovernanceState,
  getEffectivePermissionsForUser,
  hasRbacPermission,
  resolveRbacRoleKey,
  type RbacGovernanceState,
} from '../src/utils/rbacPermissionEngine.ts';
import { getDb, saveDb } from './store.ts';
import type { DatabaseState } from './seedData.ts';

export interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface RbacRouteDeps {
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

export function ensureRbacGovernanceInitialized(db: DatabaseState): RbacGovernanceState {
  if (!db.rbacGovernance || !db.rbacGovernance.rolePermissions) {
    db.rbacGovernance = createInitialRbacGovernanceState();
    saveDb(db);
  }
  return db.rbacGovernance;
}

/**
 * Authoritative Server-Side RBAC Middleware.
 * - Never trusts role names supplied by the frontend.
 * - Evaluates live versioned policy in db.rbacGovernance against authenticated req.user.
 * - Immediately reflects revoked permissions without waiting for logout.
 */
export function requirePermission(permissionId: string) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const db = getDb();
    const policy = ensureRbacGovernanceInitialized(db);
    if (!hasRbacPermission(user, permissionId, policy)) {
      const effectiveRole = resolveRbacRoleKey(user);
      res.status(403).json({
        error: `Access denied. Role '${effectiveRole}' lacks required permission '${permissionId}'.`,
        code: 'RBAC_PERMISSION_DENIED',
        requiredPermission: permissionId,
        effectiveRole,
        policyVersion: policy.version,
      });
      return;
    }
    next();
  };
}

export function registerRbacGovernanceRoutes(app: Express, deps: RbacRouteDeps) {
  const { requireAuth, appendAuditLog } = deps;

  /** Current user's effective RBAC permissions + live policy version (for cache validation) */
  app.get('/api/rbac/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = getDb();
    const policy = ensureRbacGovernanceInitialized(db);
    const user = req.user!;
    const effectiveRole = resolveRbacRoleKey(user);
    const permissions = Array.from(getEffectivePermissionsForUser(user, policy)).sort();
    res.json({
      policyVersion: policy.version,
      effectiveRole,
      permissions,
      updatedAt: policy.updatedAt,
    });
  });

  /** Full RBAC Policy, Modules, Built-in & Custom Roles, User Counts, Snapshots & Audit Log */
  app.get(
    '/api/rbac/policy',
    requireAuth,
    requirePermission('rbac.view'),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const userCountsByRole: Record<string, number> = {};
      const usersByRole: Record<string, Array<{ id: string; name: string; email: string; schoolId: string | null }>> = {};

      for (const u of db.users) {
        const rk = resolveRbacRoleKey(u);
        userCountsByRole[rk] = (userCountsByRole[rk] || 0) + 1;
        if (!usersByRole[rk]) usersByRole[rk] = [];
        if (usersByRole[rk].length < 25) {
          usersByRole[rk].push({
            id: u.id,
            name: u.name,
            email: u.email,
            schoolId: u.schoolId,
          });
        }
      }

      res.json({
        policy,
        modules: RBAC_MODULES,
        builtinRoles: BUILTIN_ROLE_METADATA,
        allPermissionIds: ALL_PERMISSION_IDS,
        userCountsByRole,
        usersByRole,
        canConfigure: hasRbacPermission(req.user, 'rbac.configure', policy),
        canRestore: hasRbacPermission(req.user, 'rbac.restore', policy),
      });
    },
  );

  /** Update permissions for a role (Super Admin / rbac.configure only; prevents self-privilege escalation) */
  app.put(
    '/api/rbac/roles/:roleKey',
    requireAuth,
    requirePermission('rbac.configure'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const actorRoleKey = resolveRbacRoleKey(actor);
      const targetRole = String(req.params.roleKey || '').trim();
      const body = req.body as { permissions?: string[]; reason?: string; confirmed?: boolean };

      if (!targetRole) {
        res.status(400).json({ error: 'Target roleKey is required.' });
        return;
      }
      if (body.confirmed !== true) {
        res.status(400).json({ error: 'Explicit confirmation is required before modifying role permissions.' });
        return;
      }
      const reason = String(body.reason || '').trim();
      if (reason.length < 5) {
        res.status(400).json({ error: 'Please provide an audit reason (minimum 5 characters).' });
        return;
      }
      // Prevent privilege escalation or self-lockout on non-super_admin
      if (targetRole === actorRoleKey && actorRoleKey !== 'super_admin') {
        res.status(403).json({ error: 'Users cannot modify their own role permissions (privilege escalation blocked).' });
        return;
      }
      if (targetRole === 'super_admin' && actorRoleKey !== 'super_admin') {
        res.status(403).json({ error: 'Only Super Admin can modify Super Admin permissions.' });
        return;
      }

      const validPermSet = new Set(ALL_PERMISSION_IDS);
      const nextPerms = Array.from(
        new Set((Array.isArray(body.permissions) ? body.permissions : []).filter((p) => validPermSet.has(p))),
      );

      // Protect super_admin from accidentally losing rbac.configure / rbac.view
      if (targetRole === 'super_admin') {
        if (!nextPerms.includes('rbac.view')) nextPerms.push('rbac.view');
        if (!nextPerms.includes('rbac.configure')) nextPerms.push('rbac.configure');
      }

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const prevPerms = policy.rolePermissions[targetRole] || [];
      const prevSet = new Set(prevPerms);
      const nextSet = new Set(nextPerms);

      const addedPermissions = nextPerms.filter((p) => !prevSet.has(p));
      const removedPermissions = prevPerms.filter((p) => !nextSet.has(p));

      const now = new Date().toISOString();
      // Save automatic restore snapshot BEFORE mutation
      policy.snapshots.unshift({
        id: `rbac-snap-v${policy.version}-${crypto.randomBytes(3).toString('hex')}`,
        version: policy.version,
        label: `Pre-change backup before updating ${targetRole}`,
        savedBy: actor.name,
        savedAt: now,
        rolePermissions: JSON.parse(JSON.stringify(policy.rolePermissions)),
        customRoles: JSON.parse(JSON.stringify(policy.customRoles)),
      });
      if (policy.snapshots.length > 30) policy.snapshots.length = 30;

      policy.rolePermissions[targetRole] = nextPerms.sort();
      policy.version += 1;
      policy.updatedAt = now;
      policy.updatedBy = actor.name;

      policy.auditLog.unshift({
        id: `rbac-aud-${crypto.randomBytes(4).toString('hex')}`,
        timestamp: now,
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actorRoleKey,
        action: 'update_role_permissions',
        targetRole,
        reason,
        addedPermissions,
        removedPermissions,
        policyVersion: policy.version,
      });
      if (policy.auditLog.length > 120) policy.auditLog.length = 120;

      appendAuditLog({
        schoolId: null,
        actor,
        action: 'rbac_permissions_updated',
        entityType: 'rbac_role',
        entityId: targetRole,
        detail: `Updated ${targetRole} permissions (+${addedPermissions.length} / -${removedPermissions.length}) to policy v${policy.version}. Reason: ${reason}`,
      });

      saveDb(db);
      res.json({
        ok: true,
        policyVersion: policy.version,
        targetRole,
        addedPermissions,
        removedPermissions,
        policy,
      });
    },
  );

  /** Create or Clone a Custom Role */
  app.post(
    '/api/rbac/roles',
    requireAuth,
    requirePermission('rbac.configure'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const body = req.body as {
        label?: string;
        description?: string;
        cloneFromRole?: string;
        permissions?: string[];
      };

      const label = String(body.label || '').trim();
      if (label.length < 3) {
        res.status(400).json({ error: 'Custom role label must be at least 3 characters.' });
        return;
      }
      const key =
        'custom_' +
        label
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '')
          .slice(0, 32);

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      if (policy.rolePermissions[key]) {
        res.status(409).json({ error: `Role key '${key}' already exists.` });
        return;
      }

      const validPermSet = new Set(ALL_PERMISSION_IDS);
      const baseRole = String(body.cloneFromRole || 'teacher');
      const seededPerms = Array.isArray(body.permissions)
        ? body.permissions.filter((p) => validPermSet.has(p))
        : [...(policy.rolePermissions[baseRole] || [])];

      const now = new Date().toISOString();
      policy.customRoles.push({
        key,
        label,
        description: String(body.description || `Custom role cloned from ${baseRole}`).trim(),
        baseRole,
        createdBy: actor.name,
        createdAt: now,
      });
      policy.rolePermissions[key] = Array.from(new Set(seededPerms)).sort();
      policy.version += 1;
      policy.updatedAt = now;
      policy.updatedBy = actor.name;

      policy.auditLog.unshift({
        id: `rbac-aud-${crypto.randomBytes(4).toString('hex')}`,
        timestamp: now,
        actorId: actor.id,
        actorName: actor.name,
        actorRole: resolveRbacRoleKey(actor),
        action: body.cloneFromRole ? 'clone_role' : 'create_custom_role',
        targetRole: key,
        reason: `Created custom role '${label}' (base: ${baseRole})`,
        addedPermissions: policy.rolePermissions[key],
        removedPermissions: [],
        policyVersion: policy.version,
      });

      appendAuditLog({
        schoolId: null,
        actor,
        action: 'rbac_custom_role_created',
        entityType: 'rbac_role',
        entityId: key,
        detail: `Created custom role '${label}' (${key}) with ${policy.rolePermissions[key].length} permissions.`,
      });

      saveDb(db);
      res.status(201).json({ ok: true, roleKey: key, policy });
    },
  );

  /** Restore a previous RBAC Policy Snapshot */
  app.post(
    '/api/rbac/restore/:snapshotId',
    requireAuth,
    requirePermission('rbac.restore'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const snapshotId = String(req.params.snapshotId || '').trim();
      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const snap = policy.snapshots.find((s) => s.id === snapshotId);
      if (!snap) {
        res.status(404).json({ error: 'Permission snapshot not found.' });
        return;
      }

      const now = new Date().toISOString();
      policy.rolePermissions = JSON.parse(JSON.stringify(snap.rolePermissions));
      policy.customRoles = JSON.parse(JSON.stringify(snap.customRoles));
      policy.version += 1;
      policy.updatedAt = now;
      policy.updatedBy = actor.name;

      policy.auditLog.unshift({
        id: `rbac-aud-${crypto.randomBytes(4).toString('hex')}`,
        timestamp: now,
        actorId: actor.id,
        actorName: actor.name,
        actorRole: resolveRbacRoleKey(actor),
        action: 'restore_snapshot',
        targetRole: 'ALL_ROLES',
        reason: `Restored RBAC snapshot '${snap.label}' (v${snap.version})`,
        addedPermissions: [],
        removedPermissions: [],
        policyVersion: policy.version,
      });

      appendAuditLog({
        schoolId: null,
        actor,
        action: 'rbac_snapshot_restored',
        entityType: 'rbac_snapshot',
        entityId: snapshotId,
        detail: `Restored RBAC permission snapshot '${snap.label}' -> policy v${policy.version}.`,
      });

      saveDb(db);
      res.json({ ok: true, policyVersion: policy.version, policy });
    },
  );

  /** Effective Access Preview Simulator (preview unsaved draft permissions before saving!) */
  app.post(
    '/api/rbac/preview',
    requireAuth,
    requirePermission('rbac.view'),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const body = req.body as { roleKey?: string; draftPermissions?: string[] };
      const roleKey = String(body.roleKey || 'coo').trim();
      const draftPermissions = Array.isArray(body.draftPermissions)
        ? body.draftPermissions
        : policy.rolePermissions[roleKey] || [];

      const preview = buildEffectiveAccessPreview({
        roleKey,
        draftPermissions,
        policyVersion: policy.version,
        customRoles: policy.customRoles,
      });

      res.json({ preview });
    },
  );
}
