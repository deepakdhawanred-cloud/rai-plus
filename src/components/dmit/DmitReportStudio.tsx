import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  FileText,
  Fingerprint,
  FolderOpen,
  Printer,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  Globe,
  Scale,
} from 'lucide-react';
import type { WorkspaceData } from '../../types/workspace';
import type {
  PersonalizedCareerActionPlan,
  StudentCareerExploration,
  StudentCareerRecommendation,
} from '../../types/careerIntelligence';
import { apiRequest } from '../../utils/api';
import { RAI_PLUS_LOGO_URL } from '../../utils/transportEngine';
import {
  computeTrcAndAfrc,
  type BiometricCaptureAuditEntry,
  type FingerBiometricCapture,
  type PalmAtdCapture,
} from '../../utils/futronicScannerAdapters';
import { BiometricScannerStudio } from './BiometricScannerStudio';
import { CareerIntelligencePanel } from './CareerIntelligencePanel';
import type { ThreePositionFingerRecord } from '../../utils/threePositionFingerprintEngine';
import {
  computeDmitReport,
  DMIT_PATTERNS,
  FINGER_META,
  SAMPLE_DMIT_INPUT,
  type DiscBirdId,
  type DmitAssessmentInput,
  type DmitComputedReport,
  type DmitPatternCode,
  type DmitReportRecord,
  type FingerKey,
} from '../../utils/dmitEngine';

interface DmitReportStudioProps {
  data: WorkspaceData;
  token: string;
}

const DEFAULT_CENTER_ADDRESS =
  'Dhawan Roadway Service, Near R.E.D School, Gwalison Road, Jhajjar 124103';

function createBlankInput(counsellorName: string, centerName: string): DmitAssessmentInput {
  return {
    profile: {
      fullName: '',
      fatherName: '',
      motherName: '',
      dob: '2010-06-15',
      gender: 'Male',
      mobile: '',
      email: '',
      address: '',
      classSection: '',
      reportDate: new Date().toISOString().slice(0, 10),
      counsellorName: counsellorName || 'Deepak Dhawan',
      centerName: centerName || 'The Counsellor · Rai Plus',
      centerAddress: DEFAULT_CENTER_ADDRESS,
      counsellorRemarks: '',
    },
    fingers: {
      R1: { pattern: 'W1', ridgeCount: 22 },
      R2: { pattern: 'UL', ridgeCount: 18 },
      R3: { pattern: 'UL', ridgeCount: 20 },
      R4: { pattern: 'W1', ridgeCount: 21 },
      R5: { pattern: 'UL', ridgeCount: 18 },
      L1: { pattern: 'W1', ridgeCount: 21 },
      L2: { pattern: 'UL', ridgeCount: 19 },
      L3: { pattern: 'UL', ridgeCount: 19 },
      L4: { pattern: 'W1', ridgeCount: 20 },
      L5: { pattern: 'UL', ridgeCount: 18 },
    },
    atdLeftDeg: 38,
    atdRightDeg: 39,
    guardianConsentConfirmed: true,
  };
}

function bandBadgeClass(band: 'Strong' | 'Good' | 'Average' | 'Weak'): string {
  switch (band) {
    case 'Strong':
      return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    case 'Good':
      return 'bg-amber-100 text-amber-900 border-amber-300';
    case 'Average':
      return 'bg-sky-100 text-sky-900 border-sky-300';
    case 'Weak':
      return 'bg-rose-100 text-rose-900 border-rose-300';
  }
}

const RiasecRadarSvg: React.FC<{ report: DmitComputedReport }> = ({ report }) => {
  const factors = report.riasec.dimensions.flatMap((d) =>
    d.factors.map((f) => ({ code: d.code, label: f.label, pct: f.pct })),
  );
  const maxVal = Math.max(...factors.map((f) => f.pct), 14);
  const cx = 140;
  const cy = 140;
  const maxR = 96;

  const points = factors.map((f, i) => {
    const angle = (Math.PI * 2 * i) / factors.length - Math.PI / 2;
    const r = (f.pct / maxVal) * maxR;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      lx: cx + Math.cos(angle) * (maxR + 22),
      ly: cy + Math.sin(angle) * (maxR + 22),
      ...f,
    };
  });

  const polyStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox="0 0 280 280" className="w-full max-w-[270px] mx-auto" role="img" aria-label="12-Factor RIASEC Radar Chart">
      {[0.33, 0.66, 1].map((scale) => (
        <circle
          key={scale}
          cx={cx}
          cy={cy}
          r={maxR * scale}
          fill="none"
          stroke="#E6DAC3"
          strokeWidth="1"
          strokeDasharray={scale < 1 ? '3 3' : undefined}
        />
      ))}
      {points.map((p, idx) => (
        <line
          key={idx}
          x1={cx}
          y1={cy}
          x2={cx + Math.cos((Math.PI * 2 * idx) / factors.length - Math.PI / 2) * maxR}
          y2={cy + Math.sin((Math.PI * 2 * idx) / factors.length - Math.PI / 2) * maxR}
          stroke="#E6DAC3"
          strokeWidth="1"
        />
      ))}
      <polygon
        points={polyStr}
        fill="rgba(20, 43, 70, 0.18)"
        stroke="#0B192B"
        strokeWidth="2.2"
      />
      {points.map((p, idx) => (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="3.5" fill="#D6B66D" stroke="#0B192B" strokeWidth="1.2" />
          <text
            x={p.lx}
            y={p.ly}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#142B46"
          >
            {p.code}:{p.pct.toFixed(1)}%
          </text>
        </g>
      ))}
    </svg>
  );
};

export const DmitReportStudio: React.FC<DmitReportStudioProps> = ({ data, token }) => {
  const [activeView, setActiveView] = useState<
    'builder' | 'report' | 'career_explore' | 'counsellor_mode' | 'vault'
  >('builder');
  const [input, setInput] = useState<DmitAssessmentInput>(() =>
    createBlankInput(data.user.name, `The Counsellor · ${data.activeSchool.name}`),
  );
  const [biometricCaptures, setBiometricCaptures] = useState<
    Partial<Record<FingerKey, FingerBiometricCapture>>
  >({});
  const [threePosFingers, setThreePosFingers] = useState<
    Partial<Record<FingerKey, ThreePositionFingerRecord>>
  >({});
  const [palmCaptures, setPalmCaptures] = useState<{
    Left?: PalmAtdCapture;
    Right?: PalmAtdCapture;
  }>({});
  const [biometricAudit, setBiometricAudit] = useState<BiometricCaptureAuditEntry[]>([]);
  const [careerRecs, setCareerRecs] = useState<StudentCareerRecommendation[]>([]);
  const [careerActionPlan, setCareerActionPlan] = useState<PersonalizedCareerActionPlan | null>(null);
  const [careerExplorations, setCareerExplorations] = useState<StudentCareerExploration[]>([]);
  const [includeBiometricObs, setIncludeBiometricObs] = useState(true);
  const [includeCareerIntel, setIncludeCareerIntel] = useState(true);
  const [savedReports, setSavedReports] = useState<DmitReportRecord[]>([]);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [loadingVault, setLoadingVault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [vaultQuery, setVaultQuery] = useState('');

  const liveReport = useMemo(() => computeDmitReport(input), [input]);
  const { trc: liveTrc, afrc: liveAfrc } = useMemo(
    () => computeTrcAndAfrc(input.fingers, biometricCaptures),
    [input.fingers, biometricCaptures],
  );

  const appendBiometricAudit = useCallback(
    (entry: Omit<BiometricCaptureAuditEntry, 'id' | 'timestamp'>) => {
      setBiometricAudit((prev) => [
        {
          ...entry,
          id: `baud-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [],
  );

  const loadReports = useCallback(async () => {
    setLoadingVault(true);
    try {
      const res = await apiRequest<{ reports: DmitReportRecord[] }>('/api/dmit/reports', {}, token);
      setSavedReports(Array.isArray(res.reports) ? res.reports : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load saved DMIT reports.');
    } finally {
      setLoadingVault(false);
    }
  }, [token]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  function updateProfile<K extends keyof DmitAssessmentInput['profile']>(
    field: K,
    value: DmitAssessmentInput['profile'][K],
  ) {
    setInput((prev) => ({
      ...prev,
      profile: { ...prev.profile, [field]: value },
    }));
  }

  function updateFinger(key: FingerKey, patch: Partial<{ pattern: DmitPatternCode; ridgeCount: number }>) {
    setInput((prev) => ({
      ...prev,
      fingers: {
        ...prev.fingers,
        [key]: { ...prev.fingers[key], ...patch },
      },
    }));
  }

  function handleImportStudent(studentId: string) {
    const stu = data.students.find((s) => s.id === studentId);
    if (!stu) return;
    setInput((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        studentId: stu.id,
        fullName: stu.name,
        fatherName: stu.guardianName || prev.profile.fatherName,
        mobile: stu.guardianPhone || prev.profile.mobile,
        email: stu.guardianEmail || prev.profile.email,
        address: stu.address || prev.profile.address,
        classSection: stu.classSection,
      },
    }));
    setNotice(`Imported student profile for ${stu.name} (${stu.classSection}). Enter 10-finger codes & ridge counts to generate their DMIT report.`);
  }

  function handleLoadSample() {
    setInput({
      ...SAMPLE_DMIT_INPUT,
      profile: {
        ...SAMPLE_DMIT_INPUT.profile,
        counsellorName: data.user.name || SAMPLE_DMIT_INPUT.profile.counsellorName,
      },
    });
    setActiveRecordId(null);
    setNotice('Loaded calibrated "Jayant Kumar" sample case (TRC 240, Owl Compliant, ATD 37°). Click Generate & Save or Preview Full Report.');
  }

  async function handleSaveAndView(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError(null);
    setNotice(null);
    if (!input.profile.fullName.trim()) {
      setError('Please enter the candidate’s Full Name before generating the report.');
      return;
    }
    if (!input.guardianConsentConfirmed) {
      setError('Please confirm candidate/guardian DPDP consent before saving the DMIT report.');
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest<{ record: DmitReportRecord }>(
        '/api/dmit/reports',
        {
          method: 'POST',
          body: JSON.stringify({
            id: activeRecordId || undefined,
            input,
          }),
        },
        token,
      );
      setActiveRecordId(res.record.id);
      setNotice(`Saved DMIT Life Time Report for ${res.record.input.profile.fullName}. Ready to print or save as A4 PDF!`);
      await loadReports();
      setActiveView('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save DMIT report.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteReport(id: string) {
    setError(null);
    try {
      await apiRequest(`/api/dmit/reports/${id}`, { method: 'DELETE' }, token);
      if (activeRecordId === id) setActiveRecordId(null);
      setNotice('DMIT report removed from vault.');
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete report.');
    }
  }

  const filteredVault = useMemo(() => {
    const q = vaultQuery.trim().toLowerCase();
    if (!q) return savedReports;
    return savedReports.filter((r) =>
      `${r.input.profile.fullName} ${r.input.profile.mobile} ${r.input.profile.classSection || ''} ${r.report.personality.primaryProfile.name}`
        .toLowerCase()
        .includes(q),
    );
  }, [savedReports, vaultQuery]);

  const rightHandFingers = FINGER_META.filter((m) => m.hand === 'Right');
  const leftHandFingers = FINGER_META.filter((m) => m.hand === 'Left');
  const top3Mi = [...liveReport.multipleIntelligences].sort((a, b) => a.rank - b.rank).slice(0, 3);

  return (
    <div className="space-y-6" data-testid="dmit-report-studio">
      {/* Executive Command Header (Hidden when printing A4 PDF) */}
      <div className="rai-exec-banner rounded-2xl p-5 sm:p-6 text-white space-y-4 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B66D]/50 bg-[#D6B66D]/15 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#F3D892]">
                <Fingerprint className="h-3.5 w-3.5" />
                The Counsellor · Native Web DMIT Engine
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                <ShieldCheck className="h-3 w-3" /> Zero Raw Fingerprints Stored (DPDP Safe)
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              DMIT Life Time Report Studio
            </h1>
            <p className="text-xs sm:text-sm text-[#CBD5E1] max-w-3xl">
              Enter 10-finger dermatoglyphic pattern codes, ridge counts &amp; ATD angles directly in the browser to compute Brain Dominance, 10 Split Lobes, VAK, 8 Multiple Intelligences, 12-Factor RIASEC, 16 Career Categories, DISC Bird SWOT &amp; Printable Branded PDF Reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#F3D892]" />
              Load Sample (Jayant · TRC 240)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('report');
                setTimeout(() => window.print(), 250);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6B66D] to-[#E7C980] px-4 py-2 text-xs font-extrabold text-[#0B192B] hover:brightness-95 shadow-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
          {[
            { id: 'builder' as const, label: '1. Scanner & 10-Finger Workbench', icon: Fingerprint },
            { id: 'report' as const, label: '2. Full Life Time Report (PDF)', icon: FileText },
            { id: 'career_explore' as const, label: '3. Explore Any Career', icon: Globe },
            { id: 'counsellor_mode' as const, label: '4. Counsellor Compare & Action Plan', icon: Scale },
            { id: 'vault' as const, label: `5. Saved Vault (${savedReports.length})`, icon: FolderOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#D6B66D] text-[#0B192B] shadow-xs'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notices & Errors */}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 flex items-center justify-between gap-3 print:hidden">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="underline text-emerald-800">
            Dismiss
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800 flex items-center justify-between gap-3 print:hidden">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* ====================================================================
          VIEW 1: 10-FINGER WORKBENCH & LIVE CALCULATOR
          ==================================================================== */}
      {activeView === 'builder' && (
        <div className="space-y-5 print:hidden">
          {/* Futronic FS80 (Primary) + FS80H (Secondary) Scanner & Biometric Verification Studio */}
          <BiometricScannerStudio
            token={token}
            input={input}
            onChangeInput={setInput}
            captures={biometricCaptures}
            onChangeCaptures={setBiometricCaptures}
            threePosFingers={threePosFingers}
            onChangeThreePosFingers={setThreePosFingers}
            palmCaptures={palmCaptures}
            onChangePalmCaptures={setPalmCaptures}
            auditHistory={biometricAudit}
            onAppendAudit={appendBiometricAudit}
            actorName={data.user.name}
          />
        <form onSubmit={handleSaveAndView} className="space-y-5 print:hidden">
          {/* Live Telemetry Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-3.5 border-t-[3px] border-t-[#0B192B]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Inborn TRC</p>
              <p className="font-mono text-2xl font-extrabold text-[#0B192B] mt-0.5">{liveReport.trc}</p>
              <p className="text-[11px] font-semibold text-emerald-700 truncate">{liveReport.trcBand.label}</p>
            </div>
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-3.5 border-t-[3px] border-t-[#D6B66D]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Brain Split</p>
              <p className="font-mono text-lg font-extrabold text-[#0B192B] mt-1">
                L {liveReport.brainDominance.leftPct}% · R {liveReport.brainDominance.rightPct}%
              </p>
              <p className="text-[11px] font-semibold text-[#8A6820]">{liveReport.brainDominance.dominant}</p>
            </div>
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-3.5 border-t-[3px] border-t-emerald-600">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">ATD Sensitivity</p>
              <p className="font-mono text-2xl font-extrabold text-[#0B192B] mt-0.5">{liveReport.atd.avgDeg}°</p>
              <p className="text-[11px] font-semibold text-emerald-700 truncate">{liveReport.atd.bandTitle}</p>
            </div>
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-3.5 border-t-[3px] border-t-sky-600">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">DISC Bird</p>
              <p className="font-display text-xl font-extrabold text-[#0B192B] mt-0.5">
                {liveReport.personality.primaryProfile.name}
              </p>
              <p className="text-[11px] font-semibold text-sky-700">
                {liveReport.personality.primaryProfile.discTrait} · Sec: {liveReport.personality.secondaryProfile.name}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-3.5 border-t-[3px] border-t-amber-600">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Dominant VAK</p>
              <p className="font-display text-xl font-extrabold text-[#0B192B] mt-0.5">{liveReport.vak.dominant}</p>
              <p className="text-[11px] font-mono text-slate-600">
                V{liveReport.vak.visualPct.toFixed(0)} · A{liveReport.vak.auditoryPct.toFixed(0)} · K{liveReport.vak.kinestheticPct.toFixed(0)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-3.5 border-t-[3px] border-t-indigo-600">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Top Stream &amp; Code</p>
              <p className="font-display text-xl font-extrabold text-[#0B192B] mt-0.5">
                {liveReport.streamSelection.recommended}
              </p>
              <p className="text-[11px] font-semibold text-indigo-700">RIASEC: {liveReport.riasec.topCode}</p>
            </div>
          </div>

          {/* Candidate & Center Details Card */}
          <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE6D5] pb-3">
              <div>
                <h2 className="font-display text-base font-extrabold text-[#0B192B]">
                  Step 1 — Candidate, Family &amp; Counselling Center Details
                </h2>
                <p className="text-xs text-slate-500">
                  Import an enrolled student from {data.activeSchool.name} or enter any private walk-in client.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {data.students.length > 0 && (
                  <div className="inline-flex items-center gap-1.5">
                    <UserPlus className="h-3.5 w-3.5 text-[#8A6820]" />
                    <select
                      aria-label="Import enrolled student"
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) handleImportStudent(e.target.value);
                      }}
                      className="rounded-lg border border-[#DECFA9] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-semibold text-[#0B192B]"
                    >
                      <option value="">Import Enrolled Student...</option>
                      {data.students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} · {s.classSection} ({s.admissionNo})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setInput(createBlankInput(data.user.name, `The Counsellor · ${data.activeSchool.name}`));
                    setActiveRecordId(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6DAC3] px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#FAF5EC]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-[#0B192B] mb-1">Candidate Full Name *</label>
                <input
                  type="text"
                  required
                  value={input.profile.fullName}
                  onChange={(e) => updateProfile('fullName', e.target.value)}
                  placeholder="e.g. Jayant Kumar"
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0B192B] mb-1">Father&apos;s Name</label>
                <input
                  type="text"
                  value={input.profile.fatherName}
                  onChange={(e) => updateProfile('fatherName', e.target.value)}
                  placeholder="Father's Name"
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0B192B] mb-1">Mother&apos;s Name</label>
                <input
                  type="text"
                  value={input.profile.motherName}
                  onChange={(e) => updateProfile('motherName', e.target.value)}
                  placeholder="Mother's Name"
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-[#0B192B] mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={input.profile.dob}
                    onChange={(e) => updateProfile('dob', e.target.value)}
                    className="w-full rounded-lg border border-[#DECFA9] px-2 py-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#0B192B] mb-1">Gender</label>
                  <select
                    value={input.profile.gender}
                    onChange={(e) => updateProfile('gender', e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full rounded-lg border border-[#DECFA9] px-2 py-2 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-[#0B192B] mb-1">Mobile / WhatsApp</label>
                <input
                  type="tel"
                  value={input.profile.mobile}
                  onChange={(e) => updateProfile('mobile', e.target.value)}
                  placeholder="+91 99920 23224"
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0B192B] mb-1">Email ID</label>
                <input
                  type="email"
                  value={input.profile.email}
                  onChange={(e) => updateProfile('email', e.target.value)}
                  placeholder="client@example.com"
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0B192B] mb-1">Counsellor Name</label>
                <input
                  type="text"
                  value={input.profile.counsellorName}
                  onChange={(e) => updateProfile('counsellorName', e.target.value)}
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0B192B] mb-1">Report Date</label>
                <input
                  type="date"
                  value={input.profile.reportDate}
                  onChange={(e) => updateProfile('reportDate', e.target.value)}
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-[#0B192B] mb-1">Candidate Address</label>
                <input
                  type="text"
                  value={input.profile.address}
                  onChange={(e) => updateProfile('address', e.target.value)}
                  placeholder="City, District, State"
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-[#0B192B] mb-1">Center Name &amp; Footer Address</label>
                <input
                  type="text"
                  value={input.profile.centerAddress}
                  onChange={(e) => updateProfile('centerAddress', e.target.value)}
                  className="w-full rounded-lg border border-[#DECFA9] px-3 py-2 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Step 2: 10-Finger Pattern & Ridge Count Workbench */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Right Hand -> Left Brain */}
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#EFE6D5] pb-2.5">
                <div>
                  <h3 className="font-display text-sm font-extrabold text-[#0B192B]">
                    Right Hand (R1–R5) → Left Brain ({liveReport.brainDominance.leftPct}%)
                  </h3>
                  <p className="text-[11px] text-slate-500">Analytical, Rational, Logical, Language &amp; Fine Motor</p>
                </div>
                <span className="rounded-full bg-[#0B192B] px-2.5 py-0.5 text-[10px] font-extrabold text-[#F3D892]">
                  LEFT HEMISPHERE
                </span>
              </div>
              <div className="space-y-2.5">
                {rightHandFingers.map((meta) => {
                  const slot = input.fingers[meta.key];
                  const computed = liveReport.splitLobes.find((s) => s.key === meta.key)!;
                  return (
                    <div
                      key={meta.key}
                      className="rounded-xl border border-[#EBE0CC] bg-[#FCFBF8] p-3 grid grid-cols-12 gap-2 items-center"
                    >
                      <div className="col-span-12 sm:col-span-4">
                        <p className="text-xs font-extrabold text-[#0B192B]">
                          {meta.key} · {meta.fingerName}
                        </p>
                        <p className="text-[10px] text-slate-500">{meta.lobeGroup} Lobe</p>
                      </div>
                      <div className="col-span-7 sm:col-span-5">
                        <select
                          aria-label={`${meta.key} fingerprint pattern`}
                          value={slot.pattern}
                          onChange={(e) => updateFinger(meta.key, { pattern: e.target.value as DmitPatternCode })}
                          className="w-full rounded-lg border border-[#DECFA9] bg-white px-2 py-1.5 text-xs font-semibold text-[#0B192B]"
                        >
                          {DMIT_PATTERNS.map((p) => (
                            <option key={p.code} value={p.code}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-3 sm:col-span-2">
                        <input
                          type="number"
                          min={1}
                          max={45}
                          step={0.1}
                          aria-label={`${meta.key} ridge count`}
                          value={slot.ridgeCount}
                          onChange={(e) => updateFinger(meta.key, { ridgeCount: Number(e.target.value) })}
                          className="w-full rounded-lg border border-[#DECFA9] bg-white px-2 py-1.5 text-xs font-mono font-bold text-center"
                          title="Ridge Count (RC)"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1 text-right">
                        <span className={`inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-mono font-extrabold ${bandBadgeClass(computed.band)}`}>
                          {computed.pct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#EFE6D5]">
                <label className="text-xs font-bold text-[#0B192B]">Right Palm ATD Angle (°)</label>
                <input
                  type="number"
                  min={20}
                  max={70}
                  step={0.5}
                  value={input.atdRightDeg}
                  onChange={(e) => setInput((p) => ({ ...p, atdRightDeg: Number(e.target.value) }))}
                  className="w-28 rounded-lg border border-[#DECFA9] bg-white px-3 py-1.5 text-xs font-mono font-bold text-center"
                />
              </div>
            </div>

            {/* Left Hand -> Right Brain */}
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#EFE6D5] pb-2.5">
                <div>
                  <h3 className="font-display text-sm font-extrabold text-[#0B192B]">
                    Left Hand (L1–L5) → Right Brain ({liveReport.brainDominance.rightPct}%)
                  </h3>
                  <p className="text-[11px] text-slate-500">Leadership, 3D Imagination, Gross Motor, Music &amp; Art</p>
                </div>
                <span className="rounded-full bg-[#D6B66D] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0B192B]">
                  RIGHT HEMISPHERE
                </span>
              </div>
              <div className="space-y-2.5">
                {leftHandFingers.map((meta) => {
                  const slot = input.fingers[meta.key];
                  const computed = liveReport.splitLobes.find((s) => s.key === meta.key)!;
                  return (
                    <div
                      key={meta.key}
                      className="rounded-xl border border-[#EBE0CC] bg-[#FCFBF8] p-3 grid grid-cols-12 gap-2 items-center"
                    >
                      <div className="col-span-12 sm:col-span-4">
                        <p className="text-xs font-extrabold text-[#0B192B]">
                          {meta.key} · {meta.fingerName}
                        </p>
                        <p className="text-[10px] text-slate-500">{meta.lobeGroup} Lobe</p>
                      </div>
                      <div className="col-span-7 sm:col-span-5">
                        <select
                          aria-label={`${meta.key} fingerprint pattern`}
                          value={slot.pattern}
                          onChange={(e) => updateFinger(meta.key, { pattern: e.target.value as DmitPatternCode })}
                          className="w-full rounded-lg border border-[#DECFA9] bg-white px-2 py-1.5 text-xs font-semibold text-[#0B192B]"
                        >
                          {DMIT_PATTERNS.map((p) => (
                            <option key={p.code} value={p.code}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-3 sm:col-span-2">
                        <input
                          type="number"
                          min={1}
                          max={45}
                          step={0.1}
                          aria-label={`${meta.key} ridge count`}
                          value={slot.ridgeCount}
                          onChange={(e) => updateFinger(meta.key, { ridgeCount: Number(e.target.value) })}
                          className="w-full rounded-lg border border-[#DECFA9] bg-white px-2 py-1.5 text-xs font-mono font-bold text-center"
                          title="Ridge Count (RC)"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1 text-right">
                        <span className={`inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-mono font-extrabold ${bandBadgeClass(computed.band)}`}>
                          {computed.pct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#EFE6D5]">
                <label className="text-xs font-bold text-[#0B192B]">Left Palm ATD Angle (°)</label>
                <input
                  type="number"
                  min={20}
                  max={70}
                  step={0.5}
                  value={input.atdLeftDeg}
                  onChange={(e) => setInput((p) => ({ ...p, atdLeftDeg: Number(e.target.value) }))}
                  className="w-28 rounded-lg border border-[#DECFA9] bg-white px-3 py-1.5 text-xs font-mono font-bold text-center"
                />
              </div>
            </div>
          </div>

          {/* Counsellor Remarks, Consent & Generate Action */}
          <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0B192B] mb-1.5">
                Counsellor&apos;s Personal Remarks &amp; Guidance Note (Printed on Final Page)
              </label>
              <textarea
                rows={3}
                value={input.profile.counsellorRemarks}
                onChange={(e) => updateProfile('counsellorRemarks', e.target.value)}
                placeholder="Write personalised guidance, stream advice, study-habit tips, or follow-up recommendations..."
                className="w-full rounded-xl border border-[#DECFA9] bg-[#FCFBF8] px-3.5 py-2.5 text-xs text-[#0B192B]"
              />
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-[#EFE6D5]">
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer max-w-2xl">
                <input
                  type="checkbox"
                  checked={input.guardianConsentConfirmed}
                  onChange={(e) => setInput((p) => ({ ...p, guardianConsentConfirmed: e.target.checked }))}
                  className="mt-0.5 rounded"
                />
                <span>
                  <strong>DPDP Consent Confirmed:</strong> Candidate (or parent/guardian for minors) consented to dermatoglyphic pattern &amp; ridge-count analysis. No raw fingerprint images are uploaded or retained.
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveView('report')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B192B] bg-white px-4 py-2.5 text-xs font-bold text-[#0B192B] hover:bg-[#FAF5EC]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Preview Report
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D6B66D] to-[#E7C980] px-5 py-2.5 text-xs font-extrabold text-[#0B192B] hover:brightness-95 shadow-sm disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Generating & Saving...' : 'Generate & Save Life Time Report'}
                </button>
              </div>
            </div>
          </div>
        </form>
        </div>
      )}

      {/* ====================================================================
          VIEW 2: COMPLETE PRINTABLE BRANDED "THE COUNSELLOR" LIFE TIME REPORT
          ==================================================================== */}
      {activeView === 'report' && (
        <div className="space-y-6">
          {/* Action Ribbon (Hidden in Print) */}
          <div className="rounded-2xl border border-[#E6DAC3] bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="text-xs">
              <p className="font-extrabold text-[#0B192B]">
                Life Time Report Preview — {input.profile.fullName || 'Candidate'}
              </p>
              <p className="text-slate-500">
                All 24 report modules calculated · Print-optimized A4 layout (Use Browser Print → Save as PDF with Background Graphics enabled).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveView('builder')}
                className="rounded-lg border border-[#E6DAC3] px-3 py-1.5 text-xs font-bold text-[#0B192B] hover:bg-[#FAF5EC]"
              >
                ← Edit 10-Finger Inputs
              </button>
              <button
                type="button"
                onClick={() => void handleSaveAndView()}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192B] px-3.5 py-1.5 text-xs font-bold text-[#F3D892] hover:bg-[#142B46]"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save to Vault'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#D6B66D] to-[#E7C980] px-4 py-1.5 text-xs font-extrabold text-[#0B192B] hover:brightness-95"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save as PDF
              </button>
            </div>
          </div>

          {/* SECTION 1: COVER + PERSONAL DETAILS + DISCLAIMER */}
          <section className="rounded-2xl border-2 border-[#0B192B] bg-white overflow-hidden shadow-sm print-avoid-break">
            <div className="bg-gradient-to-r from-[#0B192B] via-[#142B46] to-[#1A3554] px-6 py-7 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <img
                  src={RAI_PLUS_LOGO_URL}
                  alt="The Counsellor · Rai Plus"
                  className="h-16 w-16 rounded-2xl border-2 border-[#D6B66D] bg-[#FAF5EC] p-1 object-contain"
                />
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F3D892]">
                    THE COUNSELLOR · RAI PLUS INTELLIGENCE
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                    DERMATOGLYPHICS MULTIPLE INTELLIGENCE REPORT
                  </h2>
                  <p className="text-xs text-[#CBD5E1] mt-1">
                    CONFIDENTIAL LIFE TIME REPORT · {input.profile.centerName}
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-[#D6B66D]/50 bg-white/10 px-4 py-2.5 text-center shrink-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#F3D892]">Report Date</p>
                <p className="font-mono text-sm font-extrabold text-white">{input.profile.reportDate}</p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A6820] mb-2">
                    Personal Details
                  </p>
                  <p><strong>Name:</strong> {input.profile.fullName || '—'}</p>
                  <p><strong>Father&apos;s Name:</strong> {input.profile.fatherName || '—'} · <strong>Mother&apos;s Name:</strong> {input.profile.motherName || '—'}</p>
                  <p><strong>Date of Birth:</strong> {input.profile.dob || '—'} · <strong>Gender:</strong> {input.profile.gender}</p>
                  <p><strong>Mobile:</strong> {input.profile.mobile || '—'} · <strong>Email:</strong> {input.profile.email || '—'}</p>
                  <p><strong>Address:</strong> {input.profile.address || '—'}</p>
                </div>
                <div className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A6820] mb-2">
                    Counsellor &amp; Center Details
                  </p>
                  <p><strong>Counsellor:</strong> {input.profile.counsellorName || 'Deepak Dhawan'}</p>
                  <p><strong>Center:</strong> {input.profile.centerName}</p>
                  <p><strong>Address:</strong> {input.profile.centerAddress}</p>
                  <p className="pt-1 text-emerald-800 font-semibold">
                    ✓ Top 3 Multiple Intelligences: {top3Mi.map((m) => `${m.shortLabel} (${m.pct}%)`).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-4 text-[11px] text-amber-950 leading-relaxed">
                <strong className="uppercase tracking-wide">Disclaimer &amp; Privacy Notice:</strong>{' '}
                {liveReport.ethicalDisclaimer}
              </div>
            </div>
          </section>

          {/* SECTION 2: "THIS IS ME..." EXECUTIVE ONE-PAGE SUMMARY */}
          <section className="rounded-2xl border border-[#E6DAC3] bg-white p-6 space-y-5 print-avoid-break">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC3] pb-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A6820]">
                  Executive Summary Poster
                </p>
                <h3 className="font-display text-xl font-extrabold text-[#0B192B]">
                  THIS IS ME — {input.profile.fullName || 'Candidate'}
                </h3>
              </div>
              <span className="rounded-full bg-[#0B192B] px-3.5 py-1 text-xs font-extrabold text-[#F3D892]">
                Primary Bird: I am an {liveReport.personality.primaryProfile.name} ({liveReport.personality.primaryProfile.discTrait})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 space-y-2">
                <p className="text-xs font-extrabold text-[#0B192B]">My 8 Multiple Intelligences</p>
                {liveReport.multipleIntelligences
                  .slice()
                  .sort((a, b) => a.rank - b.rank)
                  .map((m) => (
                    <div key={m.id} className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">#{m.rank} {m.shortLabel}</span>
                      <span className="rounded bg-[#0B192B] px-2 py-0.5 font-mono text-[11px] font-bold text-[#F3D892]">
                        {m.pct.toFixed(2)}%
                      </span>
                    </div>
                  ))}
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 space-y-2">
                  <p className="text-xs font-extrabold text-[#0B192B]">My Multiple Quotients</p>
                  {[
                    ['Intelligence (IQ)', liveReport.quotients.iq],
                    ['Emotional (EQ)', liveReport.quotients.eq],
                    ['Creativity (CQ)', liveReport.quotients.cq],
                    ['Adversity (AQ)', liveReport.quotients.aq],
                  ].map(([lbl, val]) => (
                    <div key={String(lbl)} className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{lbl}</span>
                      <span className="font-mono font-extrabold text-[#0B192B]">{Number(val).toFixed(2)}%</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 space-y-2">
                  <p className="text-xs font-extrabold text-[#0B192B]">My Learning Styles (VAK)</p>
                  {[
                    ['Visual', liveReport.vak.visualPct],
                    ['Auditory', liveReport.vak.auditoryPct],
                    ['Kinesthetic', liveReport.vak.kinestheticPct],
                  ].map(([lbl, val]) => (
                    <div key={String(lbl)} className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{lbl}</span>
                      <span className="font-mono font-extrabold text-emerald-800">{Number(val).toFixed(2)}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-[#0B192B]/20 bg-[#0B192B] p-4 text-white space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3D892]">My Brain &amp; Potential</p>
                  <p className="text-xs">Left Brain: <strong className="font-mono text-[#F3D892]">{liveReport.brainDominance.leftPct}%</strong> · Right Brain: <strong className="font-mono text-emerald-300">{liveReport.brainDominance.rightPct}%</strong></p>
                  <p className="text-xs">Inborn Potential (TRC): <strong className="font-mono text-lg text-white">{liveReport.trc}</strong> ({liveReport.trcBand.label})</p>
                  <p className="text-xs">My ATD: Left <strong>{liveReport.atd.leftDeg}°</strong> · Right <strong>{liveReport.atd.rightDeg}°</strong> (Avg <strong>{liveReport.atd.avgDeg}°</strong>)</p>
                </div>
                <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF5EC] p-4 space-y-1.5 text-xs">
                  <p className="font-extrabold text-[#0B192B]">Stream &amp; RIASEC Alignment</p>
                  <p>Science: <strong>{liveReport.streamSelection.sciencePct}%</strong> · Commerce: <strong>{liveReport.streamSelection.commercePct}%</strong> · Arts: <strong>{liveReport.streamSelection.artsPct}%</strong></p>
                  <p>Top Holland Code: <strong className="text-[#8A6820]">{liveReport.riasec.topCode}</strong></p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: BRAIN DOMINANCE, 5 LOBES & 10 SPLIT LOBES READING */}
          <section className="rounded-2xl border border-[#E6DAC3] bg-white p-6 space-y-5 print-avoid-break">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC3] pb-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#0B192B] flex items-center gap-2">
                  <Brain className="h-5 w-5 text-[#8A6820]" />
                  Brain Dominance, 5 Brain Lobes &amp; 10 Split Lobes Reading
                </h3>
                <p className="text-xs text-slate-500">
                  Strong (≥13%) · Good (10–12.99%) · Average (7–9.99%) · Weak (&lt;7%)
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-mono font-bold">
                <span className="rounded-lg bg-[#0B192B] px-3 py-1 text-[#F3D892]">Left Brain {liveReport.brainDominance.leftPct}%</span>
                <span className="rounded-lg bg-[#FAF3E0] border border-[#D6B66D] px-3 py-1 text-[#0B192B]">Right Brain {liveReport.brainDominance.rightPct}%</span>
              </div>
            </div>

            {/* 5 Lobes Horizontal Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                ['Prefrontal Cortex', 'Executive & Personality', liveReport.fiveLobes.prefrontal],
                ['Frontal Lobe', 'Thinking & Imagination', liveReport.fiveLobes.frontal],
                ['Parietal Lobe', 'Kinesthetic & Motor', liveReport.fiveLobes.parietal],
                ['Temporal Lobe', 'Auditory & Language', liveReport.fiveLobes.temporal],
                ['Occipital Lobe', 'Visual & Observation', liveReport.fiveLobes.occipital],
              ].map(([name, sub, val]) => (
                <div key={String(name)} className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-3 text-center">
                  <p className="text-[11px] font-extrabold text-[#0B192B]">{name}</p>
                  <p className="text-[10px] text-slate-500">{sub}</p>
                  <p className="font-mono text-xl font-extrabold text-[#8A6820] mt-1">{Number(val).toFixed(2)}%</p>
                </div>
              ))}
            </div>

            {/* 10 Split Lobes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {liveReport.splitLobes.map((lobe) => (
                <div key={lobe.key} className="rounded-xl border border-[#EBE0CC] bg-[#FCFBF8] p-3.5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-extrabold text-[#0B192B]">
                      {lobe.lobeName}{' '}
                      <span className="font-mono text-[10px] text-slate-500">({lobe.pattern} · RC {lobe.ridgeCount})</span>
                    </p>
                    <p className="text-[11px] text-slate-600 leading-snug">{lobe.functions}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <span className={`inline-block rounded-lg border px-2 py-0.5 font-mono text-xs font-extrabold ${bandBadgeClass(lobe.band)}`}>
                      {lobe.pct.toFixed(2)}%
                    </span>
                    <p className="text-[10px] font-bold text-slate-500">{lobe.band}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 4: TRC, ATD SENSITIVITY, ACQUIRING METHODS & VAK */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 print-avoid-break">
            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
              <h3 className="font-display text-base font-extrabold text-[#0B192B]">
                Inborn Potential (TRC = {liveReport.trc}) &amp; Learning Sensitivity (ATD = {liveReport.atd.avgDeg}°)
              </h3>
              <div className="rounded-xl border border-[#D6B66D] bg-[#FAF5EC] p-3.5 text-xs space-y-1">
                <p className="font-extrabold text-[#0B192B]">TRC Band: {liveReport.trcBand.label}</p>
                <p className="text-slate-700 leading-relaxed">{liveReport.trcBand.description}</p>
              </div>
              <div className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#0B192B]">ATD: {liveReport.atd.bandTitle}</span>
                  <span className="rounded bg-[#0B192B] px-2 py-0.5 font-mono text-[11px] font-bold text-[#F3D892]">
                    {liveReport.atd.degreeRange}
                  </span>
                </div>
                <p className="text-slate-700">{liveReport.atd.summary}</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-600">
                  {liveReport.atd.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
              <h3 className="font-display text-base font-extrabold text-[#0B192B]">
                Learning Communication &amp; Acquiring Method + VAK Style
              </h3>
              <div className="space-y-2">
                {liveReport.acquiringMethods.map((m) => (
                  <div key={m.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span>{m.title} <span className="text-[10px] font-normal text-slate-500">({m.patternLabel})</span></span>
                      <span className="font-mono text-[#0B192B]">{m.pct.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFE7D8] overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-[#0B192B] to-[#D6B66D]" style={{ width: `${Math.max(2, m.pct)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EFE6D5] text-center">
                {[
                  ['Visual', liveReport.vak.visualPct, 'Diagrams, mind maps & outlines'],
                  ['Auditory', liveReport.vak.auditoryPct, 'Lectures, discussion & audio notes'],
                  ['Kinesthetic', liveReport.vak.kinestheticPct, 'Labs, role-play & hands-on drills'],
                ].map(([label, val, tip]) => (
                  <div key={String(label)} className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-2.5">
                    <p className="text-[11px] font-extrabold text-[#0B192B]">{label}</p>
                    <p className="font-mono text-base font-extrabold text-[#8A6820]">{Number(val).toFixed(2)}%</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 5: DISC BIRD PERSONALITY, SWOT & RELATIONSHIP COMPATIBILITY */}
          <section className="rounded-2xl border border-[#E6DAC3] bg-white p-6 space-y-5 print-avoid-break">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC3] pb-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A6820]">
                  Inborn Personality &amp; Behaviour (DISC Bird Profiling)
                </p>
                <h3 className="font-display text-lg font-extrabold text-[#0B192B]">
                  Primary: {liveReport.personality.primaryProfile.name} ({liveReport.personality.primaryProfile.tagline}) · Secondary: {liveReport.personality.secondaryProfile.name}
                </h3>
              </div>
              <span className="rounded-full bg-[#FAF3E0] border border-[#D6B66D] px-3 py-1 text-xs font-extrabold text-[#0B192B]">
                DISC Code: {liveReport.personality.primaryProfile.discCode} · {liveReport.personality.primaryProfile.discTrait}
              </span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              {liveReport.personality.primaryProfile.shortSummary}
            </p>

            {/* SWOT 4-Quadrant Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1">
                <p className="font-extrabold text-emerald-900">S · STRENGTHS</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-emerald-950">
                  {liveReport.personality.primaryProfile.swot.strengths.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1">
                <p className="font-extrabold text-amber-900">W · WEAKNESSES</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-950">
                  {liveReport.personality.primaryProfile.swot.weaknesses.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 space-y-1">
                <p className="font-extrabold text-sky-900">O · OPPORTUNITIES</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-sky-950">
                  {liveReport.personality.primaryProfile.swot.opportunities.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-1">
                <p className="font-extrabold text-rose-900">T · WATCH-OUTS / THREATS</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-rose-950">
                  {liveReport.personality.primaryProfile.swot.threats.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
            </div>

            {/* 4 Bird Relationship Compatibility Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {(['eagle', 'peacock', 'dove', 'owl'] as DiscBirdId[]).map((other) => {
                const comp = liveReport.personality.primaryProfile.compatibility[other];
                return (
                  <div key={other} className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-3.5 space-y-1.5">
                    <p className="font-extrabold text-[#0B192B]">
                      YOU ({liveReport.personality.primaryProfile.name}) &amp; {other.toUpperCase()}
                    </p>
                    <p className="text-[11px] text-slate-700 leading-relaxed">{comp.dynamic}</p>
                    <p className="text-[11px] font-semibold text-[#8A6820]">
                      Tip: {comp.tips}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* SECTION 6: 12-FACTOR RIASEC & MACKENZIE'S THEORY */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 print-avoid-break">
            <div className="lg:col-span-7 rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#0B192B] flex items-center gap-2">
                    <Compass className="h-4 w-4 text-[#8A6820]" />
                    R.I.A.S.E.C 12-Factor Career Interest Model
                  </h3>
                  <p className="text-xs text-slate-500">Top 3 Holland Vocational Code: <strong>{liveReport.riasec.topCode}</strong></p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <RiasecRadarSvg report={liveReport} />
                <div className="space-y-2 text-xs">
                  {liveReport.riasec.dimensions.map((d) => (
                    <div key={d.code} className="rounded-lg border border-[#EBE0CC] bg-[#FCFBF8] px-3 py-2">
                      <div className="flex justify-between font-extrabold text-[#0B192B]">
                        <span>{d.name} ({d.archetype})</span>
                        <span className="font-mono text-[#8A6820]">{d.totalPct.toFixed(2)}%</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {d.factors[0].label} ({d.factors[0].pct}%) · {d.factors[1].label} ({d.factors[1].pct}%)
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
              <h3 className="font-display text-base font-extrabold text-[#0B192B]">
                Mackenzie&apos;s Theory, Leadership, Thought Process &amp; 5 Senses
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {[
                  ['Analytical', liveReport.mackenzie.analyticalPct, 'Logical · Musical · Naturalist'],
                  ['Interactive', liveReport.mackenzie.interactivePct, 'Language · Inter · Kinesthetic'],
                  ['Introspective', liveReport.mackenzie.introspectivePct, 'Intra · Visual'],
                ].map(([title, val, sub]) => (
                  <div key={String(title)} className="rounded-xl border border-[#E6DAC3] bg-[#FAF5EC] p-2.5">
                    <p className="font-extrabold text-[#0B192B]">{title}</p>
                    <p className="font-mono text-base font-extrabold text-[#8A6820] mt-0.5">{Number(val).toFixed(1)}%</p>
                    <p className="text-[9.5px] text-slate-500 mt-0.5">{sub}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#EBE0CC] bg-[#FCFBF8] p-3.5 space-y-2 text-xs">
                <p className="font-extrabold text-[#0B192B]">Leadership Style</p>
                <div className="flex justify-between">
                  <span>Object-Driven (Action): <strong>{liveReport.leadership.objectDrivenPct}%</strong></span>
                  <span>Concept-Driven: <strong>{liveReport.leadership.conceptDrivenPct}%</strong></span>
                </div>
                <div className="flex justify-between">
                  <span>Task-Oriented: <strong>{liveReport.leadership.taskOrientedPct}%</strong></span>
                  <span>Relationship-Oriented: <strong>{liveReport.leadership.relationshipOrientedPct}%</strong></span>
                </div>
              </div>

              <div className="rounded-xl border border-[#EBE0CC] bg-[#FCFBF8] p-3.5 space-y-1.5 text-xs">
                <p className="font-extrabold text-[#0B192B]">Thought Process &amp; Making Sense (5 Senses)</p>
                <p className="text-[11px] text-slate-700">
                  Action {liveReport.thoughtProcess.actionPct}% · Thinking {liveReport.thoughtProcess.thinkingPct}% · Tactile {liveReport.thoughtProcess.tactilePct}% · Auditory {liveReport.thoughtProcess.auditoryPct}% · Visual {liveReport.thoughtProcess.visualPct}%
                </p>
                <p className="text-[11px] text-slate-600">
                  Taste {liveReport.makingSense.tastePct}% · Smell {liveReport.makingSense.smellPct}% · Touch {liveReport.makingSense.touchPct}% · Listen {liveReport.makingSense.listenPct}% · See {liveReport.makingSense.seePct}%
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 7: ALL 8 HOWARD GARDNER MULTIPLE INTELLIGENCES DETAILED CARDS */}
          <section className="rounded-2xl border border-[#E6DAC3] bg-white p-6 space-y-4">
            <div className="border-b border-[#E6DAC3] pb-3">
              <h3 className="font-display text-lg font-extrabold text-[#0B192B] flex items-center gap-2">
                <Award className="h-5 w-5 text-[#8A6820]" />
                Howard Gardner&apos;s 8 Multiple Intelligences — Ranked Deep Dive &amp; Remedies
              </h3>
              <p className="text-xs text-slate-500">Top 4 ranked areas indicate primary innate strengths; lower ranked areas guide structured remedies.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liveReport.multipleIntelligences
                .slice()
                .sort((a, b) => a.rank - b.rank)
                .map((mi) => (
                  <div key={mi.id} className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 space-y-2.5 print-avoid-break">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192B] px-2.5 py-1 text-[11px] font-extrabold text-[#F3D892]">
                        RANK #{mi.rank}
                      </span>
                      <span className="font-mono text-base font-extrabold text-[#0B192B]">{mi.pct.toFixed(2)}%</span>
                    </div>
                    <h4 className="font-display text-sm font-extrabold text-[#0B192B]">{mi.name}</h4>
                    <p className="text-[11px] text-slate-700 leading-relaxed">{mi.intro}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {mi.subBars.map((sb) => (
                        <span key={sb.label} className="rounded-md border border-[#E6DAC3] bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {sb.label}: <strong>{sb.pct}%</strong>
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-700">
                      <strong className="text-[#0B192B]">Career Interests:</strong> {mi.careers}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      <strong className="text-[#0B192B]">Role Models:</strong> {mi.personalities}
                    </p>
                    <div className="rounded-lg bg-[#FAF5EC] border border-[#E6DAC3] p-2.5 text-[11px] text-slate-700">
                      <strong className="text-[#8A6820]">Remedies &amp; Growth Tips:</strong>{' '}
                      {mi.remedies.join(' • ')}
                    </div>
                  </div>
                ))}
            </div>
          </section>

          {/* SECTION 8: 15 ACTIVITIES + 16 CAREER CATEGORIES (1-5★) + STREAM SELECTION */}
          <section className="rounded-2xl border border-[#E6DAC3] bg-white p-6 space-y-5">
            <div className="border-b border-[#E6DAC3] pb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#0B192B]">
                  Career Guide (16 Domains · 1–5★ Fit) &amp; 15 Activities Driven by MI
                </h3>
                <p className="text-xs text-slate-500">
                  Stream Recommendation: <strong>{liveReport.streamSelection.recommended}</strong> (Science {liveReport.streamSelection.sciencePct}% · Commerce {liveReport.streamSelection.commercePct}% · Arts {liveReport.streamSelection.artsPct}%)
                </p>
              </div>
            </div>

            {/* 15 Activities Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs">
              {liveReport.activities.map((act) => (
                <div key={act.name} className="rounded-lg border border-[#EBE0CC] bg-[#FCFBF8] px-3 py-2 flex items-center justify-between">
                  <span className="font-semibold text-slate-700 truncate">{act.name}</span>
                  <span className="font-mono font-extrabold text-[#0B192B] ml-2">{act.pct.toFixed(1)}%</span>
                </div>
              ))}
            </div>

            {/* 16 Career Categories Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liveReport.careerCategories.map((cat) => (
                <div key={cat.category} className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 space-y-2.5 print-avoid-break">
                  <div className="flex items-center justify-between border-b border-[#EFE6D5] pb-2">
                    <h4 className="font-display text-sm font-extrabold text-[#0B192B]">{cat.category}</h4>
                    <span className="rounded-full bg-[#0B192B] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#F3D892]">
                      {cat.scorePct.toFixed(0)}% Match
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                    {cat.options.map((opt) => (
                      <div key={opt.title} className="flex items-center justify-between rounded-lg bg-white border border-[#EFE6D5] px-2.5 py-1.5">
                        <span className="font-semibold text-slate-800 truncate pr-2">{opt.title}</span>
                        <span className="inline-flex items-center text-amber-500 shrink-0" aria-label={`${opt.stars} out of 5 stars`}>
                          {Array.from({ length: opt.stars }).map((_, idx) => (
                            <Star key={idx} className="h-3 w-3 fill-amber-400 text-amber-500" />
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 9: COUNSELLOR'S REMARKS & OFFICIAL SIGN-OFF */}
          <section className="rounded-2xl border-2 border-[#0B192B] bg-white p-6 space-y-4 print-avoid-break">
            <h3 className="font-display text-base font-extrabold text-[#0B192B]">
              Counsellor&apos;s Remarks &amp; Official Certification
            </h3>
            <div className="rounded-xl border border-[#E6DAC3] bg-[#FCFBF8] p-4 min-h-[88px] text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
              {input.profile.counsellorRemarks ||
                'Schedule a 1-on-1 counselling walkthrough with Team The Counsellor to map these strengths into a 12-month study and career roadmap.'}
            </div>
            {/* Report Section Toggles (Hidden on Print) */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E6DAC3] bg-[#FAF8F4] px-3 py-2 text-xs print:hidden">
              <span className="font-extrabold text-[#142B46]">Report Sections:</span>
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBiometricObs}
                  onChange={(e) => setIncludeBiometricObs(e.target.checked)}
                />
                Biometric Measurements &amp; Dermatoglyphic Observations
              </label>
              <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCareerIntel}
                  onChange={(e) => setIncludeCareerIntel(e.target.checked)}
                />
                Career Intelligence, Top 5 Comparison &amp; Action Plan
              </label>
            </div>

            {/* NEW SECTION: BIOMETRIC MEASUREMENTS & DERMATOGLYPHIC OBSERVATIONS */}
            {includeBiometricObs && (
              <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF8F4] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC3] pb-2">
                  <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#142B46]">
                    BIOMETRIC MEASUREMENTS &amp; DERMATOGLYPHIC OBSERVATIONS
                  </h4>
                  <span className="font-mono text-xs font-bold text-[#8A6820]">
                    TRC: {liveTrc} · AFRC: {liveAfrc} · ATD L/R: {input.atdLeftDeg}° / {input.atdRightDeg}°
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[10px]">
                  {FINGER_META.map((fm) => {
                    const f = input.fingers[fm.key];
                    const cap = biometricCaptures[fm.key];
                    const tRec = threePosFingers[fm.key];
                    const verified = Boolean(tRec?.expertVerified || cap?.expertVerified);
                    return (
                      <div key={fm.key} className="rounded-lg border border-[#E6DAC3] bg-white p-2 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-[#142B46]">{fm.key}</span>
                          <span className="font-mono font-bold text-[#8A6820]">
                            {f.pattern} · RC {f.ridgeCount}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {(['LEFT', 'CENTRE', 'RIGHT'] as const).map((pos) => (
                            <div
                              key={pos}
                              className="h-8 rounded bg-slate-900 overflow-hidden flex items-center justify-center"
                              title={`${fm.key} ${pos}`}
                            >
                              {tRec?.slots[pos]?.originalImageDataUrl ? (
                                <img
                                  src={tRec.slots[pos]!.originalImageDataUrl}
                                  alt={`${fm.key} ${pos}`}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="text-[7px] text-slate-400">{pos[0]}</span>
                              )}
                            </div>
                          ))}
                          <div
                            className="h-8 rounded bg-[#142B46] overflow-hidden flex items-center justify-center"
                            title="Validated Composite"
                          >
                            {tRec?.compositeImageDataUrl ? (
                              <img
                                src={tRec.compositeImageDataUrl}
                                alt={`${fm.key} composite`}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-[7px] text-[#D6B66D]">CMP</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[9px]">
                          <span className="text-slate-500 truncate">
                            {tRec?.validation
                              ? `${tRec.validation.status} (${tRec.validation.confidencePct}%)`
                              : 'Single / Manual'}
                          </span>
                          <span className="font-bold text-[#2F7A57]">
                            {verified ? 'Verified' : 'Recorded'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-500">
                  Note: Dermatoglyphic observations (patterns, ridge counts, TRC, AFRC, ATD angles) are recorded strictly as descriptive biometric measurements and are kept separate from career recommendations.
                </p>
              </div>
            )}

            {/* NEW SECTION: CAREER INTELLIGENCE & TOP 5 COMPARISON + ACTION PLAN */}
            {includeCareerIntel && (
              <div className="rounded-xl border border-[#E6DAC3] bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC3] pb-2">
                  <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#142B46]">
                    CAREER INTELLIGENCE OVERVIEW &amp; EXPLORATION PATHWAYS (NON-BIOMETRIC)
                  </h4>
                  <span className="text-[10px] font-bold text-[#2F7A57]">
                    Evidence-Based · India &amp; International Markets
                  </span>
                </div>
                {careerRecs.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-[10.5px] border-collapse">
                      <thead>
                        <tr className="bg-[#142B46] text-white">
                          <th className="px-2 py-1.5 text-left">Career</th>
                          <th className="px-1.5 py-1.5 text-center">India</th>
                          <th className="px-1.5 py-1.5 text-center">Intl</th>
                          <th className="px-1.5 py-1.5 text-center">Duration</th>
                          <th className="px-1.5 py-1.5 text-center">Est. Cost</th>
                          <th className="px-1.5 py-1.5 text-left">Entry Salary</th>
                          <th className="px-1.5 py-1.5 text-left">Competition</th>
                          <th className="px-1.5 py-1.5 text-left">Outlook</th>
                        </tr>
                      </thead>
                      <tbody>
                        {careerRecs.map((rec) => (
                          <tr key={rec.careerName} className="border-b border-slate-100">
                            <td className="px-2 py-1 font-bold text-[#142B46]">{rec.careerName}</td>
                            <td className="px-1.5 py-1 text-center">{rec.comparisonSnapshot.indiaDemand}</td>
                            <td className="px-1.5 py-1 text-center">{rec.comparisonSnapshot.internationalDemand}</td>
                            <td className="px-1.5 py-1 text-center font-mono">{rec.comparisonSnapshot.educationDuration}</td>
                            <td className="px-1.5 py-1 text-center font-mono">{rec.comparisonSnapshot.estimatedCostInr}</td>
                            <td className="px-1.5 py-1 font-mono">{rec.comparisonSnapshot.entrySalaryInr}</td>
                            <td className="px-1.5 py-1">{rec.comparisonSnapshot.competition}</td>
                            <td className="px-1.5 py-1">{rec.comparisonSnapshot.futureOutlook}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Open Tab 3 (Explore Any Career) to generate the 5 evidence-based career pathways and attach them to this report.
                  </p>
                )}

                {careerActionPlan && (
                  <div className="rounded-lg bg-[#FAF8F4] border border-[#E6DAC3] p-3 text-xs space-y-1.5">
                    <div className="font-extrabold text-[#142B46]">Personalized 6 &amp; 12-Month Action Plan</div>
                    <div>
                      <strong>Subjects:</strong> {careerActionPlan.recommendedSubjects.join(', ')} ·{' '}
                      <strong>Exams:</strong> {careerActionPlan.entranceExaminations.join(', ')}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <strong>6-Month Milestones:</strong>
                        <ul className="list-disc pl-4">
                          {careerActionPlan.sixMonthMilestones.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <strong>12-Month Milestones:</strong>
                        <ul className="list-disc pl-4">
                          {careerActionPlan.twelveMonthMilestones.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <p className="text-[10px] text-slate-500 border-t border-slate-100 pt-2">
                  <strong>Sources &amp; Scientific Limitations:</strong> Benchmarks reference National Career Service (NCS), AISHE, U.S. BLS, O*NET &amp; WEF Future of Jobs. Career pathways are exploratory guides derived from academic performance, validated assessments &amp; student interests — never fixed predictions or guaranteed income/ROI.
                </p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 pt-6 text-xs text-slate-700">
              <div className="border-t border-slate-400 pt-1.5">Date: <strong>{input.profile.reportDate}</strong></div>
              <div className="border-t border-slate-400 pt-1.5">Counsellor: <strong>{input.profile.counsellorName}</strong></div>
              <div className="border-t border-slate-400 pt-1.5">Authorised Signature</div>
            </div>
            <p className="text-[10.5px] text-center text-slate-500 pt-3 border-t border-[#EFE6D5]">
              {input.profile.centerName} · {input.profile.centerAddress} · Copyright © The Counsellor / Rai Plus
            </p>
          </section>
        </div>
      )}

      {/* ====================================================================
          VIEW 3 & 4: CAREER INTELLIGENCE (EXPLORE ANY CAREER & COUNSELLOR MODE)
          ==================================================================== */}
      {activeView === 'career_explore' && (
        <div className="print:hidden">
          <CareerIntelligencePanel
            token={token}
            mode="explore"
            studentId={input.profile.studentId}
            studentName={input.profile.fullName || 'Student'}
            recommendations={careerRecs}
            onChangeRecommendations={setCareerRecs}
            actionPlan={careerActionPlan}
            onChangeActionPlan={setCareerActionPlan}
            explorations={careerExplorations}
            onChangeExplorations={setCareerExplorations}
          />
        </div>
      )}

      {activeView === 'counsellor_mode' && (
        <div className="print:hidden">
          <CareerIntelligencePanel
            token={token}
            mode="counsellor_compare"
            studentId={input.profile.studentId}
            studentName={input.profile.fullName || 'Student'}
            recommendations={careerRecs}
            onChangeRecommendations={setCareerRecs}
            actionPlan={careerActionPlan}
            onChangeActionPlan={setCareerActionPlan}
            explorations={careerExplorations}
            onChangeExplorations={setCareerExplorations}
          />
        </div>
      )}

      {/* ====================================================================
          VIEW 5: SAVED DMIT REPORTS VAULT
          ==================================================================== */}
      {activeView === 'vault' && (
        <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0B192B]">
                Saved DMIT Life Time Reports Vault
              </h2>
              <p className="text-xs text-slate-500">
                All reports generated at {data.activeSchool.name} — reopen anytime to edit remarks or reprint A4 PDFs.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={vaultQuery}
                onChange={(e) => setVaultQuery(e.target.value)}
                placeholder="Search candidate, mobile, bird..."
                className="w-full rounded-lg border border-[#DECFA9] bg-[#FCFBF8] pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>

          {loadingVault ? (
            <p className="text-xs text-slate-500 py-6 text-center">Loading saved DMIT reports...</p>
          ) : filteredVault.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DECFA9] bg-[#FAF8F4] p-8 text-center space-y-3">
              <Fingerprint className="h-8 w-8 text-[#8A6820] mx-auto" />
              <p className="text-sm font-bold text-[#0B192B]">No saved DMIT reports yet</p>
              <p className="text-xs text-slate-500">
                Use the 10-Finger Workbench (or load the calibrated Jayant Kumar sample) to generate your first Life Time Report.
              </p>
              <button
                type="button"
                onClick={() => setActiveView('builder')}
                className="rounded-xl bg-[#0B192B] px-4 py-2 text-xs font-bold text-[#F3D892]"
              >
                Open 10-Finger Workbench →
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="text-left px-3 py-2.5">Candidate</th>
                    <th className="text-left px-3 py-2.5">TRC &amp; ATD</th>
                    <th className="text-left px-3 py-2.5">DISC Bird &amp; Stream</th>
                    <th className="text-left px-3 py-2.5">Top 2 Intelligences</th>
                    <th className="text-left px-3 py-2.5">Date</th>
                    <th className="text-right px-3 py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVault.map((rec) => {
                    const top2 = [...rec.report.multipleIntelligences]
                      .sort((a, b) => a.rank - b.rank)
                      .slice(0, 2);
                    return (
                      <tr key={rec.id} className="border-t border-[#F2E9D8]">
                        <td className="px-3 py-2.5">
                          <p className="font-bold text-[#0B192B]">{rec.input.profile.fullName}</p>
                          <p className="text-[10px] text-slate-500">
                            {rec.input.profile.classSection ? `Class ${rec.input.profile.classSection} · ` : ''}
                            {rec.input.profile.mobile || rec.input.profile.email || 'Private Client'}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 font-mono">
                          TRC <strong>{rec.report.trc}</strong> · ATD <strong>{rec.report.atd.avgDeg}°</strong>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="rounded-full bg-[#FAF3E0] border border-[#D6B66D] px-2 py-0.5 text-[10px] font-extrabold text-[#0B192B]">
                            {rec.report.personality.primaryProfile.name}
                          </span>{' '}
                          <span className="text-[11px] font-semibold text-slate-600">
                            · {rec.report.streamSelection.recommended}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[11px]">
                          {top2.map((m) => `${m.shortLabel} (${m.pct}%)`).join(', ')}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-slate-500">
                          {rec.input.profile.reportDate}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setInput(rec.input);
                              setActiveRecordId(rec.id);
                              setActiveView('report');
                            }}
                            className="rounded-lg bg-[#0B192B] px-2.5 py-1 text-[11px] font-bold text-[#F3D892]"
                          >
                            Open / Print
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setInput(rec.input);
                              setActiveRecordId(rec.id);
                              setActiveView('builder');
                            }}
                            className="rounded-lg border border-[#E6DAC3] px-2.5 py-1 text-[11px] font-bold text-[#0B192B]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete DMIT report for ${rec.input.profile.fullName}`}
                            onClick={() => void handleDeleteReport(rec.id)}
                            className="rounded-lg border border-rose-200 p-1 text-rose-700 hover:bg-rose-50 align-middle"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
