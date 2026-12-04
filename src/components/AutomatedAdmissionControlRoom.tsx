import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Database,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { pushToast } from './ToastProvider';

export interface ControlRoomClassRow {
  c: string;
  now: number;
  target: number;
  adm: number;
  sec: number;
}

export interface ControlRoomRouteRow {
  name: string;
  villages: string;
  riders: number;
  buses: number;
  seats: number;
  share: number;
}

export interface ControlRoomConfig {
  school: string;
  session: string;
  planDate: string;
  seasonEnd: string;
  earlyBird: string;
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
    syncedAt: string;
  };
}

const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SEASON = [12, 1, 2, 3, 4, 5, 6, 7];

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
}

export const AutomatedAdmissionControlRoom: React.FC<AutomatedAdmissionControlRoomProps> = ({
  token,
}) => {
  const [cfg, setCfg] = useState<ControlRoomConfig | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<ControlRoomConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        config: ControlRoomConfig;
        liveSnapshot: ControlRoomConfig;
      }>('/api/admission-strategist/control-room', {}, token);
      setCfg(res.config);
      setLiveSnapshot(res.liveSnapshot);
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

  const handleSave = async () => {
    if (!cfg) return;
    setSaving(true);
    try {
      await apiRequest(
        '/api/admission-strategist/control-room',
        {
          method: 'POST',
          body: JSON.stringify(cfg),
        },
        token,
      );
      setDirty(false);
      pushToast('Rai Plus Admission Strategist plan saved to database.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSyncLiveErp = () => {
    if (!cfg || !liveSnapshot) return;
    // Refresh live enrolled counts, confirmed admissions, sections, open pipeline, and routes while preserving user's custom targets & rates
    const mergedClasses = cfg.classes.map((c) => {
      const liveRow = liveSnapshot.classes.find((l) => l.c === c.c);
      if (!liveRow) return c;
      return {
        ...c,
        now: liveRow.now,
        adm: liveRow.adm,
        sec: liveRow.sec,
      };
    });
    setCfg({
      ...cfg,
      school: liveSnapshot.school,
      openPipeline: liveSnapshot.openPipeline,
      classes: mergedClasses,
      routes: liveSnapshot.routes,
      liveStats: liveSnapshot.liveStats,
    });
    setDirty(true);
    pushToast('Synced live strength, admissions, open pipeline & bus routes from Rai Plus ERP.', 'info');
  };

  const handleResetDefaults = () => {
    if (!liveSnapshot) return;
    setCfg(JSON.parse(JSON.stringify(liveSnapshot)));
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

  // ==================== REAL-TIME ADMISSION COMPUTATION ENGINE ====================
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

    const target = cfg.classes.reduce((a, c) => a + (Number(c.target) || 0), 0);
    const admitted = cfg.classes.reduce((a, c) => a + (Number(c.adm) || 0), 0);
    const remain = Math.max(0, target - admitted);
    const daysLeft = Math.max(0, Math.round((end.getTime() - pd.getTime()) / 864e5) + 1);
    const weeksLeft = daysLeft / 7;

    const fun = (adm: number) => {
      const reg = adm / conv.ra;
      const vis = reg / conv.vr;
      const inq = vis / conv.iv;
      const hv = (inq * (r.fieldShare / 100)) / (Math.max(1, r.hvInq) / 100);
      return { adm, reg, vis, inq, hv };
    };

    // Months left with largest-remainder weighted allocation
    const months: Array<{
      y: number;
      m: number;
      frac: number;
      w: number;
      adm: number;
      reg: number;
      vis: number;
      inq: number;
      hv: number;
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
          inq: 0,
          hv: 0,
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
      Object.assign(x, fun(base[i]));
    });

    const tot = fun(remain);
    const newInq = Math.max(0, tot.inq - (Number(cfg.openPipeline) || 0));

    const cls = cfg.classes.map((c, i) => {
      const prev = i > 0 ? cfg.classes[i - 1] : null;
      const rate = c.c === '11' ? r.c10to11 / 100 : r.moveUp / 100;
      const up = prev ? Math.round((Number(prev.now) || 0) * rate) : 0;
      const rem = Math.max(0, (Number(c.target) || 0) - (Number(c.adm) || 0));
      const proj = up + Math.max(Number(c.target) || 0, Number(c.adm) || 0);
      let need = Math.max(1, Math.ceil(proj / Math.max(1, cfg.cap)));
      if (c.c === '11' || c.c === '12') need = Math.max(need, Number(cfg.seniorMin) || 1);
      return { ...c, up, rem, proj, need, add: Math.max(0, need - (Number(c.sec) || 0)), f: fun(rem) };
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
    const hvWeekCap = cfg.teams * cfg.contacts * cfg.fieldDays;
    const teamsNeed = Math.ceil(peak.hvw / Math.max(1, cfg.contacts * cfg.fieldDays));
    const visWeek = weeksLeft > 0 ? tot.vis / weeksLeft : 0;
    const curSec = cfg.classes.reduce((a, c) => a + (Number(c.sec) || 0), 0);
    const newSec = cls.reduce((a, c) => a + c.add, 0);
    const projTotal = cls.reduce((a, c) => a + c.proj, 0);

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
      tot,
      newInq,
      cls,
      routes,
      hvWeekNeed,
      hvWeekCap,
      teamsNeed,
      visWeek,
      curSec,
      newSec,
      projTotal,
    };
  }, [cfg]);

  // Dynamic Strategy Cards
  const strategyCards = useMemo(() => {
    if (!cfg || !computed) return [];
    const R = computed;
    const m = R.pd.getMonth() + 1;
    const ml = R.daysLeft / 30.4;
    const r = cfg.rates;
    const cards: Array<{ tag: string; title: string; items: string[]; blue?: boolean }> = [];

    if (R.daysLeft <= 0) {
      return [
        {
          tag: 'Season Over',
          title: 'Set the next admission season',
          items: ['Update the season end date and targets in Settings to plan the next campaign.'],
        },
      ];
    }

    const perWeek = R.remain / Math.max(R.weeksLeft, 1);
    const intensity =
      perWeek >= 20 ? 'Maximum Push' : perWeek >= 10 ? 'Strong Push' : perWeek >= 4 ? 'Steady Pace' : 'Close-Out';

    const phaseItemsMap: Record<number, string[]> = {
      12: [
        'Fix fee structure, early-bird and sibling discounts',
        'Collect the Green/Yellow/Red retention list from class teachers',
        'Re-enrolment PTM with token fee on the spot',
        'Print brochure, forms and referral cards; launch the referral scheme',
      ],
      1: [
        'Meet every Red retention family personally',
        'Stream counselling for all Class 10 students',
        'Start door-to-door field teams on every bus route',
        'Scholarship test round 1 for Class 5 and Class 10 outsiders',
      ],
      2: [
        `Early-bird deadline reminders (${cfg.earlyBird})`,
        'Annual Day / exhibition open to nearby villages',
        'Nursery drive: anganwadi visits and Sunday play day',
        'Push re-enrolment to 95% by month end',
      ],
      3: [
        'Sunday Open House every week',
        'Newspaper inserts, auto announcements, local social ads',
        'Scholarship test round 2',
        'Lock classrooms, teachers and buses for new sections',
      ],
      4: [
        'New-parent orientation; ask each new parent for 2 referrals',
        'Call every inquiry within 24 hours',
        'Collect parent video testimonials',
        'Prepare Class 10 result-day counselling camp',
      ],
      5: [
        'Result-day stream counselling camp for Class 11',
        'Toppers felicitation open to the public',
        'Career guidance seminar',
      ],
      6: ['Summer camp open to outsiders', 'Final follow-up on every open inquiry'],
      7: ['Last seats; review conversion by source and route', 'Start next year referral list'],
    };

    cards.push({
      tag: intensity,
      title: `${phaseLabel(m)} · ${fmt(perWeek)} admissions/week needed`,
      items: [
        `${fmt(R.remain)} admissions remaining in ${ml.toFixed(1)} months`,
        ...(phaseItemsMap[m] || [
          'Monthly progress notes to parents',
          'Answer parent complaints within 48 hours',
          'Build content bank for upcoming admission campaign',
        ]),
      ],
    });

    const fieldItems = [
      `${fmt(R.hvWeekNeed)} home visits/week on average; peak ${R.peak.m ? MN[R.peak.m - 1] : ''} needs ${fmt(R.peak.hvw)}/week; current teams cover ${fmt(R.hvWeekCap)}/week`,
      R.teamsNeed > cfg.teams
        ? `ACTION: Add ${R.teamsNeed - cfg.teams} field team(s), or increase daily contacts/field days`
        : 'Field capacity is sufficient — allocate spare capacity to follow-up calls',
      `Each team: ${cfg.contacts} homes/day, ${cfg.fieldDays} days/week; log every contact in Rai Plus the same evening`,
    ];
    cards.push({ tag: 'Field Work', title: 'Home Visits & Outreach', items: fieldItems });

    const visItems = [
      `${fmt(R.visWeek)} campus visits/week needed → ${Math.ceil(R.visWeek / Math.max(1, cfg.openHouse))} Open House(s)/week of ~${cfg.openHouse} families`,
      'Close on the spot: registration form and token fee during campus visit',
      'Invite every called family within 7 days of initial inquiry',
    ];
    if (r.visitReg < 55) {
      visItems.push('ALERT: Visit-to-registration rate is low — upgrade demo class and fee clarity');
    }
    cards.push({ tag: 'Campus', title: 'Campus Visits & Closing', items: visItems, blue: true });

    const playForClass = (c: string) =>
      ['Nursery', 'LKG', 'UKG'].includes(c)
        ? 'anganwadi outreach, Sunday play day, sibling discount'
        : ['1', '2', '3', '4', '5'].includes(c)
          ? 'same-village parent referrals and demo classes'
          : c === '6'
            ? 'Class 5 readiness workshops at feeder schools + scholarship test'
            : c === '11' || c === '12'
              ? 'stream counselling camps at Class-10-ending schools (PCM/PCB/Commerce/Arts)'
              : c === '9' || c === '10'
                ? 'board-preparation positioning to outsiders'
                : 'target families looking to upgrade schools';

    const topClasses = [...R.cls]
      .filter((c) => c.rem > 0)
      .sort((a, b) => b.rem - a.rem)
      .slice(0, 4);
    cards.push({
      tag: 'Classes',
      title: 'Biggest Class Gaps',
      items: topClasses.length
        ? topClasses.map(
            (c) =>
              `Class ${c.c}: ${fmt(c.rem)} to go (${fmt(c.f.inq)} inquiries) — ${playForClass(c.c)}`,
          )
        : ['All class targets achieved'],
      blue: true,
    });

    const topRoutes = [...R.routes].sort((a, b) => b.f.adm - a.f.adm);
    const routeItems = topRoutes
      .slice(0, 3)
      .map(
        (x) =>
          `${x.name} (${x.villages}): ${fmt(x.f.adm)} admissions, ${fmt(x.hvWeek)} home visits/week`,
      );
    R.routes
      .filter((x) => x.extra > 0)
      .forEach((x) =>
        routeItems.push(
          `BUS ALERT: ${x.name} needs +${x.extra} extra bus(es) for ${fmt(x.ridersNext)} projected riders`,
        ),
      );
    routeItems.push('Appoint 1–2 parent ambassadors per village on top routes');
    cards.push({ tag: 'Routes', title: 'Route-Wise Field & Bus Plan', items: routeItems });

    cards.push({
      tag: 'Capacity',
      title: 'Sections, Rooms & Teachers',
      items: R.newSec
        ? [
            `Add ${R.newSec} new section(s): ${R.cls
              .filter((c) => c.add > 0)
              .map((c) => `Class ${c.c} +${c.add}`)
              .join(', ')}`,
            `Requires ${R.newSec} additional classrooms and ${R.newSec} class teachers (cap ${cfg.cap}/section)`,
            m === 12 || m <= 3
              ? 'Confirm rooms, teacher hiring and buses before March peak'
              : 'URGENT: Confirm classrooms and teachers immediately as admissions are active',
          ]
        : ['No new sections required at current targets'],
      blue: true,
    });

    cards.push({
      tag: 'Retention',
      title: 'Keep Current Students',
      items: [
        'Re-enrol every continuing student with token fee (target 95% by end of Feb)',
        `Class 10 → 11 stay assumed at ${r.c10to11}%: every +1% strengthens senior wing`,
        'Monthly WhatsApp progress note per class; resolve complaints within 48 hours',
      ],
    });

    const earlyDate = parseIsoDate(cfg.earlyBird);
    if (R.pd <= earlyDate) {
      cards.push({
        tag: 'Deadline',
        title: 'Early-Bird Countdown',
        items: [
          `${Math.round((earlyDate.getTime() - R.pd.getTime()) / 864e5)} days until early-bird deadline (${cfg.earlyBird})`,
          'Send automated WhatsApp reminders 10 days and 3 days before deadline to open leads & unconfirmed families',
        ],
        blue: true,
      });
    }

    return cards;
  }, [cfg, computed]);

  if (loading || !cfg || !computed) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading Automated Rai Plus Admission Strategist Control Room...
      </div>
    );
  }

  const R = computed;
  const wk = (v: number) => (R.weeksLeft > 0 ? `${fmt(v / R.weeksLeft)} / week` : '—');
  const progressPct = R.target > 0 ? Math.min(100, (R.admitted / R.target) * 100) : 0;
  const maxMonthAdm = Math.max(...R.months.map((x) => x.adm), 1);

  return (
    <div className="space-y-5">
      {/* ==================== 1. SCOREBOARD HERO BAND ==================== */}
      <section className="rounded-2xl bg-[#4fb3e8] text-[#08192c] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#10223a] px-3 py-0.5 text-[11px] font-bold text-[#F5D68A] uppercase tracking-wider mb-1.5">
              <Sparkles className="h-3 w-3" />
              Automated Rai Plus Admission Strategist
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#08192c]">
              {cfg.school} · Session {cfg.session}
            </h2>
            {cfg.liveStats && (
              <p className="text-xs font-semibold text-[#08192c]/80 mt-0.5">
                Live ERP Connected: {fmt(cfg.liveStats.totalEnrolledStudents)} enrolled ·{' '}
                {fmt(cfg.liveStats.totalOpenLeads)} open CRM leads ·{' '}
                {fmt(cfg.liveStats.totalHomeVisitsLogged)} home visits logged ·{' '}
                {cfg.liveStats.totalActiveBusRoutes} active bus routes
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-bold text-[#10223a]">
            <span>Planning Date</span>
            <input
              type="date"
              value={cfg.planDate || todayStr()}
              onChange={(e) => {
                setCfg({ ...cfg, planDate: e.target.value === todayStr() ? '' : e.target.value });
                setDirty(true);
              }}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-mono font-bold text-[#10223a]"
            />
          </label>
        </div>

        {/* Scoreboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Big Remaining Counter */}
          <div className="lg:col-span-5 rounded-2xl bg-[#10223a] text-white p-5 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-200/80">
                Admissions Still Needed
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
                className="h-full rounded-full bg-[#ff7a1a] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-white/85 leading-relaxed">
              {R.daysLeft > 0
                ? `${fmt(R.admitted)} admitted so far · ${R.daysLeft} days (${(R.daysLeft / 30.4).toFixed(1)} months) left until ${R.end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · ~${fmt(R.remain / Math.max(R.weeksLeft, 1))} admissions/week needed`
                : 'Season end date has passed. Update Season End Date in Settings.'}
            </p>
          </div>

          {/* 6 KPI Tiles */}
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
                foot: `${cfg.rates.fieldShare}% inquiries from field`,
              },
              {
                label: 'Campus Visits Required',
                val: fmt(R.tot.vis),
                sub: wk(R.tot.vis),
                foot: `${Math.ceil(R.visWeek / Math.max(1, cfg.openHouse))} Open House(s)/week`,
              },
              {
                label: 'Registrations Required',
                val: fmt(R.tot.reg),
                sub: wk(R.tot.reg),
                foot: `${cfg.rates.regAdm}% pay full fee`,
              },
              {
                label: 'New Sections to Add',
                val: `+${R.newSec}`,
                sub: `${R.curSec} → ${R.curSec + R.newSec} sections`,
                foot: `Projected ${fmt(R.projTotal)} students`,
              },
              {
                label: 'Field Teams Needed',
                val: String(R.teamsNeed),
                sub: `peak ${R.peak.m ? MN[R.peak.m - 1] : ''} · have ${cfg.teams}`,
                foot: R.teamsNeed > cfg.teams ? 'Add field teams!' : 'Capacity sufficient',
                hot: R.teamsNeed > cfg.teams,
              },
            ].map((t) => (
              <div
                key={t.label}
                className="rounded-xl bg-white/95 p-3.5 text-[#10223a] flex flex-col justify-between"
              >
                <span className="text-[11px] font-semibold text-slate-500">{t.label}</span>
                <div className="font-display text-2xl font-extrabold leading-tight mt-0.5">
                  {t.val}
                </div>
                <div className="text-xs font-semibold text-[#10223a] mt-0.5">{t.sub}</div>
                <span
                  className={`text-[11px] mt-0.5 ${
                    t.hot ? 'font-bold text-[#ff7a1a]' : 'text-slate-500'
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
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff7a1a] px-4 py-2 text-xs font-bold text-white hover:bg-[#e5680f] shadow-sm cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Plan to Rai Plus'}
            </button>
            <button
              type="button"
              onClick={handleSyncLiveErp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#10223a] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1a3354] cursor-pointer"
            >
              <Database className="h-3.5 w-3.5 text-[#4fb3e8]" />
              Sync Live ERP Data
            </button>
            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-2 text-xs font-bold text-[#10223a] hover:bg-white cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5" />
              {showSettings ? 'Hide Rates & Weights' : 'Edit Rates & Weights'}
            </button>
            <button
              type="button"
              onClick={handleCopySettings}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-[#10223a] hover:bg-white cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy JSON
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-[#10223a] hover:bg-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-[#10223a] hover:bg-white cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
          {dirty && (
            <span className="rounded-full bg-[#10223a] px-3 py-1 text-[11px] font-bold text-[#ff7a1a]">
              Unsaved changes
            </span>
          )}
        </div>
      </section>

      {/* ==================== COLLAPSIBLE SETTINGS & WEIGHTS ==================== */}
      {showSettings && (
        <section className="rounded-2xl border border-[#d5e3ee] bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-[#10223a]">
                Conversion Rates, Capacity &amp; Seasonality Weights
              </h3>
              <p className="text-xs text-slate-500">
                Change any rate, date, or monthly weight — every chart, table, and strategy card updates instantaneously.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 text-xs">
            {[
              { k: 'session', label: 'Session', type: 'text', val: cfg.session },
              { k: 'seasonEnd', label: 'Season Ends', type: 'date', val: cfg.seasonEnd },
              { k: 'earlyBird', label: 'Early-Bird Deadline', type: 'date', val: cfg.earlyBird },
              { k: 'rates.inqVisit', label: 'Inquiry → Visit %', type: 'number', val: cfg.rates.inqVisit },
              { k: 'rates.visitReg', label: 'Visit → Reg %', type: 'number', val: cfg.rates.visitReg },
              { k: 'rates.regAdm', label: 'Reg → Admission %', type: 'number', val: cfg.rates.regAdm },
              { k: 'rates.fieldShare', label: 'Inquiries from Field %', type: 'number', val: cfg.rates.fieldShare },
              { k: 'rates.hvInq', label: 'Home Visit → Inquiry %', type: 'number', val: cfg.rates.hvInq },
              { k: 'openPipeline', label: 'Open CRM Pipeline', type: 'number', val: cfg.openPipeline },
              { k: 'rates.moveUp', label: 'Students Moving Up %', type: 'number', val: cfg.rates.moveUp },
              { k: 'rates.c10to11', label: 'Class 10 → 11 Stay %', type: 'number', val: cfg.rates.c10to11 },
              { k: 'cap', label: 'Max Students / Section', type: 'number', val: cfg.cap },
              { k: 'seniorMin', label: 'Min Sections (11/12)', type: 'number', val: cfg.seniorMin },
              { k: 'rates.transport', label: 'New Transport Users %', type: 'number', val: cfg.rates.transport },
              { k: 'teams', label: 'Field Teams', type: 'number', val: cfg.teams },
              { k: 'contacts', label: 'Homes / Team / Day', type: 'number', val: cfg.contacts },
              { k: 'fieldDays', label: 'Field Days / Week', type: 'number', val: cfg.fieldDays },
              { k: 'openHouse', label: 'Families / Open House', type: 'number', val: cfg.openHouse },
            ].map((field) => (
              <label key={field.k} className="flex flex-col gap-1">
                <span className="font-semibold text-slate-600">{field.label}</span>
                <input
                  type={field.type}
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
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs font-bold text-[#10223a]"
                />
              </label>
            ))}
          </div>

          <div>
            <div className="text-xs font-bold text-[#10223a] mb-2">
              Monthly Seasonality Weights (How Admissions Typically Fall)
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
                    className="rounded-lg border border-slate-300 px-2 py-1 font-mono text-xs font-bold text-right"
                  />
                </label>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== 2. MONTH-BY-MONTH PLAN + LIVE SVG CHART ==================== */}
      <section className="rounded-2xl border border-[#d5e3ee] bg-white p-5 space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[#10223a]">Month-by-Month Plan</h3>
          <p className="text-xs text-slate-500">
            {fmt(R.remain)} remaining admissions spread across {R.months.length} remaining month(s) using seasonality weights.
          </p>
        </div>

        {/* Responsive SVG Bar + Cumulative Progress Line */}
        {R.months.length > 0 && (
          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 800 240" className="w-full h-56">
              {[0, 0.5, 1].map((t) => {
                const y = 24 + (240 - 54) * (1 - t);
                return (
                  <g key={t}>
                    <line x1="42" x2="788" y1={y} y2={y} stroke="#d5e3ee" />
                    <text x="36" y={y + 4} textAnchor="end" fontSize="11" fill="#4d6077">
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
                            fill={i === 0 ? '#ff7a1a' : '#4fb3e8'}
                          />
                          {x.adm > 0 && (
                            <text
                              x={X + bw * 0.32}
                              y={Y - 6}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="700"
                              fill="#10223a"
                            >
                              {x.adm}
                            </text>
                          )}
                          <text
                            x={X + bw * 0.32}
                            y="228"
                            textAnchor="middle"
                            fontSize="11"
                            fill="#4d6077"
                          >
                            {MN[x.m - 1]}
                          </text>
                        </g>
                      );
                    })}
                    <polyline
                      points={pts.join(' ')}
                      fill="none"
                      stroke="#10223a"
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
              <tr className="border-b border-[#d5e3ee] text-slate-500">
                <th className="py-2 text-left">Month</th>
                <th className="py-2 text-left">Phase</th>
                <th className="py-2 text-right">Admissions</th>
                <th className="py-2 text-right">Registrations</th>
                <th className="py-2 text-right">Campus Visits</th>
                <th className="py-2 text-right">Inquiries</th>
                <th className="py-2 text-right">Home Visits</th>
                <th className="py-2 text-right">HV / Week</th>
              </tr>
            </thead>
            <tbody>
              {R.months.map((x) => {
                const wks = Math.max(1, (daysInMonth(x.y, x.m) * x.frac) / 7);
                return (
                  <tr key={`${x.y}-${x.m}`} className="border-b border-slate-100">
                    <td className="py-1.5 font-semibold text-[#10223a]">
                      {MN[x.m - 1]} {x.y}
                      {x.frac < 1 ? ' (part)' : ''}
                    </td>
                    <td className="py-1.5 text-slate-600">{phaseLabel(x.m)}</td>
                    <td className="py-1.5 text-right font-mono font-bold text-[#10223a]">{fmt(x.adm)}</td>
                    <td className="py-1.5 text-right font-mono">{fmt(x.reg)}</td>
                    <td className="py-1.5 text-right font-mono">{fmt(x.vis)}</td>
                    <td className="py-1.5 text-right font-mono">{fmt(x.inq)}</td>
                    <td className="py-1.5 text-right font-mono">{fmt(x.hv)}</td>
                    <td className="py-1.5 text-right font-mono font-semibold text-[#ff7a1a]">
                      {fmt(x.hv / wks)}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-[#e6f4fc]/70 font-extrabold text-[#10223a]">
                <td className="py-2">Total</td>
                <td />
                <td className="py-2 text-right font-mono">{fmt(R.remain)}</td>
                <td className="py-2 text-right font-mono">{fmt(R.tot.reg)}</td>
                <td className="py-2 text-right font-mono">{fmt(R.tot.vis)}</td>
                <td className="py-2 text-right font-mono">{fmt(R.tot.inq)}</td>
                <td className="py-2 text-right font-mono">{fmt(R.tot.hv)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================== 3. CLASS-WISE TARGETS & NEW SECTIONS ==================== */}
      <section className="rounded-2xl border border-[#d5e3ee] bg-[#e6f4fc]/60 p-5 space-y-3">
        <div>
          <h3 className="font-display text-xl font-bold text-[#10223a]">
            Class-Wise Targets &amp; New Sections
          </h3>
          <p className="text-xs text-slate-600">
            Auto-hydrated from Rai Plus Student Roster &amp; CRM. Edit any cell to simulate targets and classroom/teacher needs.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#d5e3ee] bg-white">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#10223a] text-white">
                <th className="px-2.5 py-2 text-left">Class</th>
                <th className="px-2 py-2 text-right">Now</th>
                <th className="px-2 py-2 text-right">Moving Up</th>
                <th className="px-2 py-2 text-right">New Target</th>
                <th className="px-2 py-2 text-right">Admitted</th>
                <th className="px-2 py-2 text-right">Still Needed</th>
                <th className="px-2 py-2 text-right">Inquiries</th>
                <th className="px-2 py-2 text-right">Visits</th>
                <th className="px-2 py-2 text-right">Projected</th>
                <th className="px-2 py-2 text-right">Sec Now</th>
                <th className="px-2 py-2 text-right">Needed</th>
                <th className="px-2 py-2 text-right">Add</th>
              </tr>
            </thead>
            <tbody>
              {R.cls.map((c, idx) => (
                <tr key={c.c} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-2.5 py-1.5 font-bold text-[#10223a]">{c.c}</td>
                  {(['now', 'target', 'adm'] as const).map((field) => (
                    <React.Fragment key={field}>
                      {field === 'target' && (
                        <td className="px-2 py-1.5 text-right font-mono text-slate-500">
                          {fmt(c.up)}
                        </td>
                      )}
                      <td className="px-1.5 py-1 text-right">
                        <input
                          type="number"
                          min={0}
                          value={c[field]}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setCfg({
                              ...cfg,
                              classes: cfg.classes.map((row, i) =>
                                i === idx ? { ...row, [field]: val } : row,
                              ),
                            });
                            setDirty(true);
                          }}
                          className="w-16 rounded border border-slate-200 bg-white px-1.5 py-1 text-right font-mono text-xs font-semibold"
                        />
                      </td>
                    </React.Fragment>
                  ))}
                  <td className="px-2 py-1.5 text-right font-mono font-bold">
                    {c.rem > 0 ? (
                      <span className="text-[#ff7a1a]">{fmt(c.rem)}</span>
                    ) : (
                      <span className="text-emerald-700">Done</span>
                    )}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono">{fmt(c.f.inq)}</td>
                  <td className="px-2 py-1.5 text-right font-mono">{fmt(c.f.vis)}</td>
                  <td className="px-2 py-1.5 text-right font-mono font-bold text-[#10223a]">
                    {fmt(c.proj)}
                  </td>
                  <td className="px-1.5 py-1 text-right">
                    <input
                      type="number"
                      min={1}
                      value={c.sec}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        setCfg({
                          ...cfg,
                          classes: cfg.classes.map((row, i) =>
                            i === idx ? { ...row, sec: val } : row,
                          ),
                        });
                        setDirty(true);
                      }}
                      className="w-12 rounded border border-slate-200 bg-white px-1.5 py-1 text-right font-mono text-xs font-semibold"
                    />
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono">{c.need}</td>
                  <td className="px-2 py-1.5 text-right font-mono font-bold">
                    {c.add > 0 ? <span className="text-[#ff7a1a]">+{c.add}</span> : '—'}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#FAF4EC] font-extrabold text-[#10223a]">
                <td className="px-2.5 py-2">Total</td>
                <td className="px-2 py-2 text-right font-mono">
                  {fmt(cfg.classes.reduce((a, c) => a + c.now, 0))}
                </td>
                <td className="px-2 py-2 text-right font-mono">
                  {fmt(R.cls.reduce((a, c) => a + c.up, 0))}
                </td>
                <td className="px-2 py-2 text-right font-mono">{fmt(R.target)}</td>
                <td className="px-2 py-2 text-right font-mono">{fmt(R.admitted)}</td>
                <td className="px-2 py-2 text-right font-mono text-[#ff7a1a]">{fmt(R.remain)}</td>
                <td className="px-2 py-2 text-right font-mono">{fmt(R.tot.inq)}</td>
                <td className="px-2 py-2 text-right font-mono">{fmt(R.tot.vis)}</td>
                <td className="px-2 py-2 text-right font-mono">{fmt(R.projTotal)}</td>
                <td className="px-2 py-2 text-right font-mono">{R.curSec}</td>
                <td className="px-2 py-2 text-right font-mono">{R.curSec + R.newSec}</td>
                <td className="px-2 py-2 text-right font-mono text-[#ff7a1a]">+{R.newSec}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs font-semibold text-[#10223a]">
          {R.newSec > 0
            ? `New sections required: ${R.cls
                .filter((c) => c.add > 0)
                .map((c) => `Class ${c.c} +${c.add}`)
                .join(', ')} (${R.newSec} classrooms & ${R.newSec} class teachers at cap ${cfg.cap}/section).`
            : 'No additional sections needed at current targets.'}
        </p>
      </section>

      {/* ==================== 4. ROUTE-WISE FIELD & BUS NEEDS ==================== */}
      <section className="rounded-2xl border border-[#d5e3ee] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#10223a]">
              Route-Wise Field Work &amp; Bus Capacity
            </h3>
            <p className="text-xs text-slate-500">
              Each route&apos;s share sets its weekly home visits and next-year bus seat requirement.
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
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#10223a] hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Route
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#d5e3ee] text-slate-500">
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
                      className="w-14 rounded border border-slate-200 px-1.5 py-1 text-right font-mono text-xs"
                    />
                  </td>
                  <td className="py-1.5 text-right font-mono font-bold text-[#10223a]">{fmt(rt.f.adm)}</td>
                  <td className="py-1.5 text-right font-mono">{fmt(rt.f.inq)}</td>
                  <td className="py-1.5 text-right font-mono">{fmt(rt.f.hv)}</td>
                  <td className="py-1.5 text-right font-mono font-semibold text-[#ff7a1a]">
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
                        className="w-14 rounded border border-slate-200 px-1.5 py-1 text-right font-mono text-xs"
                      />
                    </td>
                  ))}
                  <td className="py-1.5 text-right font-mono">
                    {fmt(rt.ridersNext)} / {fmt(rt.seats)}
                  </td>
                  <td className="py-1.5 text-right font-mono font-bold">
                    {rt.extra > 0 ? <span className="text-[#ff7a1a]">+{rt.extra}</span> : '—'}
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

      {/* ==================== 5. STRATEGY RIGHT NOW PLAYBOOK CARDS ==================== */}
      <section className="rounded-2xl border border-[#d5e3ee] bg-[#e6f4fc]/60 p-5 space-y-3">
        <div>
          <h3 className="font-display text-xl font-bold text-[#10223a]">Strategy Right Now</h3>
          <p className="text-xs text-slate-600">
            Automatically recalculated from your live target, remaining months, field capacity, class gaps, and bus routes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {strategyCards.map((card, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#d5e3ee] bg-white p-4 space-y-2 shadow-xs"
            >
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  card.blue ? 'bg-[#4fb3e8] text-[#08192c]' : 'bg-[#ff7a1a] text-white'
                }`}
              >
                {card.tag}
              </span>
              <h4 className="font-display text-base font-bold text-[#10223a]">{card.title}</h4>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                {card.items.map((item, i) => (
                  <li
                    key={i}
                    className={
                      item.startsWith('ACTION:') ||
                      item.startsWith('ALERT:') ||
                      item.startsWith('BUS ALERT:') ||
                      item.startsWith('URGENT:')
                        ? 'font-bold text-[#ff7a1a]'
                        : ''
                    }
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
