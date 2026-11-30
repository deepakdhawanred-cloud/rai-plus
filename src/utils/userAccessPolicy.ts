import type {
  UserAccount,
  UserAccountStatus,
  UserManagementRolePermissions,
  UserRole,
} from '../types';
import { isRaiPlusCoo } from './subscriptionEntitlements.ts';

export const ALL_MANAGED_ROLES: UserRole[] = [
  'super_admin',
  'school_admin',
  'principal',
  'coordinator',
  'teacher',
  'accountant',
  'transport_incharge',
  'counsellor',
  'counselling_manager',
  'clinical_psychologist',
  'slp',
  'audiologist',
  'special_educator',
  'parent',
  'student',
];

export const ROLE_HIERARCHY_RANK: Record<UserRole, number> = {
  super_admin: 100,
  principal: 75,
  school_admin: 70,
  coordinator: 55,
  counselling_manager: 50,
  accountant: 45,
  transport_incharge: 45,
  counsellor: 45,
  clinical_psychologist: 40,
  slp: 40,
  audiologist: 40,
  special_educator: 40,
  teacher: 35,
  ssb_admin: 35,
  career_admin: 35,
  parent: 15,
  student: 10,
  ssb_student: 10,
  career_user: 10,
  independent_student: 10,
  counselling_client: 10,
};

export function getEffectiveUserStatus(user?: Pick<UserAccount, 'accountStatus'> | null): UserAccountStatus {
  if (!user?.accountStatus) return 'Active';
  if (user.accountStatus === 'Inactive' || user.accountStatus === 'Suspended') {
    return user.accountStatus;
  }
  return 'Active';
}

export function isCooActor(user?: Pick<UserAccount, 'role' | 'designation' | 'isPlatformCoo'> | null): boolean {
  if (!user) return false;
  if (isRaiPlusCoo(user)) return true;
  if (
    (user.role === 'school_admin' || user.role === 'super_admin') &&
    /\bcoo\b|chief operating officer|group director/i.test(user.designation || '')
  ) {
    return true;
  }
  return false;
}

export function isGlobalSuperAdmin(user?: Pick<UserAccount, 'role' | 'isPlatformCoo' | 'authorizedSchoolIds'> | null): boolean {
  if (!user || user.role !== 'super_admin') return false;
  // A Super Admin with restricted authorizedSchoolIds is org-scoped (e.g., COO / Group Director)
  if (Array.isArray(user.authorizedSchoolIds) && user.authorizedSchoolIds.length > 0 && !user.isPlatformCoo) {
    return false;
  }
  return true;
}

export const DEFAULT_ROLE_USER_PERMISSIONS: Record<string, UserManagementRolePermissions> = {
  super_admin: {
    role: 'super_admin',
    canCreateUsers: true,
    canViewLoginIds: true,
    canActivateDeactivate: true,
    canSuspendUsers: true,
    canResetPasswords: true,
    canEditUsers: true,
    canReassignRoles: true,
    canViewLoginHistory: true,
    canRevokeSessions: true,
    allowedTargetRoles: [...ALL_MANAGED_ROLES],
  },
  principal: {
    role: 'principal',
    canCreateUsers: true,
    canViewLoginIds: true,
    canActivateDeactivate: true,
    canSuspendUsers: false,
    canResetPasswords: true,
    canEditUsers: true,
    canReassignRoles: true,
    canViewLoginHistory: true,
    canRevokeSessions: true,
    allowedTargetRoles: [
      'coordinator',
      'teacher',
      'accountant',
      'transport_incharge',
      'counsellor',
      'clinical_psychologist',
      'slp',
      'audiologist',
      'special_educator',
      'parent',
      'student',
    ],
  },
  school_admin: {
    role: 'school_admin',
    canCreateUsers: true,
    canViewLoginIds: true,
    canActivateDeactivate: true,
    canSuspendUsers: true,
    canResetPasswords: true,
    canEditUsers: true,
    canReassignRoles: true,
    canViewLoginHistory: true,
    canRevokeSessions: true,
    allowedTargetRoles: [
      'principal',
      'coordinator',
      'teacher',
      'accountant',
      'transport_incharge',
      'counsellor',
      'parent',
      'student',
    ],
  },
  coordinator: {
    role: 'coordinator',
    canCreateUsers: false,
    canViewLoginIds: false,
    canActivateDeactivate: false,
    canSuspendUsers: false,
    canResetPasswords: false,
    canEditUsers: false,
    canReassignRoles: false,
    canViewLoginHistory: false,
    canRevokeSessions: false,
    allowedTargetRoles: ['teacher', 'parent', 'student'],
  },
  accountant: {
    role: 'accountant',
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
  },
  transport_incharge: {
    role: 'transport_incharge',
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
  },
};

export function resolveUserManagementPermissions(
  actor: UserAccount,
  configuredMap?: Record<string, UserManagementRolePermissions> | null,
): UserManagementRolePermissions {
  if (actor.role === 'super_admin') {
    return { ...DEFAULT_ROLE_USER_PERMISSIONS.super_admin };
  }
  const configured = configuredMap?.[actor.role];
  const fallback = DEFAULT_ROLE_USER_PERMISSIONS[actor.role] || {
    role: actor.role,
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
  const merged: UserManagementRolePermissions = configured
    ? { ...fallback, ...configured, role: actor.role }
    : { ...fallback };

  // Hard anti-escalation floor: non-super-admins can NEVER target super_admin
  const actorRank = ROLE_HIERARCHY_RANK[actor.role] ?? 0;
  merged.allowedTargetRoles = (merged.allowedTargetRoles || []).filter((r) => {
    if (r === 'super_admin') return false;
    // Principals can never manage COO or other principals
    if (actor.role === 'principal' && (r === 'principal' || r === 'school_admin')) return false;
    // Nobody can grant a role strictly higher than their own (except school_admin COO managing principal within org)
    if (isCooActor(actor) && r === 'principal') return true;
    return (ROLE_HIERARCHY_RANK[r] ?? 0) < actorRank;
  });

  return merged;
}

export function canActorAccessUserManagement(
  actor: UserAccount,
  configuredMap?: Record<string, UserManagementRolePermissions> | null,
): boolean {
  const perms = resolveUserManagementPermissions(actor, configuredMap);
  return (
    perms.canCreateUsers ||
    perms.canViewLoginIds ||
    perms.canActivateDeactivate ||
    perms.canSuspendUsers ||
    perms.canResetPasswords ||
    perms.canEditUsers ||
    perms.canViewLoginHistory ||
    perms.canRevokeSessions
  );
}

/**
 * Returns the list of schoolIds the actor is permitted to manage, or `null` for global Super Admin / Platform COO.
 */
export function getAuthorizedSchoolScope(actor: UserAccount): string[] | null {
  if (actor.role === 'super_admin' && (!actor.authorizedSchoolIds || actor.authorizedSchoolIds.length === 0)) {
    return null; // Global access across all schools
  }
  if (Array.isArray(actor.authorizedSchoolIds) && actor.authorizedSchoolIds.length > 0) {
    return [...actor.authorizedSchoolIds];
  }
  return actor.schoolId ? [actor.schoolId] : [];
}

export function canActorAccessSchool(actor: UserAccount, targetSchoolId: string | null | undefined): boolean {
  const scope = getAuthorizedSchoolScope(actor);
  if (scope === null) return true;
  if (!targetSchoolId) return false;
  return scope.includes(targetSchoolId);
}

export function canActorManageTargetUser(params: {
  actor: UserAccount;
  target: UserAccount;
  action: 'view' | 'edit' | 'status' | 'suspend' | 'reset_password' | 'reassign_role' | 'revoke_sessions' | 'login_history';
  newRole?: UserRole;
  configuredMap?: Record<string, UserManagementRolePermissions> | null;
}): { allowed: boolean; reason?: string } {
  const { actor, target, action, newRole, configuredMap } = params;
  const perms = resolveUserManagementPermissions(actor, configuredMap);

  // Tenant boundary check first (zero cross-school leakage)
  if (!canActorAccessSchool(actor, target.schoolId)) {
    return { allowed: false, reason: 'Cross-school access denied: user belongs to another school tenant.' };
  }

  // Nobody can deactivate/suspend themselves or escalate their own role
  if (actor.id === target.id && (action === 'status' || action === 'suspend' || action === 'reassign_role')) {
    return { allowed: false, reason: 'You cannot deactivate, suspend, or change your own role.' };
  }

  // Non-super-admin cannot modify Super Admin or COO accounts
  if (actor.role !== 'super_admin') {
    if (target.role === 'super_admin' || isRaiPlusCoo(target)) {
      return { allowed: false, reason: 'Only Super Admin can modify Super Admin or COO accounts.' };
    }
    if (actor.role === 'principal' && (target.role === 'principal' || isCooActor(target))) {
      return { allowed: false, reason: 'Principals cannot modify Principal, COO, or Super Admin accounts.' };
    }
  }

  // Action-specific permission checks
  if (action === 'view' && !perms.canViewLoginIds && !perms.canEditUsers && !perms.canCreateUsers) {
    return { allowed: false, reason: 'Your role does not have permission to view user accounts.' };
  }
  if (action === 'edit' && !perms.canEditUsers) {
    return { allowed: false, reason: 'Your role does not have permission to edit user accounts.' };
  }
  if (action === 'status' && !perms.canActivateDeactivate) {
    return { allowed: false, reason: 'Your role does not have permission to activate or deactivate accounts.' };
  }
  if (action === 'suspend' && !perms.canSuspendUsers) {
    return { allowed: false, reason: 'Your role does not have permission to suspend accounts.' };
  }
  if (action === 'reset_password' && !perms.canResetPasswords) {
    return { allowed: false, reason: 'Your role does not have permission to reset passwords.' };
  }
  if (action === 'revoke_sessions' && !perms.canRevokeSessions) {
    return { allowed: false, reason: 'Your role does not have permission to revoke active sessions.' };
  }
  if (action === 'login_history' && !perms.canViewLoginHistory) {
    return { allowed: false, reason: 'Your role does not have permission to view login history.' };
  }
  if (action === 'reassign_role') {
    if (!perms.canReassignRoles) {
      return { allowed: false, reason: 'Your role does not have permission to reassign roles.' };
    }
    if (!newRole || !perms.allowedTargetRoles.includes(newRole)) {
      return { allowed: false, reason: `You are not authorized to assign the role "${newRole}".` };
    }
  }

  return { allowed: true };
}

export function canActorCreateRoleInSchool(params: {
  actor: UserAccount;
  targetRole: UserRole;
  targetSchoolId: string | null;
  configuredMap?: Record<string, UserManagementRolePermissions> | null;
}): { allowed: boolean; reason?: string } {
  const { actor, targetRole, targetSchoolId, configuredMap } = params;
  const perms = resolveUserManagementPermissions(actor, configuredMap);

  if (!perms.canCreateUsers) {
    return { allowed: false, reason: 'Your role does not have permission to create user accounts.' };
  }
  if (!perms.allowedTargetRoles.includes(targetRole)) {
    return { allowed: false, reason: `Your role is not authorized to create "${targetRole}" accounts.` };
  }
  if (targetRole !== 'super_admin' && !canActorAccessSchool(actor, targetSchoolId)) {
    return { allowed: false, reason: 'You can only create users within your authorized school scope.' };
  }
  if (targetRole === 'super_admin' && actor.role !== 'super_admin') {
    return { allowed: false, reason: 'Only Super Admin can create Super Admin or COO accounts.' };
  }
  return { allowed: true };
}
