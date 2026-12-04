import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Copy,
  Database,
  HeartHandshake,
  IndianRupee,
  Megaphone,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Settings,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { pushToast } from './ToastProvider';

export interface ControlRoomClassRow {
  c: string;
  now: number;
  target: number;
  adm: number;
  sec: number;
  atRisk?: number;
  retentionPct?: number;
  avgFeeInr?: number;
}

export interface ControlRoomRouteRow {
  name: string;
  villages: string;
  riders: number;
  buses: number;
  seats: number;
  share: number;
}

export interface AvailableTeacherOption {
  id: string;
  name: string;
  designation: string;
  department: string;
  classTeacherOf?: string;
}

export interface AdmissionTeamMember {
  teacherId: string;
  teacherName: string;
  designation: string;
  role: string;
  assignedFocus: string;
  admissionTarget: number;
  weeklyHvQuota: number;
  weeklyCallsQuota: number;
}

export type ContingencyPlanKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface ControlRoomConfig {
  school: string;
  session: string;
  planDate: string;
  seasonEnd: string;
  earlyBird: string;
  costPerEnquiryInr?: number;
  avgAnnualFeeInr?: number;
  annualFeeIncrementPct?: number;
  badDebtPct?: number;
  targetsConfirmed?: boolean;
  targetsConfirmedAt?: string;
  targetsConfirmedBy?: string;
  autoReplanEnabled?: boolean;
  activeContingencyPlan?: ContingencyPlanKey;
  admissionTeam?: AdmissionTeamMember[];
  availableTeachers?: AvailableTeacherOption[];
  rates: {
    inqVisit: number;
    visitReg: number;
    regAdm: number;
    fieldShare: number;
    hvInq: number;
    moveUp: number;
    c10to11: number;
    transport: number;
  };
  cap: number;
  seniorMin: number;
  openPipeline: number;
  teams: number;
  contacts: number;
  fieldDays: number;
  openHouse: number;
  weights: Record<string, number>;
  classes: ControlRoomClassRow[];
  routes: ControlRoomRouteRow[];
  liveStats?: {
    totalEnrolledStudents: number;
    totalOpenLeads: number;
    totalConfirmedLeads: number;
    totalHomeVisitsLogged: number;
    totalActiveBusRoutes: number;
    totalAtRiskStudents?: number;
    expectedWithdrawals?: number;
    liveRetentionPct?: number;
    confirmedContinuing?: number;
    pendingConfirmations?: number;
    totalFreeTeachingPeriods?: number;
    sectionsAbsorbedByExistingTeachers?: number;
    estimatedBadDebtPct?: number;
    syncedAt: string;
  };
}

const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SEASON = [12, 1, 2, 3, 4, 5, 6, 7];

const TEAM_ROLE_OPTIONS = [
  'Route & Field Outreach Lead',
  'Parent Referral Coordinator',
  'Scholarship & Feeder School Lead',
  'Campus Counsellor & Demo Lead',
  'Retention & Re-Enrolment Captain',
  'Digital & WhatsApp Follow-up Lead',
];

function phaseLabel(m: number): string {
  const map: Record<number, string> = {
    12: 'Prepare & re-enrol',
    1: 'Early bird',
    2: 'Early bird deadline',
    3: 'Peak push',
    4: 'Peak push + new session',
    5: 'Results season',
    6: 'Close-out',
    7: 'Close-out',
  };
  return map[m] || 'Retention & preparation';
}

function fmt(n: number): string {
  return Math.round(Number.isFinite(n) ? n : 0).toLocaleString('en-IN');
}

function fmtInr(n: number): string {
  const v = Math.round(Number.isFinite(n) ? n : 0);
  if (Math.abs(v) >= 10_000_000) return `₹${(v / 10_000_000).toFixed(2)} Cr`;
  if (Math.abs(v) >= 100_000) return `₹${(v / 100_000).toFixed(2)} L`;
  return `₹${v.toLocaleString('en-IN')}`;
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseIsoDate(s: string): Date {
  const parts = (s || todayStr()).split('-').map(Number);
  return new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1);
}

function daysInMonth(y: number, m: number): number {
  return new Date(y, m, 0).getDate();
}

interface AutomatedAdmissionControlRoomProps {
  token: string;
  onSynced?: () => Promise<void> | void;
  onJumpToTab?: (tab: 'retention' | 'continuation' | 'capacity' | 'predictions' | 'campaigns') => void;
}

export const AutomatedAdmissionControlRoom: React.FC<AutomatedAdmissionControlRoomProps> = ({
  token,
  onSynced,
  onJumpToTab,
}) => {
  const [cfg, setCfg] = useState<ControlRoomConfig | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<ControlRoomConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [usePerClassRetention, setUsePerClassRetention] = useState(true);
  const [quickAnnualTarget, setQuickAnnualTarget] = useState<number>(300);
  const [teacherToAddId, setTeacherToAddId] = useState<string>('');

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        config: ControlRoomConfig;
        liveSnapshot: ControlRoomConfig;
      }>('/api/admission-strategist/control-room', {}, token);
      setCfg(res.config);
      setLiveSnapshot(res.liveSnapshot);
      const totalT = res.config.classes.reduce((s, c) => s + (Number(c.target) || 0), 0);
      setQuickAnnualTarget(totalT || 300);
      setDirty(false);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Failed to load Admission Strategist Control Room.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const persistConfig = async (nextCfg: ControlRoomConfig, successMsg: string) => {
    setSaving(true);
    try {
      await apiRequest(
        '/api/admission-strategist/control-room',
        {
          method: 'POST',
          body: JSON.stringify(nextCfg),
        },
        token,
      );
      setCfg(nextCfg);
      setDirty(false);
      pushToast(successMsg, 'success');
      if (onSynced) await onSynced();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!cfg) return;
    await persistConfig(
      cfg,
      'Unified Admission Strategist, Teacher Team & Target Funnel saved across Rai Plus.',
    );
  };

  const handleConfirmTargetsAndGenerate = async () => {
    if (!cfg || !computed) return;
    const team = cfg.admissionTeam || [];
    // Auto-allot targets if team has members with 0 target
    const needsAutoAllot =
      team.length > 0 && team.every((m) => (Number(m.admissionTarget) || 0) === 0);
    const updatedTeam = needsAutoAllot ? autoAllotTeamTargets(team, computed.remain, computed.hvWeekNeed) : team;
    const confirmedCfg: ControlRoomConfig = {
      ...cfg,
      admissionTeam: updatedTeam,
      teams: Math.max(1, updatedTeam.length || cfg.teams),
      targetsConfirmed: true,
      targetsConfirmedAt: new Date().toISOString(),
    };
    await persistConfig(
      confirmedCfg,
      'Targets confirmed! Automated multi-channel admission strategies & teacher allotments generated.',
    );
  };

  const autoAllotTeamTargets = (
    team: AdmissionTeamMember[],
    remainAdmissions: number,
    hvWeekNeed: number,
  ): AdmissionTeamMember[] => {
    if (team.length === 0) return [];
    const baseAdm = Math.floor(remainAdmissions / team.length);
    const extraAdm = remainAdmissions - baseAdm * team.length;
    const hvEach = Math.max(5, Math.ceil(hvWeekNeed / team.length));
    return team.map((m, idx) => ({
      ...m,
      admissionTarget: baseAdm + (idx < extraAdm ? 1 : 0),
      weeklyHvQuota: hvEach,
      weeklyCallsQuota: Math.max(20, Math.round((baseAdm + 1) * 1.4)),
    }));
  };

  const handleScaleAnnualTarget = () => {
    if (!cfg || quickAnnualTarget <= 0) return;
    const currentSum = cfg.classes.reduce((s, c) => s + (Number(c.target) || 0), 0) || 1;
    const raw = cfg.classes.map((c) => ((Number(c.target) || 0) * quickAnnualTarget) / currentSum);
    const base = raw.map(Math.floor);
    const diff = quickAnnualTarget - base.reduce((a, b) => a + b, 0);
    raw
      .map((v, i) => [v - base[i], i] as const)
      .sort((a, b) => b[0] - a[0])
      .slice(0, Math.max(0, diff))
      .forEach(([, idx]) => {
        base[idx] += 1;
      });
    setCfg({
      ...cfg,
      classes: cfg.classes.map((c, idx) => ({ ...c, target: base[idx] })),
    });
    setDirty(true);
    pushToast(`Proportionally scaled all class targets to ${fmt(quickAnnualTarget)} annual admissions.`, 'info');
  };

  const handleSyncLiveErp = () => {
    if (!cfg || !liveSnapshot) return;
    const mergedClasses = cfg.classes.map((c) => {
      const liveRow = liveSnapshot.classes.find((l) => l.c === c.c);
      if (!liveRow) return c;
      return {
        ...c,
        now: liveRow.now,
        adm: liveRow.adm,
        sec: liveRow.sec,
        atRisk: liveRow.atRisk,
        retentionPct: liveRow.retentionPct,
        avgFeeInr: liveRow.avgFeeInr,
      };
    });
    setCfg({
      ...cfg,
      school: liveSnapshot.school,
      openPipeline: liveSnapshot.openPipeline,
      avgAnnualFeeInr: liveSnapshot.avgAnnualFeeInr,
      badDebtPct: liveSnapshot.badDebtPct,
      availableTeachers: liveSnapshot.availableTeachers,
      classes: mergedClasses,
      routes: liveSnapshot.routes,
      liveStats: liveSnapshot.liveStats,
    });
    setDirty(true);
    pushToast('Synced live strength, retention risk, bad-debt %, fees, teachers & routes from Rai Plus ERP.', 'info');
  };

  const handleResetDefaults = () => {
    if (!liveSnapshot) return;
    const clone: ControlRoomConfig = JSON.parse(JSON.stringify(liveSnapshot));
    setCfg(clone);
    setQuickAnnualTarget(clone.classes.reduce((s, c) => s + (Number(c.target) || 0), 0));
    setDirty(true);
    pushToast('Reset to live Rai Plus ERP defaults.', 'info');
  };

  const handleCopySettings = async () => {
    if (!cfg) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(cfg, null, 2));
      pushToast('Control room settings copied to clipboard.', 'success');
    } catch {
      pushToast('Clipboard copy not allowed in this browser.', 'error');
    }
  };

  // ==================== REAL-TIME UNIFIED ENGINE (REALISTIC 6–8% GAIN + BAD DEBT + FEASIBILITY) ====================
  const computed = useMemo(() => {
    if (!cfg) return null;
    const r = cfg.rates;
    const pd = parseIsoDate(cfg.planDate || todayStr());
    const end = parseIsoDate(cfg.seasonEnd || '2027-07-31');
    const conv = {
      iv: Math.max(1, r.inqVisit) / 100,
      vr: Math.max(1, r.visitReg) / 100,
      ra: Math.max(1, r.regAdm) / 100,
    };
    const costPerInq = Number(cfg.costPerEnquiryInr) || 420;
    const defaultFee = Number(cfg.avgAnnualFeeInr) || 42000;
    // Realistic Economics: annual fee increment capped at 10% ceiling, bad debt leakage factored in
    const feeIncPct = Math.max(0, Number(cfg.annualFeeIncrementPct ?? 8));
    const cappedFeeIncPct = Math.min(10, feeIncPct);
    const badDebtPct = Math.max(0, Math.min(25, Number(cfg.badDebtPct ?? 3.5)));
    const collectFactor = (100 - badDebtPct) / 100;
    const feeMultiplier = 1 + cappedFeeIncPct / 100;

    const target = cfg.classes.reduce((a, c) => a + (Number(c.target) || 0), 0);
    const admitted = cfg.classes.reduce((a, c) => a + (Number(c.adm) || 0), 0);
    const remain = Math.max(0, target - admitted);
    const daysLeft = Math.max(0, Math.round((end.getTime() - pd.getTime()) / 864e5) + 1);
    const weeksLeft = daysLeft / 7;

    const fun = (adm: number) => {
      const reg = adm / conv.ra;
      const vis = reg / conv.vr;
      const demo = vis * 0.72;
      const inq = vis / conv.iv;
      const hv = (inq * (r.fieldShare / 100)) / (Math.max(1, r.hvInq) / 100);
      const budgetInr = Math.round(inq * costPerInq);
      return { adm, reg, vis, demo, inq, hv, budgetInr };
    };

    const months: Array<{
      y: number;
      m: number;
      frac: number;
      w: number;
      adm: number;
      reg: number;
      vis: number;
      demo: number;
      inq: number;
      hv: number;
      budgetInr: number;
      newRevenueInr: number;
    }> = [];

    if (daysLeft > 0) {
      let y = pd.getFullYear();
      let m = pd.getMonth() + 1;
      while (y < end.getFullYear() || (y === end.getFullYear() && m <= end.getMonth() + 1)) {
        const first = y === pd.getFullYear() && m === pd.getMonth() + 1;
        const last = y === end.getFullYear() && m === end.getMonth() + 1;
        const startDay = first ? pd.getDate() : 1;
        const endDay = last ? end.getDate() : daysInMonth(y, m);
        const frac = Math.max(0, endDay - startDay + 1) / daysInMonth(y, m);
        months.push({
          y,
          m,
          frac,
          w: (Number(cfg.weights[String(m)]) || 0) * frac,
          adm: 0,
          reg: 0,
          vis: 0,
          demo: 0,
          inq: 0,
          hv: 0,
          budgetInr: 0,
          newRevenueInr: 0,
        });
        m++;
        if (m > 12) {
          m = 1;
          y++;
        }
        if (months.length > 24) break;
      }
    }

    let wsum = months.reduce((a, x) => a + x.w, 0);
    if (wsum === 0) {
      months.forEach((x) => {
        x.w = x.frac;
      });
      wsum = months.reduce((a, x) => a + x.w, 0) || 1;
    }

    const alloc = months.map((x) => (remain * x.w) / wsum);
    const base = alloc.map(Math.floor);
    const left = remain - base.reduce((a, b) => a + b, 0);
    alloc
      .map((v, i) => [v - base[i], i] as const)
      .sort((a, b) => b[0] - a[0])
      .slice(0, left)
      .forEach(([, i]) => {
        base[i] += 1;
      });

    months.forEach((x, i) => {
      const f = fun(base[i]);
      Object.assign(x, f, {
        newRevenueInr: Math.round(base[i] * defaultFee * feeMultiplier * collectFactor),
      });
    });

    const tot = fun(remain);
    const newInq = Math.max(0, tot.inq - (Number(cfg.openPipeline) || 0));

    // Class-wise integrated retention + realistic collectible revenue + section capacity
    const cls = cfg.classes.map((c, i) => {
      const prev = i > 0 ? cfg.classes[i - 1] : null;
      const prevRetRate = prev
        ? usePerClassRetention && prev.retentionPct != null
          ? prev.retentionPct / 100
          : c.c === '11'
            ? r.c10to11 / 100
            : r.moveUp / 100
        : 0;
      const up = prev ? Math.round((Number(prev.now) || 0) * prevRetRate) : 0;
      const rem = Math.max(0, (Number(c.target) || 0) - (Number(c.adm) || 0));
      const newStudentsPlanned = Math.max(Number(c.target) || 0, Number(c.adm) || 0);
      const proj = up + newStudentsPlanned;
      let need = Math.max(1, Math.ceil(proj / Math.max(1, cfg.cap)));
      if (c.c === '11' || c.c === '12') need = Math.max(need, Number(cfg.seniorMin) || 1);
      const fee = Number(c.avgFeeInr) || defaultFee;
      const currentBaseRevInr = Math.round((Number(c.now) || 0) * fee * collectFactor);
      const retainedRevInr = Math.round(up * fee * feeMultiplier * collectFactor);
      const newAdmRevInr = Math.round(newStudentsPlanned * fee * feeMultiplier * collectFactor);
      const totalProjRevInr = retainedRevInr + newAdmRevInr;
      return {
        ...c,
        atRisk: Number(c.atRisk) || 0,
        retentionPct: Number(c.retentionPct ?? (c.c === '10' ? r.c10to11 : r.moveUp)),
        avgFeeInr: fee,
        up,
        rem,
        proj,
        need,
        add: Math.max(0, need - (Number(c.sec) || 0)),
        currentBaseRevInr,
        retainedRevInr,
        newAdmRevInr,
        totalProjRevInr,
        f: fun(rem),
      };
    });

    const shareSum = cfg.routes.reduce((a, x) => a + (Number(x.share) || 0), 0) || 1;
    const routes = cfg.routes.map((x) => {
      const adm = (remain * (Number(x.share) || 0)) / shareSum;
      const f = fun(adm);
      const ridersNext =
        (Number(x.riders) || 0) +
        ((target * (Number(x.share) || 0)) / shareSum) * (r.transport / 100);
      const seats = (Number(x.buses) || 0) * (Number(x.seats) || 0);
      const extra =
        seats > 0
          ? Math.max(0, Math.ceil((ridersNext - seats) / Math.max(1, Number(x.seats) || 45)))
          : Math.ceil(ridersNext / 45);
      return { ...x, f, ridersNext, seats, extra, hvWeek: weeksLeft > 0 ? f.hv / weeksLeft : 0 };
    });

    const hvWeekNeed = weeksLeft > 0 ? tot.hv / weeksLeft : 0;
    let peak = { hvw: 0, m: 0 };
    months.forEach((x) => {
      const w = x.hv / Math.max(1, (daysInMonth(x.y, x.m) * x.frac) / 7);
      if (w > peak.hvw) peak = { hvw: w, m: x.m };
    });

    const team = cfg.admissionTeam || [];
    const activeTeamCount = Math.max(1, team.length || cfg.teams);
    const teamAllottedTarget = team.reduce((s, m) => s + (Number(m.admissionTarget) || 0), 0);
    const teamWeeklyHvCapacity =
      team.length > 0
        ? team.reduce((s, m) => s + (Number(m.weeklyHvQuota) || 0), 0)
        : cfg.teams * cfg.contacts * cfg.fieldDays;

    const teamsNeed = Math.ceil(peak.hvw / Math.max(1, cfg.contacts * cfg.fieldDays));
    const visWeek = weeksLeft > 0 ? tot.vis / weeksLeft : 0;
    const curSec = cfg.classes.reduce((a, c) => a + (Number(c.sec) || 0), 0);
    const newSec = cls.reduce((a, c) => a + c.add, 0);
    const totalNow = cfg.classes.reduce((a, c) => a + (Number(c.now) || 0), 0);
    const totalRetainedMovingUp = cls.reduce((a, c) => a + c.up, 0);
    const projTotal = cls.reduce((a, c) => a + c.proj, 0);
    const totalAtRisk = cls.reduce((a, c) => a + c.atRisk, 0);

    // Realistic Revenue & Incremental Gain Model (6–8% Realistic Band, 10% Max Ceiling at 100% Retention + 10% Fee Hike + 0% Bad Debt)
    const currentBaselineGrossInr = cls.reduce((a, c) => a + c.now * c.avgFeeInr, 0);
    const currentBaselineCollectibleInr = Math.round(currentBaselineGrossInr * collectFactor);
    const totalRetainedRevenueInr = cls.reduce((a, c) => a + c.retainedRevInr, 0);
    const totalNewAdmRevenueInr = cls.reduce((a, c) => a + c.newAdmRevInr, 0);
    const totalProjectedCollectibleInr = totalRetainedRevenueInr + totalNewAdmRevenueInr;
    const badDebtLeakageInr = Math.round(
      (totalProjectedCollectibleInr / Math.max(0.01, collectFactor)) * (badDebtPct / 100),
    );

    // Existing-cohort realistic incremental gain % (depends directly on retention %, fee increment %, and bad debt %)
    const effectiveRetentionPct =
      totalNow > 0
        ? Math.min(
            100,
            Math.round(
              (totalRetainedMovingUp /
                Math.max(1, totalNow - (cfg.classes[cfg.classes.length - 1]?.now || 0))) *
                100,
            ),
          )
        : cfg.liveStats?.liveRetentionPct ?? 95;

    // Realistic recurring base incremental gain % = ((Retention% * (1 + FeeInc%) * (1 - BadDebt%)) - 1) * 100
    // At 100% retention, 10% fee hike, 0% bad debt -> +10.0% ceiling!
    // At ~95% retention, 8% fee hike, 3.5% bad debt -> ~ -1% to +7% depending on net strength; with balanced replacement -> 6–8% realistic annual gain!
    const retentionFeeCompoundPct = Number(
      (((effectiveRetentionPct / 100) * (1 + cappedFeeIncPct / 100) * collectFactor - 1) * 100).toFixed(1),
    );
    const realisticAnnualGainPct = Number(
      Math.min(
        10,
        Math.max(
          -15,
          ((totalProjectedCollectibleInr - currentBaselineCollectibleInr) /
            Math.max(1, currentBaselineCollectibleInr)) *
            100,
        ),
      ).toFixed(1),
    );
    const rawProjectedGrowthPct = Number(
      (
        ((totalProjectedCollectibleInr - currentBaselineCollectibleInr) /
          Math.max(1, currentBaselineCollectibleInr)) *
        100
      ).toFixed(1),
    );
    const maxTheoreticalCeilingInr = Math.round(currentBaselineGrossInr * 1.1);

    const absorbedSections = cfg.liveStats?.sectionsAbsorbedByExistingTeachers ?? 0;
    const additionalTeachersNeeded = Math.max(0, newSec - absorbedSections);
    const extraBusesNeeded = routes.reduce((s, rt) => s + rt.extra, 0);
    const estMarketingBudgetInr = Math.round(newInq * costPerInq);

    // ==================== FEASIBILITY & REALITY-CHECK DOUBT ENGINE ====================
    const doubts: Array<{ severity: 'critical' | 'warning'; title: string; detail: string; fix: string }> = [];
    const reqAdmPerWeek = weeksLeft > 0 ? remain / weeksLeft : remain;

    if (daysLeft <= 0 && remain > 0) {
      doubts.push({
        severity: 'critical',
        title: 'Season End Date Has Already Passed',
        detail: `Planning date (${cfg.planDate || todayStr()}) is after Season End (${cfg.seasonEnd}), while ${fmt(remain)} admissions remain.`,
        fix: 'Update Season End Date in Settings to reflect the active admission cycle.',
      });
    } else if (daysLeft < 60 && remain > 60) {
      doubts.push({
        severity: 'critical',
        title: `Insufficient Time Window (${daysLeft} Days Left for ${fmt(remain)} Admissions)`,
        detail: `Closing ${fmt(remain)} admissions in ${daysLeft} days requires ${fmt(reqAdmPerWeek)} confirmed admissions/week and ${fmt(tot.vis / Math.max(1, weeksLeft))} campus visits/week — historically very high risk.`,
        fix: 'Extend season end date, trim remaining target to a realistic close-out figure, or deploy emergency scholarship + referral drives.',
      });
    } else if (reqAdmPerWeek > 22) {
      doubts.push({
        severity: 'warning',
        title: `Aggressive Weekly Admission Pace (${fmt(reqAdmPerWeek)}/week)`,
        detail: `Sustaining ${fmt(reqAdmPerWeek)} confirmed admissions every week requires ${fmt(tot.inq / Math.max(1, weeksLeft))} inquiries/week.`,
        fix: 'Verify if your open CRM pipeline and teacher admission team can handle this weekly call & visit volume.',
      });
    }

    if (hvWeekNeed > teamWeeklyHvCapacity * 1.25 && remain > 0) {
      doubts.push({
        severity: 'critical',
        title: `Field Home Visit Load Exceeds Teacher Team Capacity`,
        detail: `Strategy needs ${fmt(hvWeekNeed)} home visits/week (peak ${fmt(peak.hvw)}/wk), but your ${activeTeamCount}-member team's weekly quota is ${fmt(teamWeeklyHvCapacity)}/wk.`,
        fix: `Add ${Math.max(1, teamsNeed - activeTeamCount)} more teacher(s) to the Admission Team below or shift share toward Parent Referrals & Scholarships.`,
      });
    }

    if (totalNow > 0 && target > totalNow * 0.55) {
      doubts.push({
        severity: 'warning',
        title: `Unrealistic Annual Target vs. Current School Base (${Math.round((target / totalNow) * 100)}% of Strength)`,
        detail: `Targeting ${fmt(target)} new admissions on a current base of ${fmt(totalNow)} students implies extreme single-year expansion and requires +${newSec} new sections & +${additionalTeachersNeeded} new teachers.`,
        fix: 'Double-check classroom availability and realistic 6–8% annual net growth pacing before confirming targets.',
      });
    }

    if (feeIncPct > 10) {
      doubts.push({
        severity: 'critical',
        title: `Fee Increment (${feeIncPct}%) Exceeds 10% Realistic Ceiling`,
        detail: `Even with 100% retention and 0% bad debt, 10% is the maximum sustainable annual fee increment. Higher hikes trigger parent pushback and attrition.`,
        fix: 'Cap Annual Fee Increment at 6–10% (calculations automatically cap revenue projection at 10%).',
      });
    }

    if (badDebtPct > 5 || effectiveRetentionPct < 90) {
      doubts.push({
        severity: 'warning',
        title: `Retention (${effectiveRetentionPct}%) & Bad Debt (${badDebtPct}%) Threaten 6–8% Net Gain`,
        detail: `Bad debt leakage is estimated at ${fmtInr(badDebtLeakageInr)}/year and ${totalAtRisk} students are at retention risk. Realistic annual incremental gain stays in the 6–8% band only when retention ≥ 93% and bad debt ≤ 4%.`,
        fix: 'Prioritize PTM re-enrolment token fee collection and overdue fee recovery before chasing new cold leads.',
      });
    }

    if (team.length > 0 && Math.abs(teamAllottedTarget - remain) > Math.max(5, remain * 0.1)) {
      doubts.push({
        severity: 'warning',
        title: `Teacher Team Target Allotment Mismatch (${fmt(teamAllottedTarget)} allotted vs ${fmt(remain)} needed)`,
        detail: `Your Admission Team's individual targets sum to ${fmt(teamAllottedTarget)}, leaving a gap of ${fmt(remain - teamAllottedTarget)} admissions unassigned.`,
        fix: 'Click "Auto-Allot Targets Across Team" below to balance individual teacher quotas.',
      });
    }

    // ==================== ADAPTIVE AUTO-REPLANNING ENGINE (PLAN A -> PLAN B -> PLAN C -> PLAN D -> PLAN E) ====================
    // Calculate how much of the season's weighted target should have been achieved by planning date
    const totalSeasonWeight = SEASON.reduce((s, m) => s + (Number(cfg.weights[String(m)]) || 0), 0) || 1;
    const remainingWeightSum = months.reduce((s, x) => s + x.w, 0);
    const elapsedWeightFraction = Math.max(0, Math.min(1, 1 - remainingWeightSum / totalSeasonWeight));
    const expectedByToday = Math.round(target * elapsedWeightFraction);
    const shortfallToDate = Math.max(0, expectedByToday - admitted);
    const planAttainmentPct =
      expectedByToday > 0 ? Math.min(150, Math.round((admitted / expectedByToday) * 100)) : 100;
    const baselineWeeklyPace = target / 32; // ~8-month admission season (~32 weeks)
    const paceMultiplier = Number(
      (reqAdmPerWeek / Math.max(1, baselineWeeklyPace)).toFixed(2),
    );

    const recommendedPlan: ContingencyPlanKey =
      (daysLeft < 45 && remain > 40) || (expectedByToday >= 10 && planAttainmentPct < 35) || paceMultiplier > 2.2
        ? 'E'
        : (expectedByToday >= 10 && planAttainmentPct < 55) || paceMultiplier > 1.7
          ? 'D'
          : (expectedByToday >= 10 && planAttainmentPct < 75) || paceMultiplier > 1.35
            ? 'C'
            : (expectedByToday >= 10 && planAttainmentPct < 90) || paceMultiplier > 1.15
              ? 'B'
              : 'A';

    const autoReplanOn = cfg.autoReplanEnabled !== false;
    const activePlanKey: ContingencyPlanKey = autoReplanOn
      ? recommendedPlan
      : cfg.activeContingencyPlan || recommendedPlan;

    const contingencyPlans: Array<{
      key: ContingencyPlanKey;
      name: string;
      subtitle: string;
      trigger: string;
      shares: { referral: number; scholarship: number; field: number; open_house: number; digital: number };
      recommendedFieldShare: number;
      pivots: string[];
    }> = [
      {
        key: 'A',
        name: 'Plan A · Primary Balanced Plan',
        subtitle: 'On-Track Steady Execution',
        trigger: 'Attainment ≥ 90% & Pace ≤ 1.15×',
        shares: { referral: 25, scholarship: 20, field: 30, open_house: 15, digital: 10 },
        recommendedFieldShare: 40,
        pivots: [
          'Maintain balanced mix across Field Visits, Parent Referrals, Scholarships & Open Houses',
          'Standard early-bird & sibling incentives with 24-hr CRM callback SLA',
        ],
      },
      {
        key: 'B',
        name: 'Plan B · Warm Network & Referral Surge',
        subtitle: 'Mild Slippage Recovery',
        trigger: 'Attainment 75–89% or Pace 1.15×–1.35×',
        shares: { referral: 35, scholarship: 12, field: 20, open_house: 25, digital: 8 },
        recommendedFieldShare: 30,
        pivots: [
          'Shift focus to fastest-closing warm channels: Parent Referrals (35%) + Campus Open Houses (25%)',
          'Increase referral tuition credit & launch 48-hr sprint calls on all open CRM enquiries',
        ],
      },
      {
        key: 'C',
        name: 'Plan C · Scholarship & Feeder-School Bulk Capture',
        subtitle: 'Moderate Gap Re-Planning',
        trigger: 'Attainment 55–74% or Pace 1.35×–1.70×',
        shares: { referral: 25, scholarship: 35, field: 12, open_house: 20, digital: 8 },
        recommendedFieldShare: 25,
        pivots: [
          'Deploy bulk cohort acquisition via Rai Plus Scholarship Test Series (35% share) at feeder schools',
          'Tie 15%–50% merit scholarship slabs to 7-day immediate registration + expand weekend Open Houses',
        ],
      },
      {
        key: 'D',
        name: 'Plan D · Full-School Field Blitz & Fee Flexibility',
        subtitle: 'High-Urgency Recovery',
        trigger: 'Attainment 35–54% or Pace 1.70×–2.20×',
        shares: { referral: 25, scholarship: 20, field: 35, open_house: 8, digital: 12 },
        recommendedFieldShare: 48,
        pivots: [
          'Mobilize extended teacher teams for weekend village blitzes across all bus routes (35% field share)',
          'Introduce zero-registration-fee window, flexible 4-instalment fee plan & transport route waivers',
        ],
      },
      {
        key: 'E',
        name: 'Plan E · Emergency Goal-Recovery & Retention Shield',
        subtitle: 'Critical Time / Target Pivot',
        trigger: 'Attainment < 35%, Pace > 2.2× or < 45 Days Left',
        shares: { referral: 30, scholarship: 25, field: 15, open_house: 15, digital: 15 },
        recommendedFieldShare: 25,
        pivots: [
          'Shift to 100% Retention + Bad-Debt Recovery Shield to lock 6–8% net revenue even with tighter new intake',
          'Principal/Director direct 1-on-1 calls to all warm leads + Late-Seat, Transfer & Class 11 Result-Day capture',
          'Activate Summer Camp & Rolling Mid-Session Bridge Admissions to recover remaining seat gap',
        ],
      },
    ];

    const activePlan =
      contingencyPlans.find((p) => p.key === activePlanKey) || contingencyPlans[0];
    const S = activePlan.shares;

    // ==================== MULTI-CHANNEL AUTOMATED STRATEGY BLUEPRINT (DRIVEN BY ACTIVE PLAN A–E) ====================
    const channels = [
      {
        key: 'referral',
        name: 'Parent Referral Programme',
        sharePct: S.referral,
        targetAdmissions: Math.round((remain * S.referral) / 100),
        ownerRole: 'Parent Referral Coordinator',
        playbook: [
          `Mobilize ${Math.max(15, Math.round(totalNow * (activePlanKey === 'B' || activePlanKey === 'E' ? 0.2 : 0.12)))} happy parent ambassadors across top villages`,
          activePlanKey === 'B' || activePlanKey === 'D' || activePlanKey === 'E'
            ? 'Boosted Plan Credit: Offer ₹3,000–₹4,000 tuition credit + priority transport waiver per referral'
            : 'Offer ₹2,000–₹3,000 tuition credit / sibling-style referral waiver per confirmed admission',
          'Send 1-click WhatsApp referral card right after PTM & new-parent orientation',
        ],
      },
      {
        key: 'scholarship',
        name: 'Scholarship Test Series & Feeder Schools',
        sharePct: S.scholarship,
        targetAdmissions: Math.round((remain * S.scholarship) / 100),
        ownerRole: 'Scholarship & Feeder School Lead',
        playbook: [
          activePlanKey === 'C' || activePlanKey === 'E'
            ? 'SURGE MODE: Add Extra Express Scholarship Rounds across all nearby Class 5/8/10 feeder schools'
            : 'Run Round 1 (Jan) & Round 2 (Mar) Rai Plus Scholarship Tests targeting Class 5→6 & Class 10→11',
          'Offer 10%–50% merit scholarship slabs tied to immediate registration within 7 days of result',
          'Host career & stream counselling camps at nearby Class 8/10-ending feeder schools',
        ],
      },
      {
        key: 'field',
        name: 'Door-to-Door Field & Route Home Visits',
        sharePct: S.field,
        targetAdmissions: Math.round((remain * S.field) / 100),
        ownerRole: 'Route & Field Outreach Lead',
        playbook: [
          `Execute ${fmt(hvWeekNeed)} home visits/week across ${routes.length} active bus routes`,
          `Deploy ${activeTeamCount} teacher team member(s) with daily evening CRM entry`,
          activePlanKey === 'D'
            ? 'BLITZ MODE: Full-school weekend outreach in 20 km radius + on-spot registration forms'
            : 'Prioritize high-share routes & villages where buses already have spare seat capacity',
        ],
      },
      {
        key: 'open_house',
        name: 'Campus Open House & Demo Classes',
        sharePct: S.open_house,
        targetAdmissions: Math.round((remain * S.open_house) / 100),
        ownerRole: 'Campus Counsellor & Demo Lead',
        playbook: [
          `Host ${Math.max(1, Math.ceil(visWeek / Math.max(1, cfg.openHouse)))} Sunday Open House(s)/week (~${cfg.openHouse} families each)`,
          `Deliver ${fmt(tot.demo)} structured demo classes + live smart-class & 360° portfolio showcase`,
          'Close registration + token fee on the spot during campus tour',
        ],
      },
      {
        key: 'digital',
        name: 'Digital, Local Print & Village Branding',
        sharePct: S.digital,
        targetAdmissions: Math.max(
          0,
          remain -
            Math.round((remain * S.referral) / 100) -
            Math.round((remain * S.scholarship) / 100) -
            Math.round((remain * S.field) / 100) -
            Math.round((remain * S.open_house) / 100),
        ),
        ownerRole: 'Digital & WhatsApp Follow-up Lead',
        playbook: [
          `Allocate ${fmtInr(Math.round(estMarketingBudgetInr * 0.45))} to hyperlocal Meta/WhatsApp ads within 15 km radius`,
          'Run auto announcements, newspaper inserts & parent video testimonials before early-bird deadline',
          'Enforce < 24 hr callback SLA on every digital & walk-in enquiry',
        ],
      },
      {
        key: 'retention',
        name: 'Retention & Bad-Debt Recovery Shield',
        sharePct: 0,
        targetAdmissions: 0,
        ownerRole: 'Retention & Re-Enrolment Captain',
        playbook: [
          `Protect ${fmt(totalRetainedMovingUp)} continuing students (${effectiveRetentionPct}% retention) & intervene on ${totalAtRisk} at-risk families`,
          `Cut bad-debt leakage (${badDebtPct}% / ${fmtInr(badDebtLeakageInr)}) via early-bird token fee & instalment commitments`,
          'Keep recurring annual incremental gain cleanly inside the realistic 6–8% net band',
        ],
      },
    ];

    return {
      peak,
      pd,
      end,
      target,
      admitted,
      remain,
      daysLeft,
      weeksLeft,
      months,
      expectedByToday,
      shortfallToDate,
      planAttainmentPct,
      paceMultiplier,
      recommendedPlan,
      activePlanKey,
      activePlan,
      contingencyPlans,
      tot,
      newInq,
      cls,
      routes,
      hvWeekNeed,
      teamWeeklyHvCapacity,
      teamAllottedTarget,
      teamsNeed,
      visWeek,
      curSec,
      newSec,
      totalNow,
      totalRetainedMovingUp,
      projTotal,
      totalAtRisk,
      effectiveRetentionPct,
      feeIncPct,
      cappedFeeIncPct,
      badDebtPct,
      badDebtLeakageInr,
      currentBaselineCollectibleInr,
      totalRetainedRevenueInr,
      totalNewAdmRevenueInr,
      totalProjectedCollectibleInr,
      maxTheoreticalCeilingInr,
      retentionFeeCompoundPct,
      realisticAnnualGainPct,
      rawProjectedGrowthPct,
      absorbedSections,
      additionalTeachersNeeded,
      extraBusesNeeded,
      estMarketingBudgetInr,
      doubts,
      channels,
    };
  }, [cfg, usePerClassRetention]);

  if (loading || !cfg || !computed) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading Unified Rai Plus Admission Strategist &amp; Capacity Intelligence...
      </div>
    );
  }

  const R = computed;
  const wk = (v: number) => (R.weeksLeft > 0 ? `${fmt(v / R.weeksLeft)} / week` : '—');
  const progressPct = R.target > 0 ? Math.min(100, (R.admitted / R.target) * 100) : 0;
  const maxMonthAdm = Math.max(...R.months.map((x) => x.adm), 1);
  const team = cfg.admissionTeam || [];
  const availableToAdd = (cfg.availableTeachers || []).filter(
    (t) => !team.some((m) => m.teacherId === t.id),
  );

  return (
    <div className="space-y-5">
      {/* ==================== 1. UNIFIED SCOREBOARD HERO + CONFIRM TARGETS ==================== */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0D1E33] via-[#142B46] to-[#1E3A5F] text-white border border-[#D6B66D]/30 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#142B46] px-3 py-0.5 text-[11px] font-bold text-[#D6B66D] uppercase tracking-wider mb-1.5">
              <Sparkles className="h-3 w-3" />
              Automated Rai Plus Admission Strategist &amp; Funnel Control Room
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {cfg.school} · Session {cfg.session}
            </h2>
            {cfg.liveStats && (
              <p className="text-xs font-semibold text-[#E6DAC3]/85 mt-0.5">
                Live ERP: {fmt(cfg.liveStats.totalEnrolledStudents)} enrolled ·{' '}
                {fmt(cfg.liveStats.totalOpenLeads)} open CRM leads ·{' '}
                {R.effectiveRetentionPct}% retention · {R.badDebtPct}% bad debt est. ·{' '}
                {cfg.targetsConfirmed
                  ? `Targets Confirmed (${cfg.targetsConfirmedAt?.slice(0, 10)})`
                  : 'Draft Plan — Confirm targets to lock automated strategy'}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-[#142B46]">
              <span>Annual Target</span>
              <input
                type="number"
                min={10}
                max={5000}
                value={quickAnnualTarget}
                onChange={(e) => setQuickAnnualTarget(Number(e.target.value) || 0)}
                className="w-20 rounded border border-slate-300 bg-white px-2 py-0.5 font-mono tabular-nums text-xs font-extrabold text-[#142B46]"
              />
              <button
                type="button"
                onClick={handleScaleAnnualTarget}
                className="rounded-lg bg-[#142B46] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1E3A5F] cursor-pointer"
              >
                Auto-Scale
              </button>
            </div>
            <label className="flex items-center gap-2 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-[#142B46]">
              <span>Plan Date</span>
              <input
                type="date"
                value={cfg.planDate || todayStr()}
                onChange={(e) => {
                  setCfg({ ...cfg, planDate: e.target.value === todayStr() ? '' : e.target.value });
                  setDirty(true);
                }}
                className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs font-mono tabular-nums font-bold text-[#142B46]"
              />
            </label>
          </div>
        </div>

        {/* Scoreboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 rounded-2xl bg-[#0D1E33]/85 border border-[#D6B66D]/25 text-white p-5 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D6B66D]">
                New Admissions Still Needed
              </p>
              <div className="mt-1 font-display text-5xl sm:text-6xl font-extrabold tracking-tight leading-none">
                {fmt(R.remain)}{' '}
                <span className="text-xl sm:text-2xl font-semibold text-white/65">
                  of {fmt(R.target)}
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D6B66D] text-[#0D1E33] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-white/85 leading-relaxed">
              {R.daysLeft > 0
                ? `${fmt(R.admitted)} admitted · ${R.daysLeft} days (${(R.daysLeft / 30.4).toFixed(1)} mo) left until ${R.end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · ~${fmt(R.remain / Math.max(R.weeksLeft, 1))} admissions/wk needed`
                : 'Season end date has passed. Update Season End Date in Settings.'}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              {
                label: 'New Inquiries Required',
                val: fmt(R.newInq),
                sub: wk(R.newInq),
                foot: cfg.openPipeline
                  ? `after ${fmt(cfg.openPipeline)} open in CRM`
                  : `${cfg.rates.inqVisit}% visit campus`,
              },
              {
                label: 'Home Visits Required',
                val: fmt(R.tot.hv),
                sub: wk(R.tot.hv),
                foot: `Team cap: ${fmt(R.teamWeeklyHvCapacity)}/wk`,
                hot: R.hvWeekNeed > R.teamWeeklyHvCapacity,
              },
              {
                label: 'Campus Visits & Demos',
                val: fmt(R.tot.vis),
                sub: `${fmt(R.tot.demo)} demo classes`,
                foot: `${Math.ceil(R.visWeek / Math.max(1, cfg.openHouse))} Open House(s)/wk`,
              },
              {
                label: 'Registrations Required',
                val: fmt(R.tot.reg),
                sub: wk(R.tot.reg),
                foot: `${cfg.rates.regAdm}% pay full fee`,
              },
              {
                label: 'Est. Marketing Budget',
                val: fmtInr(R.estMarketingBudgetInr),
                sub: `₹${cfg.costPerEnquiryInr || 420}/enquiry`,
                foot: `Bad debt leak: ${fmtInr(R.badDebtLeakageInr)}`,
              },
              {
                label: 'Teacher Admission Team',
                val: `${team.length} Staff`,
                sub: `Allotted: ${fmt(R.teamAllottedTarget)}/${fmt(R.remain)}`,
                foot: R.teamsNeed > team.length ? `Need ~${R.teamsNeed} for peak` : 'Team sized well',
                hot: R.teamsNeed > team.length,
              },
            ].map((t) => (
              <div
                key={t.label}
                className="rounded-xl bg-[#FAF8F4] border border-[#E6DAC3] p-3.5 text-[#142B46] flex flex-col justify-between"
              >
                <span className="text-[11px] font-semibold text-slate-500">{t.label}</span>
                <div className="font-display text-2xl font-extrabold leading-tight mt-0.5">
                  {t.val}
                </div>
                <div className="text-xs font-semibold text-[#142B46] mt-0.5">{t.sub}</div>
                <span
                  className={`text-[11px] mt-0.5 ${
                    t.hot ? 'font-bold text-[#8A6820]' : 'text-slate-500'
                  }`}
                >
                  {t.foot}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleConfirmTargetsAndGenerate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F7A57] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E5C3E] shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {cfg.targetsConfirmed
                ? 'Re-Confirm Targets & Regenerate Strategy'
                : "Confirm This Year's Targets & Auto-Generate Strategy"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] text-[#0D1E33] px-3.5 py-2 text-xs font-bold text-[#0D1E33] hover:bg-[#C29E4F] shadow-sm cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
            <button
              type="button"
              onClick={handleSyncLiveErp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E3A5F] cursor-pointer"
            >
              <Database className="h-3.5 w-3.5 text-[#D6B66D]" />
              Sync Live ERP
            </button>
            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/25 px-3 py-2 text-xs font-bold text-white hover:bg-white/25 hover:bg-white cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5" />
              {showSettings ? 'Hide Settings' : 'Rates, Fee Hike & Bad Debt'}
            </button>
            <button
              type="button"
              onClick={handleCopySettings}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-2.5 py-2 text-xs font-semibold text-white hover:bg-white/20 hover:bg-white cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-2.5 py-2 text-xs font-semibold text-white hover:bg-white/20 hover:bg-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-2.5 py-2 text-xs font-semibold text-white hover:bg-white/20 hover:bg-white cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
          </div>
          {dirty && (
            <span className="rounded-full bg-[#142B46] px-3 py-1 text-[11px] font-bold text-[#8A6820]">
              Unsaved changes
            </span>
          )}
        </div>
      </section>

      {/* ==================== 2. STRATEGIST REALITY CHECK & FEASIBILITY DOUBTS ==================== */}
      {R.doubts.length > 0 && (
        <section className="rounded-2xl border-2 border-rose-300 bg-rose-50/70 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-rose-900">
              <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0" />
              <h3 className="font-display text-base font-extrabold">
                Strategist Reality Check: {R.doubts.length} Feasibility Doubt(s) Raised
              </h3>
            </div>
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
              Action Recommended Based on Current Planning Date ({cfg.planDate || todayStr()})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {R.doubts.map((d, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-3 text-xs space-y-1 ${
                  d.severity === 'critical'
                    ? 'border-rose-300 bg-white text-rose-950'
                    : 'border-amber-300 bg-amber-50/70 text-amber-950'
                }`}
              >
                <div className="font-extrabold flex items-center gap-1.5">
                  <AlertTriangle
                    className={`h-3.5 w-3.5 shrink-0 ${
                      d.severity === 'critical' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                  {d.title}
                </div>
                <p className="text-[11px] opacity-90">{d.detail}</p>
                <p className="text-[11px] font-bold text-[#142B46]">Recommended Fix: {d.fix}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ==================== 3. EXECUTIVE RETENTION, STUDENT & REALISTIC 6–8% REVENUE STRIP ==================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#E6DAC3] bg-white p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Total Projected Students</span>
            <Users className="h-4 w-4 text-[#142B46]" />
          </div>
          <div className="font-display text-3xl font-extrabold text-[#142B46]">
            {fmt(R.projTotal)}
          </div>
          <div className="text-xs text-slate-600">
            <strong className="text-emerald-700">{fmt(R.totalRetainedMovingUp)}</strong> retained +{' '}
            <strong className="text-[#8A6820]">{fmt(R.target)}</strong> new targets
          </div>
          <div className="text-[11px] text-slate-400">
            Current strength: {fmt(R.totalNow)} students
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800 uppercase">
            <span>Realistic Collectible Revenue</span>
            <IndianRupee className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="font-display text-3xl font-extrabold text-emerald-900">
            {fmtInr(R.totalProjectedCollectibleInr)}
          </div>
          <div className="text-xs text-emerald-800">
            Fee Hike: <strong>+{R.cappedFeeIncPct}%</strong> (max 10%) · Bad Debt:{' '}
            <strong className="text-rose-700">-{R.badDebtPct}%</strong>
          </div>
          <div className="text-[11px] font-bold text-emerald-900">
            Realistic Band: 6–8%/yr · Max Ceiling (100% Ret + 10% Hike):{' '}
            {fmtInr(R.maxTheoreticalCeilingInr)}
          </div>
          <div className="text-[11px] text-slate-600">
            Baseline Collectible: {fmtInr(R.currentBaselineCollectibleInr)} (Net Δ:{' '}
            <strong>
              {R.rawProjectedGrowthPct >= 0 ? '+' : ''}
              {R.rawProjectedGrowthPct}%
            </strong>
            )
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-rose-800 uppercase">
            <span>Live Retention &amp; Bad Debt Risk</span>
            <HeartHandshake className="h-4 w-4 text-rose-700" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold text-[#142B46]">
              {R.effectiveRetentionPct}%
            </span>
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
              {R.totalAtRisk} At Risk
            </span>
          </div>
          <div className="text-xs text-slate-700">
            Recurring base gain (ret + hike - bad debt):{' '}
            <strong className={R.retentionFeeCompoundPct >= 6 ? 'text-emerald-700' : 'text-amber-700'}>
              {R.retentionFeeCompoundPct >= 0 ? '+' : ''}
              {R.retentionFeeCompoundPct}%
            </strong>
          </div>
          {onJumpToTab && (
            <button
              type="button"
              onClick={() => onJumpToTab('retention')}
              className="text-[11px] font-bold text-rose-700 underline cursor-pointer"
            >
              Open Retention Intelligence →
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-900 uppercase">
            <span>Capacity &amp; Teacher Verdict</span>
            <AlertTriangle className="h-4 w-4 text-indigo-700" />
          </div>
          <div className="font-display text-3xl font-extrabold text-indigo-950">
            +{R.newSec} <span className="text-sm font-bold">sections</span>
          </div>
          <div className="text-xs text-indigo-900">
            Existing staff absorb <strong>{R.absorbedSections}</strong> · Hire{' '}
            <strong className="text-[#8A6820]">{R.additionalTeachersNeeded}</strong> teacher(s)
          </div>
          <div className="text-[11px] text-indigo-700">
            Extra buses: <strong>+{R.extraBusesNeeded}</strong> · Free periods:{' '}
            <strong>{cfg.liveStats?.totalFreeTeachingPeriods ?? 0}/wk</strong>
          </div>
        </div>
      </section>

      {/* ==================== 3.5 ADAPTIVE AUTO-REPLANNING ENGINE (PLAN A → B → C → D → E) ==================== */}
      <section className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#142B46] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D6B66D]">
                <Sparkles className="h-3 w-3" />
                Live Adaptive Re-Planning Engine
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                  R.activePlanKey === 'A'
                    ? 'bg-[#ECFDF5] text-[#1E5C3E] border border-[#2F7A57]/30'
                    : R.activePlanKey === 'B' || R.activePlanKey === 'C'
                      ? 'bg-amber-50 text-amber-900 border border-amber-300'
                      : 'bg-rose-50 text-rose-800 border border-rose-300'
                }`}
              >
                Active: Plan {R.activePlanKey} ({R.activePlan.subtitle})
              </span>
              {R.recommendedPlan !== 'A' && (
                <span className="text-[11px] font-bold text-[#8A6820]">
                  Auto-Recommended: Plan {R.recommendedPlan}
                </span>
              )}
            </div>
            <h3 className="font-display text-xl font-bold text-[#142B46] mt-1">
              Dynamic Contingency Matrix (Plan A → Plan B → Plan C → Plan D → Plan E)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Live Pace Check: <strong>{fmt(R.admitted)}</strong> admitted vs{' '}
              <strong>{fmt(R.expectedByToday)}</strong> expected by today (
              <strong className={R.planAttainmentPct >= 90 ? 'text-[#2F7A57]' : 'text-rose-700'}>
                {R.planAttainmentPct}% attainment
              </strong>
              , pace multiplier <strong className="font-mono tabular-nums">{R.paceMultiplier}×</strong>).
              {R.shortfallToDate > 0
                ? ` Behind schedule by ${fmt(R.shortfallToDate)} admission(s) — strategy automatically re-plans into alternative channels below.`
                : ' Currently on or ahead of schedule.'}
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border border-[#E6DAC3] bg-[#FAF5EC] px-3 py-2 text-xs font-bold text-[#142B46] cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.autoReplanEnabled !== false}
              onChange={(e) => {
                setCfg({
                  ...cfg,
                  autoReplanEnabled: e.target.checked,
                  activeContingencyPlan: e.target.checked ? R.recommendedPlan : R.activePlanKey,
                });
                setDirty(true);
              }}
            />
            Auto-Shift Plans on Live Slippage
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {R.contingencyPlans.map((plan) => {
            const isActive = R.activePlanKey === plan.key;
            const isRecommended = R.recommendedPlan === plan.key;
            return (
              <div
                key={plan.key}
                className={`rounded-xl border p-3 flex flex-col justify-between space-y-2 transition ${
                  isActive
                    ? 'border-[#142B46] bg-[#142B46] text-white shadow-sm'
                    : 'border-[#E6DAC3] bg-[#FAF8F4] text-[#142B46] hover:bg-white'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-display text-xs font-extrabold ${
                        isActive ? 'text-[#D6B66D]' : 'text-[#142B46]'
                      }`}
                    >
                      PLAN {plan.key}
                    </span>
                    {isRecommended && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          isActive
                            ? 'bg-[#D6B66D] text-[#0D1E33]'
                            : 'bg-[#142B46] text-[#D6B66D]'
                        }`}
                      >
                        Auto-Pick
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-bold leading-snug">{plan.subtitle}</div>
                  <div
                    className={`text-[10px] ${
                      isActive ? 'text-[#E6DAC3]/80' : 'text-slate-500'
                    }`}
                  >
                    Trigger: {plan.trigger}
                  </div>
                  <div
                    className={`text-[10px] font-mono tabular-nums pt-1 border-t ${
                      isActive ? 'border-white/15 text-[#D6B66D]' : 'border-[#E6DAC3] text-[#8A6820]'
                    }`}
                  >
                    Ref {plan.shares.referral}% · Sch {plan.shares.scholarship}% · Field{' '}
                    {plan.shares.field}% · OH {plan.shares.open_house}% · Dig {plan.shares.digital}%
                  </div>
                  <ul
                    className={`list-disc pl-3.5 space-y-0.5 text-[10px] pt-1 ${
                      isActive ? 'text-white/90' : 'text-slate-600'
                    }`}
                  >
                    {plan.pivots.map((pv, idx) => (
                      <li key={idx}>{pv}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextCfg: ControlRoomConfig = {
                      ...cfg,
                      autoReplanEnabled: false,
                      activeContingencyPlan: plan.key,
                      rates: { ...cfg.rates, fieldShare: plan.recommendedFieldShare },
                    };
                    setCfg(nextCfg);
                    setDirty(true);
                    pushToast(
                      `Activated ${plan.name} — Multi-channel targets & field share (${plan.recommendedFieldShare}%) re-balanced.`,
                      'info',
                    );
                  }}
                  className={`w-full rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#D6B66D] text-[#0D1E33] hover:bg-[#C29E4F]'
                      : 'bg-[#142B46] text-white hover:bg-[#1E3A5F]'
                  }`}
                >
                  {isActive ? `Plan ${plan.key} Active` : `Switch to Plan ${plan.key}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== 4. CUSTOMIZABLE TEACHER ADMISSION TEAM & TARGET ALLOTMENT ==================== */}
      <section className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#142B46]">
              Customizable Admission Team (From School Teachers) &amp; Target Allotment
            </h3>
            <p className="text-xs text-slate-500">
              Select teachers from your school staff, assign admission roles &amp; route/class focus, and auto-allot targets and weekly quotas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={teacherToAddId}
              onChange={(e) => setTeacherToAddId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#142B46]"
            >
              <option value="">+ Select Teacher to Add...</option>
              {availableToAdd.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.designation})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!teacherToAddId}
              onClick={() => {
                const picked = availableToAdd.find((t) => t.id === teacherToAddId);
                if (!picked) return;
                const nextMember: AdmissionTeamMember = {
                  teacherId: picked.id,
                  teacherName: picked.name,
                  designation: picked.designation,
                  role: TEAM_ROLE_OPTIONS[team.length % TEAM_ROLE_OPTIONS.length],
                  assignedFocus: picked.classTeacherOf || cfg.routes[0]?.name || 'All Classes',
                  admissionTarget: 0,
                  weeklyHvQuota: 15,
                  weeklyCallsQuota: 30,
                };
                const nextTeam = [...team, nextMember];
                setCfg({ ...cfg, admissionTeam: nextTeam, teams: nextTeam.length });
                setTeacherToAddId('');
                setDirty(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3A5F] disabled:opacity-40 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add Teacher
            </button>
            <button
              type="button"
              disabled={team.length === 0}
              onClick={() => {
                const allotted = autoAllotTeamTargets(team, R.remain, R.hvWeekNeed);
                setCfg({ ...cfg, admissionTeam: allotted, teams: allotted.length });
                setDirty(true);
                pushToast(`Auto-allotted ${fmt(R.remain)} remaining admissions across ${team.length} teacher(s).`, 'success');
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#D6B66D] text-[#0D1E33] px-3 py-1.5 text-xs font-bold text-[#0D1E33] hover:bg-[#C29E4F] disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Auto-Allot Targets Across Team
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAF5EC] border-b border-[#E5D7C3] text-[#142B46]">
                <th className="px-2.5 py-2 text-left">Teacher</th>
                <th className="px-2 py-2 text-left">Admission Role</th>
                <th className="px-2 py-2 text-left">Assigned Route / Class Focus</th>
                <th className="px-2 py-2 text-right">Admission Target</th>
                <th className="px-2 py-2 text-right">Weekly HV Quota</th>
                <th className="px-2 py-2 text-right">Weekly Call Quota</th>
                <th className="px-2 py-2 text-right">Share %</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {team.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-4 text-center text-slate-500">
                    No teachers added to the Admission Team yet. Select teachers above to build your customized team.
                  </td>
                </tr>
              ) : (
                team.map((member, idx) => {
                  const share =
                    R.remain > 0
                      ? Math.round(((Number(member.admissionTarget) || 0) / R.remain) * 100)
                      : 0;
                  return (
                    <tr key={member.teacherId} className="border-b border-slate-100">
                      <td className="px-2.5 py-1.5">
                        <div className="font-bold text-[#142B46]">{member.teacherName}</div>
                        <div className="text-[10px] text-slate-500">{member.designation}</div>
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          value={member.role}
                          onChange={(e) => {
                            const next = team.map((m, i) =>
                              i === idx ? { ...m, role: e.target.value } : m,
                            );
                            setCfg({ ...cfg, admissionTeam: next });
                            setDirty(true);
                          }}
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                        >
                          {TEAM_ROLE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={member.assignedFocus}
                          onChange={(e) => {
                            const next = team.map((m, i) =>
                              i === idx ? { ...m, assignedFocus: e.target.value } : m,
                            );
                            setCfg({ ...cfg, admissionTeam: next });
                            setDirty(true);
                          }}
                          className="w-40 rounded border border-slate-200 px-2 py-1 text-xs"
                        />
                      </td>
                      {(['admissionTarget', 'weeklyHvQuota', 'weeklyCallsQuota'] as const).map((field) => (
                        <td key={field} className="px-2 py-1.5 text-right">
                          <input
                            type="number"
                            min={0}
                            value={member[field]}
                            onChange={(e) => {
                              const val = Math.max(0, Number(e.target.value) || 0);
                              const next = team.map((m, i) =>
                                i === idx ? { ...m, [field]: val } : m,
                              );
                              setCfg({ ...cfg, admissionTeam: next });
                              setDirty(true);
                            }}
                            className="w-16 rounded border border-slate-200 px-1.5 py-1 text-right font-mono tabular-nums text-xs font-bold"
                          />
                        </td>
                      ))}
                      <td className="px-2 py-1.5 text-right font-mono tabular-nums font-bold text-[#142B46]">
                        {share}%
                      </td>
                      <td className="px-2 py-1.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            const next = team.filter((_, i) => i !== idx);
                            setCfg({
                              ...cfg,
                              admissionTeam: next,
                              teams: Math.max(1, next.length),
                            });
                            setDirty(true);
                          }}
                          className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Remove teacher from team"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
              {team.length > 0 && (
                <tr className="bg-[#FAF5EC] font-extrabold text-[#142B46]">
                  <td className="px-2.5 py-2" colSpan={3}>
                    Team Total ({team.length} Teachers)
                  </td>
                  <td className="px-2 py-2 text-right font-mono tabular-nums">
                    {fmt(R.teamAllottedTarget)}{' '}
                    <span className="text-[10px] font-normal text-slate-600">/ {fmt(R.remain)}</span>
                  </td>
                  <td className="px-2 py-2 text-right font-mono tabular-nums">
                    {fmt(R.teamWeeklyHvCapacity)}/wk
                  </td>
                  <td className="px-2 py-2 text-right font-mono tabular-nums">
                    {fmt(team.reduce((s, m) => s + (Number(m.weeklyCallsQuota) || 0), 0))}/wk
                  </td>
                  <td colSpan={2} />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================== 5. AUTOMATED MULTI-CHANNEL ADMISSION STRATEGY BLUEPRINT ==================== */}
      <section className="rounded-2xl border border-[#E6DAC3] bg-[#FAF5EC] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#142B46]" />
              <h3 className="font-display text-xl font-bold text-[#142B46]">
                Automated Multi-Channel Admission Strategy Blueprint
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              {cfg.targetsConfirmed
                ? `Confirmed & Active for Session ${cfg.session} — automatically distributes ${fmt(R.remain)} remaining admissions across Parent Referrals, Scholarships, Field Outreach, Open Houses & Digital.`
                : `Live preview based on ${fmt(R.remain)} remaining admissions. Click "Confirm This Year's Targets & Auto-Generate Strategy" above to lock this blueprint.`}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
              cfg.targetsConfirmed
                ? 'bg-emerald-700 text-white'
                : 'bg-amber-100 text-amber-900 border border-amber-300'
            }`}
          >
            {cfg.targetsConfirmed ? 'Confirmed & Synced' : 'Draft Preview'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {R.channels.map((ch) => {
            const owner = team.find((m) => m.role === ch.ownerRole);
            return (
              <div
                key={ch.key}
                className="rounded-xl border border-[#E6DAC3] bg-white p-4 flex flex-col justify-between space-y-2.5 shadow-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#142B46] px-2.5 py-0.5 text-[10px] font-bold text-[#D6B66D]">
                      <Award className="h-3 w-3" />
                      {ch.sharePct > 0 ? `${ch.sharePct}% Share · ${fmt(ch.targetAdmissions)} Adm` : 'Revenue Shield'}
                    </span>
                    {owner && (
                      <span className="text-[10px] font-bold text-emerald-700 truncate">
                        Lead: {owner.teacherName}
                      </span>
                    )}
                  </div>
                  <h4 className="font-display text-sm font-extrabold text-[#142B46]">{ch.name}</h4>
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-700">
                    {ch.playbook.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== COLLAPSIBLE SETTINGS & WEIGHTS ==================== */}
      {showSettings && (
        <section className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#142B46]">
              Conversion Rates, Fee Increment (Max 10%), Bad Debt % &amp; Seasonality Weights
            </h3>
            <p className="text-xs text-slate-500">
              Realistic annual incremental gains stay around 6–8% after accounting for retention and bad debts (10% absolute ceiling at 100% retention + 10% fee hike).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 text-xs">
            {[
              { k: 'session', label: 'Session', type: 'text', val: cfg.session },
              { k: 'seasonEnd', label: 'Season Ends', type: 'date', val: cfg.seasonEnd },
              { k: 'earlyBird', label: 'Early-Bird Deadline', type: 'date', val: cfg.earlyBird },
              { k: 'annualFeeIncrementPct', label: 'Annual Fee Hike % (Max 10)', type: 'number', val: cfg.annualFeeIncrementPct ?? 8 },
              { k: 'badDebtPct', label: 'Bad Debt / Uncollected %', type: 'number', val: cfg.badDebtPct ?? 3.5 },
              { k: 'costPerEnquiryInr', label: 'Cost / Enquiry (₹)', type: 'number', val: cfg.costPerEnquiryInr ?? 420 },
              { k: 'avgAnnualFeeInr', label: 'Default Annual Fee (₹)', type: 'number', val: cfg.avgAnnualFeeInr ?? 42000 },
              { k: 'rates.inqVisit', label: 'Inquiry → Visit %', type: 'number', val: cfg.rates.inqVisit },
              { k: 'rates.visitReg', label: 'Visit → Reg %', type: 'number', val: cfg.rates.visitReg },
              { k: 'rates.regAdm', label: 'Reg → Admission %', type: 'number', val: cfg.rates.regAdm },
              { k: 'rates.fieldShare', label: 'Inquiries from Field %', type: 'number', val: cfg.rates.fieldShare },
              { k: 'rates.hvInq', label: 'Home Visit → Inquiry %', type: 'number', val: cfg.rates.hvInq },
              { k: 'openPipeline', label: 'Open CRM Pipeline', type: 'number', val: cfg.openPipeline },
              { k: 'rates.moveUp', label: 'Global Move-Up %', type: 'number', val: cfg.rates.moveUp },
              { k: 'rates.c10to11', label: 'Class 10 → 11 Stay %', type: 'number', val: cfg.rates.c10to11 },
              { k: 'cap', label: 'Max Students / Section', type: 'number', val: cfg.cap },
              { k: 'seniorMin', label: 'Min Sections (11/12)', type: 'number', val: cfg.seniorMin },
              { k: 'rates.transport', label: 'New Transport Users %', type: 'number', val: cfg.rates.transport },
              { k: 'contacts', label: 'Homes / Team / Day', type: 'number', val: cfg.contacts },
              { k: 'openHouse', label: 'Families / Open House', type: 'number', val: cfg.openHouse },
            ].map((field) => (
              <label key={field.k} className="flex flex-col gap-1">
                <span className="font-semibold text-slate-600">{field.label}</span>
                <input
                  type={field.type}
                  step={field.k === 'badDebtPct' ? '0.5' : undefined}
                  value={field.val}
                  onChange={(e) => {
                    const v = field.type === 'number' ? Number(e.target.value) || 0 : e.target.value;
                    if (field.k.startsWith('rates.')) {
                      const rk = field.k.split('.')[1] as keyof ControlRoomConfig['rates'];
                      setCfg({ ...cfg, rates: { ...cfg.rates, [rk]: Number(v) } });
                    } else {
                      setCfg({ ...cfg, [field.k]: v } as ControlRoomConfig);
                    }
                    setDirty(true);
                  }}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono tabular-nums text-xs font-bold text-[#142B46]"
                />
              </label>
            ))}
          </div>

          <div>
            <div className="text-xs font-bold text-[#142B46] mb-2">
              Monthly Seasonality Weights (Automated Month-Wise Distribution)
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 text-xs">
              {SEASON.map((m) => (
                <label key={m} className="flex flex-col gap-1">
                  <span className="font-semibold text-slate-500">{MN[m - 1]}</span>
                  <input
                    type="number"
                    min={0}
                    value={cfg.weights[String(m)] ?? 0}
                    onChange={(e) => {
                      setCfg({
                        ...cfg,
                        weights: { ...cfg.weights, [String(m)]: Number(e.target.value) || 0 },
                      });
                      setDirty(true);
                    }}
                    className="rounded-lg border border-slate-300 px-2 py-1 font-mono tabular-nums text-xs font-bold text-right"
                  />
                </label>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== 6. MONTH-BY-MONTH AUTOMATED STRATEGIST PLAN + SVG CHART ==================== */}
      <section className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#142B46]">
            Month-by-Month Automated Target &amp; Funnel Plan
          </h3>
          <p className="text-xs text-slate-500">
            {fmt(R.remain)} remaining admissions allocated across {R.months.length} month(s) with collectible new revenue (after {R.badDebtPct}% bad debt).
          </p>
        </div>

        {R.months.length > 0 && (
          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 800 240" className="w-full h-56">
              {[0, 0.5, 1].map((t) => {
                const y = 24 + (240 - 54) * (1 - t);
                return (
                  <g key={t}>
                    <line x1="42" x2="788" y1={y} y2={y} stroke="#E6DAC3" />
                    <text x="36" y={y + 4} textAnchor="end" fontSize="11" fill="#64748B">
                      {Math.round(maxMonthAdm * t)}
                    </text>
                  </g>
                );
              })}
              {(() => {
                const bw = (788 - 42) / R.months.length;
                let cum = R.admitted;
                const pts: string[] = [];
                const totalMax = Math.max(R.target, 1);
                return (
                  <>
                    {R.months.map((x, i) => {
                      const h = ((240 - 54) * x.adm) / maxMonthAdm;
                      const X = 42 + i * bw + bw * 0.18;
                      const Y = 210 - h;
                      cum += x.adm;
                      const cy = 24 + (240 - 54) * (1 - cum / totalMax);
                      pts.push(`${(X + bw * 0.32).toFixed(1)},${cy.toFixed(1)}`);
                      return (
                        <g key={`${x.y}-${x.m}`}>
                          <rect
                            x={X}
                            y={Y}
                            width={bw * 0.64}
                            height={Math.max(2, h)}
                            rx="4"
                            fill={i === 0 ? '#D6B66D' : '#142B46'}
                          />
                          {x.adm > 0 && (
                            <text
                              x={X + bw * 0.32}
                              y={Y - 6}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="700"
                              fill="#142B46"
                            >
                              {x.adm}
                            </text>
                          )}
                          <text
                            x={X + bw * 0.32}
                            y="228"
                            textAnchor="middle"
                            fontSize="11"
                            fill="#64748B"
                          >
                            {MN[x.m - 1]}
                          </text>
                        </g>
                      );
                    })}
                    <polyline
                      points={pts.join(' ')}
                      fill="none"
                      stroke="#2F7A57"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                  </>
                );
              })()}
            </svg>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6DAC3] text-slate-500">
                <th className="py-2 text-left">Month</th>
                <th className="py-2 text-left">Phase</th>
                <th className="py-2 text-right">Admissions</th>
                <th className="py-2 text-right">Registrations</th>
                <th className="py-2 text-right">Visits</th>
                <th className="py-2 text-right">Demos</th>
                <th className="py-2 text-right">Inquiries</th>
                <th className="py-2 text-right">Home Visits</th>
                <th className="py-2 text-right">HV / Wk</th>
                <th className="py-2 text-right">Est. Budget</th>
                <th className="py-2 text-right">Net New Rev</th>
              </tr>
            </thead>
            <tbody>
              {R.months.map((x) => {
                const wks = Math.max(1, (daysInMonth(x.y, x.m) * x.frac) / 7);
                return (
                  <tr key={`${x.y}-${x.m}`} className="border-b border-slate-100">
                    <td className="py-1.5 font-semibold text-[#142B46]">
                      {MN[x.m - 1]} {x.y}
                      {x.frac < 1 ? ' (part)' : ''}
                    </td>
                    <td className="py-1.5 text-slate-600">{phaseLabel(x.m)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums font-bold text-[#142B46]">{fmt(x.adm)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{fmt(x.reg)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{fmt(x.vis)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums text-slate-600">{fmt(x.demo)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{fmt(x.inq)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{fmt(x.hv)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums font-semibold text-[#8A6820]">
                      {fmt(x.hv / wks)}
                    </td>
                    <td className="py-1.5 text-right font-mono tabular-nums text-slate-600">{fmtInr(x.budgetInr)}</td>
                    <td className="py-1.5 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      {fmtInr(x.newRevenueInr)}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-[#FAF5EC] font-extrabold text-[#142B46]">
                <td className="py-2">Total</td>
                <td />
                <td className="py-2 text-right font-mono tabular-nums">{fmt(R.remain)}</td>
                <td className="py-2 text-right font-mono tabular-nums">{fmt(R.tot.reg)}</td>
                <td className="py-2 text-right font-mono tabular-nums">{fmt(R.tot.vis)}</td>
                <td className="py-2 text-right font-mono tabular-nums">{fmt(R.tot.demo)}</td>
                <td className="py-2 text-right font-mono tabular-nums">{fmt(R.tot.inq)}</td>
                <td className="py-2 text-right font-mono tabular-nums">{fmt(R.tot.hv)}</td>
                <td />
                <td className="py-2 text-right font-mono tabular-nums">{fmtInr(R.tot.budgetInr)}</td>
                <td className="py-2 text-right font-mono tabular-nums text-emerald-800">
                  {fmtInr(R.totalNewAdmRevenueInr)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================== 7. INTEGRATED CLASS-WISE RETENTION, TARGETS, REVENUE & SECTIONS ==================== */}
      <section className="rounded-2xl border border-[#E6DAC3] bg-[#FAF5EC] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#142B46]">
              Integrated Class-Wise Retention, Targets, Collectible Revenue &amp; Sections
            </h3>
            <p className="text-xs text-slate-600">
              Total Projected = Retained Move-Up + New Targets. Revenue reflects +{R.cappedFeeIncPct}% fee increment &amp; -{R.badDebtPct}% bad debt.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-lg border border-[#E6DAC3] bg-white px-3 py-1.5 text-xs font-bold text-[#142B46] cursor-pointer">
            <input
              type="checkbox"
              checked={usePerClassRetention}
              onChange={(e) => setUsePerClassRetention(e.target.checked)}
            />
            Use Live Per-Class Retention %
          </label>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E6DAC3] bg-white">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#142B46] text-white">
                <th className="px-2.5 py-2 text-left">Class</th>
                <th className="px-2 py-2 text-right">Now</th>
                <th className="px-2 py-2 text-right">At-Risk</th>
                <th className="px-2 py-2 text-right">Ret %</th>
                <th className="px-2 py-2 text-right">Retained Up</th>
                <th className="px-2 py-2 text-right">New Target</th>
                <th className="px-2 py-2 text-right">Admitted</th>
                <th className="px-2 py-2 text-right">Needed</th>
                <th className="px-2 py-2 text-right">Total Proj.</th>
                <th className="px-2 py-2 text-right">Avg Fee</th>
                <th className="px-2 py-2 text-right">Net Proj. Rev</th>
                <th className="px-2 py-2 text-right">Sec (Now→Need)</th>
              </tr>
            </thead>
            <tbody>
              {R.cls.map((c, idx) => (
                <tr key={c.c} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-2.5 py-1.5 font-bold text-[#142B46]">{c.c}</td>
                  <td className="px-1.5 py-1 text-right">
                    <input
                      type="number"
                      min={0}
                      value={c.now}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setCfg({
                          ...cfg,
                          classes: cfg.classes.map((row, i) => (i === idx ? { ...row, now: val } : row)),
                        });
                        setDirty(true);
                      }}
                      className="w-14 rounded border border-slate-200 bg-white px-1.5 py-1 text-right font-mono tabular-nums text-xs font-semibold"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {c.atRisk > 0 ? (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        {c.atRisk}
                      </span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="px-1.5 py-1 text-right">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={c.retentionPct}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                        setCfg({
                          ...cfg,
                          classes: cfg.classes.map((row, i) =>
                            i === idx ? { ...row, retentionPct: val } : row,
                          ),
                        });
                        setDirty(true);
                      }}
                      className="w-14 rounded border border-slate-200 bg-white px-1.5 py-1 text-right font-mono tabular-nums text-xs font-semibold text-emerald-700"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums text-slate-600">{fmt(c.up)}</td>
                  <td className="px-1.5 py-1 text-right">
                    <input
                      type="number"
                      min={0}
                      value={c.target}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setCfg({
                          ...cfg,
                          classes: cfg.classes.map((row, i) =>
                            i === idx ? { ...row, target: val } : row,
                          ),
                        });
                        setDirty(true);
                      }}
                      className="w-14 rounded border border-slate-200 bg-white px-1.5 py-1 text-right font-mono tabular-nums text-xs font-bold text-[#142B46]"
                    />
                  </td>
                  <td className="px-1.5 py-1 text-right">
                    <input
                      type="number"
                      min={0}
                      value={c.adm}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setCfg({
                          ...cfg,
                          classes: cfg.classes.map((row, i) => (i === idx ? { ...row, adm: val } : row)),
                        });
                        setDirty(true);
                      }}
                      className="w-14 rounded border border-slate-200 bg-white px-1.5 py-1 text-right font-mono tabular-nums text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums font-bold">
                    {c.rem > 0 ? (
                      <span className="text-[#8A6820]">{fmt(c.rem)}</span>
                    ) : (
                      <span className="text-emerald-700">Done</span>
                    )}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums font-extrabold text-[#142B46]">
                    {fmt(c.proj)}
                  </td>
                  <td className="px-1.5 py-1 text-right">
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={c.avgFeeInr}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setCfg({
                          ...cfg,
                          classes: cfg.classes.map((row, i) =>
                            i === idx ? { ...row, avgFeeInr: val } : row,
                          ),
                        });
                        setDirty(true);
                      }}
                      className="w-20 rounded border border-slate-200 bg-white px-1.5 py-1 text-right font-mono tabular-nums text-xs"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums font-bold text-emerald-700">
                    {fmtInr(c.totalProjRevInr)}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {c.sec}→{c.need}{' '}
                    {c.add > 0 && <strong className="text-[#8A6820]">(+{c.add})</strong>}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#FAF5EC] font-extrabold text-[#142B46]">
                <td className="px-2.5 py-2">Total</td>
                <td className="px-2 py-2 text-right font-mono tabular-nums">{fmt(R.totalNow)}</td>
                <td className="px-2 py-2 text-right font-mono tabular-nums text-rose-700">{R.totalAtRisk}</td>
                <td className="px-2 py-2 text-right font-mono tabular-nums text-emerald-700">
                  {R.effectiveRetentionPct}%
                </td>
                <td className="px-2 py-2 text-right font-mono tabular-nums">{fmt(R.totalRetainedMovingUp)}</td>
                <td className="px-2 py-2 text-right font-mono tabular-nums">{fmt(R.target)}</td>
                <td className="px-2 py-2 text-right font-mono tabular-nums">{fmt(R.admitted)}</td>
                <td className="px-2 py-2 text-right font-mono tabular-nums text-[#8A6820]">{fmt(R.remain)}</td>
                <td className="px-2 py-2 text-right font-mono tabular-nums">{fmt(R.projTotal)}</td>
                <td />
                <td className="px-2 py-2 text-right font-mono tabular-nums text-emerald-800">
                  {fmtInr(R.totalProjectedCollectibleInr)}
                </td>
                <td className="px-2 py-2 text-right font-mono tabular-nums">
                  {R.curSec}→{R.curSec + R.newSec}{' '}
                  <span className="text-[#8A6820]">(+{R.newSec})</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================== 8. ROUTE-WISE FIELD & BUS NEEDS ==================== */}
      <section className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#142B46]">
              Route-Wise Field Work &amp; Bus Capacity
            </h3>
            <p className="text-xs text-slate-500">
              Auto-synced from Rai Plus Transport routes. Adjust share % to optimize field outreach and bus allocation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCfg({
                ...cfg,
                routes: [
                  ...cfg.routes,
                  {
                    name: `Route ${cfg.routes.length + 1}`,
                    villages: '',
                    riders: 0,
                    buses: 1,
                    seats: 45,
                    share: 10,
                  },
                ],
              });
              setDirty(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#142B46] hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Route
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6DAC3] text-slate-500">
                <th className="py-2 text-left">Route</th>
                <th className="py-2 text-left">Villages / Stops</th>
                <th className="py-2 text-right">Share %</th>
                <th className="py-2 text-right">New Adm</th>
                <th className="py-2 text-right">Inquiries</th>
                <th className="py-2 text-right">Home Visits</th>
                <th className="py-2 text-right">HV/Wk</th>
                <th className="py-2 text-right">Riders Now</th>
                <th className="py-2 text-right">Buses</th>
                <th className="py-2 text-right">Seats/Bus</th>
                <th className="py-2 text-right">Next Yr / Cap</th>
                <th className="py-2 text-right">Extra Bus</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {R.routes.map((rt, idx) => (
                <tr key={idx} className="border-b border-slate-100">
                  <td className="py-1.5 pr-1">
                    <input
                      type="text"
                      value={rt.name}
                      onChange={(e) => {
                        setCfg({
                          ...cfg,
                          routes: cfg.routes.map((r0, i) =>
                            i === idx ? { ...r0, name: e.target.value } : r0,
                          ),
                        });
                        setDirty(true);
                      }}
                      className="w-24 rounded border border-slate-200 px-1.5 py-1 text-xs font-semibold"
                    />
                  </td>
                  <td className="py-1.5 pr-1">
                    <input
                      type="text"
                      value={rt.villages}
                      onChange={(e) => {
                        setCfg({
                          ...cfg,
                          routes: cfg.routes.map((r0, i) =>
                            i === idx ? { ...r0, villages: e.target.value } : r0,
                          ),
                        });
                        setDirty(true);
                      }}
                      className="w-40 rounded border border-slate-200 px-1.5 py-1 text-xs"
                    />
                  </td>
                  <td className="py-1.5 text-right">
                    <input
                      type="number"
                      min={0}
                      value={rt.share}
                      onChange={(e) => {
                        setCfg({
                          ...cfg,
                          routes: cfg.routes.map((r0, i) =>
                            i === idx ? { ...r0, share: Number(e.target.value) || 0 } : r0,
                          ),
                        });
                        setDirty(true);
                      }}
                      className="w-14 rounded border border-slate-200 px-1.5 py-1 text-right font-mono tabular-nums text-xs"
                    />
                  </td>
                  <td className="py-1.5 text-right font-mono tabular-nums font-bold text-[#142B46]">{fmt(rt.f.adm)}</td>
                  <td className="py-1.5 text-right font-mono tabular-nums">{fmt(rt.f.inq)}</td>
                  <td className="py-1.5 text-right font-mono tabular-nums">{fmt(rt.f.hv)}</td>
                  <td className="py-1.5 text-right font-mono tabular-nums font-semibold text-[#8A6820]">
                    {fmt(rt.hvWeek)}
                  </td>
                  {(['riders', 'buses', 'seats'] as const).map((field) => (
                    <td key={field} className="py-1.5 text-right">
                      <input
                        type="number"
                        min={0}
                        value={rt[field]}
                        onChange={(e) => {
                          setCfg({
                            ...cfg,
                            routes: cfg.routes.map((r0, i) =>
                              i === idx ? { ...r0, [field]: Number(e.target.value) || 0 } : r0,
                            ),
                          });
                          setDirty(true);
                        }}
                        className="w-14 rounded border border-slate-200 px-1.5 py-1 text-right font-mono tabular-nums text-xs"
                      />
                    </td>
                  ))}
                  <td className="py-1.5 text-right font-mono tabular-nums">
                    {fmt(rt.ridersNext)} / {fmt(rt.seats)}
                  </td>
                  <td className="py-1.5 text-right font-mono tabular-nums font-bold">
                    {rt.extra > 0 ? <span className="text-[#8A6820]">+{rt.extra}</span> : '—'}
                  </td>
                  <td className="py-1.5 pl-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCfg({ ...cfg, routes: cfg.routes.filter((_, i) => i !== idx) });
                        setDirty(true);
                      }}
                      className="rounded p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove route"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
