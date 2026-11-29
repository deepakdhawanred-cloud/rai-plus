import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Brain,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  Lock,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Tag,
  Users,
} from 'lucide-react';
import type {
  BrainGameSpec,
  CounsellingAccessLog,
  CounsellingAppointment,
  HabitProgramme,
  HubPaymentTransaction,
  IndividualProfile,
  ManagementRolePermissions,
  N3cAssessmentVersion,
  N3cIndividualAssessment,
  N3cInterpretationRulesConfig,
  N3cQuestionItem,
  N3cRelationshipReport,
  PromoCoupon,
  RestrictedCounsellingNote,
  ServiceCatalogItem,
} from '../../types/counsellingAndHub';
import { apiRequest } from '../../utils/api';
import { N3cAdminConsole } from '../n3c/N3cAdminConsole';

interface CounsellingAndHubAdminModuleProps {
  token: string;
  userRole: string;
}

interface AdminOverviewData {
  actorRole: string;
  services: ServiceCatalogItem[];
  coupons: PromoCoupon[];
  games: BrainGameSpec[];
  permissions: ManagementRolePermissions[];
  counsellors: Array<{ id: string; name: string; email: string; role: string; designation: string; credentialVerified: boolean }>;
  appointments: CounsellingAppointment[];
  assignedClinicalNotes: RestrictedCounsellingNote[];
  n3cCases: Array<{ assessment: N3cIndividualAssessment; report: N3cRelationshipReport }>;
  n3cQuestions?: N3cQuestionItem[];
  n3cVersions?: N3cAssessmentVersion[];
  n3cInterpretationRules?: N3cInterpretationRulesConfig;
  habitCases: HabitProgramme[];
  independentProfiles: IndividualProfile[];
  transactions: HubPaymentTransaction[];
  accessLogs: CounsellingAccessLog[];
  analytics: {
    totalIndependentStudents: number;
    totalCounsellingClients: number;
    totalAppointments: number;
    escalatedAppointments: number;
    totalGameAttempts: number;
    activeSubscriptions: number;
    totalRevenueInr: number;
  };
}

export const CounsellingAndHubAdminModule: React.FC<CounsellingAndHubAdminModuleProps> = ({
  token,
  userRole,
}) => {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<
    'analytics' | 'n3c_admin' | 'services' | 'appointments' | 'clinical_desk' | 'games' | 'permissions'
  >(() => (userRole === 'counsellor' ? 'clinical_desk' : 'analytics'));

  // New Coupon form
  const [couponCode, setCouponCode] = useState('');
  const [couponPct, setCouponPct] = useState(25);
  const [couponMax, setCouponMax] = useState(400);

  // Inline service price draft
  const [priceEdits, setPriceEdits] = useState<Record<string, number>>({});

  // Counsellor Note form (strictly assigned clients)
  const [noteClientId, setNoteClientId] = useState('');
  const [noteObs, setNoteObs] = useState('');
  const [notePlan, setNotePlan] = useState('');
  const [noteClientVisible, setNoteClientVisible] = useState('');
  const [noteRisk, setNoteRisk] = useState<RestrictedCounsellingNote['riskEscalationStatus']>('None');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AdminOverviewData>(
        '/api/admin/counselling-hub/overview',
        {},
        token || undefined,
      );
      setData(res);
      const map: Record<string, number> = {};
      for (const s of res.services) map[s.id] = s.priceInr;
      setPriceEdits(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Counselling & Student Hub console.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((c) => (c === msg ? null : c)), 4000);
  };

  async function handleUpdateService(svc: ServiceCatalogItem, nextActive?: boolean) {
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/counselling-hub/services/${svc.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            priceInr: priceEdits[svc.id] ?? svc.priceInr,
            active: nextActive !== undefined ? nextActive : svc.active,
          }),
        },
        token || undefined,
      );
      flash(`Updated "${svc.name}" live on public catalogue.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update service.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setBusy(true);
    try {
      await apiRequest(
        '/api/admin/counselling-hub/coupons',
        {
          method: 'POST',
          body: JSON.stringify({ code: couponCode, discountPct: couponPct, maxDiscountInr: couponMax }),
        },
        token || undefined,
      );
      setCouponCode('');
      flash('Promo coupon published.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create coupon.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAssignCounsellor(appointmentId: string, counsellorId: string) {
    if (!counsellorId) return;
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/counselling-hub/appointments/${appointmentId}/assign`,
        { method: 'PATCH', body: JSON.stringify({ counsellorId, status: 'Assigned' }) },
        token || undefined,
      );
      flash('Counsellor allocated cleanly with audit log.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to assign counsellor.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveClinicalNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteClientId || !noteObs.trim()) return;
    setBusy(true);
    try {
      await apiRequest(
        '/api/admin/counselling-hub/clinical-notes',
        {
          method: 'POST',
          body: JSON.stringify({
            clientUserId: noteClientId,
            observations: noteObs,
            interventionPlan: notePlan,
            clientVisibleActionPlan: noteClientVisible,
            riskEscalationStatus: noteRisk,
          }),
        },
        token || undefined,
      );
      setNoteObs('');
      setNotePlan('');
      setNoteClientVisible('');
      flash('Restricted clinical note saved & access audited.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Access denied or failed saving note.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleGame(game: BrainGameSpec, field: 'active' | 'freeTierAvailable') {
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/counselling-hub/games/${game.id}`,
        { method: 'PATCH', body: JSON.stringify({ [field]: !game[field] }) },
        token || undefined,
      );
      flash(`Updated ${game.name}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update game.');
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePermission(
    roleIdx: number,
    field: keyof Omit<ManagementRolePermissions, 'roleKey' | 'label'>,
  ) {
    if (!data) return;
    const updated = data.permissions.map((p, idx) =>
      idx === roleIdx ? { ...p, [field]: !p[field] } : p,
    );
    setBusy(true);
    try {
      await apiRequest(
        '/api/admin/counselling-hub/permissions',
        { method: 'PATCH', body: JSON.stringify({ permissions: updated }) },
        token || undefined,
      );
      flash('Management permissions updated.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update permissions.');
    } finally {
      setBusy(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
        Loading Personal Counselling &amp; Independent Student Hub Management Console...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#142B46] via-[#1C3D5E] to-[#142B46] p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6B66D]/20 px-3 py-0.5 text-[11px] font-bold text-[#F3D892]">
            <HeartHandshake className="h-3.5 w-3.5" /> The Counsellor AI · Personal Counselling &amp; Student Hub Control
          </span>
          <h2 className="font-display text-2xl font-extrabold">Counselling Centre &amp; Student Hub Management</h2>
          <p className="text-xs text-slate-200">
            Configure services, pricing, coupons, 10 Brain Games, counsellor allocations, N3C/Habit cases &amp; strict privacy permissions — isolated from School ERP records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/counselling" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#D6B66D] px-3 py-2 text-xs font-extrabold text-[#142B46]">
            Public Counselling ↗
          </a>
          <a href="/student-hub" target="_blank" rel="noopener noreferrer" className="rounded-lg bg-white/15 border border-white/25 px-3 py-2 text-xs font-bold text-white">
            Public Student Hub ↗
          </a>
          <button type="button" onClick={() => void loadData()} className="inline-flex items-center gap-1 rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold text-white">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" /> {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'analytics', label: 'Revenue, Enrolments & Logs', icon: BarChart3, show: userRole !== 'counsellor' },
          { id: 'n3c_admin', label: '4D N3C Framework & Cases', icon: HeartHandshake, show: true },
          { id: 'services', label: 'Services, Pricing & Coupons', icon: CreditCard, show: userRole === 'super_admin' },
          { id: 'appointments', label: 'Counselling Bookings & Allocation', icon: Users, show: true },
          { id: 'clinical_desk', label: 'Assigned Counsellor Desk (Private)', icon: Lock, show: userRole === 'counsellor' || userRole === 'counselling_manager' },
          { id: 'games', label: 'Brain Games Catalogue (10)', icon: Brain, show: userRole === 'super_admin' },
          { id: 'permissions', label: 'Role Permissions Matrix', icon: ShieldCheck, show: userRole === 'super_admin' },
        ]
          .filter((x) => x.show)
          .map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                  tab === t.id ? 'bg-[#142B46] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
      </div>

      {/* TAB 1B: 4D N3C FRAMEWORK, QUESTIONNAIRE, VERSIONS, RULES & CASES */}
      {tab === 'n3c_admin' && data && data.n3cInterpretationRules && (
        <N3cAdminConsole
          token={token}
          userRole={userRole}
          cases={data.n3cCases}
          questions={data.n3cQuestions || []}
          versions={data.n3cVersions || []}
          rules={data.n3cInterpretationRules}
          counsellors={data.counsellors}
          onRefresh={loadData}
          onFlash={flash}
          onError={(msg) => setError(msg)}
        />
      )}

      {/* TAB 1: ANALYTICS & REVENUE */}
      {tab === 'analytics' && data && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Independent Students</p>
              <p className="text-2xl font-extrabold text-[#142B46]">{data.analytics.totalIndependentStudents}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Counselling Clients</p>
              <p className="text-2xl font-extrabold text-indigo-900">{data.analytics.totalCounsellingClients}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Appointments</p>
              <p className="text-2xl font-extrabold text-[#142B46]">{data.analytics.totalAppointments}</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
              <p className="text-[10px] font-bold text-rose-800 uppercase">Risk Escalations</p>
              <p className="text-2xl font-extrabold text-rose-700">{data.analytics.escalatedAppointments}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[10px] font-bold text-slate-500 uppercase">Active Plans</p>
              <p className="text-2xl font-extrabold text-emerald-700">{data.analytics.activeSubscriptions}</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <p className="text-[10px] font-bold text-amber-900 uppercase">Direct Revenue</p>
              <p className="text-2xl font-extrabold font-mono text-amber-900">₹{data.analytics.totalRevenueInr}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#142B46]">Independent Student &amp; Client Registrations</h3>
              <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                {data.independentProfiles.map((p) => (
                  <div key={p.id} className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900">{p.fullName} ({p.classOrEducationLevel})</p>
                      <p className="text-[10px] text-slate-500">{p.email} · {p.city} · {p.isMinor ? 'Minor (Guardian Consent)' : 'Adult'}</p>
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">{p.accountScope}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-sm font-extrabold text-[#142B46]">Recent Payment Transactions &amp; Receipts</h3>
              {data.transactions.length === 0 ? (
                <p className="text-xs text-slate-500">No direct payments recorded yet.</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                  {data.transactions.map((tx) => (
                    <div key={tx.id} className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-mono font-bold text-[#142B46]">{tx.receiptNo} · {tx.payerName}</p>
                        <p className="text-[10px] text-slate-500">{tx.serviceName} · {tx.paymentMode}</p>
                      </div>
                      <span className="font-mono font-extrabold text-emerald-800">₹{tx.totalPaidInr}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUPER ADMIN SERVICES, PRICING & PROMO COUPONS */}
      {tab === 'services' && data && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <h3 className="font-display text-sm font-extrabold text-[#142B46]">Live Service &amp; Pricing Catalogue (No Code Changes Required)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 font-bold text-slate-700">
                  <tr>
                    <th className="p-3">Service / Programme</th>
                    <th className="p-3">Vertical</th>
                    <th className="p-3">Billing</th>
                    <th className="p-3">Price (₹ INR)</th>
                    <th className="p-3">Status &amp; Save</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.services.map((svc) => (
                    <tr key={svc.id}>
                      <td className="p-3 font-bold text-slate-900">{svc.name}</td>
                      <td className="p-3">{svc.vertical}</td>
                      <td className="p-3">{svc.billingCycle}</td>
                      <td className="p-3">
                        <input
                          type="number"
                          min={0}
                          value={priceEdits[svc.id] ?? svc.priceInr}
                          onChange={(e) => setPriceEdits((prev) => ({ ...prev, [svc.id]: Number(e.target.value) }))}
                          className="w-24 rounded border border-slate-300 px-2 py-1 font-mono"
                        />
                      </td>
                      <td className="p-3 flex flex-wrap gap-1.5">
                        <button type="button" disabled={busy} onClick={() => void handleUpdateService(svc)} className="rounded bg-[#142B46] px-2.5 py-1 text-[11px] font-bold text-white">
                          Save Price
                        </button>
                        <button type="button" disabled={busy} onClick={() => void handleUpdateService(svc, !svc.active)} className={`rounded px-2.5 py-1 text-[11px] font-bold ${svc.active ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-600'}`}>
                          {svc.active ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form onSubmit={handleCreateCoupon} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5"><Tag className="h-4 w-4" /> Promo &amp; Campaign Coupons</h3>
            <div className="flex flex-wrap gap-2 items-center">
              <input type="text" required value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Code (e.g., FESTIVE25)" className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs uppercase" />
              <input type="number" min={1} max={100} value={couponPct} onChange={(e) => setCouponPct(Number(e.target.value))} className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" placeholder="% Off" />
              <input type="number" min={10} value={couponMax} onChange={(e) => setCouponMax(Number(e.target.value))} className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" placeholder="Max ₹ Off" />
              <button type="submit" disabled={busy} className="rounded-lg bg-[#142B46] px-4 py-1.5 text-xs font-bold text-white">Add Coupon</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.coupons.map((c) => (
                <span key={c.code} className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-xs font-bold text-indigo-900">
                  {c.code} · {c.discountPct}% off (max ₹{c.maxDiscountInr})
                </span>
              ))}
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: APPOINTMENTS & COUNSELLOR ALLOCATION */}
      {tab === 'appointments' && data && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-extrabold text-[#142B46]">Personal Counselling Bookings &amp; Counsellor Allocation</h3>
          {data.appointments.length === 0 ? (
            <p className="text-xs text-slate-500">No counselling bookings received yet.</p>
          ) : (
            <div className="space-y-3">
              {data.appointments.map((ap) => (
                <div key={ap.id} className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${ap.emergencyRiskFlagged ? 'border-rose-300 bg-rose-50/70' : 'border-slate-200'}`}>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{ap.clientName}</span>
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-900">{ap.category}</span>
                      {ap.emergencyRiskFlagged && (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          <AlertTriangle className="h-3 w-3" /> EMERGENCY ESCALATION
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600">{ap.concernSummary}</p>
                    <p className="text-[11px] text-slate-500">{ap.mode} · {ap.preferredSlot} · Assigned: <strong>{ap.assignedCounsellorName}</strong></p>
                  </div>
                  {(userRole === 'super_admin' || userRole === 'counselling_manager') && (
                    <select
                      defaultValue={ap.assignedCounsellorId || ''}
                      onChange={(e) => void handleAssignCounsellor(ap.id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="">Assign Counsellor...</option>
                      {data.counsellors.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.role})</option>)}
                    </select>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: RESTRICTED ASSIGNED COUNSELLOR DESK */}
      {tab === 'clinical_desk' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSaveClinicalNote} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-emerald-700" /> Record Restricted Clinical Note (Assigned Clients Only)
            </h3>
            <select required value={noteClientId} onChange={(e) => setNoteClientId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              <option value="">Select Assigned Client...</option>
              {data.appointments.map((a) => <option key={a.id} value={a.clientUserId}>{a.clientName} ({a.category})</option>)}
            </select>
            <textarea rows={3} required value={noteObs} onChange={(e) => setNoteObs(e.target.value)} placeholder="Private clinical observations (never shown to schools or raw to client)..." className="w-full rounded-lg border border-slate-300 p-2.5 text-xs" />
            <textarea rows={2} value={notePlan} onChange={(e) => setNotePlan(e.target.value)} placeholder="Intervention plan..." className="w-full rounded-lg border border-slate-300 p-2.5 text-xs" />
            <textarea rows={2} value={noteClientVisible} onChange={(e) => setNoteClientVisible(e.target.value)} placeholder="Client-visible supportive action plan summary..." className="w-full rounded-lg border border-slate-300 p-2.5 text-xs" />
            <select value={noteRisk} onChange={(e) => setNoteRisk(e.target.value as typeof noteRisk)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              <option value="None">Risk Escalation: None</option>
              <option value="Monitoring">Monitoring</option>
              <option value="Specialist Referral Advised">Specialist / Medical Referral Advised</option>
              <option value="Immediate Crisis Escalation">Immediate Crisis Escalation</option>
            </select>
            <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#142B46] py-2 text-xs font-bold text-white">Save Restricted Note (Audited)</button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#142B46]">My Assigned N3C, Habit &amp; Clinical Records</h3>
            <p className="text-[11px] text-slate-500">Strict isolation active — only clients assigned to your counsellor ID appear here.</p>
            <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
              {data.assignedClinicalNotes.map((n) => (
                <div key={n.id} className="rounded-xl border border-slate-200 p-3 space-y-1">
                  <p className="font-bold text-[#142B46]">{n.sessionDate} · Risk: {n.riskEscalationStatus}</p>
                  <p className="text-slate-700">{n.observations}</p>
                </div>
              ))}
              {data.n3cCases.map(({ assessment, report }) => (
                <div key={assessment.id} className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 space-y-1">
                  <p className="font-bold text-indigo-950">N3C Case: {assessment.personName} ({report.primaryFrictionSource})</p>
                  <p className="text-[11px] text-slate-600">{report.circumstantialPressures[0]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BRAIN GAMES CATALOGUE */}
      {tab === 'games' && data && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-extrabold text-[#142B46]">10 Cognitive Brain Games Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {data.games.map((g) => (
              <div key={g.id} className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">{g.name}</p>
                  <p className="text-[11px] text-slate-500">{g.skillDeveloped} · {g.category}</p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" disabled={busy} onClick={() => void handleToggleGame(g, 'freeTierAvailable')} className={`rounded px-2 py-1 text-[10px] font-bold ${g.freeTierAvailable ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                    {g.freeTierAvailable ? 'Free Tier' : 'Pro Only'}
                  </button>
                  <button type="button" disabled={busy} onClick={() => void handleToggleGame(g, 'active')} className={`rounded px-2 py-1 text-[10px] font-bold ${g.active ? 'bg-blue-100 text-blue-900' : 'bg-slate-200 text-slate-600'}`}>
                    {g.active ? 'Active' : 'Hidden'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: CONFIGURABLE MANAGEMENT PERMISSIONS MATRIX */}
      {tab === 'permissions' && data && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 overflow-x-auto">
          <h3 className="font-display text-sm font-extrabold text-[#142B46] mb-3">Configurable Management Role Permissions</h3>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 font-bold text-slate-700">
              <tr>
                <th className="p-2.5">Role</th>
                <th className="p-2.5">Pricing &amp; Services</th>
                <th className="p-2.5">Allocate Counsellors</th>
                <th className="p-2.5">Assigned Clinical Notes</th>
                <th className="p-2.5">N3C &amp; Habits</th>
                <th className="p-2.5">Student Hub &amp; Games</th>
                <th className="p-2.5">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.permissions.map((perm, idx) => (
                <tr key={perm.roleKey}>
                  <td className="p-2.5 font-bold text-slate-900">{perm.label}</td>
                  {(
                    [
                      'canConfigurePricingAndServices',
                      'canAllocateCounsellors',
                      'canAccessAssignedClinicalNotes',
                      'canManageN3cAndHabitTemplates',
                      'canManageStudentHubAndGames',
                      'canViewRevenueAndSubscriptions',
                    ] as const
                  ).map((field) => (
                    <td key={field} className="p-2.5">
                      <input
                        type="checkbox"
                        checked={perm[field]}
                        disabled={busy}
                        onChange={() => void handleTogglePermission(idx, field)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
