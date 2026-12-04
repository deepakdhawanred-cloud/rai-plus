import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  Palette,
  Printer,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ID_CARD_STATUSES,
  type IdCardCategory,
  type IdCardRecord,
  type IdCardStatus,
  type IdCardTemplateConfig,
} from '../../types/idCardAndFamily';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';
import { triggerCsvDownload } from '../../utils/csvExport';

interface IdCardGeneratorModuleProps {
  data: WorkspaceData;
  token: string;
}

interface HolderCardRow {
  holderType: 'student' | 'staff';
  holderId: string;
  name: string;
  code: string;
  rollNo?: string;
  classSection?: string;
  house?: string;
  guardianName?: string;
  designation?: string;
  department: string;
  emergencyContact: string;
  category: IdCardCategory;
  card: IdCardRecord | null;
  status: IdCardStatus;
}

interface IdCardOverview {
  school: { id: string; name: string; code: string; city: string; session: string } | null;
  templates: IdCardTemplateConfig[];
  studentCards: HolderCardRow[];
  staffCards: HolderCardRow[];
  summary: {
    totalStudentCards: number;
    totalStaffCards: number;
    generated: number;
    pendingApprovals: number;
    pendingPrinting: number;
    issued: number;
    expired: number;
    replacementRequests: number;
    deactivated: number;
  };
  canApprove: boolean;
  canDesignTemplates: boolean;
}

type IdTab = 'students' | 'staff' | 'studio' | 'verify';

export const IdCardGeneratorModule: React.FC<IdCardGeneratorModuleProps> = ({ data, token }) => {
  const [subTab, setSubTab] = useState<IdTab>('students');
  const [overview, setOverview] = useState<IdCardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<IdCardStatus | 'ALL'>('ALL');
  const [selectedTemplateCat, setSelectedTemplateCat] = useState<IdCardCategory>('Student');
  const [verifyTokenInput, setVerifyTokenInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<Record<string, unknown> | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<IdCardOverview>('/api/id-cards/overview', { method: 'GET' }, token);
      setOverview(res);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const classes = useMemo(() => {
    const s = new Set<string>();
    (overview?.studentCards || []).forEach((c) => c.classSection && s.add(c.classSection));
    return Array.from(s).sort();
  }, [overview]);

  const activeRows = useMemo(() => {
    const source = subTab === 'staff' ? overview?.staffCards || [] : overview?.studentCards || [];
    const q = search.trim().toLowerCase();
    return source.filter((r) => {
      if (subTab === 'students' && classFilter !== 'ALL' && r.classSection !== classFilter) return false;
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        (r.card?.cardNumber || '').toLowerCase().includes(q)
      );
    });
  }, [overview, subTab, classFilter, statusFilter, search]);

  const activeTemplate = useMemo(
    () =>
      overview?.templates.find((t) => t.category === selectedTemplateCat) ||
      overview?.templates[0] ||
      null,
    [overview, selectedTemplateCat],
  );

  async function handleBulkGenerate(holderType: 'student' | 'staff') {
    setFeedback(null);
    const res = await apiRequest<{ createdCount: number; updatedCount: number }>(
      '/api/id-cards/generate',
      {
        method: 'POST',
        body: JSON.stringify({
          holderType,
          classSection: holderType === 'student' ? classFilter : undefined,
        }),
      },
      token,
    );
    setFeedback(
      `Bulk ID generation complete: ${res.createdCount} new draft(s) created, ${res.updatedCount} refreshed.`,
    );
    await loadOverview();
  }

  async function handleStatusUpdate(cardId: string, nextStatus: IdCardStatus) {
    setFeedback(null);
    try {
      await apiRequest(
        `/api/id-cards/${encodeURIComponent(cardId)}/status`,
        { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) },
        token,
      );
      setFeedback(`Card lifecycle updated → ${nextStatus}.`);
      await loadOverview();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Status update failed.');
    }
  }

  async function handleSaveTemplate(tpl: IdCardTemplateConfig) {
    await apiRequest(
      `/api/id-cards/templates/${encodeURIComponent(tpl.id)}`,
      { method: 'PUT', body: JSON.stringify(tpl) },
      token,
    );
    setFeedback(`Saved "${tpl.templateName}" template for ${tpl.category}.`);
    await loadOverview();
  }

  async function handleVerifyQr(e: React.FormEvent) {
    e.preventDefault();
    if (!verifyTokenInput.trim()) return;
    try {
      const res = await fetch(`/api/id-cards/verify/${encodeURIComponent(verifyTokenInput.trim())}`);
      const json = (await res.json()) as Record<string, unknown>;
      setVerifyResult(json);
    } catch {
      setVerifyResult({ valid: false, message: 'Verification failed' });
    }
  }

  /** Print CR80 (85.60 × 53.98 mm) Front & Back ID Cards arranged cleanly on A4 sheets */
  function handlePrintCr80(rowsToPrint: HolderCardRow[]) {
    if (rowsToPrint.length === 0) return;
    const win = window.open('', '_blank', 'width=960,height=720');
    if (!win) return;
    const schoolName = overview?.school?.name || data.activeSchool?.name || 'Virat International School';
    const schoolCity = overview?.school?.city || '';

    const cardsHtml = rowsToPrint
      .map((r) => {
        const tpl =
          overview?.templates.find((t) => t.category === r.category) || overview?.templates[0];
        const primary = tpl?.primaryColor || '#142B46';
        const accent = tpl?.accentColor || '#D6B66D';
        const qrToken = r.card?.verificationToken || 'DRAFT-PREVIEW';
        return `
          <div class="pair">
            <div class="cr80" style="border-top: 8px solid ${primary}; background:${tpl?.backgroundColor || '#fff'}">
              <div class="hdr" style="background:${primary};color:#fff">
                <div class="sch">${schoolName}</div>
                <div class="sub">${r.category.toUpperCase()} ID CARD · ${r.card?.academicSession || '2026-27'}</div>
              </div>
              <div class="body">
                <div class="avatar" style="border-color:${accent}">${r.name.slice(0, 2).toUpperCase()}</div>
                <div class="info">
                  <div class="name">${r.name}</div>
                  <div><strong>ID:</strong> ${r.code} ${r.card?.cardNumber ? `(${r.card.cardNumber})` : ''}</div>
                  <div><strong>${r.holderType === 'student' ? 'Class' : 'Role'}:</strong> ${r.holderType === 'student' ? r.classSection : `${r.designation || ''} · ${r.department}`}</div>
                  ${tpl?.showGuardianName && r.guardianName ? `<div><strong>Guardian:</strong> ${r.guardianName}</div>` : ''}
                  <div class="valid" style="color:${primary}">${tpl?.validityLabel || 'Valid 2026-27'}</div>
                </div>
              </div>
            </div>
            ${
              tpl?.showBackSide
                ? `<div class="cr80 back" style="border-bottom: 6px solid ${primary}">
                    <div class="back-top">
                      <div><strong>Verification Token (QR)</strong></div>
                      <div class="qrbox">${qrToken}</div>
                    </div>
                    <div class="back-meta">
                      ${tpl.showEmergencyContact && r.emergencyContact ? `<div>Emergency: ${r.emergencyContact}</div>` : ''}
                      <div>Campus: ${schoolName}${schoolCity ? `, ${schoolCity}` : ''}</div>
                      <div>If found, please return to School Office.</div>
                    </div>
                    <div class="sig">${tpl.authorizedSignatoryLabel || 'Principal Signature'}</div>
                  </div>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    win.document.write(`
      <html><head><title>CR80 ID Cards — ${schoolName}</title>
      <style>
        @page { size: A4; margin: 10mm; }
        body { font-family: Arial, sans-serif; margin: 0; padding: 12px; color: #0f172a; }
        .grid { display: flex; flex-wrap: wrap; gap: 8mm; }
        .pair { display: flex; gap: 4mm; page-break-inside: avoid; }
        .cr80 { width: 85.6mm; height: 53.98mm; border: 1px solid #cbd5e1; border-radius: 3mm; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
        .hdr { padding: 2.5mm 3mm; }
        .sch { font-size: 9pt; font-weight: 800; }
        .sub { font-size: 6.5pt; opacity: 0.9; letter-spacing: 0.5px; }
        .body { display: flex; gap: 3mm; padding: 3mm; align-items: center; flex: 1; }
        .avatar { width: 16mm; height: 20mm; border: 2px solid #D6B66D; border-radius: 2mm; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13pt; background: #f8fafc; }
        .info { font-size: 7.5pt; line-height: 1.35; }
        .name { font-size: 9.5pt; font-weight: 800; margin-bottom: 1mm; }
        .valid { font-size: 6.5pt; font-weight: 700; margin-top: 1mm; }
        .back { padding: 3mm; font-size: 7pt; }
        .qrbox { margin-top: 1.5mm; display: inline-block; padding: 1.5mm 2.5mm; border: 1.5px dashed #142B46; font-family: monospace; font-weight: 800; font-size: 7.5pt; }
        .sig { text-align: right; font-weight: 700; border-top: 1px solid #cbd5e1; padding-top: 1.5mm; font-size: 6.5pt; }
      </style></head>
      <body><div class="grid">${cardsHtml}</div></body></html>
    `);
    win.document.close();
    win.print();
  }

  function handleExportRegisterCsv() {
    const headers = [
      'CardNumber',
      'Type',
      'Name',
      'Code',
      'ClassOrDept',
      'Status',
      'ValidUntil',
      'ApprovedBy',
      'IssuedAt',
    ];
    const rows = activeRows.map((r) => [
      r.card?.cardNumber || 'Not Generated',
      r.holderType,
      r.name,
      r.code,
      r.classSection || r.department,
      r.status,
      r.card?.validUntil || '—',
      r.card?.approvedBy || '—',
      r.card?.issuedAt || '—',
    ]);
    triggerCsvDownload(`id-card-register-${subTab}.csv`, headers, rows);
  }

  return (
    <div className="space-y-5" data-testid="id-card-generator-module">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#142B46] text-[#D6B66D]">
                <BadgeCheck className="h-4 w-4" />
              </span>
              <h1 className="text-lg font-extrabold text-slate-900">
                Smart ID Card Generator &amp; CR80 Automation Studio
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Single-source-of-truth Student &amp; Staff ID cards, 11-stage approval lifecycle, secure QR verification tokens,
              custom Design Studio &amp; CR80 (85.60 × 53.98 mm) A4 bulk printing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {overview && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <p className="text-[10px] font-bold uppercase text-slate-500">Student / Staff</p>
              <p className="text-base font-extrabold text-slate-900">
                {overview.summary.totalStudentCards} / {overview.summary.totalStaffCards}
              </p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-2.5">
              <p className="text-[10px] font-bold uppercase text-indigo-700">Generated</p>
              <p className="text-base font-extrabold text-indigo-900">{overview.summary.generated}</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5">
              <p className="text-[10px] font-bold uppercase text-amber-800">Pending Approval</p>
              <p className="text-base font-extrabold text-amber-950">{overview.summary.pendingApprovals}</p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-2.5">
              <p className="text-[10px] font-bold uppercase text-blue-700">Ready to Print</p>
              <p className="text-base font-extrabold text-blue-900">{overview.summary.pendingPrinting}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
              <p className="text-[10px] font-bold uppercase text-emerald-700">Issued</p>
              <p className="text-base font-extrabold text-emerald-900">{overview.summary.issued}</p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5">
              <p className="text-[10px] font-bold uppercase text-rose-700">Deactivated / Repl.</p>
              <p className="text-base font-extrabold text-rose-900">
                {overview.summary.deactivated} / {overview.summary.replacementRequests}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {(
            [
              { id: 'students', label: `Student ID Cards (${overview?.studentCards.length || 0})`, icon: Users },
              { id: 'staff', label: `Staff ID Cards (${overview?.staffCards.length || 0})`, icon: ShieldCheck },
              { id: 'studio', label: 'CR80 Design Studio', icon: Palette },
              { id: 'verify', label: 'Secure QR Verification', icon: QrCode },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  subTab === t.id ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {loading && !overview ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading Smart ID Card Studio...
        </div>
      ) : (
        overview && (
          <>
            {(subTab === 'students' || subTab === 'staff') && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 flex-1">
                    <div className="relative min-w-[200px] flex-1">
                      <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, admission/emp ID, card number..."
                        className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-xs"
                      />
                    </div>
                    {subTab === 'students' && (
                      <select
                        value={classFilter}
                        onChange={(e) => setClassFilter(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="ALL">All Classes</option>
                        {classes.map((c) => (
                          <option key={c} value={c}>
                            Class {c}
                          </option>
                        ))}
                      </select>
                    )}
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as IdCardStatus | 'ALL')}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="ALL">All Lifecycle Statuses</option>
                      {ID_CARD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleBulkGenerate(subTab === 'staff' ? 'staff' : 'student')}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Bulk Generate Drafts
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintCr80(activeRows.slice(0, 20))}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Bulk CR80 Print (A4)
                    </button>
                    <button
                      type="button"
                      onClick={handleExportRegisterCsv}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Register CSV
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                        <th className="py-2 px-2 font-bold">Holder</th>
                        <th className="py-2 px-2 font-bold">Card No &amp; QR Token</th>
                        <th className="py-2 px-2 font-bold">Class / Dept</th>
                        <th className="py-2 px-2 font-bold">Lifecycle Status</th>
                        <th className="py-2 px-2 text-right font-bold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeRows.slice(0, 40).map((row) => (
                        <tr key={`${row.holderType}-${row.holderId}`}>
                          <td className="py-2 px-2">
                            <p className="font-bold text-slate-900">{row.name}</p>
                            <p className="text-[10px] text-slate-500">
                              {row.code} {row.designation ? `· ${row.designation}` : ''}
                            </p>
                          </td>
                          <td className="py-2 px-2 font-mono text-[11px]">
                            <p className="font-bold text-[#142B46]">{row.card?.cardNumber || '—'}</p>
                            {row.card && (
                              <p className="text-[10px] text-slate-500">
                                {row.card.verificationToken} ({row.card.tokenActive ? 'Active' : 'Invalidated'})
                              </p>
                            )}
                          </td>
                          <td className="py-2 px-2">{row.classSection || row.department}</td>
                          <td className="py-2 px-2">
                            {row.card ? (
                              <select
                                value={row.status}
                                onChange={(e) =>
                                  void handleStatusUpdate(row.card!.id, e.target.value as IdCardStatus)
                                }
                                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold"
                              >
                                {ID_CARD_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                Not Generated
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => handlePrintCr80([row])}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-semibold hover:bg-slate-50"
                            >
                              <Printer className="h-3 w-3" />
                              CR80 Print
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {subTab === 'studio' && activeTemplate && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(['Student', 'Teaching Staff', 'Non-Teaching Staff', 'Management'] as IdCardCategory[]).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedTemplateCat(cat)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                            selectedTemplateCat === cat
                              ? 'bg-[#142B46] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {cat}
                        </button>
                      ),
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="font-bold text-slate-700">
                      Primary Brand Color
                      <input
                        type="color"
                        value={activeTemplate.primaryColor}
                        onChange={(e) =>
                          setOverview((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  templates: prev.templates.map((t) =>
                                    t.id === activeTemplate.id
                                      ? { ...t, primaryColor: e.target.value }
                                      : t,
                                  ),
                                }
                              : prev,
                          )
                        }
                        className="mt-1 block h-9 w-full rounded border border-slate-300"
                      />
                    </label>
                    <label className="font-bold text-slate-700">
                      Accent Color
                      <input
                        type="color"
                        value={activeTemplate.accentColor}
                        onChange={(e) =>
                          setOverview((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  templates: prev.templates.map((t) =>
                                    t.id === activeTemplate.id
                                      ? { ...t, accentColor: e.target.value }
                                      : t,
                                  ),
                                }
                              : prev,
                          )
                        }
                        className="mt-1 block h-9 w-full rounded border border-slate-300"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    {(
                      [
                        ['showDob', 'Show DOB'],
                        ['showBloodGroup', 'Show Blood Group'],
                        ['showGuardianName', 'Show Guardian'],
                        ['showEmergencyContact', 'Show Emergency Contact'],
                        ['showBackSide', 'Print Back Side + QR'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={activeTemplate[key]}
                          onChange={(e) =>
                            setOverview((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    templates: prev.templates.map((t) =>
                                      t.id === activeTemplate.id
                                        ? { ...t, [key]: e.target.checked }
                                        : t,
                                    ),
                                  }
                                : prev,
                            )
                          }
                        />
                        {label}
                      </label>
                    ))}
                  </div>

                  {overview.canDesignTemplates && (
                    <button
                      type="button"
                      onClick={() => void handleSaveTemplate(activeTemplate)}
                      className="rounded-lg bg-[#142B46] px-4 py-2 font-bold text-white hover:bg-[#1E3B5C]"
                    >
                      Save {activeTemplate.category} Template
                    </button>
                  )}
                </div>

                {/* Live CR80 Preview */}
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col items-center justify-center gap-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Live CR80 Preview (85.60 × 53.98 mm)
                  </p>
                  <div
                    className="w-[324px] h-[204px] rounded-xl border border-slate-300 shadow-md overflow-hidden flex flex-col justify-between bg-white"
                    style={{ borderTop: `8px solid ${activeTemplate.primaryColor}` }}
                  >
                    <div
                      className="px-3 py-2 text-white"
                      style={{ backgroundColor: activeTemplate.primaryColor }}
                    >
                      <p className="text-xs font-extrabold">{overview.school?.name || 'Virat International School'}</p>
                      <p className="text-[9px] opacity-90">{activeTemplate.category.toUpperCase()} IDENTITY CARD</p>
                    </div>
                    <div className="p-3 flex items-center gap-3 flex-1">
                      <div
                        className="h-16 w-14 rounded-lg border-2 flex items-center justify-center font-extrabold text-sm bg-slate-50"
                        style={{ borderColor: activeTemplate.accentColor }}
                      >
                        AS
                      </div>
                      <div className="space-y-0.5 text-[11px]">
                        <p className="font-extrabold text-slate-900">Aarav Sharma</p>
                        <p className="text-slate-600">ID: VIS-2026-001 · Class 10-A</p>
                        {activeTemplate.showGuardianName && <p className="text-slate-500">Guardian: Rajesh Sharma</p>}
                        <p className="text-[10px] font-bold" style={{ color: activeTemplate.primaryColor }}>
                          {activeTemplate.validityLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {subTab === 'verify' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs max-w-xl">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <QrCode className="h-4 w-4 text-indigo-700" />
                  Secure QR Token Verification (Privacy-Safe)
                </h3>
                <p className="text-slate-500">
                  Enter any generated card verification token (e.g. <code>VRF-...</code>). Deactivated cards immediately return Inactive, and personal/financial/medical details are never exposed.
                </p>
                <form onSubmit={handleVerifyQr} className="flex gap-2">
                  <input
                    type="text"
                    value={verifyTokenInput}
                    onChange={(e) => setVerifyTokenInput(e.target.value)}
                    placeholder="Enter VRF-... token"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 font-mono font-bold"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#142B46] px-4 py-1.5 font-bold text-white"
                  >
                    Verify Token
                  </button>
                </form>
                {verifyResult && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] space-y-1">
                    <p className="font-bold flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verification Response:
                    </p>
                    <pre className="whitespace-pre-wrap">{JSON.stringify(verifyResult, null, 2)}</pre>
                  </div>
                )}
              </div>
            )}
          </>
        )
      )}
    </div>
  );
};
