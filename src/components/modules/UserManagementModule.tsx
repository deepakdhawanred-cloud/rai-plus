import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  History,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import type {
  UserAccount,
  UserAccountStatus,
  UserLoginHistoryEntry,
  UserManagementRolePermissions,
  UserRole,
} from '../../types';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';

interface ManagedUserRow extends UserAccount {
  schoolName: string;
  accountStatus: UserAccountStatus;
  activeSessionCount: number;
}

interface UsersPerSchoolRow {
  schoolId: string;
  schoolName: string;
  code: string;
  city: string;
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  studentLogins: number;
  parentLogins: number;
  teacherLogins: number;
  leadershipLogins: number;
  otherStaffLogins: number;
  customRoleUsers: number;
  enrolledStudentsCount: number;
}

interface CustomRbacRoleOption {
  key: string;
  label: string;
  description: string;
}

interface BulkClassRow {
  classSection: string;
  totalStudents: number;
  studentsWithLogin: number;
  studentsMissingLogin: number;
  parentsWithLogin: number;
  parentsMissingLogin: number;
}

interface BulkCredentialRow {
  userId: string;
  studentId: string;
  studentName: string;
  classSection: string;
  rollNo: string;
  role: 'student' | 'parent';
  username: string;
  email: string;
  temporaryPassword: string;
}

interface UsersApiResponse {
  users: ManagedUserRow[];
  summary: {
    total: number;
    active: number;
    inactive: number;
    suspended: number;
    liveSessions: number;
  };
  usersPerSchool?: UsersPerSchoolRow[];
  customRbacRoles?: CustomRbacRoleOption[];
  permissions: UserManagementRolePermissions;
  authorizedSchools: Array<{
    id: string;
    name: string;
    code: string;
    city: string;
    branchName: string;
    groupName: string | null;
  }>;
}

interface UserManagementModuleProps {
  data: WorkspaceData;
  token: string;
}

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin / COO',
  school_admin: 'School Admin / Group COO',
  principal: 'Principal',
  coordinator: 'Coordinator',
  teacher: 'Teacher',
  accountant: 'Accountant',
  transport_incharge: 'Transport / Gate Incharge',
  counsellor: 'Counsellor',
  counselling_manager: 'Counselling Manager',
  clinical_psychologist: 'Clinical Psychologist',
  slp: 'Speech-Language Pathologist',
  audiologist: 'Audiologist',
  special_educator: 'Special Educator',
  parent: 'Parent',
  student: 'Student',
};

const CONFIGURABLE_ADMIN_ROLES: UserRole[] = [
  'school_admin',
  'principal',
  'coordinator',
  'accountant',
  'transport_incharge',
];

export const UserManagementModule: React.FC<UserManagementModuleProps> = ({ data, token }) => {
  const [subTab, setSubTab] = useState<'directory' | 'per_school' | 'bulk_student_ids' | 'role_permissions'>('directory');
  const [users, setUsers] = useState<ManagedUserRow[]>([]);
  const [usersPerSchool, setUsersPerSchool] = useState<UsersPerSchoolRow[]>([]);
  const [customRbacRoles, setCustomRbacRoles] = useState<CustomRbacRoleOption[]>([]);
  const [editCustomRbacRoleKey, setEditCustomRbacRoleKey] = useState('');

  // Bulk Class Student/Parent ID Creation State (Principal / School Admin / Super Admin)
  const canBulkCreateStudentIds = ['super_admin', 'school_admin', 'principal'].includes(data.user.role);
  const [bulkSchoolId, setBulkSchoolId] = useState(data.activeSchool.id);
  const [bulkClasses, setBulkClasses] = useState<BulkClassRow[]>([]);
  const [bulkSelectedClass, setBulkSelectedClass] = useState('ALL');
  const [bulkCreateFor, setBulkCreateFor] = useState<'student' | 'parent' | 'both'>('student');
  const [bulkCustomPassword, setBulkCustomPassword] = useState('');
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkCreatedCreds, setBulkCreatedCreds] = useState<BulkCredentialRow[]>([]);
  const [summary, setSummary] = useState<UsersApiResponse['summary']>({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
    liveSessions: 0,
  });
  const [permissions, setPermissions] = useState<UserManagementRolePermissions | null>(null);
  const [authorizedSchools, setAuthorizedSchools] = useState<UsersApiResponse['authorizedSchools']>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQ, setSearchQ] = useState('');
  const [filterSchoolId, setFilterSchoolId] = useState('all');
  const [filterBranch, setFilterBranch] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | UserAccountStatus>('all');

  // Create User Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmployeeId, setNewEmployeeId] = useState('');
  const [newSchoolId, setNewSchoolId] = useState(data.activeSchool.id);
  const [newBranch, setNewBranch] = useState(data.activeSchool.branchName || data.activeSchool.city);
  const [newRole, setNewRole] = useState<UserRole>('teacher');
  const [newDesignation, setNewDesignation] = useState('');
  const [newTeacherCadre, setNewTeacherCadre] = useState<string>('');
  const [newClassTeacherOf, setNewClassTeacherOf] = useState('');
  const [newDepartment, setNewDepartment] = useState('Academics');
  const [newMobile, setNewMobile] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [autoGenerateTempPass, setAutoGenerateTempPass] = useState(true);
  const [newStatus, setNewStatus] = useState<UserAccountStatus>('Active');
  const [newJoiningDate, setNewJoiningDate] = useState(new Date().toISOString().slice(0, 10));

  // Edit User Modal
  const [editingUser, setEditingUser] = useState<ManagedUserRow | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmpId, setEditEmpId] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBranch, setEditBranch] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editTeacherCadre, setEditTeacherCadre] = useState<string>('');
  const [editClassTeacherOf, setEditClassTeacherOf] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('teacher');

  // One-time Credential Card (shown after Create or Reset Password — never persisted in plaintext!)
  const [issuedCredential, setIssuedCredential] = useState<{
    title: string;
    name: string;
    email: string;
    username: string;
    temporaryPassword: string;
  } | null>(null);

  // Login History Drawer
  const [historyModal, setHistoryModal] = useState<{
    user: UserAccount;
    history: UserLoginHistoryEntry[];
    activeSessions: Array<{
      id: string;
      createdAt: string;
      lastSeenAt: string;
      expiresAt: string;
      ipAddress: string;
      userAgent: string;
    }>;
  } | null>(null);

  // Role Permission Config (Super Admin only)
  const [rolePermMap, setRolePermMap] = useState<Record<string, UserManagementRolePermissions>>({});

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (searchQ.trim()) qs.set('q', searchQ.trim());
      if (filterSchoolId !== 'all') qs.set('schoolId', filterSchoolId);
      if (filterBranch !== 'all') qs.set('branch', filterBranch);
      if (filterRole !== 'all') qs.set('role', filterRole);
      if (filterDepartment !== 'all') qs.set('department', filterDepartment);
      if (filterStatus !== 'all') qs.set('status', filterStatus);

      const res = await apiRequest<UsersApiResponse>(
        `/api/user-management/users${qs.toString() ? `?${qs.toString()}` : ''}`,
        {},
        token,
      );
      setUsers(res.users);
      setSummary(res.summary);
      setUsersPerSchool(res.usersPerSchool || []);
      setCustomRbacRoles(res.customRbacRoles || []);
      setPermissions(res.permissions);
      setAuthorizedSchools(res.authorizedSchools);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load user directory.');
    } finally {
      setLoading(false);
    }
  }, [token, searchQ, filterSchoolId, filterBranch, filterRole, filterDepartment, filterStatus]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const loadRolePermissions = useCallback(async () => {
    if (data.user.role !== 'super_admin') return;
    try {
      const res = await apiRequest<{ permissions: Record<string, UserManagementRolePermissions> }>(
        '/api/user-management/role-permissions',
        {},
        token,
      );
      setRolePermMap(res.permissions || {});
    } catch {
      // ignore if non-super-admin
    }
  }, [data.user.role, token]);

  const loadBulkClasses = useCallback(async () => {
    if (!canBulkCreateStudentIds) return;
    setBulkLoading(true);
    try {
      const res = await apiRequest<{ classes: BulkClassRow[] }>(
        `/api/user-management/bulk-student-ids/classes?schoolId=${encodeURIComponent(bulkSchoolId)}`,
        {},
        token,
      );
      setBulkClasses(res.classes || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load class roster summary.');
    } finally {
      setBulkLoading(false);
    }
  }, [canBulkCreateStudentIds, bulkSchoolId, token]);

  useEffect(() => {
    if (subTab === 'role_permissions') {
      void loadRolePermissions();
    } else if (subTab === 'bulk_student_ids') {
      void loadBulkClasses();
    }
  }, [subTab, loadRolePermissions, loadBulkClasses]);

  async function handleRunBulkStudentIdCreation() {
    setBulkRunning(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{
        createdCount: number;
        skippedExistingCount: number;
        credentials: BulkCredentialRow[];
      }>(
        '/api/user-management/bulk-student-ids',
        {
          method: 'POST',
          body: JSON.stringify({
            schoolId: bulkSchoolId,
            classSection: bulkSelectedClass,
            createFor: bulkCreateFor,
            defaultPassword: bulkCustomPassword.trim() || undefined,
          }),
        },
        token,
      );
      setBulkCreatedCreds(res.credentials || []);
      setNotice(
        `Bulk ID Creation complete: ${res.createdCount} new login ID(s) created for Class ${bulkSelectedClass} (${res.skippedExistingCount} already provisioned skipped).`,
      );
      await loadBulkClasses();
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk student ID creation failed.');
    } finally {
      setBulkRunning(false);
    }
  }

  function downloadBulkCredentialsCsv() {
    if (bulkCreatedCreds.length === 0) return;
    const header = ['Class', 'Roll No', 'Student Name', 'Role', 'Login ID', 'Email', 'Temporary Password'];
    const lines = [
      header.join(','),
      ...bulkCreatedCreds.map((c) =>
        [c.classSection, c.rollNo, c.studentName, c.role, c.username, c.email, c.temporaryPassword]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rai-plus-class-${bulkSelectedClass}-credentials.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const uniqueBranches = useMemo(
    () => Array.from(new Set(users.map((u) => u.branch).filter(Boolean) as string[])).sort(),
    [users],
  );
  const uniqueDepartments = useMemo(
    () => Array.from(new Set(users.map((u) => u.department).filter(Boolean) as string[])).sort(),
    [users],
  );

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        user: UserAccount;
        temporaryPassword: string;
        message: string;
      }>(
        '/api/user-management/users',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: newFullName,
            employeeId: newEmployeeId,
            schoolId: newSchoolId,
            branch: newBranch,
            role: newRole,
            designation: newDesignation || ROLE_LABELS[newRole] || newRole,
            teacherCadre: newTeacherCadre || undefined,
            classTeacherOf: newClassTeacherOf.trim() || undefined,
            department: newDepartment,
            mobile: newMobile,
            email: newEmail,
            username: newUsername,
            initialPassword: autoGenerateTempPass ? undefined : newPassword,
            generateTemporaryPassword: autoGenerateTempPass,
            accountStatus: newStatus,
            joiningDate: newJoiningDate,
          }),
        },
        token,
      );
      setIssuedCredential({
        title: 'New User Account Created (One-Time Temporary Password)',
        name: res.user.name,
        email: res.user.email,
        username: res.user.username || res.user.email,
        temporaryPassword: res.temporaryPassword,
      });
      setNotice(res.message);
      setCreateOpen(false);
      setNewFullName('');
      setNewEmployeeId('');
      setNewMobile('');
      setNewEmail('');
      setNewUsername('');
      setNewPassword('');
      setNewDesignation('');
      setNewTeacherCadre('');
      setNewClassTeacherOf('');
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create user.');
    } finally {
      setBusy(false);
    }
  }

  async function handleChangeStatus(target: ManagedUserRow, nextStatus: UserAccountStatus) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        `/api/user-management/users/${target.id}/status`,
        {
          method: 'POST',
          body: JSON.stringify({ status: nextStatus }),
        },
        token,
      );
      setNotice(res.message);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update account status.');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(target: ManagedUserRow) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        user: UserAccount;
        temporaryPassword: string;
        message: string;
      }>(
        `/api/user-management/users/${target.id}/reset-password`,
        {
          method: 'POST',
          body: JSON.stringify({ revokeSessions: true }),
        },
        token,
      );
      setIssuedCredential({
        title: 'Secure Temporary Password Issued (Must Change on First Login)',
        name: res.user.name,
        email: res.user.email,
        username: res.user.username || res.user.email,
        temporaryPassword: res.temporaryPassword,
      });
      setNotice(res.message);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRevokeSessions(target: ManagedUserRow) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        `/api/user-management/users/${target.id}/revoke-sessions`,
        { method: 'POST' },
        token,
      );
      setNotice(res.message);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to revoke sessions.');
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenHistory(target: ManagedUserRow) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<NonNullable<typeof historyModal>>(
        `/api/user-management/users/${target.id}/login-history`,
        {},
        token,
      );
      setHistoryModal(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load login history.');
    } finally {
      setBusy(false);
    }
  }

  function openEditModal(target: ManagedUserRow) {
    setEditingUser(target);
    setEditName(target.name);
    setEditEmpId(target.employeeId || '');
    setEditUsername(target.username || '');
    setEditBranch(target.branch || '');
    setEditDepartment(target.department || '');
    setEditMobile(target.mobile || '');
    setEditDesignation(target.designation || '');
    setEditTeacherCadre(target.teacherCadre || '');
    setEditClassTeacherOf(target.classTeacherOf || '');
    setEditRole(target.role);
    setEditCustomRbacRoleKey(target.customRbacRoleKey || '');
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUser) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        `/api/user-management/users/${editingUser.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            fullName: editName,
            employeeId: editEmpId,
            username: editUsername,
            branch: editBranch,
            department: editDepartment,
            mobile: editMobile,
            designation: editDesignation,
            teacherCadre: editTeacherCadre,
            classTeacherOf: editClassTeacherOf.trim(),
            role: editRole,
            customRbacRoleKey: editCustomRbacRoleKey || null,
          }),
        },
        token,
      );
      setNotice(res.message);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user details.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleRolePerm(
    role: UserRole,
    key: keyof Omit<UserManagementRolePermissions, 'role' | 'allowedTargetRoles' | 'updatedAt' | 'updatedBy'>,
    nextValue: boolean,
  ) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ permissions: Record<string, UserManagementRolePermissions> }>(
        '/api/user-management/role-permissions',
        {
          method: 'PATCH',
          body: JSON.stringify({ role, updates: { [key]: nextValue } }),
        },
        token,
      );
      setRolePermMap(res.permissions);
      setNotice(`Updated "${key}" permission for ${ROLE_LABELS[role] || role}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update role permissions.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5" data-testid="user-management-module">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#142B46] via-[#1B3A5C] to-[#12263F] p-5 text-white flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#D6B66D]" />
            <h2 className="font-display text-lg sm:text-xl font-extrabold">
              User Access Management &amp; Credential Control
            </h2>
          </div>
          <p className="text-xs text-slate-300">
            Role-based account provisioning, instant session revocation, login history, and strict multi-school tenant isolation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap rounded-xl bg-white/10 p-1 text-xs">
            <button
              type="button"
              onClick={() => setSubTab('directory')}
              className={`rounded-lg px-3 py-1.5 font-bold ${
                subTab === 'directory' ? 'bg-white text-[#142B46]' : 'text-slate-200'
              }`}
            >
              User Directory
            </button>
            <button
              type="button"
              onClick={() => setSubTab('per_school')}
              className={`rounded-lg px-3 py-1.5 font-bold ${
                subTab === 'per_school' ? 'bg-white text-[#142B46]' : 'text-slate-200'
              }`}
            >
              Users Per School ({usersPerSchool.length})
            </button>
            {canBulkCreateStudentIds && (
              <button
                type="button"
                onClick={() => {
                  setBulkSchoolId(authorizedSchools[0]?.id || data.activeSchool.id);
                  setSubTab('bulk_student_ids');
                }}
                className={`rounded-lg px-3 py-1.5 font-bold ${
                  subTab === 'bulk_student_ids' ? 'bg-white text-[#142B46]' : 'text-slate-200'
                }`}
              >
                Bulk Class Student IDs
              </button>
            )}
            {data.user.role === 'super_admin' && (
              <button
                type="button"
                onClick={() => setSubTab('role_permissions')}
                className={`rounded-lg px-3 py-1.5 font-bold ${
                  subTab === 'role_permissions' ? 'bg-white text-[#142B46]' : 'text-slate-200'
                }`}
              >
                Role Permissions
              </button>
            )}
          </div>

          {permissions?.canCreateUsers && (
            <button
              type="button"
              data-testid="create-new-user-btn"
              onClick={() => {
                setNewSchoolId(authorizedSchools[0]?.id || data.activeSchool.id);
                setCreateOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] px-4 py-2 text-xs font-extrabold text-[#142B46] hover:bg-[#E7CB82]"
            >
              <Plus className="h-4 w-4" />
              Create New User
            </button>
          )}
        </div>
      </div>

      {/* Notices & One-Time Temporary Credential Banner */}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-900 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {issuedCredential && (
        <div
          data-testid="issued-credential-card"
          className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 space-y-2.5 text-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-extrabold text-amber-950">{issuedCredential.title}</p>
              <p className="text-amber-900">
                This temporary password is shown <strong>once</strong> and is stored only as a salted cryptographic hash. The user will be prompted to set a new personal password on first sign-in.
              </p>
            </div>
            <button type="button" onClick={() => setIssuedCredential(null)} className="text-amber-800">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl bg-white border border-amber-200 p-3 font-mono">
            <div>
              <span className="text-slate-500 block font-sans text-[10px]">Name / Email</span>
              <strong>{issuedCredential.name}</strong> ({issuedCredential.email})
            </div>
            <div>
              <span className="text-slate-500 block font-sans text-[10px]">Login ID / Username</span>
              <strong className="text-[#142B46]">{issuedCredential.username}</strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-slate-500 block font-sans text-[10px]">Temporary Password</span>
                <strong className="text-emerald-800">{issuedCredential.temporaryPassword}</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(
                    `Login ID: ${issuedCredential.username}\nEmail: ${issuedCredential.email}\nTemporary Password: ${issuedCredential.temporaryPassword}`,
                  );
                  setNotice('Copied credentials to clipboard.');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-2.5 py-1.5 font-sans text-[11px] font-bold text-white"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {subTab === 'per_school' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#142B46]">
                Users Per School — Live Tenant Breakdown
              </h3>
              <p className="text-xs text-slate-500">
                Inspect total accounts, student/parent login coverage, teachers, leadership & custom RBAC role assignments per school.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadUsers()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {usersPerSchool.map((sc) => (
              <div key={sc.schoolId} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-[#142B46]">{sc.schoolName}</div>
                    <div className="text-[11px] text-slate-500">
                      {sc.code} · {sc.city}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#142B46] px-2.5 py-1 text-xs font-extrabold text-[#D6B66D]">
                    {sc.totalUsers} Users
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div className="rounded-xl bg-white p-2 border border-slate-100">
                    <div className="font-extrabold text-emerald-700">{sc.activeUsers}</div>
                    <div className="text-slate-500">Active</div>
                  </div>
                  <div className="rounded-xl bg-white p-2 border border-slate-100">
                    <div className="font-extrabold text-blue-700">
                      {sc.studentLogins}/{sc.enrolledStudentsCount}
                    </div>
                    <div className="text-slate-500">Student IDs</div>
                  </div>
                  <div className="rounded-xl bg-white p-2 border border-slate-100">
                    <div className="font-extrabold text-indigo-700">{sc.parentLogins}</div>
                    <div className="text-slate-500">Parent IDs</div>
                  </div>
                  <div className="rounded-xl bg-white p-2 border border-slate-100">
                    <div className="font-extrabold text-slate-800">{sc.teacherLogins}</div>
                    <div className="text-slate-500">Teachers</div>
                  </div>
                  <div className="rounded-xl bg-white p-2 border border-slate-100">
                    <div className="font-extrabold text-amber-700">{sc.leadershipLogins}</div>
                    <div className="text-slate-500">Leadership</div>
                  </div>
                  <div className="rounded-xl bg-white p-2 border border-slate-100">
                    <div className="font-extrabold text-purple-700">{sc.customRoleUsers}</div>
                    <div className="text-slate-500">Custom RBAC</div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFilterSchoolId(sc.schoolId);
                      setSubTab('directory');
                    }}
                    className="flex-1 rounded-xl bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
                  >
                    View School Users
                  </button>
                  {canBulkCreateStudentIds && (
                    <button
                      type="button"
                      onClick={() => {
                        setBulkSchoolId(sc.schoolId);
                        setSubTab('bulk_student_ids');
                      }}
                      className="rounded-xl border border-[#D6B66D] bg-amber-50 px-3 py-1.5 text-xs font-bold text-[#142B46] hover:bg-amber-100"
                    >
                      Bulk Student IDs
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : subTab === 'bulk_student_ids' && canBulkCreateStudentIds ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#142B46]">
                Class-Wise Bulk Student &amp; Parent Login ID Creation
              </h3>
              <p className="text-xs text-slate-500">
                Managed by Principal, School Admin &amp; Super Admin. Automatically skips already-provisioned students (zero duplicates) and links each login strictly to its student profile.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {authorizedSchools.length > 1 && (
                <select
                  value={bulkSchoolId}
                  onChange={(e) => {
                    setBulkSchoolId(e.target.value);
                    setBulkSelectedClass('ALL');
                    setBulkCreatedCreds([]);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#142B46]"
                >
                  {authorizedSchools.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => void loadBulkClasses()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh Classes
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-4">
            <label className="text-xs font-bold text-slate-700">
              Target Class / Section
              <select
                value={bulkSelectedClass}
                onChange={(e) => setBulkSelectedClass(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="ALL">ALL Classes in School</option>
                {bulkClasses.map((c) => (
                  <option key={c.classSection} value={c.classSection}>
                    Class {c.classSection} ({c.studentsMissingLogin} student IDs missing)
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs font-bold text-slate-700">
              Accounts to Generate
              <select
                value={bulkCreateFor}
                onChange={(e) => setBulkCreateFor(e.target.value as 'student' | 'parent' | 'both')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="student">Student Login IDs Only</option>
                <option value="parent">Parent Login IDs Only</option>
                <option value="both">Both Student &amp; Parent IDs</option>
              </select>
            </label>

            <label className="text-xs font-bold text-slate-700">
              Initial Password (Optional)
              <input
                type="text"
                value={bulkCustomPassword}
                onChange={(e) => setBulkCustomPassword(e.target.value)}
                placeholder="Blank = unique auto password"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </label>

            <div className="flex items-end">
              <button
                type="button"
                disabled={bulkRunning || bulkLoading}
                onClick={() => void handleRunBulkStudentIdCreation()}
                className="w-full rounded-xl bg-[#142B46] px-4 py-2 text-xs font-extrabold text-[#D6B66D] hover:bg-[#1E3B5C] disabled:opacity-40"
              >
                {bulkRunning ? 'Generating IDs...' : `Create Missing IDs (${bulkSelectedClass})`}
              </button>
            </div>
          </div>

          {/* Class-wise Coverage Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-2.5 px-3 font-bold">Class / Section</th>
                  <th className="py-2.5 px-3 font-bold text-center">Enrolled Students</th>
                  <th className="py-2.5 px-3 font-bold text-center">Student IDs Ready</th>
                  <th className="py-2.5 px-3 font-bold text-center">Student IDs Missing</th>
                  <th className="py-2.5 px-3 font-bold text-center">Parent IDs Ready</th>
                  <th className="py-2.5 px-3 font-bold text-center">Parent IDs Missing</th>
                  <th className="py-2.5 px-3 font-bold text-right">Quick Select</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bulkClasses.map((c) => (
                  <tr key={c.classSection} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3 font-bold text-[#142B46]">Class {c.classSection}</td>
                    <td className="py-2 px-3 text-center font-semibold">{c.totalStudents}</td>
                    <td className="py-2 px-3 text-center text-emerald-700 font-bold">{c.studentsWithLogin}</td>
                    <td className="py-2 px-3 text-center">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${c.studentsMissingLogin > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {c.studentsMissingLogin}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center text-indigo-700 font-bold">{c.parentsWithLogin}</td>
                    <td className="py-2 px-3 text-center">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${c.parentsMissingLogin > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {c.parentsMissingLogin}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setBulkSelectedClass(c.classSection)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-bold text-[#142B46] hover:bg-slate-100"
                      >
                        Select Class
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Newly Generated Credentials Table + CSV Export */}
          {bulkCreatedCreds.length > 0 && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-emerald-900">
                  Generated Credentials ({bulkCreatedCreds.length} new accounts — download now; temporary passwords are shown once!)
                </div>
                <button
                  type="button"
                  onClick={downloadBulkCredentialsCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <Copy className="h-3.5 w-3.5" /> Download Credentials CSV
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto rounded-xl border border-emerald-200 bg-white">
                <table className="w-full text-left text-[11px]">
                  <thead className="sticky top-0 bg-emerald-50 text-emerald-900">
                    <tr>
                      <th className="py-2 px-2.5">Class</th>
                      <th className="py-2 px-2.5">Student</th>
                      <th className="py-2 px-2.5">Role</th>
                      <th className="py-2 px-2.5">Login ID</th>
                      <th className="py-2 px-2.5">Temporary Password</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bulkCreatedCreds.map((cr) => (
                      <tr key={cr.userId}>
                        <td className="py-1.5 px-2.5 font-semibold">{cr.classSection}</td>
                        <td className="py-1.5 px-2.5">{cr.studentName}</td>
                        <td className="py-1.5 px-2.5 uppercase font-bold text-slate-600">{cr.role}</td>
                        <td className="py-1.5 px-2.5 font-mono font-bold text-[#142B46]">{cr.username}</td>
                        <td className="py-1.5 px-2.5 font-mono font-bold text-emerald-800">{cr.temporaryPassword}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : subTab === 'role_permissions' && data.user.role === 'super_admin' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-extrabold text-[#142B46]">
              Configurable Administrative Role Permissions (Server-Enforced)
            </h3>
            <p className="text-xs text-slate-500">
              Control which administrative roles can create accounts, view login IDs, activate/deactivate users, reset passwords, or revoke active sessions. Non-super-admin roles can never escalate privileges.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-2.5 px-3 font-bold">Role</th>
                  <th className="py-2.5 px-2 font-bold text-center">Create Users</th>
                  <th className="py-2.5 px-2 font-bold text-center">View Login IDs</th>
                  <th className="py-2.5 px-2 font-bold text-center">Activate / Deactivate</th>
                  <th className="py-2.5 px-2 font-bold text-center">Suspend</th>
                  <th className="py-2.5 px-2 font-bold text-center">Reset Passwords</th>
                  <th className="py-2.5 px-2 font-bold text-center">Edit Details</th>
                  <th className="py-2.5 px-2 font-bold text-center">Login History</th>
                  <th className="py-2.5 px-2 font-bold text-center">Revoke Sessions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CONFIGURABLE_ADMIN_ROLES.map((r) => {
                  const cfg = rolePermMap[r];
                  if (!cfg) return null;
                  const keys: Array<
                    keyof Omit<UserManagementRolePermissions, 'role' | 'allowedTargetRoles' | 'updatedAt' | 'updatedBy'>
                  > = [
                    'canCreateUsers',
                    'canViewLoginIds',
                    'canActivateDeactivate',
                    'canSuspendUsers',
                    'canResetPasswords',
                    'canEditUsers',
                    'canViewLoginHistory',
                    'canRevokeSessions',
                  ];
                  return (
                    <tr key={r} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-[#142B46]">{ROLE_LABELS[r] || r}</td>
                      {keys.map((k) => (
                        <td key={k} className="py-2.5 px-2 text-center">
                          <input
                            type="checkbox"
                            disabled={busy}
                            checked={Boolean(cfg[k])}
                            onChange={(e) => void handleToggleRolePerm(r, k, e.target.checked)}
                            className="h-4 w-4 accent-[#142B46] cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-[10px] font-bold uppercase text-slate-500">Total Users</p>
              <p className="font-mono text-2xl font-extrabold text-[#142B46]">{summary.total}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase text-emerald-700">Active</p>
              <p className="font-mono text-2xl font-extrabold text-emerald-800">{summary.active}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[10px] font-bold uppercase text-slate-600">Inactive</p>
              <p className="font-mono text-2xl font-extrabold text-slate-700">{summary.inactive}</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
              <p className="text-[10px] font-bold uppercase text-rose-700">Suspended</p>
              <p className="font-mono text-2xl font-extrabold text-rose-800">{summary.suspended}</p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase text-indigo-700">Live Sessions</p>
              <p className="font-mono text-2xl font-extrabold text-indigo-900">{summary.liveSessions}</p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
              <div className="lg:col-span-2 relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  data-testid="user-mgmt-search"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search name, mobile, employee ID, login ID..."
                  className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-2 text-xs"
                />
              </div>

              <select
                value={filterSchoolId}
                onChange={(e) => setFilterSchoolId(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              >
                <option value="all">All Authorized Schools</option>
                {authorizedSchools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              >
                <option value="all">All Roles</option>
                {Object.entries(ROLE_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>

              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
              >
                <option value="all">All Departments</option>
                {uniqueDepartments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <div className="flex gap-1.5">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as 'all' | UserAccountStatus)}
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                >
                  <option value="all">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
                <button
                  type="button"
                  onClick={() => void loadUsers()}
                  title="Refresh directory"
                  className="rounded-lg border border-slate-300 px-2.5 py-2 text-slate-600 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {uniqueBranches.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-bold text-slate-500">Branch:</span>
                <button
                  type="button"
                  onClick={() => setFilterBranch('all')}
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    filterBranch === 'all' ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  All
                </button>
                {uniqueBranches.slice(0, 8).map((br) => (
                  <button
                    key={br}
                    type="button"
                    onClick={() => setFilterBranch(br)}
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      filterBranch === br ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {br}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Centralized User Table */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] text-slate-600">
                    <th className="py-3 px-3 font-bold">Name</th>
                    <th className="py-3 px-2.5 font-bold">Login ID</th>
                    <th className="py-3 px-2.5 font-bold">Emp / Stu ID</th>
                    <th className="py-3 px-2.5 font-bold">Role</th>
                    <th className="py-3 px-2.5 font-bold">Department</th>
                    <th className="py-3 px-2.5 font-bold">Mobile</th>
                    <th className="py-3 px-2.5 font-bold">School</th>
                    <th className="py-3 px-2.5 font-bold">Created By / Date</th>
                    <th className="py-3 px-2.5 font-bold">Last Login</th>
                    <th className="py-3 px-2.5 font-bold">Status</th>
                    <th className="py-3 px-3 font-bold text-right">Actions &amp; Password</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={11} className="py-8 text-center text-slate-500">
                        Loading authorized user accounts…
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-8 text-center text-slate-500">
                        No users match your current filters.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70 align-middle">
                        <td className="py-2.5 px-3">
                          <p className="font-bold text-[#142B46]">{u.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{u.email}</p>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono font-semibold text-indigo-900">
                          {u.username || '—'}
                        </td>
                        <td className="py-2.5 px-2.5 font-mono text-slate-700">{u.employeeId || '—'}</td>
                        <td className="py-2.5 px-2.5 space-y-1">
                          <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-800">
                            {ROLE_LABELS[u.role] || u.role}
                          </span>
                          {u.teacherCadre && (
                            <span
                              data-testid={`user-cadre-badge-${u.id}`}
                              className={`block w-fit rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                                u.teacherCadre === 'Mother Teacher'
                                  ? 'bg-rose-100 text-rose-900 border border-rose-200'
                                  : u.teacherCadre === 'PRT'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : u.teacherCadre === 'TGT'
                                      ? 'bg-blue-100 text-blue-900'
                                      : 'bg-violet-100 text-violet-900'
                              }`}
                            >
                              {u.teacherCadre}
                              {u.teacherCadre === 'Mother Teacher' && u.classTeacherOf
                                ? ` · ${u.classTeacherOf} (Full Day)`
                                : ''}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5 text-slate-600">{u.department || '—'}</td>
                        <td className="py-2.5 px-2.5 font-mono text-slate-600 whitespace-nowrap">{u.mobile || '—'}</td>
                        <td className="py-2.5 px-2.5 max-w-[160px] truncate text-slate-700" title={u.schoolName}>
                          {u.schoolName}
                        </td>
                        <td className="py-2.5 px-2.5 text-[10px] text-slate-500">
                          <p className="font-semibold text-slate-700 truncate max-w-[120px]">{u.createdBy || 'System Seed'}</p>
                          <p>{u.createdAt ? u.createdAt.slice(0, 10) : '—'}</p>
                        </td>
                        <td className="py-2.5 px-2.5 text-[10px] text-slate-600 whitespace-nowrap">
                          {u.lastLoginAt ? u.lastLoginAt.replace('T', ' ').slice(0, 16) : 'Never'}
                          {u.activeSessionCount > 0 && (
                            <span className="ml-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                              {u.activeSessionCount} live
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              u.accountStatus === 'Active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : u.accountStatus === 'Suspended'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {u.accountStatus}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1">
                            {permissions?.canResetPasswords && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleResetPassword(u)}
                                title="Reset Password (Generate Temporary Password)"
                                className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-900 hover:bg-amber-100"
                              >
                                <KeyRound className="h-3 w-3" /> Reset
                              </button>
                            )}
                            {permissions?.canEditUsers && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => openEditModal(u)}
                                title="Edit User Details & Role"
                                className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1 text-slate-700 hover:bg-slate-100"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {permissions?.canActivateDeactivate && u.id !== data.user.id && (
                              u.accountStatus === 'Active' ? (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleChangeStatus(u, 'Inactive')}
                                  title="Deactivate User & Revoke Sessions"
                                  className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-200"
                                >
                                  <UserMinus className="h-3 w-3 mr-0.5" /> Deactivate
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleChangeStatus(u, 'Active')}
                                  title="Activate User"
                                  className="inline-flex items-center rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800 hover:bg-emerald-100"
                                >
                                  <UserCheck className="h-3 w-3 mr-0.5" /> Activate
                                </button>
                              )
                            )}
                            {permissions?.canSuspendUsers && u.id !== data.user.id && u.accountStatus !== 'Suspended' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleChangeStatus(u, 'Suspended')}
                                title="Suspend User Immediately"
                                className="inline-flex items-center rounded-md border border-rose-300 bg-rose-50 p-1 text-rose-800 hover:bg-rose-100"
                              >
                                <ShieldAlert className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {permissions?.canViewLoginHistory && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleOpenHistory(u)}
                                title="View Login History & Active Sessions"
                                className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 p-1 text-indigo-800 hover:bg-indigo-100"
                              >
                                <History className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {permissions?.canRevokeSessions && u.activeSessionCount > 0 && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleRevokeSessions(u)}
                                title="Revoke All Active Sessions"
                                className="inline-flex items-center rounded-md border border-rose-200 bg-white p-1 text-rose-700 hover:bg-rose-50"
                              >
                                <LogOut className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* CREATE NEW USER MODAL */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateUser}
            data-testid="create-user-modal"
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 my-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#142B46]">Create New User Account</h3>
                <p className="text-xs text-slate-500">
                  Credentials are stored securely with salted hashing; temporary password must be changed on first sign-in.
                </p>
              </div>
              <button type="button" onClick={() => setCreateOpen(false)} className="text-slate-500">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="font-bold text-slate-700">
                Full Name *
                <input required type="text" value={newFullName} onChange={(e) => setNewFullName(e.target.value)} placeholder="e.g. Ankit Verma" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="font-bold text-slate-700">
                Employee / Student ID
                <input type="text" value={newEmployeeId} onChange={(e) => setNewEmployeeId(e.target.value)} placeholder="e.g. WVG-TCH-104" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
              </label>
              <label className="font-bold text-slate-700">
                School *
                <select value={newSchoolId} onChange={(e) => setNewSchoolId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2">
                  {authorizedSchools.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="font-bold text-slate-700">
                Branch
                <input type="text" value={newBranch} onChange={(e) => setNewBranch(e.target.value)} placeholder="e.g. Urban Estate, Jind" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="font-bold text-slate-700">
                Role *
                <select value={newRole} onChange={(e) => setNewRole(e.target.value as UserRole)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2">
                  {(permissions?.allowedTargetRoles || ['teacher']).map((r) => (
                    <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
                  ))}
                </select>
              </label>
              <label className="font-bold text-slate-700">
                Designation
                <input type="text" value={newDesignation} onChange={(e) => setNewDesignation(e.target.value)} placeholder="e.g. PGT Physics / Gate Officer" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              {(newRole === 'teacher' || newRole === 'coordinator') && (
                <>
                  <label className="font-bold text-slate-700">
                    Teacher Cadre Marker
                    <select
                      data-testid="create-teacher-cadre-select"
                      value={newTeacherCadre}
                      onChange={(e) => setNewTeacherCadre(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="">None / General</option>
                      <option value="Mother Teacher">Mother Teacher (Full-Day Class · 0 Free Periods)</option>
                      <option value="PRT">PRT (Primary Teacher)</option>
                      <option value="TGT">TGT (Trained Graduate Teacher)</option>
                      <option value="PGT">PGT (Post Graduate Teacher)</option>
                    </select>
                  </label>
                  <label className="font-bold text-slate-700">
                    {newTeacherCadre === 'Mother Teacher' ? 'Allotted Full-Day Class *' : 'Class Teacher Of (Optional)'}
                    <input
                      type="text"
                      required={newTeacherCadre === 'Mother Teacher'}
                      value={newClassTeacherOf}
                      onChange={(e) => setNewClassTeacherOf(e.target.value)}
                      placeholder="e.g. LKG, UKG, 1-A, 2-A"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </label>
                </>
              )}
              <label className="font-bold text-slate-700">
                Department
                <input type="text" value={newDepartment} onChange={(e) => setNewDepartment(e.target.value)} placeholder="e.g. Science / Transport / Accounts" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="font-bold text-slate-700">
                Mobile Number
                <input type="tel" value={newMobile} onChange={(e) => setNewMobile(e.target.value)} placeholder="+91-98120xxxxx" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="font-bold text-slate-700">
                Email Address *
                <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="user@school.in" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="font-bold text-slate-700">
                Username / Login ID
                <input type="text" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} placeholder="e.g. ankit.verma (auto if blank)" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
              </label>
              <label className="font-bold text-slate-700">
                Account Status
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as UserAccountStatus)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </label>
              <label className="font-bold text-slate-700">
                Joining Date
                <input type="date" value={newJoiningDate} onChange={(e) => setNewJoiningDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs">
              <label className="flex items-center gap-2 font-bold text-[#142B46]">
                <input type="checkbox" checked={autoGenerateTempPass} onChange={(e) => setAutoGenerateTempPass(e.target.checked)} className="h-4 w-4 accent-[#142B46]" />
                Auto-generate cryptographically secure temporary password (recommended)
              </label>
              {!autoGenerateTempPass && (
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter initial temporary password (min 6 chars)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#142B46] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#1E3B5C] disabled:opacity-50">
                {busy ? 'Creating...' : 'Create User Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form onSubmit={handleSaveEdit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-extrabold text-[#142B46]">Edit User Details &amp; Role</h3>
              <button type="button" onClick={() => setEditingUser(null)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="font-bold text-slate-700">Full Name<input required type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              <label className="font-bold text-slate-700">Login ID<input type="text" value={editUsername} onChange={(e) => setEditUsername(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" /></label>
              <label className="font-bold text-slate-700">Employee ID<input type="text" value={editEmpId} onChange={(e) => setEditEmpId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" /></label>
              <label className="font-bold text-slate-700">Mobile<input type="tel" value={editMobile} onChange={(e) => setEditMobile(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              <label className="font-bold text-slate-700">Department<input type="text" value={editDepartment} onChange={(e) => setEditDepartment(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              <label className="font-bold text-slate-700">Branch<input type="text" value={editBranch} onChange={(e) => setEditBranch(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              <label className="font-bold text-slate-700">Designation<input type="text" value={editDesignation} onChange={(e) => setEditDesignation(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
              {['super_admin', 'school_admin', 'principal'].includes(data.user.role) && (
                <label className="font-bold text-slate-700">
                  Custom RBAC Role Override (Optional)
                  <select
                    value={editCustomRbacRoleKey}
                    onChange={(e) => setEditCustomRbacRoleKey(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  >
                    <option value="">Use Built-In Role Permissions</option>
                    {customRbacRoles.map((cr) => (
                      <option key={cr.key} value={cr.key}>
                        {cr.label} ({cr.key})
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {(editRole === 'teacher' || editRole === 'coordinator') && (
                <>
                  <label className="font-bold text-slate-700">
                    Teacher Cadre Marker
                    <select
                      data-testid="edit-teacher-cadre-select"
                      value={editTeacherCadre}
                      onChange={(e) => setEditTeacherCadre(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="">None / General</option>
                      <option value="Mother Teacher">Mother Teacher (Full-Day Class · 0 Free Periods)</option>
                      <option value="PRT">PRT (Primary Teacher)</option>
                      <option value="TGT">TGT (Trained Graduate Teacher)</option>
                      <option value="PGT">PGT (Post Graduate Teacher)</option>
                    </select>
                  </label>
                  <label className="font-bold text-slate-700">
                    {editTeacherCadre === 'Mother Teacher' ? 'Allotted Full-Day Class *' : 'Class Teacher Of (Optional)'}
                    <input
                      type="text"
                      required={editTeacherCadre === 'Mother Teacher'}
                      value={editClassTeacherOf}
                      onChange={(e) => setEditClassTeacherOf(e.target.value)}
                      placeholder="e.g. LKG, UKG, 1-A, 2-A"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </label>
                </>
              )}
              {permissions?.canReassignRoles && (
                <label className="font-bold text-slate-700">
                  Role
                  <select value={editRole} onChange={(e) => setEditRole(e.target.value as UserRole)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2">
                    {Array.from(new Set([editingUser.role, ...(permissions.allowedTargetRoles || [])])).map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setEditingUser(null)} className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#142B46] px-5 py-2 font-extrabold text-white">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* LOGIN HISTORY & ACTIVE SESSIONS MODAL */}
      {historyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#142B46]">
                  Login History &amp; Active Sessions — {historyModal.user.name}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  {historyModal.user.username || historyModal.user.email} · {historyModal.user.role}
                </p>
              </div>
              <button type="button" onClick={() => setHistoryModal(null)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-bold text-[#142B46]">Active Sessions ({historyModal.activeSessions.length})</p>
                {permissions?.canRevokeSessions && historyModal.activeSessions.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await handleRevokeSessions(historyModal.user as ManagedUserRow);
                      setHistoryModal(null);
                    }}
                    className="rounded-lg bg-rose-700 px-3 py-1 text-[11px] font-bold text-white"
                  >
                    Revoke All Sessions
                  </button>
                )}
              </div>
              {historyModal.activeSessions.length === 0 ? (
                <p className="text-slate-500">No active browser sessions.</p>
              ) : (
                <div className="space-y-1.5">
                  {historyModal.activeSessions.map((s) => (
                    <div key={s.id} className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span className="font-mono font-bold text-emerald-900">{s.id}</span>
                      <span className="text-slate-600">Last seen: {s.lastSeenAt.replace('T', ' ').slice(0, 16)}</span>
                      <span className="text-slate-500 truncate max-w-[220px]">{s.userAgent}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              <p className="font-bold text-[#142B46]">Recent Activity Log ({historyModal.history.length})</p>
              {historyModal.history.length === 0 ? (
                <p className="text-slate-500">No login events recorded yet.</p>
              ) : (
                historyModal.history.map((h) => (
                  <div key={h.id} className="rounded-lg border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-bold uppercase text-[10px] text-[#142B46]">{h.eventType.replace(/_/g, ' ')}</span>
                      <span className="text-slate-600">{h.detail}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">{h.timestamp.replace('T', ' ').slice(0, 19)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
