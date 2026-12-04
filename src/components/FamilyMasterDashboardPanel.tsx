import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  IndianRupee,
  MessageCircle,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { FamilyAccount, FeeLedgerAccount, StudentRecord } from '../types';
import { apiRequest } from '../utils/api';

interface FamilyMasterDashboardPanelProps {
  students: StudentRecord[];
  feeAccounts: FeeLedgerAccount[];
  familyAccounts: FamilyAccount[];
  token: string;
  canEditStudents: boolean;
  onRefresh: () => Promise<void>;
}

const INR = new Intl.NumberFormat('en-IN');
const fmtInr = (n: number) => `₹${INR.format(Math.round(n || 0))}`;

interface UnifiedFamilyRow {
  familyId: string;
  familyCode: string;
  guardianName: string;
  phone: string;
  email: string;
  address: string;
  children: StudentRecord[];
  totalDemandInr: number;
  totalPaidInr: number;
  totalOutstandingInr: number;
  isActive: boolean;
}

export const FamilyMasterDashboardPanel: React.FC<FamilyMasterDashboardPanelProps> = ({
  students,
  feeAccounts,
  familyAccounts,
  token,
  canEditStudents,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [childCountFilter, setChildCountFilter] = useState<'ALL' | '1' | '2' | '3+'>('ALL');
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    admissionNo: '',
    rollNo: '',
    classSection: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    address: '',
    house: '',
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const feeByStudent = useMemo(
    () => new Map(feeAccounts.filter((f) => f.studentId).map((f) => [f.studentId!, f])),
    [feeAccounts],
  );

  /** Build unique Family entities — NEVER double-counting siblings! */
  const uniqueFamilies = useMemo<UnifiedFamilyRow[]>(() => {
    const claimedStudentIds = new Set<string>();
    const families: UnifiedFamilyRow[] = [];

    // 1. Confirmed / existing FamilyAccount records
    const mergedFamilies = familyAccounts.filter((f) => f.status !== 'Dismissed');
    mergedFamilies.forEach((fam, idx) => {
      const childSet = new Set<string>(fam.memberStudentIds || []);
      const children = students.filter((s) => childSet.has(s.id));
      children.forEach((c) => claimedStudentIds.add(c.id));

      const totalDemandInr = children.reduce(
        (sum, c) => sum + (feeByStudent.get(c.id)?.yearlyDemandInr ?? c.totalFeeAnnualInr ?? 0),
        0,
      );
      const totalPaidInr = children.reduce(
        (sum, c) => sum + (feeByStudent.get(c.id)?.paidAmountInr ?? 0),
        0,
      );
      const totalOutstandingInr = children.reduce(
        (sum, c) => sum + (feeByStudent.get(c.id)?.balanceFeesInr ?? c.feeBalanceInr ?? 0),
        0,
      );

      families.push({
        familyId: fam.id,
        familyCode: fam.familyCode || `FAM-${String(idx + 1).padStart(4, '0')}`,
        guardianName: fam.guardianName || children[0]?.guardianName || 'Guardian',
        phone: fam.guardianPhone || children[0]?.guardianPhone || '',
        email: fam.parentEmail || children[0]?.guardianEmail || '',
        address: fam.address || children[0]?.address || '',
        children,
        totalDemandInr,
        totalPaidInr,
        totalOutstandingInr,
        isActive: children.length > 0,
      });
    });

    // 2. Group remaining unclaimed students by normalized (guardianPhone + guardianName) so siblings count as ONE family
    const groupedUnclaimed = new Map<string, StudentRecord[]>();
    for (const s of students) {
      if (claimedStudentIds.has(s.id)) continue;
      const phoneKey = (s.guardianPhone || '').replace(/\D/g, '').slice(-10);
      const nameKey = (s.guardianName || '').trim().toLowerCase();
      const key = phoneKey ? `p:${phoneKey}` : `n:${nameKey}:${s.id}`;
      const arr = groupedUnclaimed.get(key) || [];
      arr.push(s);
      groupedUnclaimed.set(key, arr);
    }

    let seq = families.length + 1;
    for (const [k, kids] of groupedUnclaimed.entries()) {
      const first = kids[0];
      const totalDemandInr = kids.reduce(
        (sum, c) => sum + (feeByStudent.get(c.id)?.yearlyDemandInr ?? c.totalFeeAnnualInr ?? 0),
        0,
      );
      const totalPaidInr = kids.reduce(
        (sum, c) => sum + (feeByStudent.get(c.id)?.paidAmountInr ?? 0),
        0,
      );
      const totalOutstandingInr = kids.reduce(
        (sum, c) => sum + (feeByStudent.get(c.id)?.balanceFeesInr ?? c.feeBalanceInr ?? 0),
        0,
      );

      families.push({
        familyId: `auto-${k}`,
        familyCode: `FAM-${String(seq++).padStart(4, '0')}`,
        guardianName: first.guardianName,
        phone: first.guardianPhone,
        email: first.guardianEmail || '',
        address: first.address || '',
        children: kids,
        totalDemandInr,
        totalPaidInr,
        totalOutstandingInr,
        isActive: kids.length > 0,
      });
    }

    return families.sort((a, b) => b.children.length - a.children.length || a.guardianName.localeCompare(b.guardianName));
  }, [students, familyAccounts, feeByStudent]);

  const kpis = useMemo(() => {
    const activeFamilies = uniqueFamilies.filter((f) => f.isActive);
    return {
      uniqueRegisteredFamilies: uniqueFamilies.length,
      activeFamilies: activeFamilies.length,
      allWithdrawnFamilies: uniqueFamilies.filter((f) => !f.isActive).length,
      totalEnrolledStudents: students.length,
      oneChild: activeFamilies.filter((f) => f.children.length === 1).length,
      twoChildren: activeFamilies.filter((f) => f.children.length === 2).length,
      threePlusChildren: activeFamilies.filter((f) => f.children.length >= 3).length,
    };
  }, [uniqueFamilies, students.length]);

  const filteredFamilies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return uniqueFamilies.filter((f) => {
      if (childCountFilter === '1' && f.children.length !== 1) return false;
      if (childCountFilter === '2' && f.children.length !== 2) return false;
      if (childCountFilter === '3+' && f.children.length < 3) return false;
      if (!q) return true;
      return (
        f.familyCode.toLowerCase().includes(q) ||
        f.guardianName.toLowerCase().includes(q) ||
        f.phone.toLowerCase().includes(q) ||
        f.children.some(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.classSection.toLowerCase().includes(q) ||
            c.admissionNo.toLowerCase().includes(q),
        )
      );
    });
  }, [uniqueFamilies, search, childCountFilter]);

  function openStudentEditor(st: StudentRecord) {
    setEditingStudent(st);
    setEditForm({
      name: st.name,
      admissionNo: st.admissionNo,
      rollNo: st.rollNo,
      classSection: st.classSection,
      guardianName: st.guardianName,
      guardianPhone: st.guardianPhone,
      guardianEmail: st.guardianEmail || '',
      address: st.address || '',
      house: st.house || '',
    });
  }

  async function handleSaveStudentEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingStudent) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ addressChangedFlagForTransport: boolean }>(
        `/api/students/${encodeURIComponent(editingStudent.id)}/profile`,
        {
          method: 'PATCH',
          body: JSON.stringify(editForm),
        },
        token,
      );
      setEditingStudent(null);
      await onRefresh();
      setFeedback({
        type: 'ok',
        text: `Updated original student record for ${editForm.name} across Student 360°, Finance & ID Cards.${
          res.addressChangedFlagForTransport ? ' Address changed — transport pickup review flagged.' : ''
        }`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setSaving(false);
    }
  }

  function handleSendFamilyWhatsApp(fam: UnifiedFamilyRow) {
    const cleanPhone = fam.phone.replace(/\D/g, '');
    const childNames = fam.children.map((c) => `${c.name} (${c.classSection})`).join(', ');
    const text = `Dear ${fam.guardianName}, unified family update for ${childNames} (Family ID: ${fam.familyCode}). Combined fee balance: ${fmtInr(fam.totalOutstandingInr)}. — School Office`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="space-y-4" data-testid="family-master-dashboard-panel">
      {/* Critical Distinction KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
        <div className="rounded-xl border border-[#142B46]/20 bg-[#142B46] text-white p-3">
          <p className="text-[10px] font-bold uppercase text-[#D6B66D]">Unique Active Families</p>
          <p className="text-xl font-extrabold">{kpis.activeFamilies}</p>
          <p className="text-[10px] text-slate-300">Never double-counts siblings</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-[10px] font-bold uppercase text-slate-500">Enrolled Students</p>
          <p className="text-xl font-extrabold text-slate-900">{kpis.totalEnrolledStudents}</p>
          <p className="text-[10px] text-slate-500">Across all unique families</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-bold uppercase text-slate-500">1-Child Families</p>
          <p className="text-xl font-extrabold text-slate-900">{kpis.oneChild}</p>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3">
          <p className="text-[10px] font-bold uppercase text-indigo-700">2-Child Families</p>
          <p className="text-xl font-extrabold text-indigo-900">{kpis.twoChildren}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-[10px] font-bold uppercase text-emerald-700">3+ Children Families</p>
          <p className="text-xl font-extrabold text-emerald-900">{kpis.threePlusChildren}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="text-[10px] font-bold uppercase text-amber-800">All-Withdrawn Families</p>
          <p className="text-xl font-extrabold text-amber-950">{kpis.allWithdrawnFamilies}</p>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Family ID (FAM-...), guardian, phone, or any child..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs"
          />
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-bold">
          {(['ALL', '1', '2', '3+'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setChildCountFilter(k)}
              className={`rounded-md px-2.5 py-1 ${
                childCountFilter === k ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {k === 'ALL' ? 'All Families' : `${k} Child${k === '1' ? '' : 'ren'}`}
            </button>
          ))}
        </div>
      </div>

      {/* Family Cards with Direct Child Editing & Family-Wise Fees */}
      <div className="space-y-3">
        {filteredFamilies.slice(0, 35).map((fam) => (
          <div key={fam.familyId} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="rounded-md bg-[#142B46] px-2 py-0.5 font-mono text-[10px] font-bold text-[#D6B66D]">
                    {fam.familyCode}
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">{fam.guardianName}</span>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-800 inline-flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {fam.children.length} Child{fam.children.length === 1 ? '' : 'ren'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Phone: {fam.phone || '—'} {fam.email ? `· ${fam.email}` : ''}{' '}
                  {fam.address ? `· ${fam.address}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-right">
                  <p className="text-[10px] text-slate-500 flex items-center justify-end gap-1">
                    <IndianRupee className="h-3 w-3" />
                    Combined Family Fee (Paid / Due)
                  </p>
                  <p className="font-mono font-bold">
                    <span className="text-emerald-700">{fmtInr(fam.totalPaidInr)}</span> /{' '}
                    <span className={fam.totalOutstandingInr > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                      {fmtInr(fam.totalOutstandingInr)}
                    </span>
                  </p>
                </div>
                {fam.phone && (
                  <button
                    type="button"
                    onClick={() => handleSendFamilyWhatsApp(fam)}
                    title="Send 1 deduplicated family message covering all siblings"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    1-Msg Family Alert
                  </button>
                )}
              </div>
            </div>

            {/* Associated Children — Click to Edit Original Student Record */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {fam.children.map((child) => {
                const feeAcc = feeByStudent.get(child.id);
                const childDue = feeAcc?.balanceFeesInr ?? child.feeBalanceInr ?? 0;
                return (
                  <div
                    key={child.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">
                        {child.name} <span className="text-indigo-700">(Cl. {child.classSection})</span>
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Adm: {child.admissionNo} · Roll: {child.rollNo} · Due:{' '}
                        <strong className={childDue > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                          {childDue > 0 ? fmtInr(childDue) : 'Paid'}
                        </strong>
                      </p>
                    </div>
                    {canEditStudents && (
                      <button
                        type="button"
                        onClick={() => openStudentEditor(child)}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[10px] font-bold text-indigo-800 hover:bg-indigo-50 shrink-0"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Direct Edit Original Student Record Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveStudentEdit}
            className="w-full max-w-lg rounded-2xl bg-white shadow-xl border border-slate-200 p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Edit Original Student Record — {editingStudent.name}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Updates single source of truth across Student 360°, Finance Ledger, Transport &amp; ID Cards.
                </p>
              </div>
              <button type="button" onClick={() => setEditingStudent(null)} className="p-1 text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="font-bold text-slate-700">
                Student Name *
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </label>
              <label className="font-bold text-slate-700">
                Admission No (Unique) *
                <input
                  type="text"
                  required
                  value={editForm.admissionNo}
                  onChange={(e) => setEditForm((p) => ({ ...p, admissionNo: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label className="font-bold text-slate-700">
                Class &amp; Section *
                <input
                  type="text"
                  required
                  value={editForm.classSection}
                  onChange={(e) => setEditForm((p) => ({ ...p, classSection: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </label>
              <label className="font-bold text-slate-700">
                Roll No
                <input
                  type="text"
                  value={editForm.rollNo}
                  onChange={(e) => setEditForm((p) => ({ ...p, rollNo: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </label>
              <label className="font-bold text-slate-700">
                Guardian Name
                <input
                  type="text"
                  value={editForm.guardianName}
                  onChange={(e) => setEditForm((p) => ({ ...p, guardianName: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </label>
              <label className="font-bold text-slate-700">
                Guardian Phone
                <input
                  type="text"
                  value={editForm.guardianPhone}
                  onChange={(e) => setEditForm((p) => ({ ...p, guardianPhone: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </label>
              <label className="col-span-2 font-bold text-slate-700">
                Residential Address (Flags Transport Review on Change)
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#142B46] px-4 py-1.5 font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save to Student Record'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
