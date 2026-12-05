import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Eye,
  GitCompare,
  History,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../utils/api';
import {
  buildEffectiveAccessPreview,
  type CustomRbacRole,
  type EffectiveAccessPreviewReport,
  type RbacGovernanceState,
  type RbacModuleDef,
} from '../../utils/rbacPermissionEngine';

interface PolicyApiResponse {
  policy: RbacGovernanceState;
  modules: RbacModuleDef[];
  builtinRoles: Array<{ key: string; label: string; scopeSummary: string }>;
  allPermissionIds: string[];
  userCountsByRole: Record<string, number>;
  usersByRole: Record<string, Array<{ id: string; name: string; email: string; schoolId: string | null }>>;
  canConfigure: boolean;
  canRestore: boolean;
}

export const RbacGovernanceModule: React.FC<{
  token: string;
  onRefreshWorkspace?: () => Promise<void>;
}> = ({ token, onRefreshWorkspace }) => {
  const [payload, setPayload] = useState<PolicyApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [activeSubTab, setActiveSubTab] = useState<'matrix' | 'preview' | 'roles' | 'audit'>('matrix');
  const [selectedRole, setSelectedRole] = useState<string>('coo');
  const [draftRolePerms, setDraftRolePerms] = useState<Record<string, string[]>>({});
  const [saveReason, setSaveReason] = useState('');
  const [saving, setSaving] = useState(false);

  // Compare & custom role creation
  const [compareRoleA, setCompareRoleA] = useState<string>('coo');
  const [compareRoleB, setCompareRoleB] = useState<string>('principal');
  const [newRoleLabel, setNewRoleLabel] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [cloneFromRole, setCloneFromRole] = useState('coordinator');

  const loadPolicy = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<PolicyApiResponse>('/api/rbac/policy', {}, token);
      setPayload(res);
      setDraftRolePerms(JSON.parse(JSON.stringify(res.policy.rolePermissions)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load RBAC Governance policy.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadPolicy();
  }, [loadPolicy]);

  const allRoles = useMemo(() => {
    if (!payload) return [];
    const custom: Array<{ key: string; label: string; scopeSummary: string; isCustom?: boolean }> =
      (payload.policy.customRoles || []).map((c: CustomRbacRole) => ({
        key: c.key,
        label: c.label,
        scopeSummary: c.description,
        isCustom: true,
      }));
    return [...payload.builtinRoles, ...custom];
  }, [payload]);

  const selectedSavedSet = useMemo(
    () => new Set(payload?.policy.rolePermissions[selectedRole] || []),
    [payload, selectedRole],
  );
  const selectedDraftSet = useMemo(
    () => new Set(draftRolePerms[selectedRole] || []),
    [draftRolePerms, selectedRole],
  );

  const unsavedAdded = useMemo(
    () => Array.from(selectedDraftSet).filter((p) => !selectedSavedSet.has(p)),
    [selectedDraftSet, selectedSavedSet],
  );
  const unsavedRemoved = useMemo(
    () => Array.from(selectedSavedSet).filter((p) => !selectedDraftSet.has(p)),
    [selectedDraftSet, selectedSavedSet],
  );
  const hasUnsavedChanges = unsavedAdded.length > 0 || unsavedRemoved.length > 0;

  const livePreview: EffectiveAccessPreviewReport | null = useMemo(() => {
    if (!payload) return null;
    return buildEffectiveAccessPreview({
      roleKey: selectedRole,
      draftPermissions: Array.from(selectedDraftSet),
      policyVersion: payload.policy.version,
      customRoles: payload.policy.customRoles,
    });
  }, [payload, selectedRole, selectedDraftSet]);

  function togglePermission(roleKey: string, permId: string) {
    if (!payload?.canConfigure) return;
    setDraftRolePerms((prev) => {
      const cur = new Set(prev[roleKey] || []);
      if (cur.has(permId)) cur.delete(permId);
      else cur.add(permId);
      return { ...prev, [roleKey]: Array.from(cur).sort() };
    });
  }

  async function handleSaveSelectedRole() {
    if (!payload?.canConfigure) return;
    setSaving(true);
    setError(null);
    setToast(null);
    try {
      const res = await apiRequest<{ policyVersion: number; addedPermissions: string[]; removedPermissions: string[] }>(
        `/api/rbac/roles/${encodeURIComponent(selectedRole)}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            permissions: draftRolePerms[selectedRole] || [],
            reason: saveReason,
            confirmed: true,
          }),
        },
        token,
      );
      setToast(
        `Saved ${selectedRole} permissions -> Policy v${res.policyVersion} (+${res.addedPermissions.length} / -${res.removedPermissions.length}). Live permission cache invalidated.`,
      );
      setSaveReason('');
      await loadPolicy();
      if (onRefreshWorkspace) await onRefreshWorkspace();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save role permissions.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateCustomRole() {
    setError(null);
    setToast(null);
    try {
      const res = await apiRequest<{ roleKey: string }>(
        '/api/rbac/roles',
        {
          method: 'POST',
          body: JSON.stringify({
            label: newRoleLabel,
            description: newRoleDesc,
            cloneFromRole,
          }),
        },
        token,
      );
      setToast(`Created custom role '${newRoleLabel}' (${res.roleKey}) cloned from ${cloneFromRole}.`);
      setNewRoleLabel('');
      setNewRoleDesc('');
      setSelectedRole(res.roleKey);
      await loadPolicy();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create custom role.');
    }
  }

  async function handleRestoreSnapshot(snapshotId: string) {
    if (!window.confirm('Restore this permission configuration snapshot across all roles?')) return;
    setError(null);
    setToast(null);
    try {
      const res = await apiRequest<{ policyVersion: number }>(
        `/api/rbac/restore/${encodeURIComponent(snapshotId)}`,
        { method: 'POST' },
        token,
      );
      setToast(`Restored RBAC snapshot -> live Policy v${res.policyVersion}.`);
      await loadPolicy();
      if (onRefreshWorkspace) await onRefreshWorkspace();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to restore snapshot.');
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading Super Admin Security & Access Management...
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error || 'You do not have permission to view Security & Access Management.'}
      </div>
    );
  }

  const compareSetA = new Set(draftRolePerms[compareRoleA] || []);
  const compareSetB = new Set(draftRolePerms[compareRoleB] || []);
  const onlyInA = payload.allPermissionIds.filter((p) => compareSetA.has(p) && !compareSetB.has(p));
  const onlyInB = payload.allPermissionIds.filter((p) => compareSetB.has(p) && !compareSetA.has(p));
  const sharedAB = payload.allPermissionIds.filter((p) => compareSetA.has(p) && compareSetB.has(p));

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0B1D39] via-[#132C54] to-[#1B3A6B] p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              SUPER ADMIN · SECURITY & ACCESS MANAGEMENT · POLICY v{payload.policy.version}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              Centralized RBAC Matrix & Effective Access Preview
            </h1>
            <p className="mt-1 text-sm text-slate-200">
              Default-Deny enforcement across frontend navigation, direct URLs & backend APIs. Preview exact role visibility before saving.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadPolicy()}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RefreshCw className="h-4 w-4" /> Refresh Policy
          </button>
        </div>

        {/* Sub-Navigation */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'matrix', label: 'Permission Matrix', icon: Lock },
            { id: 'preview', label: 'Effective Access Preview (Pre-Save)', icon: Eye },
            { id: 'roles', label: 'Custom Roles, Clone & Compare', icon: GitCompare },
            { id: 'audit', label: 'Snapshots & Audit Log', icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  activeSubTab === tab.id
                    ? 'bg-amber-400 text-[#0B1D39] shadow'
                    : 'bg-white/10 text-slate-100 hover:bg-white/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}
      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {/* Role Selector Strip (Shared between Matrix & Preview) */}
      {(activeSubTab === 'matrix' || activeSubTab === 'preview') && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Role Profile:
              </span>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#0B1D39]"
              >
                {allRoles.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label} ({payload.userCountsByRole[r.key] || 0} users)
                  </option>
                ))}
              </select>
              {hasUnsavedChanges && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  Unsaved Draft: +{unsavedAdded.length} / -{unsavedRemoved.length}
                </span>
              )}
            </div>

            {activeSubTab === 'matrix' && (
              <button
                type="button"
                onClick={() => setActiveSubTab('preview')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview Effective Access Before Saving
              </button>
            )}
          </div>

          {/* Save Bar when unsaved changes exist */}
          {hasUnsavedChanges && payload.canConfigure && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <input
                type="text"
                value={saveReason}
                onChange={(e) => setSaveReason(e.target.value)}
                placeholder="Mandatory audit reason (min 5 chars) before saving permission update..."
                className="min-w-[260px] flex-1 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-slate-800"
              />
              <button
                type="button"
                disabled={saving || saveReason.trim().length < 5}
                onClick={() => void handleSaveSelectedRole()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1D39] px-4 py-2 text-xs font-bold text-white hover:bg-[#163360] disabled:opacity-40"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : `Confirm & Save ${selectedRole}`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: GRANULAR PERMISSION MATRIX */}
      {activeSubTab === 'matrix' && (
        <div className="space-y-4">
          {payload.modules.map((mod) => (
            <div key={mod.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                    {mod.category}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#0B1D39]">{mod.label}</h3>
                </div>
                <div className="text-right text-[11px] text-slate-500">
                  APIs: <span className="font-mono">{mod.apiPrefixes.join(', ')}</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {mod.permissions.map((perm) => {
                  const checked = selectedDraftSet.has(perm.id);
                  const changed = checked !== selectedSavedSet.has(perm.id);
                  return (
                    <label
                      key={perm.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                        changed
                          ? 'border-amber-400 bg-amber-50/70'
                          : checked
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-slate-200 bg-slate-50/40'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!payload.canConfigure}
                        onChange={() => togglePermission(selectedRole, perm.id)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B1D39]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          {perm.label}
                          {perm.sensitive && (
                            <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-700">
                              SENSITIVE
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">{perm.id}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: EFFECTIVE ACCESS PREVIEW (PRE-SAVE SIMULATOR) */}
      {activeSubTab === 'preview' && livePreview && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Live Effective Access Preview · {livePreview.roleLabel}
                </div>
                <p className="mt-1 text-sm text-slate-700">{livePreview.recordVisibilityScope}</p>
              </div>
              <div className="flex gap-3 text-center">
                <div className="rounded-xl bg-white px-4 py-2 shadow-xs">
                  <div className="text-lg font-bold text-emerald-700">{livePreview.visibleTabs.length}</div>
                  <div className="text-[10px] font-semibold uppercase text-slate-500">Visible Tabs</div>
                </div>
                <div className="rounded-xl bg-white px-4 py-2 shadow-xs">
                  <div className="text-lg font-bold text-rose-700">{livePreview.blockedTabs.length}</div>
                  <div className="text-[10px] font-semibold uppercase text-slate-500">Blocked Tabs</div>
                </div>
                <div className="rounded-xl bg-white px-4 py-2 shadow-xs">
                  <div className="text-lg font-bold text-[#0B1D39]">{livePreview.effectivePermissions.length}</div>
                  <div className="text-[10px] font-semibold uppercase text-slate-500">Permissions</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Visible Navigation & Dashboards */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" /> Authorized Tabs & Dashboard Widgets
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {livePreview.visibleTabs.map((t) => (
                  <span
                    key={t.tab}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"
                  >
                    {t.tab}
                  </span>
                ))}
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="text-xs font-bold text-slate-600">Dashboard Cards Enabled:</div>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-700">
                  {livePreview.dashboardWidgets.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="text-xs font-bold text-slate-600">Authorized Backend APIs:</div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {livePreview.authorizedApiRoutes.map((r) => (
                    <span key={r} className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Blocked Navigation & 403 APIs */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="flex items-center gap-2 text-sm font-bold text-rose-800">
                <XCircle className="h-4 w-4" /> Strictly Blocked Tabs & 403 API Routes
              </h3>
              <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {livePreview.blockedTabs.map((t) => (
                  <div
                    key={t.tab}
                    className="flex items-center justify-between rounded-lg border border-rose-100 bg-rose-50/50 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-semibold text-rose-900">{t.tab}</span>
                    <span className="font-mono text-[10px] text-rose-600">missing: {t.missingPermission}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="text-xs font-bold text-rose-700">Blocked API Routes (Returns HTTP 403):</div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {livePreview.blockedApiRoutes.map((r) => (
                    <span key={r} className="rounded bg-rose-100 px-2 py-0.5 font-mono text-[11px] text-rose-800">
                      403 · {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Users Preview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0B1D39]">
              <Users className="h-4 w-4" /> Users Assigned to {livePreview.roleLabel} (
              {payload.userCountsByRole[selectedRole] || 0})
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {(payload.usersByRole[selectedRole] || []).map((u) => (
                <div key={u.id} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                  <span className="font-bold text-slate-800">{u.name}</span>{' '}
                  <span className="text-slate-500">({u.email})</span>
                </div>
              ))}
              {(payload.usersByRole[selectedRole] || []).length === 0 && (
                <span className="text-xs text-slate-500">No users currently assigned to this role profile.</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CREATE CUSTOM ROLE, CLONE & COMPARE TWO ROLES */}
      {activeSubTab === 'roles' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Create / Clone Custom Role */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0B1D39]">
              <Plus className="h-4 w-4" /> Create or Clone Custom Role
            </h3>
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-600">
                New Role Name
                <input
                  type="text"
                  value={newRoleLabel}
                  onChange={(e) => setNewRoleLabel(e.target.value)}
                  placeholder="e.g., Vice Principal or Admission Manager"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-600">
                Clone Base Permissions From
                <select
                  value={cloneFromRole}
                  onChange={(e) => setCloneFromRole(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {allRoles.map((r) => (
                    <option key={r.key} value={r.key}>{r.label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-semibold text-slate-600">
                Scope Description
                <input
                  type="text"
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  placeholder="Describe authorized responsibilities..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <button
                type="button"
                disabled={!payload.canConfigure || newRoleLabel.trim().length < 3}
                onClick={() => void handleCreateCustomRole()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1D39] px-4 py-2 text-xs font-bold text-white hover:bg-[#163360] disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" /> Create & Clone Role
              </button>
            </div>
          </div>

          {/* Side-by-Side Role Comparator */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0B1D39]">
              <GitCompare className="h-4 w-4" /> Compare Two Roles Side-by-Side
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <select
                value={compareRoleA}
                onChange={(e) => setCompareRoleA(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
              >
                {allRoles.map((r) => (
                  <option key={r.key} value={r.key}>Role A: {r.label}</option>
                ))}
              </select>
              <select
                value={compareRoleB}
                onChange={(e) => setCompareRoleB(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
              >
                {allRoles.map((r) => (
                  <option key={r.key} value={r.key}>Role B: {r.label}</option>
                ))}
              </select>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-blue-50 p-3">
                <div className="font-bold text-blue-900">Only in {compareRoleA} ({onlyInA.length})</div>
                <div className="mt-1 max-h-40 space-y-1 overflow-y-auto font-mono text-[10px] text-blue-800">
                  {onlyInA.map((p) => <div key={p}>{p}</div>)}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <div className="font-bold text-emerald-900">Shared ({sharedAB.length})</div>
                <div className="mt-1 max-h-40 space-y-1 overflow-y-auto font-mono text-[10px] text-emerald-800">
                  {sharedAB.map((p) => <div key={p}>{p}</div>)}
                </div>
              </div>
              <div className="rounded-xl bg-amber-50 p-3">
                <div className="font-bold text-amber-900">Only in {compareRoleB} ({onlyInB.length})</div>
                <div className="mt-1 max-h-40 space-y-1 overflow-y-auto font-mono text-[10px] text-amber-800">
                  {onlyInB.map((p) => <div key={p}>{p}</div>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SNAPSHOTS & AUDIT LOG */}
      {activeSubTab === 'audit' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#0B1D39]">
              Recoverable Permission Snapshots ({payload.policy.snapshots.length})
            </h3>
            <div className="mt-3 space-y-2">
              {payload.policy.snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800">
                      v{snap.version} · {snap.label}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Saved by {snap.savedBy} · {new Date(snap.savedAt).toLocaleString()}
                    </div>
                  </div>
                  {payload.canRestore && (
                    <button
                      type="button"
                      onClick={() => void handleRestoreSnapshot(snap.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                    >
                      <RotateCcw className="h-3 w-3" /> Restore
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#0B1D39]">
              RBAC Change Audit Log ({payload.policy.auditLog.length})
            </h3>
            <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
              {payload.policy.auditLog.map((entry) => (
                <div key={entry.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0B1D39]">
                      {entry.action} → {entry.targetRole}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">v{entry.policyVersion}</span>
                  </div>
                  <div className="mt-1 text-slate-600">{entry.reason}</div>
                  <div className="mt-1 text-[10px] text-slate-400">
                    By {entry.actorName} ({entry.actorRole}) · {new Date(entry.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
              {payload.policy.auditLog.length === 0 && (
                <p className="text-xs text-slate-500">No permission changes recorded since baseline.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
