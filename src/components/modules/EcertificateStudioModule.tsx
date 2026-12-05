import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileCheck2,
  Layers,
  Palette,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import type { WorkspaceData } from '../../types/workspace';
import type {
  CertificateCategory,
  CertificateEvent,
  CertificateOrientation,
  CertificatePortfolioDomain,
  CertificateTemplate,
  IssuedCertificate,
  SchoolCertificateBranding,
  SchoolCertificateSettings,
} from '../../types/ecertificate';
import { apiRequest } from '../../utils/api';
import {
  buildZipBlob,
  renderCertificatePdfBlob,
  renderCertificatePngDataUrl,
  renderWhatsAppStatusPngDataUrl,
  shareCertificateUserInitiated,
} from '../../utils/ecertificateRenderer';

interface StudioPayload {
  schoolId: string;
  isFamilyPortal: boolean;
  branding: SchoolCertificateBranding;
  settings: SchoolCertificateSettings;
  categories: CertificateCategory[];
  templates: CertificateTemplate[];
  events: CertificateEvent[];
  certificates: IssuedCertificate[];
  students: Array<{
    id: string;
    name: string;
    admissionNo: string;
    rollNo: string;
    classSection: string;
    house: string;
  }>;
  metrics: {
    totalIssued: number;
    participationCount: number;
    positionCount: number;
    pendingCount: number;
    revokedCount: number;
    reissuedCount: number;
  };
  auditLogs: Array<{
    id: string;
    timestamp: string;
    actorName: string;
    actorRole: string;
    action: string;
    detail: string;
  }>;
  capabilities: {
    canCreate: boolean;
    canBulk: boolean;
    canApprove: boolean;
    canRevoke: boolean;
    canTemplates: boolean;
    canBranding: boolean;
    canExport: boolean;
  };
}

type StudioSubTab =
  | 'dashboard'
  | 'create'
  | 'bulk'
  | 'events'
  | 'templates'
  | 'history'
  | 'portfolio'
  | 'verify'
  | 'branding'
  | 'settings';

export const EcertificateStudioModule: React.FC<{
  data: WorkspaceData;
  token: string;
}> = ({ data, token }) => {
  const [studio, setStudio] = useState<StudioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isFamily = data.user.role === 'student' || data.user.role === 'parent';
  const [subTab, setSubTab] = useState<StudioSubTab>(isFamily ? 'portfolio' : 'dashboard');

  // Create Individual / Team Certificate State
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('cat-first');
  const [selectedTemplateId, setSelectedTemplateId] = useState('tpl-academic-excellence');
  const [orientation, setOrientation] = useState<CertificateOrientation>('landscape');
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [isTeamCert, setIsTeamCert] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customCitation, setCustomCitation] = useState('');
  const [isExternal, setIsExternal] = useState(false);
  const [externalIssuer, setExternalIssuer] = useState('');
  const [externalEventName, setExternalEventName] = useState('');
  const [previewPng, setPreviewPng] = useState<string | null>(null);
  const [issuing, setIssuing] = useState(false);

  // Bulk Generation State
  const [bulkEventId, setBulkEventId] = useState('');
  const [bulkTemplateId, setBulkTemplateId] = useState('tpl-participation');
  const [bulkClassFilter, setBulkClassFilter] = useState('ALL');
  const [bulkHouseFilter, setBulkHouseFilter] = useState('ALL');
  const [bulkDefaultCatId, setBulkDefaultCatId] = useState('cat-participation');
  const [bulkOverrides, setBulkOverrides] = useState<Record<string, string>>({});
  const [bulkCsvText, setBulkCsvText] = useState('');
  const [bulkPreview, setBulkPreview] = useState<{
    readyCount: number;
    duplicateCount: number;
    missingCount: number;
    ready: Array<{ studentId: string; studentName: string; classSection: string; admissionNo: string; categoryId: string; achievementTitle: string }>;
    duplicates: Array<{ studentName: string; existingNumber: string; achievementTitle: string }>;
    missing: Array<{ rawInput: string; reason: string }>;
  } | null>(null);
  const [bulkGenerated, setBulkGenerated] = useState<IssuedCertificate[]>([]);
  const [zipProgress, setZipProgress] = useState<string | null>(null);

  // Event Creation State
  const [newEvtName, setNewEvtName] = useState('');
  const [newEvtCategory, setNewEvtCategory] = useState<CertificatePortfolioDomain>('Competition');
  const [newEvtDate, setNewEvtDate] = useState(new Date().toISOString().slice(0, 10));
  const [newEvtDept, setNewEvtDept] = useState('Academics & Co-Curricular');
  const [newEvtDesc, setNewEvtDesc] = useState('');

  // Template Editor State
  const [editingTpl, setEditingTpl] = useState<CertificateTemplate | null>(null);

  // History Filters
  const [histSearch, setHistSearch] = useState('');
  const [histEventFilter, setHistEventFilter] = useState('ALL');
  const [histStatusFilter, setHistStatusFilter] = useState('ALL');

  // Portfolio Student Selector
  const [portfolioStudentId, setPortfolioStudentId] = useState('');

  // Verification Lookup State
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState<Record<string, unknown> | null>(null);

  // Branding & Settings Drafts
  const [brandDraft, setBrandDraft] = useState<SchoolCertificateBranding | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SchoolCertificateSettings | null>(null);

  const loadStudio = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<StudioPayload>(
        `/api/ecertificates/studio?schoolId=${encodeURIComponent(data.activeSchool.id)}`,
        {},
        token,
      );
      setStudio(res);
      setBrandDraft(res.branding);
      setSettingsDraft(res.settings);
      if (!selectedEventId && res.events[0]) setSelectedEventId(res.events[0].id);
      if (!bulkEventId && res.events[0]) setBulkEventId(res.events[0].id);
      if (!portfolioStudentId && res.students[0]) setPortfolioStudentId(res.students[0].id);
      if (!editingTpl && res.templates[0]) setEditingTpl(res.templates[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load Digital E-Certificate Studio.');
    } finally {
      setLoading(false);
    }
  }, [data.activeSchool.id, token]);

  useEffect(() => {
    void loadStudio();
  }, [loadStudio]);

  // Live Preview Canvas for Create Certificate tab
  useEffect(() => {
    if (!studio || (subTab !== 'create' && subTab !== 'templates')) return;
    const tpl =
      (subTab === 'templates' && editingTpl) ||
      studio.templates.find((t) => t.id === selectedTemplateId) ||
      studio.templates[0];
    const evt = studio.events.find((e) => e.id === selectedEventId) || studio.events[0];
    const cat = studio.categories.find((c) => c.id === selectedCategoryId) || studio.categories[0];
    const stus = studio.students.filter((s) => selectedStudentIds.includes(s.id));
    const sampleStu = stus[0] || studio.students[0] || {
      id: 'sample',
      name: 'Aarav Sharma',
      classSection: '10-A',
      admissionNo: 'ADM-1001',
      house: 'Vikram',
    };

    const mockCert: IssuedCertificate = {
      id: 'preview',
      certificateNumber: `${studio.settings.certificateNumberPrefix}-2026-SAMPLE`,
      verificationToken: 'preview-verification-token',
      schoolId: studio.schoolId,
      academicSession: evt?.academicSession || '2026-27',
      eventId: evt?.id || 'evt',
      eventName: isExternal ? externalEventName || 'External Competition' : evt?.name || 'Annual Science Exhibition',
      eventDate: evt?.eventDate || new Date().toISOString().slice(0, 10),
      domain: isExternal ? 'External' : evt?.category || 'Academic',
      categoryId: cat?.id || 'cat-first',
      achievementTitle: customTitle.trim() || cat?.name || 'First Position',
      customCitation: customCitation.trim() || undefined,
      templateId: tpl.id,
      orientation: subTab === 'templates' ? tpl.orientation : orientation,
      studentIds: stus.length > 0 ? stus.map((s) => s.id) : [sampleStu.id],
      studentNames: stus.length > 0 ? stus.map((s) => s.name) : [sampleStu.name],
      primaryStudentId: sampleStu.id,
      primaryStudentName: sampleStu.name,
      classSection: sampleStu.classSection,
      admissionNo: sampleStu.admissionNo,
      isTeamCertificate: isTeamCert && stus.length > 1,
      teamName: teamName || undefined,
      status: 'Valid',
      issuedAt: new Date().toISOString(),
      issuedById: data.user.id,
      issuedByName: data.user.name,
      version: 1,
    };

    let cancelled = false;
    void renderCertificatePngDataUrl({
      certificate: mockCert,
      template: tpl,
      branding: brandDraft || studio.branding,
    }).then((url) => {
      if (!cancelled) setPreviewPng(url);
    });
    return () => {
      cancelled = true;
    };
  }, [
    studio,
    subTab,
    editingTpl,
    selectedTemplateId,
    selectedEventId,
    selectedCategoryId,
    selectedStudentIds,
    orientation,
    isTeamCert,
    teamName,
    customTitle,
    customCitation,
    isExternal,
    externalEventName,
    brandDraft,
    data.user.id,
    data.user.name,
  ]);

  const uniqueClasses = useMemo(
    () => Array.from(new Set((studio?.students || []).map((s) => s.classSection))).sort(),
    [studio],
  );
  const uniqueHouses = useMemo(
    () => Array.from(new Set((studio?.students || []).map((s) => s.house).filter(Boolean))).sort(),
    [studio],
  );

  const filteredStudentsForCreate = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    const list = studio?.students || [];
    if (!q) return list.slice(0, 30);
    return list
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.admissionNo.toLowerCase().includes(q) ||
          s.classSection.toLowerCase().includes(q) ||
          (s.house || '').toLowerCase().includes(q),
      )
      .slice(0, 40);
  }, [studio, studentSearch]);

  const bulkCandidateStudents = useMemo(() => {
    return (studio?.students || []).filter((s) => {
      if (bulkClassFilter !== 'ALL' && s.classSection !== bulkClassFilter) return false;
      if (bulkHouseFilter !== 'ALL' && s.house !== bulkHouseFilter) return false;
      return true;
    });
  }, [studio, bulkClassFilter, bulkHouseFilter]);

  const filteredHistory = useMemo(() => {
    const q = histSearch.trim().toLowerCase();
    return (studio?.certificates || []).filter((c) => {
      if (histEventFilter !== 'ALL' && c.eventId !== histEventFilter) return false;
      if (histStatusFilter !== 'ALL' && c.status !== histStatusFilter) return false;
      if (q) {
        const hay = `${c.certificateNumber} ${c.studentNames.join(' ')} ${c.eventName} ${c.achievementTitle} ${c.classSection}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [studio, histSearch, histEventFilter, histStatusFilter]);

  // Download & Share Actions
  async function handleDownloadPng(cert: IssuedCertificate) {
    if (!studio) return;
    const tpl = studio.templates.find((t) => t.id === cert.templateId) || studio.templates[0];
    const url = await renderCertificatePngDataUrl({ certificate: cert, template: tpl, branding: studio.branding });
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateNumber}-${cert.primaryStudentName.replace(/\s+/g, '_')}.png`;
    a.click();
  }

  async function handleDownloadPdf(cert: IssuedCertificate) {
    if (!studio) return;
    const tpl = studio.templates.find((t) => t.id === cert.templateId) || studio.templates[0];
    const blob = await renderCertificatePdfBlob({ certificate: cert, template: tpl, branding: studio.branding });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateNumber}-${cert.primaryStudentName.replace(/\s+/g, '_')}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleWhatsAppStatusShare(cert: IssuedCertificate) {
    if (!studio) return;
    const tpl = studio.templates.find((t) => t.id === cert.templateId) || studio.templates[0];
    const statusImg = await renderWhatsAppStatusPngDataUrl({
      certificate: cert,
      template: tpl,
      branding: studio.branding,
    });
    const mode = await shareCertificateUserInitiated({
      certificate: cert,
      imageDataUrl: statusImg,
      fileName: `${cert.certificateNumber}-WhatsApp-Status-1080x1920.png`,
    });
    setNotice(
      mode === 'native_share'
        ? 'Opened native mobile share sheet with 1080×1920 WhatsApp Status image.'
        : 'Downloaded 1080×1920 WhatsApp Status image & opened WhatsApp share link (attach image to post on your Status).',
    );
  }

  async function handleBulkDownloadZip(certs: IssuedCertificate[]) {
    if (!studio || certs.length === 0) return;
    setZipProgress(`Rendering 0/${certs.length} certificates...`);
    try {
      const files: Array<{ name: string; data: Uint8Array }> = [];
      for (let i = 0; i < certs.length; i++) {
        const cert = certs[i];
        setZipProgress(`Rendering ${i + 1}/${certs.length}: ${cert.primaryStudentName}...`);
        const tpl = studio.templates.find((t) => t.id === cert.templateId) || studio.templates[0];
        const pngUrl = await renderCertificatePngDataUrl({ certificate: cert, template: tpl, branding: studio.branding });
        const resp = await fetch(pngUrl);
        const buf = new Uint8Array(await resp.arrayBuffer());
        files.push({
          name: `${cert.classSection}/${cert.certificateNumber}-${cert.primaryStudentName.replace(/[^a-z0-9]+/gi, '_')}.png`,
          data: buf,
        });
      }
      const zipBlob = buildZipBlob(files);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rai-plus-certificates-batch-${Date.now()}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice(`Downloaded ZIP archive with ${files.length} high-resolution certificates.`);
    } finally {
      setZipProgress(null);
    }
  }

  async function handleIssueIndividual() {
    if (selectedStudentIds.length === 0) {
      setError('Select at least one student from the roster.');
      return;
    }
    setIssuing(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ certificate: IssuedCertificate }>(
        '/api/ecertificates/issue',
        {
          method: 'POST',
          body: JSON.stringify({
            eventId: selectedEventId,
            categoryId: selectedCategoryId,
            customAchievementTitle: customTitle.trim() || undefined,
            customCitation: customCitation.trim() || undefined,
            templateId: selectedTemplateId,
            orientation,
            studentIds: selectedStudentIds,
            isTeamCertificate: isTeamCert,
            teamName,
            isExternalAchievement: isExternal,
            externalIssuerName: externalIssuer,
            externalEventName,
          }),
        },
        token,
      );
      setNotice(
        `Certificate ${res.certificate.certificateNumber} created (${res.certificate.status}) for ${res.certificate.studentNames.join(', ')}.`,
      );
      setSelectedStudentIds([]);
      setCustomCitation('');
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to issue certificate.');
    } finally {
      setIssuing(false);
    }
  }

  async function handleBulkPreview() {
    setError(null);
    const items: Array<{ studentId?: string; admissionNo?: string; categoryId?: string }> = [];
    if (bulkCsvText.trim()) {
      for (const rawLine of bulkCsvText.trim().split(/\r?\n/)) {
        const [adm, catName] = rawLine.split(',').map((s) => s.trim());
        if (!adm || adm.toLowerCase() === 'admissionno') continue;
        const matchedCat = studio?.categories.find((c) =>
          c.name.toLowerCase().includes((catName || '').toLowerCase()),
        );
        items.push({ admissionNo: adm, categoryId: matchedCat?.id || bulkDefaultCatId });
      }
    } else {
      for (const st of bulkCandidateStudents) {
        items.push({ studentId: st.id, categoryId: bulkOverrides[st.id] || bulkDefaultCatId });
      }
    }
    try {
      const res = await apiRequest<typeof bulkPreview>(
        '/api/ecertificates/bulk-preview',
        {
          method: 'POST',
          body: JSON.stringify({ eventId: bulkEventId, items }),
        },
        token,
      );
      setBulkPreview(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Bulk preview failed.');
    }
  }

  async function handleBulkIssue() {
    if (!bulkPreview || bulkPreview.ready.length === 0) return;
    setIssuing(true);
    setError(null);
    try {
      const res = await apiRequest<{
        createdCount: number;
        skippedDuplicates: number;
        certificates: IssuedCertificate[];
      }>(
        '/api/ecertificates/bulk-issue',
        {
          method: 'POST',
          body: JSON.stringify({
            eventId: bulkEventId,
            templateId: bulkTemplateId,
            items: bulkPreview.ready.map((r) => ({
              studentId: r.studentId,
              categoryId: r.categoryId,
              customAchievementTitle: r.achievementTitle,
            })),
          }),
        },
        token,
      );
      setBulkGenerated(res.certificates);
      setBulkPreview(null);
      setNotice(`Bulk generated ${res.createdCount} certificate(s) (${res.skippedDuplicates} duplicates skipped).`);
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Bulk generation failed.');
    } finally {
      setIssuing(false);
    }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest(
        '/api/ecertificates/events',
        {
          method: 'POST',
          body: JSON.stringify({
            name: newEvtName,
            category: newEvtCategory,
            eventDate: newEvtDate,
            organizingDepartment: newEvtDept,
            description: newEvtDesc,
          }),
        },
        token,
      );
      setNewEvtName('');
      setNewEvtDesc('');
      setNotice('New certificate event created.');
      await loadStudio();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create event.');
    }
  }

  async function handleSaveTemplate(duplicate = false) {
    if (!editingTpl) return;
    setError(null);
    try {
      await apiRequest(
        '/api/ecertificates/templates',
        {
          method: 'POST',
          body: JSON.stringify({
            ...editingTpl,
            id: duplicate ? undefined : editingTpl.id,
            name: duplicate ? `${editingTpl.name} (Copy)` : editingTpl.name,
            isCustom: true,
          }),
        },
        token,
      );
      setNotice(duplicate ? 'Template duplicated to your library.' : 'Custom template saved.');
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to save template.');
    }
  }

  async function handleApproveCert(certId: string) {
    try {
      await apiRequest(`/api/ecertificates/${certId}/approve`, { method: 'POST' }, token);
      setNotice('Certificate approved & officially issued.');
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Approval failed.');
    }
  }

  async function handleRevokeCert(certId: string) {
    const reason = window.prompt('Enter mandatory revocation reason (min 5 chars):');
    if (!reason || reason.trim().length < 5) return;
    try {
      await apiRequest(
        `/api/ecertificates/${certId}/revoke`,
        { method: 'POST', body: JSON.stringify({ reason }) },
        token,
      );
      setNotice('Certificate revoked (history preserved).');
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Revocation failed.');
    }
  }

  async function handleReissueCert(cert: IssuedCertificate) {
    const nextTitle = window.prompt('Corrected Achievement Title:', cert.achievementTitle);
    if (!nextTitle) return;
    const reason = window.prompt('Reason for reissue:', 'Corrected student achievement record') || 'Correction';
    try {
      const res = await apiRequest<{ reissued: IssuedCertificate }>(
        `/api/ecertificates/${cert.id}/reissue`,
        { method: 'POST', body: JSON.stringify({ achievementTitle: nextTitle, reason }) },
        token,
      );
      setNotice(`Reissued as ${res.reissued.certificateNumber} (v${res.reissued.version}). Original marked Reissued.`);
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Reissue failed.');
    }
  }

  async function handleVerifyLookup() {
    if (!verifyCode.trim()) return;
    setError(null);
    try {
      const resp = await fetch(`/api/public/verify-certificate/${encodeURIComponent(verifyCode.trim())}`);
      const json = await resp.json();
      setVerifyResult(json);
    } catch {
      setError('Verification lookup failed.');
    }
  }

  async function handleSaveBranding() {
    if (!brandDraft) return;
    try {
      await apiRequest('/api/ecertificates/branding', { method: 'PUT', body: JSON.stringify(brandDraft) }, token);
      setNotice('School certificate branding saved.');
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save branding.');
    }
  }

  async function handleSaveSettings() {
    if (!settingsDraft) return;
    try {
      await apiRequest('/api/ecertificates/settings', { method: 'PUT', body: JSON.stringify(settingsDraft) }, token);
      setNotice('Certificate studio settings saved.');
      await loadStudio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save settings.');
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading Rai Plus Digital E-Certificate Studio...
      </div>
    );
  }

  if (!studio) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error || 'E-Certificate Studio is restricted for your role.'}
      </div>
    );
  }

  const navTabs: Array<{ id: StudioSubTab; label: string; show: boolean }> = isFamily
    ? [
        { id: 'portfolio', label: 'My Certificates & Achievement Portfolio', show: true },
        { id: 'verify', label: 'Verify Authenticity', show: true },
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', show: true },
        { id: 'create', label: 'Create Certificate', show: studio.capabilities.canCreate },
        { id: 'bulk', label: 'Bulk Generation', show: studio.capabilities.canBulk },
        { id: 'events', label: 'Events', show: true },
        { id: 'templates', label: 'Templates (12+)', show: true },
        { id: 'history', label: 'History & Approvals', show: true },
        { id: 'portfolio', label: 'Student Portfolio', show: true },
        { id: 'verify', label: 'QR Verification', show: true },
        { id: 'branding', label: 'School Branding', show: studio.capabilities.canBranding },
        { id: 'settings', label: 'Settings', show: studio.capabilities.canBranding },
      ];

  const portfolioCerts = studio.certificates.filter(
    (c) => c.studentIds.includes(portfolioStudentId) && c.status === 'Valid',
  );
  const portfolioDomains: CertificatePortfolioDomain[] = [
    'Academic',
    'Sports',
    'Cultural',
    'Competition',
    'Leadership',
    'External',
  ];

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0B1D39] via-[#142B46] to-[#1D3E73] p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {studio.branding.logoUrl && (
              <img
                src={studio.branding.logoUrl}
                alt={studio.branding.schoolName}
                className="h-14 w-14 rounded-xl bg-white p-1.5 object-contain shadow"
              />
            )}
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D6B66D]/20 px-3 py-0.5 text-[11px] font-bold text-[#F3D99B]">
                <Award className="h-3.5 w-3.5" />
                {isFamily ? 'MY CERTIFICATES · DIGITAL ACHIEVEMENT PORTFOLIO' : 'RAI PLUS · DIGITAL E-CERTIFICATE STUDIO'}
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">
                {studio.branding.schoolName} — {isFamily ? 'My Certificates' : 'E-Certificate Studio'}
              </h1>
              <p className="text-xs text-slate-300">
                {studio.branding.tagline} · Print-ready A4 PDF, High-Res PNG, 1080×1920 WhatsApp Status &amp; Public QR Verification
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadStudio()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {/* Submodule Navigation */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {navTabs
            .filter((t) => t.show)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  subTab === t.id
                    ? 'bg-[#D6B66D] text-[#0B1D39] shadow'
                    : 'bg-white/10 text-slate-100 hover:bg-white/20'
                }`}
              >
                {t.label}
              </button>
            ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
        </div>
      )}

      {/* 1. CERTIFICATE DASHBOARD */}
      {subTab === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Issued', value: studio.metrics.totalIssued, color: 'text-emerald-700' },
              { label: 'Participation', value: studio.metrics.participationCount, color: 'text-blue-700' },
              { label: 'Position Awards', value: studio.metrics.positionCount, color: 'text-amber-700' },
              { label: 'Pending Approval', value: studio.metrics.pendingCount, color: 'text-indigo-700' },
              { label: 'Revoked', value: studio.metrics.revokedCount, color: 'text-rose-700' },
              { label: 'Events Active', value: studio.events.length, color: 'text-[#0B1D39]' },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="text-[11px] font-bold uppercase text-slate-500">{k.label}</div>
                <div className={`mt-1 text-2xl font-extrabold ${k.color}`}>{k.value}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#0B1D39]">Recently Issued Certificates</h3>
              {studio.capabilities.canCreate && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSubTab('create')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1D39] px-3.5 py-2 text-xs font-bold text-[#D6B66D]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Create Certificate
                  </button>
                  {studio.capabilities.canBulk && (
                    <button
                      type="button"
                      onClick={() => setSubTab('bulk')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-[#0B1D39]"
                    >
                      <Layers className="h-3.5 w-3.5" /> Bulk Generate
                    </button>
                  )}
                </div>
              )}
            </div>
            {studio.certificates.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">
                No certificates issued yet for {studio.branding.schoolName}. Use Create Certificate or Bulk Generation to get started.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3">Cert No</th>
                      <th className="py-2 pr-3">Student</th>
                      <th className="py-2 pr-3">Event</th>
                      <th className="py-2 pr-3">Achievement</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Downloads &amp; Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studio.certificates.slice(0, 10).map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-3 font-mono font-bold text-[#0B1D39]">{c.certificateNumber}</td>
                        <td className="py-2.5 pr-3 font-semibold">{c.studentNames.join(', ')} ({c.classSection})</td>
                        <td className="py-2.5 pr-3">{c.eventName}</td>
                        <td className="py-2.5 pr-3 font-bold text-amber-800">{c.achievementTitle}</td>
                        <td className="py-2.5 pr-3">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.status === 'Valid' ? 'bg-emerald-100 text-emerald-800' : c.status === 'Revoked' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <div className="inline-flex gap-1.5">
                            <button type="button" onClick={() => void handleDownloadPdf(c)} className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-800 hover:bg-slate-200">PDF</button>
                            <button type="button" onClick={() => void handleDownloadPng(c)} className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-800 hover:bg-slate-200">PNG</button>
                            <button type="button" onClick={() => void handleWhatsAppStatusShare(c)} className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-emerald-700">WhatsApp</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. CREATE INDIVIDUAL / TEAM / EXTERNAL CERTIFICATE */}
      {subTab === 'create' && studio.capabilities.canCreate && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
            <h3 className="text-sm font-extrabold text-[#0B1D39]">Configure Certificate</h3>

            <label className="flex items-center gap-2 text-xs font-bold text-indigo-800">
              <input type="checkbox" checked={isExternal} onChange={(e) => setIsExternal(e.target.checked)} />
              Record External Achievement (adds to Student Permanent Portfolio)
            </label>

            {isExternal ? (
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={externalEventName}
                  onChange={(e) => setExternalEventName(e.target.value)}
                  placeholder="External Competition / Olympiad Name"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={externalIssuer}
                  onChange={(e) => setExternalIssuer(e.target.value)}
                  placeholder="Issuing Organization (e.g., SOF, CBSE, District Sports)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            ) : (
              <label className="block text-xs font-bold text-slate-700">
                Select Event
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {studio.events.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.eventDate})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-bold text-slate-700">
                Achievement Category
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {studio.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Template Design
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {studio.templates.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-bold text-slate-700">
                Orientation
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as CertificateOrientation)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="landscape">Landscape (A4 Wide)</option>
                  <option value="portrait">Portrait (A4 Tall)</option>
                </select>
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Custom Award Title (Optional)
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Overrides default category"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <input type="checkbox" checked={isTeamCert} onChange={(e) => setIsTeamCert(e.target.checked)} />
              Team Certificate (multiple students on one certificate)
            </label>
            {isTeamCert && (
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Team Name (e.g., Robotics Squad A)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            )}

            {/* Existing Student Roster Picker */}
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Select Student(s) from School Roster ({selectedStudentIds.length} selected)
              </label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search by Name, Admission No, Class or House..."
                  className="w-full rounded-xl border border-slate-300 pl-8 pr-3 py-2 text-xs"
                />
              </div>
              <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
                {filteredStudentsForCreate.map((st) => {
                  const checked = selectedStudentIds.includes(st.id);
                  return (
                    <label
                      key={st.id}
                      className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs ${checked ? 'bg-amber-50 font-bold text-[#0B1D39]' : 'hover:bg-slate-50'}`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedStudentIds((prev) =>
                              isTeamCert
                                ? checked
                                  ? prev.filter((id) => id !== st.id)
                                  : [...prev, st.id]
                                : checked
                                  ? []
                                  : [st.id],
                            )
                          }
                        />
                        {st.name}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {st.classSection} · {st.admissionNo}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <label className="block text-xs font-bold text-slate-700">
              Custom Citation (Optional)
              <textarea
                rows={2}
                value={customCitation}
                onChange={(e) => setCustomCitation(e.target.value)}
                placeholder="Leave blank for automatic student + class + event citation..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </label>

            <button
              type="button"
              disabled={issuing || selectedStudentIds.length === 0}
              onClick={() => void handleIssueIndividual()}
              className="w-full rounded-xl bg-[#0B1D39] px-4 py-2.5 text-xs font-extrabold text-[#D6B66D] hover:bg-[#163360] disabled:opacity-40"
            >
              {issuing ? 'Issuing Certificate...' : studio.capabilities.canApprove ? 'Approve & Issue Certificate Now' : 'Submit Certificate for Principal Approval'}
            </button>
          </div>

          {/* Live High-Resolution Canvas Preview */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-900 p-5 flex flex-col items-center justify-center">
            <div className="mb-3 flex w-full items-center justify-between text-xs text-slate-300">
              <span className="font-bold">Live Print-Ready Preview ({orientation.toUpperCase()})</span>
              <span>Auto-branded for {studio.branding.schoolName}</span>
            </div>
            {previewPng ? (
              <img src={previewPng} alt="Certificate Live Preview" className="max-h-[520px] w-auto rounded-lg shadow-2xl border border-white/10" />
            ) : (
              <div className="py-24 text-xs text-slate-400">Rendering preview...</div>
            )}
          </div>
        </div>
      )}

      {/* 3. BULK CERTIFICATE GENERATION + ZIP DOWNLOAD */}
      {subTab === 'bulk' && studio.capabilities.canBulk && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5 shadow-xs">
          <div>
            <h3 className="text-sm font-extrabold text-[#0B1D39]">Bulk Certificate Generation (Class / House / Event / CSV)</h3>
            <p className="text-xs text-slate-500">
              Generate participation or mixed position certificates in bulk with duplicate detection, review screen, and 1-click ZIP archive download.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
            <label className="text-xs font-bold text-slate-700">
              Event
              <select value={bulkEventId} onChange={(e) => setBulkEventId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs">
                {studio.events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              Template
              <select value={bulkTemplateId} onChange={(e) => setBulkTemplateId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs">
                {studio.templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              Class Filter
              <select value={bulkClassFilter} onChange={(e) => setBulkClassFilter(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs">
                <option value="ALL">All Classes</option>
                {uniqueClasses.map((c) => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              House Filter
              <select value={bulkHouseFilter} onChange={(e) => setBulkHouseFilter(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs">
                <option value="ALL">All Houses</option>
                {uniqueHouses.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              Default Achievement
              <select value={bulkDefaultCatId} onChange={(e) => setBulkDefaultCatId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs">
                {studio.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </div>

          {/* Optional CSV Paste / Upload */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Optional CSV Import (format: admissionNo, Achievement Category — overrides class filter if non-empty)</span>
              <span className="text-[11px] text-slate-500">Matched Roster Candidates: {bulkCandidateStudents.length}</span>
            </div>
            <textarea
              rows={2}
              value={bulkCsvText}
              onChange={(e) => setBulkCsvText(e.target.value)}
              placeholder="VIS-2026-001, First Position&#10;VIS-2026-002, Second Position"
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs"
            />
          </div>

          {/* Per-student Position Assignment Table */}
          {!bulkCsvText.trim() && (
            <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="py-2 px-3">Student</th>
                    <th className="py-2 px-3">Class</th>
                    <th className="py-2 px-3">Admission No</th>
                    <th className="py-2 px-3">Assigned Achievement / Position</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bulkCandidateStudents.slice(0, 60).map((st) => (
                    <tr key={st.id}>
                      <td className="py-1.5 px-3 font-semibold">{st.name}</td>
                      <td className="py-1.5 px-3">{st.classSection}</td>
                      <td className="py-1.5 px-3 font-mono text-[11px]">{st.admissionNo}</td>
                      <td className="py-1.5 px-3">
                        <select
                          value={bulkOverrides[st.id] || bulkDefaultCatId}
                          onChange={(e) => setBulkOverrides((prev) => ({ ...prev, [st.id]: e.target.value }))}
                          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          {studio.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleBulkPreview()}
              className="rounded-xl bg-[#0B1D39] px-4 py-2 text-xs font-bold text-white hover:bg-[#163360]"
            >
              1. Review &amp; Validate Batch
            </button>
            {bulkPreview && bulkPreview.readyCount > 0 && (
              <button
                type="button"
                disabled={issuing}
                onClick={() => void handleBulkIssue()}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                2. Generate {bulkPreview.readyCount} Valid Certificates
              </button>
            )}
            {bulkGenerated.length > 0 && (
              <button
                type="button"
                disabled={Boolean(zipProgress)}
                onClick={() => void handleBulkDownloadZip(bulkGenerated)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-[#0B1D39] hover:bg-amber-400"
              >
                <FileArchive className="h-4 w-4" />
                {zipProgress || `Download ZIP (${bulkGenerated.length} PNGs)`}
              </button>
            )}
          </div>

          {bulkPreview && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs">
              <div className="rounded-lg bg-white p-3">
                <div className="font-bold text-emerald-700">Ready to Generate: {bulkPreview.readyCount}</div>
              </div>
              <div className="rounded-lg bg-white p-3">
                <div className="font-bold text-amber-700">Duplicates Skipped: {bulkPreview.duplicateCount}</div>
              </div>
              <div className="rounded-lg bg-white p-3">
                <div className="font-bold text-rose-700">Missing / Unmatched: {bulkPreview.missingCount}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. EVENT MANAGEMENT */}
      {subTab === 'events' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {studio.capabilities.canCreate && (
            <form onSubmit={(e) => void handleCreateEvent(e)} className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
              <h3 className="text-sm font-extrabold text-[#0B1D39]">Create Custom Event</h3>
              <input required type="text" value={newEvtName} onChange={(e) => setNewEvtName(e.target.value)} placeholder="Event Name (e.g., Inter-House Robotics Cup)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <select value={newEvtCategory} onChange={(e) => setNewEvtCategory(e.target.value as CertificatePortfolioDomain)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs">
                {portfolioDomains.filter((d) => d !== 'External').map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <input type="date" value={newEvtDate} onChange={(e) => setNewEvtDate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <input type="text" value={newEvtDept} onChange={(e) => setNewEvtDept(e.target.value)} placeholder="Organizing Department" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <textarea rows={2} value={newEvtDesc} onChange={(e) => setNewEvtDesc(e.target.value)} placeholder="Event Description" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <button type="submit" className="w-full rounded-xl bg-[#0B1D39] px-4 py-2 text-xs font-bold text-[#D6B66D]">Add Event</button>
            </form>
          )}
          <div className="lg:col-span-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {studio.events.map((ev) => (
              <div key={ev.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">{ev.category}</span>
                  <span className="text-[11px] text-slate-500">{ev.eventDate}</span>
                </div>
                <div className="mt-2 font-bold text-[#0B1D39]">{ev.name}</div>
                <p className="mt-1 text-xs text-slate-600">{ev.description}</p>
                <div className="mt-2 text-[11px] text-slate-400">{ev.organizingDepartment} · {ev.academicSession}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TEMPLATE LIBRARY (12+ DESIGNS) & VISUAL EDITOR */}
      {subTab === 'templates' && editingTpl && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B1D39]">
              <Palette className="h-4 w-4" /> Template Library ({studio.templates.length}) &amp; Customizer
            </h3>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {studio.templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditingTpl(t)}
                  className={`rounded-xl border p-2.5 text-left text-xs transition ${editingTpl.id === t.id ? 'border-[#0B1D39] bg-amber-50 font-bold' : 'border-slate-200 hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.primaryColor }} />
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.accentColor }} />
                    <span className="truncate">{t.name}</span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-500">{t.orientation} · {t.category}</div>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-2.5 text-xs">
              <input
                type="text"
                value={editingTpl.name}
                onChange={(e) => setEditingTpl({ ...editingTpl, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-bold"
              />
              <div className="grid grid-cols-3 gap-2">
                <label className="font-semibold">Primary<input type="color" value={editingTpl.primaryColor} onChange={(e) => setEditingTpl({ ...editingTpl, primaryColor: e.target.value })} className="mt-1 h-8 w-full rounded" /></label>
                <label className="font-semibold">Accent<input type="color" value={editingTpl.accentColor} onChange={(e) => setEditingTpl({ ...editingTpl, accentColor: e.target.value })} className="mt-1 h-8 w-full rounded" /></label>
                <label className="font-semibold">Background<input type="color" value={editingTpl.secondaryColor} onChange={(e) => setEditingTpl({ ...editingTpl, secondaryColor: e.target.value })} className="mt-1 h-8 w-full rounded" /></label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={editingTpl.orientation} onChange={(e) => setEditingTpl({ ...editingTpl, orientation: e.target.value as CertificateOrientation })} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5">
                  <option value="landscape">Landscape</option>
                  <option value="portrait">Portrait</option>
                </select>
                <select value={editingTpl.borderStyle} onChange={(e) => setEditingTpl({ ...editingTpl, borderStyle: e.target.value as CertificateTemplate['borderStyle'] })} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5">
                  <option value="double_gold">Double Gold</option>
                  <option value="ornate_crest">Ornate Crest</option>
                  <option value="ribbon_band">Ribbon Band</option>
                  <option value="modern_frame">Modern Frame</option>
                  <option value="minimal_line">Minimal Line</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-3">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={editingTpl.showQrCode} onChange={(e) => setEditingTpl({ ...editingTpl, showQrCode: e.target.checked })} /> QR Code</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={editingTpl.showSchoolSeal} onChange={(e) => setEditingTpl({ ...editingTpl, showSchoolSeal: e.target.checked })} /> School Seal</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={editingTpl.showRaiPlusCoBranding} onChange={(e) => setEditingTpl({ ...editingTpl, showRaiPlusCoBranding: e.target.checked })} /> Co-Branding</label>
              </div>
              {studio.capabilities.canTemplates && (
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => void handleSaveTemplate(false)} className="flex-1 rounded-xl bg-[#0B1D39] px-3 py-2 font-bold text-[#D6B66D]">Save Custom Template</button>
                  <button type="button" onClick={() => void handleSaveTemplate(true)} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 font-bold text-slate-700"><Copy className="h-3.5 w-3.5" /> Duplicate</button>
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-7 rounded-2xl bg-slate-900 p-5 flex items-center justify-center">
            {previewPng && <img src={previewPng} alt="Template Preview" className="max-h-[520px] w-auto rounded-lg shadow-2xl" />}
          </div>
        </div>
      )}

      {/* 6. CERTIFICATE HISTORY, APPROVALS, REVOCATION & REISSUE */}
      {subTab === 'history' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            <input type="text" value={histSearch} onChange={(e) => setHistSearch(e.target.value)} placeholder="Search Cert No, Student, Event, Class..." className="min-w-[220px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs" />
            <select value={histEventFilter} onChange={(e) => setHistEventFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="ALL">All Events</option>
              {studio.events.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <select value={histStatusFilter} onChange={(e) => setHistStatusFilter(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="ALL">All Statuses</option>
              <option value="Valid">Valid</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Draft">Draft</option>
              <option value="Revoked">Revoked</option>
              <option value="Reissued">Reissued</option>
            </select>
            {filteredHistory.length > 0 && studio.capabilities.canExport && (
              <button type="button" onClick={() => void handleBulkDownloadZip(filteredHistory.slice(0, 50))} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-[#0B1D39]">
                <FileArchive className="h-3.5 w-3.5" /> {zipProgress || 'Export Filtered ZIP'}
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Cert No</th>
                  <th className="py-2 pr-3">Student(s)</th>
                  <th className="py-2 pr-3">Event &amp; Award</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      {c.certificateNumber}
                      <div className="text-[10px] text-slate-400">v{c.version} · {c.issuedAt.slice(0, 10)}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-slate-800">{c.studentNames.join(', ')}</div>
                      <div className="text-[11px] text-slate-500">Class {c.classSection} · {c.admissionNo}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold">{c.eventName}</div>
                      <div className="text-[11px] font-bold text-amber-800">{c.achievementTitle}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.status === 'Valid' ? 'bg-emerald-100 text-emerald-800' : c.status === 'Revoked' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {(c.status === 'Pending Approval' || c.status === 'Draft') && studio.capabilities.canApprove && (
                          <button type="button" onClick={() => void handleApproveCert(c.id)} className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white">Approve</button>
                        )}
                        {c.status === 'Valid' && (
                          <>
                            <button type="button" onClick={() => void handleDownloadPdf(c)} className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold">PDF</button>
                            <button type="button" onClick={() => void handleDownloadPng(c)} className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold">PNG</button>
                            <button type="button" onClick={() => void handleWhatsAppStatusShare(c)} className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white">WhatsApp</button>
                            {studio.capabilities.canRevoke && (
                              <>
                                <button type="button" onClick={() => void handleReissueCert(c)} className="rounded-lg bg-indigo-100 px-2 py-1 text-[11px] font-bold text-indigo-800">Reissue</button>
                                <button type="button" onClick={() => void handleRevokeCert(c.id)} className="rounded-lg bg-rose-100 px-2 py-1 text-[11px] font-bold text-rose-800">Revoke</button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. STUDENT PERMANENT DIGITAL ACHIEVEMENT PORTFOLIO & MY CERTIFICATES */}
      {subTab === 'portfolio' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B1D39]">
                <Sparkles className="h-4 w-4 text-amber-500" />
                {isFamily ? 'My Digital Achievement Portfolio' : 'Student Permanent Digital Achievement Portfolio'}
              </h3>
              <p className="text-xs text-slate-500">
                Year-by-year verified record across Academic, Sports, Cultural, Competition, Leadership &amp; External Achievements — ready for resumes &amp; admissions.
              </p>
            </div>
            <select
              value={portfolioStudentId}
              onChange={(e) => setPortfolioStudentId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1D39]"
            >
              {studio.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Class {s.classSection})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {portfolioDomains.map((dom) => {
              const count = portfolioCerts.filter((c) => (c.isExternalAchievement ? 'External' : c.domain) === dom).length;
              return (
                <div key={dom} className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs">
                  <div className="text-[11px] font-bold uppercase text-slate-500">{dom}</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#0B1D39]">{count}</div>
                </div>
              );
            })}
          </div>

          {portfolioCerts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              No verified certificates in this student&apos;s permanent portfolio yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {portfolioCerts.map((c) => (
                <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                        {c.isExternalAchievement ? 'External' : c.domain} · {c.academicSession}
                      </span>
                      <div className="mt-1.5 text-sm font-extrabold text-[#0B1D39]">{c.achievementTitle}</div>
                      <div className="text-xs text-slate-600">{c.eventName} ({c.eventDate})</div>
                      <div className="mt-1 font-mono text-[11px] text-slate-400">{c.certificateNumber}</div>
                    </div>
                    <a
                      href={`/verify-certificate/${c.verificationToken}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700"
                    >
                      <QrCode className="h-3.5 w-3.5" /> Verify <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void handleDownloadPdf(c)} className="inline-flex items-center gap-1 rounded-xl bg-[#0B1D39] px-3 py-1.5 text-xs font-bold text-white"><Download className="h-3.5 w-3.5" /> A4 PDF</button>
                    <button type="button" onClick={() => void handleDownloadPng(c)} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-800"><Download className="h-3.5 w-3.5" /> High-Res PNG</button>
                    <button type="button" onClick={() => void handleWhatsAppStatusShare(c)} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"><Share2 className="h-3.5 w-3.5" /> WhatsApp Status (1080×1920)</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 8. PUBLIC QR VERIFICATION CHECKER */}
      {subTab === 'verify' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs max-w-2xl">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B1D39]">
            <ShieldCheck className="h-5 w-5 text-emerald-600" /> Instant Certificate Authenticity Verification
          </h3>
          <p className="text-xs text-slate-500">
            Enter a Certificate Number (e.g., VIS-CERT-2026-XXXXXX) or QR verification token. Public verification never exposes admission numbers, phone numbers, or DOB.
          </p>
          <div className="flex gap-2">
            <input type="text" value={verifyCode} onChange={(e) => setVerifyCode(e.target.value)} placeholder="Enter Certificate Number or Token..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs" />
            <button type="button" onClick={() => void handleVerifyLookup()} className="rounded-xl bg-[#0B1D39] px-4 py-2 text-xs font-bold text-[#D6B66D]">Verify</button>
          </div>
          {verifyResult && (
            <div className={`rounded-xl border p-4 text-xs space-y-1 ${verifyResult.valid ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
              <div className="font-extrabold">Status: {String(verifyResult.status || 'Unknown')}</div>
              {Boolean(verifyResult.certificateNumber) && <div>Certificate No: <span className="font-mono">{String(verifyResult.certificateNumber)}</span></div>}
              {Boolean(verifyResult.issuingSchool) && <div>Issuing School: {String(verifyResult.issuingSchool)}</div>}
              {Boolean(verifyResult.studentName) && <div>Recipient: {String(verifyResult.studentName)}</div>}
              {Boolean(verifyResult.eventName) && <div>Event: {String(verifyResult.eventName)} — {String(verifyResult.achievementCategory)}</div>}
              {Boolean(verifyResult.issueDate) && <div>Issued On: {String(verifyResult.issueDate)}</div>}
            </div>
          )}
        </div>
      )}

      {/* 9. SCHOOL BRANDING */}
      {subTab === 'branding' && brandDraft && studio.capabilities.canBranding && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs max-w-3xl">
          <h3 className="text-sm font-extrabold text-[#0B1D39]">School Certificate Branding &amp; Authorized Signatories</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <label className="font-bold">School Name<input type="text" value={brandDraft.schoolName} onChange={(e) => setBrandDraft({ ...brandDraft, schoolName: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
            <label className="font-bold">Tagline<input type="text" value={brandDraft.tagline} onChange={(e) => setBrandDraft({ ...brandDraft, tagline: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
            <label className="font-bold">Address<input type="text" value={brandDraft.address} onChange={(e) => setBrandDraft({ ...brandDraft, address: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
            <label className="font-bold">Principal Name<input type="text" value={brandDraft.principalName} onChange={(e) => setBrandDraft({ ...brandDraft, principalName: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
            <label className="font-bold">Logo URL / Crest Path<input type="text" value={brandDraft.logoUrl || ''} onChange={(e) => setBrandDraft({ ...brandDraft, logoUrl: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" /></label>
            <label className="font-bold flex items-center gap-2 pt-5"><input type="checkbox" checked={brandDraft.enableRaiPlusCoBranding} onChange={(e) => setBrandDraft({ ...brandDraft, enableRaiPlusCoBranding: e.target.checked })} /> Enable Rai Plus Verification Co-Branding</label>
          </div>
          <button type="button" onClick={() => void handleSaveBranding()} className="rounded-xl bg-[#0B1D39] px-5 py-2 text-xs font-bold text-[#D6B66D]">Save School Branding</button>
        </div>
      )}

      {/* 10. CERTIFICATE SETTINGS */}
      {subTab === 'settings' && settingsDraft && studio.capabilities.canBranding && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs max-w-2xl text-xs">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B1D39]"><Settings className="h-4 w-4" /> Certificate Governance &amp; Privacy Settings</h3>
          <label className="block font-bold">Certificate Number Prefix<input type="text" value={settingsDraft.certificateNumberPrefix} onChange={(e) => setSettingsDraft({ ...settingsDraft, certificateNumberPrefix: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" /></label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={settingsDraft.publicVerifyShowStudentName} onChange={(e) => setSettingsDraft({ ...settingsDraft, publicVerifyShowStudentName: e.target.checked })} /> Display student name on public QR verification page</label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={settingsDraft.requirePrincipalApprovalForCoordinator} onChange={(e) => setSettingsDraft({ ...settingsDraft, requirePrincipalApprovalForCoordinator: e.target.checked })} /> Require Principal approval before Coordinator-created certificates become publicly valid</label>
          <button type="button" onClick={() => void handleSaveSettings()} className="rounded-xl bg-[#0B1D39] px-5 py-2 text-xs font-bold text-[#D6B66D]">Save Settings</button>
        </div>
      )}
    </div>
  );
};
