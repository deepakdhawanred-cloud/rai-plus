// ============================================================================
// Rai Plus — Centralized Granular Role-Based Access Control (RBAC) Engine
//
// NON-NEGOTIABLE SECURITY GUARANTEES:
// 1. Default-Deny: Any WorkspaceTab or API action without an explicit RBAC
//    permission mapping is denied by default.
// 2. Platform COO (`coo`) is a distinct, audited RBAC profile separated from
//    `super_admin` so COO NEVER inherits school-level Admission Strategy,
//    Fee Management, or unrelated school admin tabs unless explicitly granted.
// 3. Frontend UI and Backend APIs both evaluate permissions from the exact
//    same pure policy functions and versioned policy snapshot.
// ============================================================================

import type { UserAccount, UserRole } from '../types';
import type { WorkspaceTab } from '../types/workspace';

export type RbacRoleKey = UserRole | 'coo' | string;

export type RbacActionType =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'export'
  | 'configure'
  | 'reset';

export interface RbacPermissionDef {
  id: string;
  moduleId: string;
  action: RbacActionType;
  label: string;
  sensitive?: boolean;
}

export interface RbacModuleDef {
  id: string;
  label: string;
  category: 'Core Operations' | 'Academics & Exams' | 'Finance & Admissions' | 'Student Care & DMIT' | 'Platform & Governance';
  tabs: WorkspaceTab[];
  apiPrefixes: string[];
  permissions: RbacPermissionDef[];
}

export interface CustomRbacRole {
  key: string;
  label: string;
  description: string;
  baseRole: RbacRoleKey;
  createdBy: string;
  createdAt: string;
}

export interface RbacPolicySnapshot {
  id: string;
  version: number;
  label: string;
  savedBy: string;
  savedAt: string;
  rolePermissions: Record<string, string[]>;
  customRoles: CustomRbacRole[];
}

export interface RbacChangeAuditEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: 'update_role_permissions' | 'create_custom_role' | 'clone_role' | 'restore_snapshot';
  targetRole: string;
  reason: string;
  addedPermissions: string[];
  removedPermissions: string[];
  policyVersion: number;
}

export interface RbacGovernanceState {
  version: number;
  updatedAt: string;
  updatedBy: string;
  rolePermissions: Record<string, string[]>;
  customRoles: CustomRbacRole[];
  snapshots: RbacPolicySnapshot[];
  auditLog: RbacChangeAuditEntry[];
}

export interface EffectiveAccessPreviewReport {
  roleKey: string;
  roleLabel: string;
  effectivePermissions: string[];
  visibleTabs: Array<{ tab: WorkspaceTab; moduleLabel: string }>;
  blockedTabs: Array<{ tab: WorkspaceTab; moduleLabel: string; missingPermission: string }>;
  dashboardWidgets: string[];
  recordVisibilityScope: string;
  enabledOperations: string[];
  authorizedApiRoutes: string[];
  blockedApiRoutes: string[];
  policyVersion: number;
}

export const BUILTIN_ROLE_METADATA: Array<{
  key: RbacRoleKey;
  label: string;
  scopeSummary: string;
}> = [
  { key: 'super_admin', label: 'Super Admin', scopeSummary: 'Global platform governance, RBAC security, school plan allotment & backup restoration.' },
  { key: 'coo', label: 'COO (Rai Plus)', scopeSummary: 'Platform operations: plan pricing, UPI verification, website studio, user governance & counselling hub. Strictly blocked from school-level Admission Strategy & Fee Management.' },
  { key: 'school_admin', label: 'School Admin', scopeSummary: 'Assigned school(s) full institutional ERP operations, admissions, fees, staff & academics.' },
  { key: 'principal', label: 'Principal', scopeSummary: 'School academic & operational leadership, examinations, Marks Master, report approvals & Principal Academic Data Reset.' },
  { key: 'coordinator', label: 'Academic Coordinator', scopeSummary: 'Assigned school academics, attendance, timetable, seating, notebook checks & marks verification (no school fee/treasury or admission strategy).' },
  { key: 'teacher', label: 'Teacher', scopeSummary: 'Assigned classes & subjects only: attendance, marks entry (draft/submit), notebooks, timetable & own payslip.' },
  { key: 'accountant', label: 'Accountant', scopeSummary: 'Assigned school fee collection, treasury (cash+bank), payroll & inventory (no confidential clinical/counselling or academic reset).' },
  { key: 'counsellor', label: 'Counsellor', scopeSummary: 'Student wellbeing, DMIT, Career Intelligence, psychometric assessments & admissions counselling.' },
  { key: 'transport_incharge', label: 'Transport Incharge', scopeSummary: 'Bus routes, live GPS, campus gate passes, visitor logs & own payslip.' },
  { key: 'parent', label: 'Parent', scopeSummary: 'Linked children only: attendance, published report cards, fee receipts, bus GPS & early-exit gate passes.' },
  { key: 'student', label: 'Student', scopeSummary: 'Own profile only: published marks, Learn & Play Studio, study games, pre-board plan & calendar.' },
  { key: 'clinical_psychologist', label: 'Clinical Psychologist', scopeSummary: 'Assigned school Clinical & Care 360°, DMIT, developmental remedials & student profiles.' },
  { key: 'slp', label: 'Speech-Language Pathologist', scopeSummary: 'Clinical & Care 360°, developmental remedials & student profiles.' },
  { key: 'audiologist', label: 'Audiologist', scopeSummary: 'Clinical & Care 360° & student profiles.' },
  { key: 'special_educator', label: 'Special Educator', scopeSummary: 'Clinical & Care 360°, developmental remedials, attendance & student profiles.' },
  { key: 'counselling_manager', label: 'Counselling Manager', scopeSummary: 'Counselling & Student Hub administration and DMIT Report Studio.' },
];

export const RBAC_MODULES: RbacModuleDef[] = [
  {
    id: 'dashboard',
    label: 'Main Dashboard & Control Room',
    category: 'Core Operations',
    tabs: ['overview', 'today_workspace', 'control_room', 'alerts', 'ai_school_intelligence'],
    apiPrefixes: ['/api/workspace', '/api/control-room'],
    permissions: [
      { id: 'dashboard.view', moduleId: 'dashboard', action: 'view', label: 'View Dashboard Overview' },
      { id: 'dashboard.control_room', moduleId: 'dashboard', action: 'view', label: 'View Live Control Room' },
      { id: 'dashboard.ai_intelligence', moduleId: 'dashboard', action: 'view', label: 'View AI School Intelligence' },
      { id: 'dashboard.alerts', moduleId: 'dashboard', action: 'view', label: 'View Alerts Center' },
    ],
  },
  {
    id: 'admission',
    label: 'Admission Management & CRM',
    category: 'Finance & Admissions',
    tabs: ['admissions', 'student_onboarding', 'families'],
    apiPrefixes: ['/api/admissions', '/api/onboarding', '/api/families'],
    permissions: [
      { id: 'admission.view', moduleId: 'admission', action: 'view', label: 'View Admissions & CRM' },
      { id: 'admission.create', moduleId: 'admission', action: 'create', label: 'Create Admission Leads' },
      { id: 'admission.edit', moduleId: 'admission', action: 'edit', label: 'Edit Admission Records' },
      { id: 'admission.delete', moduleId: 'admission', action: 'delete', label: 'Delete Admission Leads', sensitive: true },
      { id: 'admission.approve', moduleId: 'admission', action: 'approve', label: 'Approve Admissions' },
      { id: 'admission.export', moduleId: 'admission', action: 'export', label: 'Export Admission Reports' },
    ],
  },
  {
    id: 'admission_strategy',
    label: 'AI Admission Strategist',
    category: 'Finance & Admissions',
    tabs: ['ai_admission_strategist'],
    apiPrefixes: ['/api/admission-strategist'],
    permissions: [
      { id: 'admission_strategy.view', moduleId: 'admission_strategy', action: 'view', label: 'View Admission Strategist' },
      { id: 'admission_strategy.edit', moduleId: 'admission_strategy', action: 'edit', label: 'Edit Targets & Plans' },
      { id: 'admission_strategy.approve', moduleId: 'admission_strategy', action: 'approve', label: 'Approve Strategy Plans' },
      { id: 'admission_strategy.export', moduleId: 'admission_strategy', action: 'export', label: 'Export Strategy Forecasts' },
    ],
  },
  {
    id: 'fees',
    label: 'Fee Management & Treasury',
    category: 'Finance & Admissions',
    tabs: ['finance', 'operations'],
    apiPrefixes: ['/api/finance', '/api/fees', '/api/fee-commitments'],
    permissions: [
      { id: 'fees.view', moduleId: 'fees', action: 'view', label: 'View Fees & School Treasury' },
      { id: 'fees.collect', moduleId: 'fees', action: 'create', label: 'Collect Fee Payments' },
      { id: 'fees.edit', moduleId: 'fees', action: 'edit', label: 'Edit Fee Structure / Ledger' },
      { id: 'fees.refund', moduleId: 'fees', action: 'delete', label: 'Process Fee Refunds', sensitive: true },
      { id: 'fees.approve', moduleId: 'fees', action: 'approve', label: 'Approve Fee Concessions / Ledger' },
      { id: 'fees.export', moduleId: 'fees', action: 'export', label: 'Export Financial Ledgers' },
    ],
  },
  {
    id: 'payroll',
    label: 'Staff Attendance & Payroll',
    category: 'Finance & Admissions',
    tabs: ['staff_payroll', 'staff_management_os', 'productivity'],
    apiPrefixes: ['/api/staff-payroll', '/api/staff-os'],
    permissions: [
      { id: 'payroll.view_self', moduleId: 'payroll', action: 'view', label: 'View Own Payslip & Attendance' },
      { id: 'payroll.view', moduleId: 'payroll', action: 'view', label: 'View All Staff Payroll & HR' },
      { id: 'payroll.edit', moduleId: 'payroll', action: 'edit', label: 'Edit Staff Salary & HR Records', sensitive: true },
      { id: 'payroll.approve', moduleId: 'payroll', action: 'approve', label: 'Approve Payroll & Promotions', sensitive: true },
      { id: 'payroll.export', moduleId: 'payroll', action: 'export', label: 'Export Salary Registers' },
    ],
  },
  {
    id: 'academics',
    label: 'Academic Management & Curriculum',
    category: 'Academics & Exams',
    tabs: [
      'academics',
      'academic_calendar',
      'notebook',
      'board_preboard_plan',
      'class_management',
      'seating_plan',
      'assessments',
      'games',
      'cognitive_profile',
      'thinking',
      'psychometric',
      'computer_skills',
      'scholarship_series',
      'study_iq_admin',
    ],
    apiPrefixes: ['/api/academics', '/api/academic-calendar', '/api/learning-portal'],
    permissions: [
      { id: 'academics.view', moduleId: 'academics', action: 'view', label: 'View Academics & Class Hub' },
      { id: 'academics.edit', moduleId: 'academics', action: 'edit', label: 'Edit Lessons, Notebooks & Classes' },
      { id: 'academics.approve', moduleId: 'academics', action: 'approve', label: 'Approve Academic Plans' },
      { id: 'academics.export', moduleId: 'academics', action: 'export', label: 'Export Academic Analytics' },
    ],
  },
  {
    id: 'exams',
    label: 'Marks Master & Examinations',
    category: 'Academics & Exams',
    tabs: ['marks_report_card'],
    apiPrefixes: ['/api/marks-master', '/api/marks'],
    permissions: [
      { id: 'exams.view', moduleId: 'exams', action: 'view', label: 'View Marks & Report Cards' },
      { id: 'exams.create', moduleId: 'exams', action: 'create', label: 'Create Assessments & Enter Marks' },
      { id: 'exams.edit', moduleId: 'exams', action: 'edit', label: 'Edit Draft / Submitted Marks' },
      { id: 'exams.finalize', moduleId: 'exams', action: 'approve', label: 'Approve & Publish Report Cards', sensitive: true },
      { id: 'exams.reopen', moduleId: 'exams', action: 'reset', label: 'Reopen Finalized Marks Sheets', sensitive: true },
      { id: 'exams.export', moduleId: 'exams', action: 'export', label: 'Export Marksheets & Report Cards' },
    ],
  },
  {
    id: 'academic_reset',
    label: 'Academic Data Reset & Reopening',
    category: 'Academics & Exams',
    tabs: ['academic_reset'],
    apiPrefixes: ['/api/academic-reset'],
    permissions: [
      { id: 'academic_reset.view', moduleId: 'academic_reset', action: 'view', label: 'View Academic Reset Console' },
      { id: 'academic_reset.archive', moduleId: 'academic_reset', action: 'reset', label: 'Archive & Reopen Assessments', sensitive: true },
      { id: 'academic_reset.clear', moduleId: 'academic_reset', action: 'delete', label: 'Clear Entries After Backup', sensitive: true },
      { id: 'academic_reset.reopen', moduleId: 'academic_reset', action: 'edit', label: 'Reopen Without Clearing Marks', sensitive: true },
      { id: 'academic_reset.restore', moduleId: 'academic_reset', action: 'approve', label: 'Restore From Backup Snapshot', sensitive: true },
      { id: 'academic_reset.permanent_delete', moduleId: 'academic_reset', action: 'delete', label: 'Permanently Delete Backups', sensitive: true },
    ],
  },
  {
    id: 'ecertificates',
    label: 'Digital E-Certificate Studio',
    category: 'Academics & Exams',
    tabs: ['ecertificate_studio'],
    apiPrefixes: ['/api/ecertificates'],
    permissions: [
      { id: 'ecertificates.view', moduleId: 'ecertificates', action: 'view', label: 'View E-Certificates & My Certificates' },
      { id: 'ecertificates.create', moduleId: 'ecertificates', action: 'create', label: 'Create Individual & Draft Certificates' },
      { id: 'ecertificates.bulk', moduleId: 'ecertificates', action: 'create', label: 'Bulk Generate Class / Event Certificates' },
      { id: 'ecertificates.approve', moduleId: 'ecertificates', action: 'approve', label: 'Approve & Issue Official Certificates', sensitive: true },
      { id: 'ecertificates.revoke', moduleId: 'ecertificates', action: 'delete', label: 'Revoke & Reissue Certificates', sensitive: true },
      { id: 'ecertificates.templates', moduleId: 'ecertificates', action: 'edit', label: 'Customize & Save Certificate Templates' },
      { id: 'ecertificates.branding', moduleId: 'ecertificates', action: 'configure', label: 'Manage School Branding & Signatories', sensitive: true },
      { id: 'ecertificates.export', moduleId: 'ecertificates', action: 'export', label: 'Export PDF, PNG, WhatsApp Status & ZIP' },
    ],
  },
  {
    id: 'students',
    label: 'Student Management & Attendance',
    category: 'Core Operations',
    tabs: ['students', 'attendance_heatmap', 'timetable_leave', 'id_cards'],
    apiPrefixes: ['/api/students', '/api/attendance', '/api/timetable', '/api/id-cards'],
    permissions: [
      { id: 'students.view', moduleId: 'students', action: 'view', label: 'View Student Profiles & Attendance' },
      { id: 'students.edit', moduleId: 'students', action: 'edit', label: 'Edit Student Records & Attendance' },
      { id: 'students.approve', moduleId: 'students', action: 'approve', label: 'Approve Transfers, Leaves & ID Cards' },
      { id: 'students.export', moduleId: 'students', action: 'export', label: 'Export Student Registers' },
    ],
  },
  {
    id: 'transport',
    label: 'Transport, GPS & Campus Gate',
    category: 'Core Operations',
    tabs: ['transport', 'campus_gate', 'inventory_assets'],
    apiPrefixes: ['/api/transport', '/api/campus-gate', '/api/inventory'],
    permissions: [
      { id: 'transport.view', moduleId: 'transport', action: 'view', label: 'View Bus GPS & Gate Passes' },
      { id: 'transport.edit', moduleId: 'transport', action: 'edit', label: 'Manage Routes, Gate & Inventory' },
      { id: 'transport.approve', moduleId: 'transport', action: 'approve', label: 'Approve Gate Passes & Assets' },
    ],
  },
  {
    id: 'counselling_clinical',
    label: 'Clinical Care, Counselling & DMIT',
    category: 'Student Care & DMIT',
    tabs: ['clinical_care', 'remedials', 'career', 'dmit_studio', 'counselling_hub_admin'],
    apiPrefixes: ['/api/clinical', '/api/dmit', '/api/career-intelligence', '/api/counselling-hub'],
    permissions: [
      { id: 'counselling.view', moduleId: 'counselling_clinical', action: 'view', label: 'View Counselling & Career Guidance' },
      { id: 'clinical.view', moduleId: 'counselling_clinical', action: 'view', label: 'View Confidential Clinical & Therapy Records', sensitive: true },
      { id: 'clinical.edit', moduleId: 'counselling_clinical', action: 'edit', label: 'Edit Clinical & Remedial Plans', sensitive: true },
      { id: 'dmit.view', moduleId: 'counselling_clinical', action: 'view', label: 'View DMIT & Biometric Reports' },
      { id: 'dmit.edit', moduleId: 'counselling_clinical', action: 'edit', label: 'Capture Biometrics & Verify DMIT' },
      { id: 'counselling_hub.manage', moduleId: 'counselling_clinical', action: 'configure', label: 'Manage Counselling & Student Hub' },
    ],
  },
  {
    id: 'platform_ops',
    label: 'Platform Operations, Website & Payments',
    category: 'Platform & Governance',
    tabs: ['feature_allotment', 'website_studio', 'flagship_products', 'payment_config'],
    apiPrefixes: ['/api/platform', '/api/website-builder', '/api/payments', '/api/flagship-products'],
    permissions: [
      { id: 'platform.plan_allotment', moduleId: 'platform_ops', action: 'configure', label: 'Manage School Plan & Feature Allotment', sensitive: true },
      { id: 'platform.pricing', moduleId: 'platform_ops', action: 'configure', label: 'Configure Global Plan Pricing (COO)', sensitive: true },
      { id: 'platform.products_cms', moduleId: 'platform_ops', action: 'edit', label: 'Manage Flagship Products & SSB CMS' },
      { id: 'platform.website_cms', moduleId: 'platform_ops', action: 'edit', label: 'Manage Public / School Website Studio' },
      { id: 'platform.payment_config', moduleId: 'platform_ops', action: 'configure', label: 'Configure Payment Setup & Verify UPI', sensitive: true },
      { id: 'platform.finance', moduleId: 'platform_ops', action: 'view', label: 'View Rai Plus Platform Income & Expense' },
    ],
  },
  {
    id: 'security_rbac',
    label: 'Security, Users & RBAC Governance',
    category: 'Platform & Governance',
    tabs: ['user_management', 'rbac_security'],
    apiPrefixes: ['/api/user-management', '/api/rbac'],
    permissions: [
      { id: 'users.view', moduleId: 'security_rbac', action: 'view', label: 'View User Accounts & Login History' },
      { id: 'users.create', moduleId: 'security_rbac', action: 'create', label: 'Create & Manage User Accounts', sensitive: true },
      { id: 'users.edit', moduleId: 'security_rbac', action: 'edit', label: 'Edit / Suspend / Reset Passwords', sensitive: true },
      { id: 'rbac.view', moduleId: 'security_rbac', action: 'view', label: 'View Security & RBAC Matrix' },
      { id: 'rbac.configure', moduleId: 'security_rbac', action: 'configure', label: 'Configure Role Permissions & Custom Roles', sensitive: true },
      { id: 'rbac.restore', moduleId: 'security_rbac', action: 'reset', label: 'Restore Permission Snapshots', sensitive: true },
    ],
  },
];

export const ALL_PERMISSION_IDS: string[] = RBAC_MODULES.flatMap((m) => m.permissions.map((p) => p.id));

/**
 * Default-Deny Tab-to-Permission Mapping.
 * Every WorkspaceTab MUST declare its required permission(s) here before it can appear to any user.
 */
export const TAB_REQUIRED_PERMISSION: Record<WorkspaceTab, string> = {
  feature_allotment: 'platform.plan_allotment',
  website_studio: 'platform.website_cms',
  user_management: 'users.view',
  rbac_security: 'rbac.view',
  flagship_products: 'platform.products_cms',
  study_iq_admin: 'academics.approve',
  counselling_hub_admin: 'counselling_hub.manage',
  payment_config: 'platform.payment_config',
  overview: 'dashboard.view',
  today_workspace: 'dashboard.view',
  control_room: 'dashboard.control_room',
  ai_school_intelligence: 'dashboard.ai_intelligence',
  alerts: 'dashboard.alerts',
  academic_calendar: 'academics.view',
  learning_portal: 'academics.view',
  interactive_learning: 'academics.view',
  academic_resources: 'academics.view',
  academics: 'academics.view',
  events: 'academics.view',
  notebook: 'academics.edit',
  class_management: 'academics.edit',
  seating_plan: 'academics.edit',
  board_preboard_plan: 'academics.view',
  assessments: 'academics.view',
  games: 'academics.view',
  cognitive_profile: 'academics.view',
  thinking: 'academics.view',
  psychometric: 'counselling.view',
  computer_skills: 'academics.view',
  scholarship_series: 'academics.view',
  marks_report_card: 'exams.view',
  academic_reset: 'academic_reset.view',
  ecertificate_studio: 'ecertificates.view',
  students: 'students.view',
  attendance_heatmap: 'students.view',
  timetable_leave: 'students.view',
  id_cards: 'students.edit',
  finance: 'fees.view',
  operations: 'fees.view',
  admissions: 'admission.view',
  families: 'admission.view',
  student_onboarding: 'admission.view',
  ai_admission_strategist: 'admission_strategy.view',
  staff_payroll: 'payroll.view_self',
  staff_management_os: 'payroll.view',
  productivity: 'payroll.view',
  transport: 'transport.view',
  campus_gate: 'transport.view',
  inventory_assets: 'transport.edit',
  clinical_care: 'clinical.view',
  remedials: 'counselling.view',
  career: 'counselling.view',
  dmit_studio: 'dmit.view',
};

/**
 * Audited Default Role Permissions Matrix (Single Source of Truth).
 */
export function buildDefaultRolePermissions(): Record<string, string[]> {
  return {
    super_admin: [...ALL_PERMISSION_IDS],

    // COO (Rai Plus): Platform operations ONLY — explicitly NO school-level Admission Strategy,
    // NO school Fee Management, NO school Staff HR, NO Academic Reset, NO school Exams.
    coo: [
      'platform.plan_allotment',
      'platform.pricing',
      'platform.products_cms',
      'platform.website_cms',
      'platform.payment_config',
      'platform.finance',
      'counselling_hub.manage',
      'users.view',
      'users.create',
      'users.edit',
      'rbac.view',
    ],

    school_admin: [
      'dashboard.view',
      'dashboard.control_room',
      'dashboard.ai_intelligence',
      'dashboard.alerts',
      'admission.view',
      'admission.create',
      'admission.edit',
      'admission.approve',
      'admission.export',
      'admission_strategy.view',
      'admission_strategy.edit',
      'admission_strategy.approve',
      'admission_strategy.export',
      'fees.view',
      'fees.collect',
      'fees.edit',
      'fees.approve',
      'fees.export',
      'payroll.view_self',
      'payroll.view',
      'payroll.edit',
      'payroll.approve',
      'payroll.export',
      'academics.view',
      'academics.edit',
      'academics.approve',
      'academics.export',
      'exams.view',
      'exams.create',
      'exams.edit',
      'exams.finalize',
      'exams.reopen',
      'exams.export',
      'academic_reset.view',
      'academic_reset.archive',
      'academic_reset.reopen',
      'ecertificates.view',
      'ecertificates.create',
      'ecertificates.bulk',
      'ecertificates.approve',
      'ecertificates.revoke',
      'ecertificates.templates',
      'ecertificates.branding',
      'ecertificates.export',
      'students.view',
      'students.edit',
      'students.approve',
      'students.export',
      'transport.view',
      'transport.edit',
      'transport.approve',
      'counselling.view',
      'clinical.view',
      'dmit.view',
      'dmit.edit',
      'platform.website_cms',
      'platform.payment_config',
      'users.view',
      'users.create',
      'users.edit',
    ],

    principal: [
      'dashboard.view',
      'dashboard.control_room',
      'dashboard.ai_intelligence',
      'dashboard.alerts',
      'admission.view',
      'admission.create',
      'admission.edit',
      'admission.approve',
      'admission.export',
      'admission_strategy.view',
      'admission_strategy.edit',
      'admission_strategy.approve',
      'admission_strategy.export',
      'fees.view',
      'fees.approve',
      'fees.export',
      'payroll.view_self',
      'payroll.view',
      'payroll.edit',
      'payroll.approve',
      'payroll.export',
      'academics.view',
      'academics.edit',
      'academics.approve',
      'academics.export',
      'exams.view',
      'exams.create',
      'exams.edit',
      'exams.finalize',
      'exams.reopen',
      'exams.export',
      // Principal Academic Data Reset & Reopening powers (Super Admin retains permanent_delete & restore governance)
      'academic_reset.view',
      'academic_reset.archive',
      'academic_reset.clear',
      'academic_reset.reopen',
      'ecertificates.view',
      'ecertificates.create',
      'ecertificates.bulk',
      'ecertificates.approve',
      'ecertificates.revoke',
      'ecertificates.templates',
      'ecertificates.branding',
      'ecertificates.export',
      'students.view',
      'students.edit',
      'students.approve',
      'students.export',
      'transport.view',
      'transport.edit',
      'transport.approve',
      'counselling.view',
      'clinical.view',
      'clinical.edit',
      'dmit.view',
      'dmit.edit',
      'platform.website_cms',
      'platform.payment_config',
      'users.view',
      'users.create',
      'users.edit',
    ],

    // Academic Coordinator: Academic & daily campus operations — NO school Fees/Treasury, NO Admission Strategy, NO Academic Clear
    coordinator: [
      'dashboard.view',
      'dashboard.control_room',
      'dashboard.alerts',
      'payroll.view_self',
      'academics.view',
      'academics.edit',
      'academics.approve',
      'academics.export',
      'exams.view',
      'exams.create',
      'exams.edit',
      'exams.export',
      'ecertificates.view',
      'ecertificates.create',
      'ecertificates.bulk',
      'ecertificates.templates',
      'ecertificates.export',
      'students.view',
      'students.edit',
      'students.export',
      'transport.view',
      'transport.approve',
      'counselling.view',
      'dmit.view',
      'users.view',
    ],

    teacher: [
      'dashboard.view',
      'dashboard.control_room',
      'dashboard.alerts',
      'payroll.view_self',
      'academics.view',
      'academics.edit',
      'exams.view',
      'exams.create',
      'exams.edit',
      'ecertificates.view',
      'ecertificates.create',
      'ecertificates.export',
      'students.view',
      'students.edit',
      'transport.view',
      'counselling.view',
    ],

    // Accountant: Finance, Fees, Payroll & Inventory ONLY — NO Confidential Clinical/Counselling, NO DMIT, NO Academic Reset, NO Admission Strategy
    accountant: [
      'dashboard.view',
      'dashboard.alerts',
      'fees.view',
      'fees.collect',
      'fees.edit',
      'fees.export',
      'payroll.view_self',
      'payroll.view',
      'payroll.edit',
      'payroll.export',
      'transport.view',
      'transport.edit',
      'platform.payment_config',
    ],

    counsellor: [
      'dashboard.view',
      'dashboard.alerts',
      'payroll.view_self',
      'admission.view',
      'admission.create',
      'students.view',
      'transport.view',
      'counselling.view',
      'clinical.view',
      'clinical.edit',
      'dmit.view',
      'dmit.edit',
      'counselling_hub.manage',
    ],

    transport_incharge: [
      'dashboard.alerts',
      'payroll.view_self',
      'transport.view',
      'transport.edit',
      'transport.approve',
    ],

    parent: [
      'dashboard.view',
      'dashboard.alerts',
      'academics.view',
      'exams.view',
      'ecertificates.view',
      'ecertificates.export',
      'students.view',
      'fees.view',
      'transport.view',
      'counselling.view',
    ],

    student: [
      'dashboard.view',
      'dashboard.alerts',
      'academics.view',
      'exams.view',
      'ecertificates.view',
      'ecertificates.export',
      'students.view',
      'transport.view',
      'counselling.view',
    ],

    clinical_psychologist: [
      'dashboard.alerts',
      'payroll.view_self',
      'students.view',
      'counselling.view',
      'clinical.view',
      'clinical.edit',
      'dmit.view',
      'dmit.edit',
    ],

    slp: [
      'dashboard.alerts',
      'payroll.view_self',
      'students.view',
      'counselling.view',
      'clinical.view',
      'clinical.edit',
    ],

    audiologist: [
      'dashboard.alerts',
      'payroll.view_self',
      'students.view',
      'clinical.view',
      'clinical.edit',
    ],

    special_educator: [
      'dashboard.alerts',
      'payroll.view_self',
      'students.view',
      'counselling.view',
      'clinical.view',
      'clinical.edit',
    ],

    counselling_manager: [
      'counselling.view',
      'dmit.view',
      'dmit.edit',
      'counselling_hub.manage',
    ],
  };
}

export function createInitialRbacGovernanceState(): RbacGovernanceState {
  const now = new Date().toISOString();
  const defaults = buildDefaultRolePermissions();
  return {
    version: 1,
    updatedAt: now,
    updatedBy: 'Rai Plus Security Baseline',
    rolePermissions: defaults,
    customRoles: [],
    snapshots: [
      {
        id: 'rbac-snap-v1-baseline',
        version: 1,
        label: 'Audited Rai Plus Baseline v1.0',
        savedBy: 'System',
        savedAt: now,
        rolePermissions: JSON.parse(JSON.stringify(defaults)),
        customRoles: [],
      },
    ],
    auditLog: [],
  };
}

export type RbacSubjectUser = Pick<UserAccount, 'role'> & {
  isPlatformCoo?: boolean;
  designation?: string;
  customRbacRoleKey?: string;
};

/**
 * Resolves the authoritative RBAC role key from server-side UserAccount.
 * Platform COO (`isPlatformCoo === true`) ALWAYS resolves to `'coo'` unless explicitly assigned a custom RBAC role.
 */
export function resolveRbacRoleKey(user?: RbacSubjectUser | null): RbacRoleKey {
  if (!user) return 'student';
  if (user.customRbacRoleKey && user.customRbacRoleKey.trim()) {
    return user.customRbacRoleKey.trim();
  }
  if (user.role === 'super_admin' && (user.isPlatformCoo === true || /\bcoo\b|chief operating officer/i.test(user.designation || ''))) {
    return 'coo';
  }
  return user.role;
}

export function getEffectivePermissionsForRole(
  roleKey: RbacRoleKey,
  policy?: RbacGovernanceState | null,
): Set<string> {
  const map = policy?.rolePermissions || buildDefaultRolePermissions();
  const list = map[roleKey] || buildDefaultRolePermissions()[roleKey] || [];
  return new Set(list);
}

export function getEffectivePermissionsForUser(
  user?: RbacSubjectUser | null,
  policy?: RbacGovernanceState | null,
): Set<string> {
  if (!user) return new Set();
  const roleKey = resolveRbacRoleKey(user);
  return getEffectivePermissionsForRole(roleKey, policy);
}

export function hasRbacPermission(
  user: RbacSubjectUser | null | undefined,
  permissionId: string,
  policy?: RbacGovernanceState | null,
): boolean {
  const perms = getEffectivePermissionsForUser(user, policy);
  return perms.has(permissionId);
}

/**
 * Default-Deny check: returns true ONLY if the tab has an explicit permission entry
 * AND the user's effective RBAC permissions contain that permission.
 */
export function canUserAccessWorkspaceTab(
  user: RbacSubjectUser | null | undefined,
  tab: WorkspaceTab,
  effectivePermissions?: Set<string> | string[] | null,
  policy?: RbacGovernanceState | null,
): boolean {
  if (!user) return false;
  const required = TAB_REQUIRED_PERMISSION[tab];
  if (!required) return false; // NON-NEGOTIABLE: default-deny for unmapped tabs!

  const permSet =
    effectivePermissions instanceof Set
      ? effectivePermissions
      : Array.isArray(effectivePermissions)
        ? new Set(effectivePermissions)
        : getEffectivePermissionsForUser(user, policy);

  return permSet.has(required);
}

/**
 * Builds the Super Admin "Effective Access Preview" simulation for any role (including unsaved draft permissions).
 */
export function buildEffectiveAccessPreview(params: {
  roleKey: RbacRoleKey;
  draftPermissions: string[];
  policyVersion: number;
  customRoles?: CustomRbacRole[];
}): EffectiveAccessPreviewReport {
  const { roleKey, draftPermissions, policyVersion, customRoles = [] } = params;
  const permSet = new Set(draftPermissions);

  const meta =
    BUILTIN_ROLE_METADATA.find((r) => r.key === roleKey) ||
    customRoles
      .filter((c) => c.key === roleKey)
      .map((c) => ({ key: c.key, label: c.label, scopeSummary: c.description }))[0] || {
      key: roleKey,
      label: roleKey,
      scopeSummary: 'Custom institutional role profile.',
    };

  const visibleTabs: Array<{ tab: WorkspaceTab; moduleLabel: string }> = [];
  const blockedTabs: Array<{ tab: WorkspaceTab; moduleLabel: string; missingPermission: string }> = [];
  const authorizedApiRoutes = new Set<string>();
  const blockedApiRoutes = new Set<string>();

  for (const mod of RBAC_MODULES) {
    const anyModPerm = mod.permissions.some((p) => permSet.has(p.id));
    for (const api of mod.apiPrefixes) {
      if (anyModPerm) authorizedApiRoutes.add(api);
      else blockedApiRoutes.add(api);
    }
    for (const tab of mod.tabs) {
      const req = TAB_REQUIRED_PERMISSION[tab];
      if (req && permSet.has(req)) {
        visibleTabs.push({ tab, moduleLabel: mod.label });
      } else {
        blockedTabs.push({ tab, moduleLabel: mod.label, missingPermission: req || 'unmapped.denied' });
      }
    }
  }

  const dashboardWidgets: string[] = [];
  if (permSet.has('dashboard.view')) dashboardWidgets.push('Role Overview & KPI Summary');
  if (permSet.has('dashboard.control_room')) dashboardWidgets.push('Live School Control Room');
  if (permSet.has('dashboard.ai_intelligence')) dashboardWidgets.push('AI School Intelligence Cards');
  if (permSet.has('fees.view')) dashboardWidgets.push('Fee Collection & School Treasury (Cash + Bank)');
  if (permSet.has('admission_strategy.view')) dashboardWidgets.push('Admission Strategy & Funnel Targets');
  if (permSet.has('exams.view')) dashboardWidgets.push('Marks Master & Examination Analytics');
  if (permSet.has('academic_reset.view')) dashboardWidgets.push('Principal Academic Data Reset & Reopening');
  if (permSet.has('platform.plan_allotment')) dashboardWidgets.push('Platform School Plan Allotment');
  if (permSet.has('platform.payment_config')) dashboardWidgets.push('Platform UPI Verification & Pricing');
  if (permSet.has('rbac.view')) dashboardWidgets.push('Security & RBAC Governance Matrix');

  const enabledOperations: string[] = [];
  for (const mod of RBAC_MODULES) {
    for (const p of mod.permissions) {
      if (permSet.has(p.id)) {
        enabledOperations.push(`${mod.label}: ${p.label}`);
      }
    }
  }

  return {
    roleKey,
    roleLabel: meta.label,
    effectivePermissions: Array.from(permSet).sort(),
    visibleTabs,
    blockedTabs,
    dashboardWidgets,
    recordVisibilityScope: meta.scopeSummary,
    enabledOperations,
    authorizedApiRoutes: Array.from(authorizedApiRoutes).sort(),
    blockedApiRoutes: Array.from(blockedApiRoutes).sort(),
    policyVersion,
  };
}
