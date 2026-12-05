import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEffectiveAccessPreview,
  canUserAccessWorkspaceTab,
  createInitialRbacGovernanceState,
  hasRbacPermission,
  resolveRbacRoleKey,
} from '../src/utils/rbacPermissionEngine.ts';
import type { WorkspaceTab } from '../src/types/workspace.ts';

test('COO profile resolves to dedicated coo RBAC role and is strictly blocked from Admission Strategy, School Fees & Academic Reset', () => {
  const policy = createInitialRbacGovernanceState();
  const cooUser = {
    role: 'super_admin' as const,
    isPlatformCoo: true,
    designation: 'Chief Operating Officer (COO) · Rai Plus',
  };

  assert.equal(resolveRbacRoleKey(cooUser), 'coo');

  // STRICTLY BLOCKED for COO
  assert.equal(hasRbacPermission(cooUser, 'admission_strategy.view', policy), false);
  assert.equal(hasRbacPermission(cooUser, 'fees.view', policy), false);
  assert.equal(hasRbacPermission(cooUser, 'academic_reset.view', policy), false);
  assert.equal(hasRbacPermission(cooUser, 'exams.finalize', policy), false);
  assert.equal(canUserAccessWorkspaceTab(cooUser, 'ai_admission_strategist', null, policy), false);
  assert.equal(canUserAccessWorkspaceTab(cooUser, 'finance', null, policy), false);
  assert.equal(canUserAccessWorkspaceTab(cooUser, 'staff_management_os', null, policy), false);
  assert.equal(canUserAccessWorkspaceTab(cooUser, 'academic_reset', null, policy), false);

  // LEGITIMATELY AUTHORIZED for COO
  assert.equal(hasRbacPermission(cooUser, 'platform.plan_allotment', policy), true);
  assert.equal(hasRbacPermission(cooUser, 'platform.pricing', policy), true);
  assert.equal(hasRbacPermission(cooUser, 'platform.payment_config', policy), true);
  assert.equal(hasRbacPermission(cooUser, 'platform.finance', policy), true);
  assert.equal(canUserAccessWorkspaceTab(cooUser, 'feature_allotment', null, policy), true);
  assert.equal(canUserAccessWorkspaceTab(cooUser, 'website_studio', null, policy), true);
  assert.equal(canUserAccessWorkspaceTab(cooUser, 'payment_config', null, policy), true);
});

test('Role-by-role security matrix enforces Principal Reset, Teacher non-finalization, Accountant clinical block & Coordinator fee block', () => {
  const policy = createInitialRbacGovernanceState();

  const principal = { role: 'principal' as const };
  assert.equal(hasRbacPermission(principal, 'academic_reset.view', policy), true);
  assert.equal(hasRbacPermission(principal, 'academic_reset.archive', policy), true);
  assert.equal(hasRbacPermission(principal, 'academic_reset.clear', policy), true);
  assert.equal(hasRbacPermission(principal, 'academic_reset.reopen', policy), true);
  assert.equal(hasRbacPermission(principal, 'academic_reset.permanent_delete', policy), false);

  const superAdmin = { role: 'super_admin' as const, isPlatformCoo: false };
  assert.equal(hasRbacPermission(superAdmin, 'academic_reset.restore', policy), true);
  assert.equal(hasRbacPermission(superAdmin, 'academic_reset.permanent_delete', policy), true);
  assert.equal(hasRbacPermission(superAdmin, 'rbac.configure', policy), true);

  const teacher = { role: 'teacher' as const };
  assert.equal(hasRbacPermission(teacher, 'exams.edit', policy), true);
  assert.equal(hasRbacPermission(teacher, 'exams.finalize', policy), false);
  assert.equal(hasRbacPermission(teacher, 'academic_reset.clear', policy), false);
  assert.equal(hasRbacPermission(teacher, 'academic_reset.reopen', policy), false);
  assert.equal(hasRbacPermission(teacher, 'fees.view', policy), false);

  const accountant = { role: 'accountant' as const };
  assert.equal(hasRbacPermission(accountant, 'fees.view', policy), true);
  assert.equal(hasRbacPermission(accountant, 'fees.collect', policy), true);
  assert.equal(hasRbacPermission(accountant, 'clinical.view', policy), false);
  assert.equal(hasRbacPermission(accountant, 'dmit.view', policy), false);
  assert.equal(hasRbacPermission(accountant, 'admission_strategy.view', policy), false);
  assert.equal(hasRbacPermission(accountant, 'academic_reset.view', policy), false);

  const coordinator = { role: 'coordinator' as const };
  assert.equal(hasRbacPermission(coordinator, 'academics.view', policy), true);
  assert.equal(hasRbacPermission(coordinator, 'fees.view', policy), false);
  assert.equal(hasRbacPermission(coordinator, 'admission_strategy.view', policy), false);

  const parent = { role: 'parent' as const };
  const student = { role: 'student' as const };
  assert.equal(hasRbacPermission(parent, 'exams.edit', policy), false);
  assert.equal(hasRbacPermission(student, 'exams.edit', policy), false);
  assert.equal(hasRbacPermission(parent, 'clinical.view', policy), false);
  assert.equal(hasRbacPermission(student, 'academic_reset.view', policy), false);
});

test('Default-Deny rule blocks unmapped tabs and Effective Access Preview reflects unsaved draft revocations', () => {
  const policy = createInitialRbacGovernanceState();
  const superAdmin = { role: 'super_admin' as const };

  // Non-negotiable: unmapped tab is denied even for super_admin
  assert.equal(
    canUserAccessWorkspaceTab(superAdmin, 'unregistered_future_module' as WorkspaceTab, null, policy),
    false,
  );

  // Preview COO baseline
  const cooPreview = buildEffectiveAccessPreview({
    roleKey: 'coo',
    draftPermissions: policy.rolePermissions.coo,
    policyVersion: policy.version,
  });
  assert.ok(cooPreview.blockedTabs.some((t) => t.tab === 'ai_admission_strategist'));
  assert.ok(cooPreview.blockedTabs.some((t) => t.tab === 'finance'));
  assert.ok(cooPreview.blockedApiRoutes.includes('/api/admission-strategist'));
  assert.ok(cooPreview.blockedApiRoutes.includes('/api/finance'));

  // Simulate revoking fees.view from accountant in real time
  policy.rolePermissions.accountant = policy.rolePermissions.accountant.filter((p) => p !== 'fees.view');
  const accountant = { role: 'accountant' as const };
  assert.equal(hasRbacPermission(accountant, 'fees.view', policy), false);
  assert.equal(canUserAccessWorkspaceTab(accountant, 'finance', null, policy), false);
});
