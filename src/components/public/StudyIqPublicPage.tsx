import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  HeartHandshake,
  Lock,
  LogOut,
  Plus,
  Printer,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  StudyIqAdminConfig,
  StudyIqEntitlementCheck,
  StudyIqExamConfig,
  StudyIqGeneratedPlan,
  StudyIqParentProgressView,
  StudyIqPreparationLevel,
  StudyIqStudentInput,
  StudyIqStudyMode,
  StudyIqTaskStatus,
} from '../../types/studyIq';
import { apiRequest } from '../../utils/api';
import { RAI_PLUS_LOGO_URL } from '../../utils/transportEngine';

interface StudyIqPublicPageProps {
  initialExamSlug?: string | null;
  initialParentShareCode?: string | null;
  onNavigatePath: (path: string) => void;
  onBackToRaiPlus: () => void;
  onOpenErpLogin: () => void;
}

interface SafeStudyIqAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  classOrStage: string;
  city: string;
  tier: 'free' | 'premium';
  isUnder18: boolean;
  parentConsentConfirmed: boolean;
}

const STUDY_IQ_TOKEN_KEY = 'raiplus_studyiq_token_v1';

const FEATURED_ROUTE_PILLS = [
  { slug: '', label: 'All Exams', path: '/study-planner' },
  { slug: 'jee', label: 'JEE Main & Adv', path: '/study-planner/jee' },
  { slug: 'neet', label: 'NEET UG', path: '/study-planner/neet' },
  { slug: 'nda', label: 'NDA + SSB', path: '/study-planner/nda' },
  { slug: 'general', label: 'General Routine', path: '/study-planner/general' },
];

async function studyIqRequest<T>(
  path: string,
  options: RequestInit = {},
  studyIqToken?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (studyIqToken) {
    headers['x-studyiq-token'] = studyIqToken;
  }
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`) as Error & {
      upgradeRequired?: boolean;
    };
    if (data?.upgradeRequired) err.upgradeRequired = true;
    throw err;
  }
  return data as T;
}

function getCategoryColor(category: StudyIqGeneratedPlan['dailyTimetable'][0]['category']): string {
  switch (category) {
    case 'Study':
      return 'bg-blue-50 border-blue-200 text-blue-900';
    case 'Practice':
      return 'bg-indigo-50 border-indigo-200 text-indigo-900';
    case 'Revision':
      return 'bg-amber-50 border-amber-200 text-amber-950';
    case 'Backlog':
      return 'bg-rose-50 border-rose-200 text-rose-900';
    case 'Homework':
      return 'bg-emerald-50 border-emerald-200 text-emerald-900';
    case 'NDA Physical':
      return 'bg-orange-50 border-orange-300 text-orange-950';
    case 'NDA SSB':
      return 'bg-purple-50 border-purple-200 text-purple-950';
    case 'School/Coaching':
      return 'bg-slate-100 border-slate-200 text-slate-700';
    case 'Sleep':
      return 'bg-slate-900 border-slate-800 text-slate-100';
    default:
      return 'bg-teal-50 border-teal-200 text-teal-900';
  }
}

export const StudyIqPublicPage: React.FC<StudyIqPublicPageProps> = ({
  initialExamSlug,
  initialParentShareCode,
  onNavigatePath,
  onBackToRaiPlus,
  onOpenErpLogin,
}) => {
  const [exams, setExams] = useState<StudyIqExamConfig[]>([]);
  const [config, setConfig] = useState<StudyIqAdminConfig | null>(null);
  const [stats, setStats] = useState({ totalPlansGenerated: 0, registeredStudentsCount: 0, activeExamsCount: 0 });
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [viewMode, setViewMode] = useState<'planner' | 'dashboard' | 'parent'>(() =>
    initialParentShareCode ? 'parent' : 'planner',
  );

  // Selected Exam & Form State
  const [selectedExamSlug, setSelectedExamSlug] = useState<string>(initialExamSlug || 'jee');
  const [studentName, setStudentName] = useState('');
  const [classOrStage, setClassOrStage] = useState('Class 12');
  const [targetYear, setTargetYear] = useState(2027);
  const [targetScore, setTargetScore] = useState<number>(240);
  const [targetRankOrGoal, setTargetRankOrGoal] = useState('');
  const [prepLevel, setPrepLevel] = useState<StudyIqPreparationLevel>('Intermediate');
  const [lastMockScore, setLastMockScore] = useState<string>('');
  const [dailyHours, setDailyHours] = useState<number>(5);
  const [hasSchoolOrCoaching, setHasSchoolOrCoaching] = useState(true);
  const [schoolStart, setSchoolStart] = useState('08:00');
  const [schoolEnd, setSchoolEnd] = useState('14:30');
  const [studyMode, setStudyMode] = useState<StudyIqStudyMode>('Coaching + Self-Study');
  const [weakSubjects, setWeakSubjects] = useState<string[]>([]);
  const [strongSubjects, setStrongSubjects] = useState<string[]>([]);
  const [backlogText, setBacklogText] = useState('');
  const [sleepStart, setSleepStart] = useState('22:30');
  const [sleepEnd, setSleepEnd] = useState('06:00');
  const [weeklyHoliday, setWeeklyHoliday] = useState('Sunday');
  const [preferredSlot, setPreferredSlot] = useState<StudyIqStudentInput['preferredStudySlot']>('Balanced');
  const [use1471530, setUse1471530] = useState(true);
  const [ndaPhysMin, setNdaPhysMin] = useState(45);
  const [ndaSsbMin, setNdaSsbMin] = useState(30);

  // Generated Preview Plan State (No signup wall!)
  const [previewPlan, setPreviewPlan] = useState<StudyIqGeneratedPlan | null>(null);
  const [planSubTab, setPlanSubTab] = useState<'daily' | 'weekly' | 'monthly' | 'annual' | 'revision' | 'nda'>('daily');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Standalone Student Auth & Dashboard State
  const [siqToken, setSiqToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(STUDY_IQ_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [account, setAccount] = useState<SafeStudyIqAccount | null>(null);
  const [savedPlans, setSavedPlans] = useState<StudyIqGeneratedPlan[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [entitlement, setEntitlement] = useState<StudyIqEntitlementCheck | null>(null);

  // Modals: Auth (Register & Save / Login) + Counselling/Upgrade Enquiry
  const [authModalMode, setAuthModalMode] = useState<'register' | 'login' | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authCity, setAuthCity] = useState('');
  const [isUnder18, setIsUnder18] = useState(true);
  const [parentContact, setParentContact] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [parentConsentConfirmed, setParentConsentConfirmed] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [enqIntent, setEnqIntent] = useState<'Counselling Request' | 'Premium Upgrade Enquiry'>('Counselling Request');
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqCity, setEnqCity] = useState('');
  const [enqNotes, setEnqNotes] = useState('');
  const [enqConsent, setEnqConsent] = useState(false);
  const [enqParentConsent, setEnqParentConsent] = useState(false);
  const [enqBusy, setEnqBusy] = useState(false);

  // Dashboard interactive sub-forms (Mock Test + Backlog)
  const [mockName, setMockName] = useState('');
  const [mockScore, setMockScore] = useState('');
  const [mockAccuracy, setMockAccuracy] = useState('76');
  const [mockSpeed, setMockSpeed] = useState('78');
  const [mockWeakTopics, setMockWeakTopics] = useState('');
  const [newBacklogSubject, setNewBacklogSubject] = useState('');
  const [newBacklogChapter, setNewBacklogChapter] = useState('');
  const [dashBusy, setDashBusy] = useState(false);

  // Parent View State
  const [parentCodeInput, setParentCodeInput] = useState(initialParentShareCode || '');
  const [parentReport, setParentReport] = useState<StudyIqParentProgressView | null>(null);
  const [parentError, setParentError] = useState<string | null>(null);
  const [parentLoading, setParentLoading] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((curr) => (curr === msg ? null : curr)), 4500);
  };

  // Load Catalog
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await apiRequest<{
          exams: StudyIqExamConfig[];
          config: StudyIqAdminConfig;
          stats: { totalPlansGenerated: number; registeredStudentsCount: number; activeExamsCount: number };
        }>('/api/public/study-iq/catalog');
        if (!active) return;
        setExams(res.exams || []);
        setConfig(res.config || null);
        setStats(res.stats || { totalPlansGenerated: 0, registeredStudentsCount: 0, activeExamsCount: 0 });
      } catch (err) {
        if (active) setErrorMsg(err instanceof Error ? err.message : 'Unable to load StudyIQ catalog.');
      } finally {
        if (active) setLoadingCatalog(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Restore Standalone StudyIQ Session if token present
  const loadMyDashboard = useCallback(async (tok: string) => {
    try {
      const res = await studyIqRequest<{
        account: SafeStudyIqAccount;
        plans: StudyIqGeneratedPlan[];
        entitlement: StudyIqEntitlementCheck;
        config: StudyIqAdminConfig;
      }>('/api/study-iq/me', {}, tok);
      setAccount(res.account);
      setSavedPlans(res.plans || []);
      setActivePlanId((prev) =>
        prev && res.plans.some((p) => p.id === prev) ? prev : res.plans[0]?.id || null,
      );
      setEntitlement(res.entitlement);
      if (res.config) setConfig(res.config);
    } catch {
      setSiqToken(null);
      setAccount(null);
      try {
        sessionStorage.removeItem(STUDY_IQ_TOKEN_KEY);
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    if (siqToken) {
      void loadMyDashboard(siqToken);
    }
  }, [siqToken, loadMyDashboard]);

  // Sync URL prop changes
  useEffect(() => {
    if (initialParentShareCode) {
      setViewMode('parent');
      setParentCodeInput(initialParentShareCode);
    } else if (initialExamSlug) {
      setSelectedExamSlug(initialExamSlug);
      setViewMode('planner');
    }
  }, [initialExamSlug, initialParentShareCode]);

  const activeExam = useMemo(() => {
    if (exams.length === 0) return null;
    return (
      exams.find((e) => e.slug.toLowerCase() === selectedExamSlug.toLowerCase()) ||
      exams.find((e) => e.id === selectedExamSlug) ||
      exams[0]
    );
  }, [exams, selectedExamSlug]);

  // Adjust sensible defaults when active exam changes
  useEffect(() => {
    if (!activeExam) return;
    setTargetYear(activeExam.examYear);
    setTargetScore(activeExam.isGeneralRoutine ? 90 : Math.round(activeExam.maxScore * 0.82));
    setDailyHours(activeExam.isGeneralRoutine ? 2.5 : 5);
    setWeakSubjects([]);
    setStrongSubjects([]);
    if (activeExam.isGeneralRoutine) {
      setClassOrStage('Class 8');
      setLastMockScore('');
    }
    // Dynamic SEO document title & meta description (cleaned up on unmount)
    const prevTitle = typeof document !== 'undefined' ? document.title : '';
    if (typeof document !== 'undefined') {
      document.title = `${activeExam.name} Study Planner | Rai Plus StudyIQ`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', activeExam.seoDescription);
    }
    return () => {
      if (typeof document !== 'undefined' && prevTitle) {
        document.title = prevTitle;
      }
    };
  }, [activeExam?.id]);

  // Auto-fetch Parent View when deep-linked
  const fetchParentReport = useCallback(async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setParentLoading(true);
    setParentError(null);
    setParentReport(null);
    try {
      const res = await apiRequest<{ parentView: StudyIqParentProgressView }>(
        `/api/public/study-iq/parent-view/${encodeURIComponent(clean)}`,
      );
      setParentReport(res.parentView);
    } catch (err) {
      setParentError(err instanceof Error ? err.message : 'Unable to load parent progress view.');
    } finally {
      setParentLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialParentShareCode) {
      void fetchParentReport(initialParentShareCode);
    }
  }, [initialParentShareCode, fetchParentReport]);

  const buildCurrentInputPayload = (): Partial<StudyIqStudentInput> => {
    const parsedMock = lastMockScore.trim() !== '' ? Number(lastMockScore) : null;
    const backlogList = backlogText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return {
      studentName: studentName.trim() || 'Aspirant',
      classOrStage,
      examId: activeExam?.id || 'exam-jee',
      examSlug: activeExam?.slug || 'jee',
      targetYear,
      studentDefinedTargetScore: targetScore,
      targetRankOrGoal,
      currentPreparationLevel: prepLevel,
      lastMockScore: activeExam?.isGeneralRoutine ? null : parsedMock,
      dailyAvailableHours: dailyHours,
      hasSchoolOrCoaching,
      schoolOrCoachingStart: schoolStart,
      schoolOrCoachingEnd: schoolEnd,
      studyMode,
      weakSubjects,
      strongSubjects,
      backlogChapters: activeExam?.isGeneralRoutine ? [] : backlogList,
      sleepStart,
      sleepEnd,
      weeklyHolidays: weeklyHoliday ? [weeklyHoliday] : [],
      preferredStudySlot: preferredSlot,
      use1471530Revision: use1471530,
      ndaPhysicalFitnessMinutes: activeExam?.hasPhysicalSsbTrack ? ndaPhysMin : undefined,
      ndaSsbMinutes: activeExam?.hasPhysicalSsbTrack ? ndaSsbMin : undefined,
      city: authCity || undefined,
    };
  };

  async function handleGeneratePreview(e: React.FormEvent) {
    e.preventDefault();
    if (!activeExam) return;
    setGenerating(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{ plan: StudyIqGeneratedPlan }>('/api/public/study-iq/preview', {
        method: 'POST',
        body: JSON.stringify(buildCurrentInputPayload()),
      });
      setPreviewPlan(res.plan);
      setPlanSubTab('daily');
      setStats((prev) => ({ ...prev, totalPlansGenerated: prev.totalPlansGenerated + 1 }));
      showToast('Your personalised StudyIQ plan is ready — preview all 4 levels free!');
      setTimeout(() => {
        document.getElementById('studyiq-preview-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate preview plan.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleRegisterAndSave(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{
        token: string;
        account: SafeStudyIqAccount;
        plans: StudyIqGeneratedPlan[];
        activePlan: StudyIqGeneratedPlan | null;
        entitlement: StudyIqEntitlementCheck;
      }>('/api/public/study-iq/register-save', {
        method: 'POST',
        body: JSON.stringify({
          name: studentName.trim() || 'Student',
          email: authEmail,
          phone: authPhone,
          password: authPassword,
          classOrStage,
          city: authCity || 'India',
          isUnder18,
          parentEmailOrPhone: parentContact,
          consentAccepted,
          parentConsentConfirmed,
          planInput: buildCurrentInputPayload(),
        }),
      });
      setSiqToken(res.token);
      try {
        sessionStorage.setItem(STUDY_IQ_TOKEN_KEY, res.token);
      } catch {
        // ignore
      }
      setAccount(res.account);
      setSavedPlans(res.plans);
      setActivePlanId(res.activePlan?.id || res.plans[0]?.id || null);
      setEntitlement(res.entitlement);
      setAuthModalMode(null);
      setViewMode('dashboard');
      showToast('Study plan saved! Welcome to your personal Rai Plus StudyIQ Dashboard.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not complete registration.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleStudentLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{
        token: string;
        account: SafeStudyIqAccount;
        plans: StudyIqGeneratedPlan[];
        entitlement: StudyIqEntitlementCheck;
      }>('/api/public/study-iq/login', {
        method: 'POST',
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      setSiqToken(res.token);
      try {
        sessionStorage.setItem(STUDY_IQ_TOKEN_KEY, res.token);
      } catch {
        // ignore
      }
      setAccount(res.account);
      setSavedPlans(res.plans);
      setActivePlanId(res.plans[0]?.id || null);
      setEntitlement(res.entitlement);
      setAuthModalMode(null);
      setViewMode('dashboard');
      showToast(`Signed in as ${res.account.name}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid StudyIQ credentials.');
    } finally {
      setAuthBusy(false);
    }
  }

  function handleSignOutStudyIq() {
    setSiqToken(null);
    setAccount(null);
    setSavedPlans([]);
    setActivePlanId(null);
    setEntitlement(null);
    try {
      sessionStorage.removeItem(STUDY_IQ_TOKEN_KEY);
    } catch {
      // ignore
    }
    setViewMode('planner');
    showToast('Signed out of StudyIQ student account.');
  }

  const activeDashboardPlan = useMemo(
    () => savedPlans.find((p) => p.id === activePlanId) || savedPlans[0] || null,
    [savedPlans, activePlanId],
  );

  function replacePlanInState(updated: StudyIqGeneratedPlan) {
    setSavedPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }

  async function handleTaskStatusChange(planId: string, taskId: string, status: StudyIqTaskStatus) {
    if (!siqToken) return;
    setDashBusy(true);
    try {
      const res = await studyIqRequest<{ plan: StudyIqGeneratedPlan; adjustment?: { headline: string } | null }>(
        `/api/study-iq/plans/${planId}/tasks/${taskId}`,
        { method: 'PATCH', body: JSON.stringify({ status }) },
        siqToken,
      );
      replacePlanInState(res.plan);
      if (res.adjustment) {
        showToast(`${res.adjustment.headline} — redistributed gently without daily overload.`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update task.');
    } finally {
      setDashBusy(false);
    }
  }

  async function handleLogMockTest(e: React.FormEvent) {
    e.preventDefault();
    if (!siqToken || !activeDashboardPlan) return;
    setDashBusy(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{
        plan: StudyIqGeneratedPlan;
        adjustment: { headline: string };
        entitlement: StudyIqEntitlementCheck;
      }>(
        `/api/study-iq/plans/${activeDashboardPlan.id}/mock-tests`,
        {
          method: 'POST',
          body: JSON.stringify({
            testName: mockName.trim() || `Mock Test #${activeDashboardPlan.mockAttempts.length + 1}`,
            score: Number(mockScore),
            maxScore: activeDashboardPlan.targetAchievement.maxScore,
            accuracyPct: Number(mockAccuracy) || 75,
            speedPct: Number(mockSpeed) || 80,
            weakTopics: mockWeakTopics
              .split(',')
              .map((w) => w.trim())
              .filter(Boolean),
          }),
        },
        siqToken,
      );
      replacePlanInState(res.plan);
      setEntitlement(res.entitlement);
      setMockName('');
      setMockScore('');
      setMockWeakTopics('');
      showToast(`Mock logged! ${res.adjustment.headline}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to log mock test.');
    } finally {
      setDashBusy(false);
    }
  }

  async function handleManualAdaptiveReplan() {
    if (!siqToken || !activeDashboardPlan) return;
    setDashBusy(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{
        plan: StudyIqGeneratedPlan;
        adjustment: { headline: string };
        entitlement: StudyIqEntitlementCheck;
      }>(`/api/study-iq/plans/${activeDashboardPlan.id}/replan`, { method: 'POST' }, siqToken);
      replacePlanInState(res.plan);
      setEntitlement(res.entitlement);
      showToast(res.adjustment.headline);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to run adaptive replan.');
    } finally {
      setDashBusy(false);
    }
  }

  async function handleToggleRevisionStep(planId: string, revId: string, step: number) {
    if (!siqToken) return;
    try {
      const res = await studyIqRequest<{ plan: StudyIqGeneratedPlan }>(
        `/api/study-iq/plans/${planId}/revision/${revId}`,
        { method: 'PATCH', body: JSON.stringify({ step }) },
        siqToken,
      );
      replacePlanInState(res.plan);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update revision.');
    }
  }

  async function handleBacklogAction(
    planId: string,
    payload: { action?: 'add'; backlogId?: string; subject?: string; chapter?: string; status?: string },
  ) {
    if (!siqToken) return;
    setDashBusy(true);
    try {
      const res = await studyIqRequest<{ plan: StudyIqGeneratedPlan }>(
        `/api/study-iq/plans/${planId}/backlog`,
        { method: 'PATCH', body: JSON.stringify(payload) },
        siqToken,
      );
      replacePlanInState(res.plan);
      if (payload.action === 'add') {
        setNewBacklogChapter('');
        showToast('Backlog chapter added & prioritised.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update backlog.');
    } finally {
      setDashBusy(false);
    }
  }

  async function handleToggleParentAccess(plan: StudyIqGeneratedPlan, enabled: boolean) {
    if (!siqToken) return;
    setDashBusy(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{ plan: StudyIqGeneratedPlan }>(
        `/api/study-iq/plans/${plan.id}/parent-access`,
        { method: 'PATCH', body: JSON.stringify({ enabled }) },
        siqToken,
      );
      replacePlanInState(res.plan);
      showToast(
        enabled
          ? `Parent Dashboard sharing enabled! Share code: ${res.plan.parentShareCode}`
          : 'Parent Dashboard sharing turned OFF.',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update parent sharing.');
    } finally {
      setDashBusy(false);
    }
  }

  async function handleSaveNewPlanFromCurrentForm() {
    if (!siqToken) {
      setAuthModalMode('register');
      return;
    }
    setDashBusy(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{ plan: StudyIqGeneratedPlan }>(
        '/api/study-iq/plans',
        { method: 'POST', body: JSON.stringify(buildCurrentInputPayload()) },
        siqToken,
      );
      setSavedPlans((prev) => [res.plan, ...prev]);
      setActivePlanId(res.plan.id);
      setViewMode('dashboard');
      showToast(`Saved "${res.plan.examName}" to your StudyIQ Dashboard!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save another plan.');
    } finally {
      setDashBusy(false);
    }
  }

  async function handleSubmitEnquiry(e: React.FormEvent) {
    e.preventDefault();
    setEnqBusy(true);
    setErrorMsg(null);
    try {
      const res = await studyIqRequest<{ message: string }>('/api/public/study-iq/enquiry', {
        method: 'POST',
        body: JSON.stringify({
          name: enqName || studentName || account?.name,
          email: enqEmail || account?.email,
          phone: enqPhone || account?.phone,
          city: enqCity || account?.city || 'India',
          examId: activeExam?.id || 'exam-jee',
          targetYear,
          intent: enqIntent,
          consentAccepted: enqConsent,
          parentConsentConfirmed: enqParentConsent,
          notes: enqNotes,
        }),
      });
      setEnquiryModalOpen(false);
      setEnqNotes('');
      showToast(res.message);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setEnqBusy(false);
    }
  }

  function handleSelectExamRoute(exam: StudyIqExamConfig) {
    setSelectedExamSlug(exam.slug);
    setPreviewPlan(null);
    setViewMode('planner');
    onNavigatePath(`/study-planner/${encodeURIComponent(exam.slug)}`);
  }

  function toggleSubjectChoice(name: string, bucket: 'weak' | 'strong') {
    if (bucket === 'weak') {
      setWeakSubjects((prev) => (prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]));
      setStrongSubjects((prev) => prev.filter((s) => s !== name));
    } else {
      setStrongSubjects((prev) => (prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]));
      setWeakSubjects((prev) => prev.filter((s) => s !== name));
    }
  }

  const groupedExams = useMemo(() => {
    const groups: Record<string, StudyIqExamConfig[]> = {};
    for (const ex of exams) {
      if (!groups[ex.category]) groups[ex.category] = [];
      groups[ex.category].push(ex);
    }
    return Object.entries(groups);
  }, [exams]);

  const renderPlanViewer = (plan: StudyIqGeneratedPlan, isPreview: boolean) => {
    const ta = plan.targetAchievement;
    return (
      <div id="studyiq-preview-section" className="space-y-6">
        {/* Top Banner + Actions */}
        <div className="rounded-2xl border border-[#142B46]/15 bg-gradient-to-br from-[#142B46] via-[#1B395D] to-[#0F243D] p-6 text-white shadow-lg">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#D6B66D]/20 px-3 py-1 text-[11px] font-bold text-[#F3D892]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{plan.examName} · {plan.examYear} · {plan.syllabusVersion}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                {plan.input.studentName}’s Personalised AI Study Plan
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
                {plan.isGeneralRoutine
                  ? `Balanced ${plan.input.dailyAvailableHours}h/day daily school & habit routine with protected sleep (${plan.input.sleepStart}–${plan.input.sleepEnd}) and healthy breaks.`
                  : `${plan.input.dailyAvailableHours}h/day study routine · ${ta.remainingDays} days to target exam · ${plan.input.studyMode}${plan.input.use1471530Revision ? ' · 1-4-7-15-30 Revision Active' : ''}.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <Printer className="h-3.5 w-3.5" />
                Download / Print
              </button>
              {isPreview && (
                <button
                  type="button"
                  onClick={() => (account ? void handleSaveNewPlanFromCurrentForm() : setAuthModalMode('register'))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6B66D] px-4 py-2 text-xs font-extrabold text-[#142B46] hover:bg-[#E5C87E] shadow-sm transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {account ? 'Save to My Dashboard' : 'Save Plan & Unlock Dashboard (Free)'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEnqIntent('Counselling Request');
                  setEnquiryModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/25 transition-colors"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                {config?.counsellingCtaLabel || 'Book Counselling'}
              </button>
            </div>
          </div>

          {/* Target Achievement Calculator Strip */}
          <div className="mt-5 grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
              <p className="text-[11px] text-slate-300 font-medium">Current Baseline</p>
              <p className="mt-1 text-xl font-extrabold font-mono">
                {ta.currentBaseline}
                <span className="text-xs font-normal text-slate-300"> / {ta.maxScore}</span>
              </p>
              <p className="text-[10px] text-slate-300 mt-0.5">{ta.scoreUnit}</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5 border border-[#D6B66D]/40">
              <p className="text-[11px] text-[#F3D892] font-semibold">Student-Defined Target</p>
              <p className="mt-1 text-xl font-extrabold font-mono text-[#F3D892]">
                {ta.studentDefinedTarget}
                <span className="text-xs font-normal text-amber-100/80"> / {ta.maxScore}</span>
              </p>
              <p className="text-[10px] text-slate-200 mt-0.5 truncate">
                {plan.input.targetRankOrGoal || 'Personal Goal'}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
              <p className="text-[11px] text-slate-300 font-medium">Improvement Gap</p>
              <p className="mt-1 text-xl font-extrabold font-mono">+{ta.improvementGap}</p>
              <p className="text-[10px] text-slate-300 mt-0.5">~+{ta.requiredGainPer30Days} / month</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5 border border-white/10">
              <p className="text-[11px] text-slate-300 font-medium">Daily Practice &amp; Tests</p>
              <p className="mt-1 text-xl font-extrabold font-mono">{ta.dailyPracticeQuestionsTarget} Qs/day</p>
              <p className="text-[10px] text-slate-300 mt-0.5">{ta.weeklyTestTarget} test(s) / week</p>
            </div>
            <div className="rounded-xl bg-white/10 p-3.5 border border-white/10 col-span-2 lg:col-span-1">
              <p className="text-[11px] text-slate-300 font-medium">Feasibility Band</p>
              <p className="mt-1 text-xs font-bold text-emerald-300 leading-snug">{ta.feasibilityBand}</p>
              <p className="text-[10px] text-slate-300 mt-1">{ta.remainingDays} days remaining</p>
            </div>
          </div>

          {/* Non-Promise Governance Disclaimer */}
          <div className="mt-4 rounded-xl bg-slate-950/45 border border-white/15 px-4 py-2.5 text-[11px] text-slate-200 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
            <span>{ta.governanceDisclaimer}</span>
          </div>
        </div>

        {/* AI-Estimated Preparation Milestones + Subject-Wise Requirements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#142B46] flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-700" />
                AI-Estimated Preparation Milestones
              </h3>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-800">
                Evidence-Based
              </span>
            </div>
            <div className="space-y-2.5">
              {ta.aiEstimatedMilestones.map((m) => (
                <div key={m.label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{m.label}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">{m.evidenceBasis}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold font-mono text-[#142B46]">
                      {m.estimatedScore} <span className="text-[10px] font-normal text-slate-500">{ta.scoreUnit}</span>
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500">{m.targetDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="font-display text-base font-bold text-[#142B46] flex items-center gap-2">
              <Target className="h-4 w-4 text-amber-600" />
              Subject-Wise Improvement &amp; Weekly Hours
            </h3>
            <div className="space-y-3">
              {ta.subjectRequirements.map((sr) => (
                <div key={sr.subject} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{sr.subject}</span>
                    <span className="font-mono text-[11px] font-semibold text-slate-600">
                      {sr.currentEstimatedPct}% → {sr.targetContributionPct}% · {sr.weeklyHoursAllocated}h/wk
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden relative">
                    <div
                      className="h-full rounded-full bg-blue-900/25 absolute inset-y-0 left-0"
                      style={{ width: `${sr.targetContributionPct}%` }}
                    />
                    <div
                      className="h-full rounded-full bg-[#142B46] relative"
                      style={{ width: `${sr.currentEstimatedPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{sr.priorityAction}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4-Level Study Plan Tabs (+ NDA Separate Track if applicable) */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3 flex flex-wrap gap-2">
            {[
              { id: 'daily', label: 'Daily Time-Blocked Timetable' },
              { id: 'weekly', label: 'Weekly Chapter Targets' },
              { id: 'monthly', label: 'Monthly Study Targets' },
              { id: 'annual', label: 'Annual / Exam Roadmap' },
              { id: 'revision', label: '1-4-7-15-30 Revision & Mocks' },
              ...(plan.ndaPhysicalSsbTrack
                ? [{ id: 'nda', label: 'NDA Physical & SSB Track (Separate)' }]
                : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPlanSubTab(tab.id as typeof planSubTab)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  planSubTab === tab.id
                    ? 'bg-[#142B46] text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {planSubTab === 'daily' && (
              <div className="space-y-2.5">
                <p className="text-xs text-slate-600 mb-3">
                  Your daily schedule automatically protects school/coaching hours ({plan.input.schoolOrCoachingStart}–{plan.input.schoolOrCoachingEnd}) and restorative sleep ({plan.input.sleepStart}–{plan.input.sleepEnd}), while placing weaker subjects in peak energy windows.
                </p>
                {plan.dailyTimetable.map((blk) => (
                  <div
                    key={blk.id}
                    className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${getCategoryColor(
                      blk.category,
                    )}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="font-mono text-xs font-extrabold whitespace-nowrap pt-0.5 min-w-[96px]">
                        {blk.startTime}–{blk.endTime}
                        <div className="text-[10px] font-medium opacity-75">{blk.durationMinutes} min</div>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide bg-white/70 text-slate-800">
                            {blk.category}
                          </span>
                          <p className="text-xs sm:text-sm font-bold">{blk.title}</p>
                        </div>
                        <p className="text-[11px] opacity-85 mt-1">{blk.guidance}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {planSubTab === 'weekly' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.weeklyPlan.map((w) => (
                  <div key={w.weekNumber} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-sm font-bold text-[#142B46]">{w.weekLabel}</h4>
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-900">
                        {w.practiceQuestionsTarget} Qs target
                      </span>
                    </div>
                    <div className="space-y-2">
                      {w.chapters.map((ch, i) => (
                        <div key={`${ch.chapter}-${i}`} className="rounded-lg bg-white border border-slate-200/80 p-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-slate-900">{ch.chapter}</p>
                            <p className="text-[11px] text-slate-500">
                              {ch.subject} · {ch.difficulty} · ~{ch.estimatedHours}h
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              ch.priority === 'Critical'
                                ? 'bg-rose-100 text-rose-800'
                                : ch.priority === 'High'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {ch.priority}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-600 border-t border-slate-200 pt-2 space-y-1">
                      <p><strong>Revision:</strong> {w.revisionFocus}</p>
                      <p><strong>Weekly Test:</strong> {w.weeklyTestGoal}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {planSubTab === 'monthly' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {plan.monthlyTargets.map((m) => (
                  <div key={m.monthLabel} className="rounded-xl border border-slate-200 p-4 bg-white space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#142B46] uppercase tracking-wide">{m.monthLabel}</span>
                      <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        AI Checkpoint: {m.aiEstimatedScoreCheckpoint}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{m.focusTheme}</p>
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="rounded-lg bg-slate-50 p-2">
                        <p className="text-sm font-extrabold text-[#142B46]">{m.targetChaptersCount}</p>
                        <p className="text-[10px] text-slate-500">Chapters</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2">
                        <p className="text-sm font-extrabold text-[#142B46]">{m.practiceQuestionsTarget}</p>
                        <p className="text-[10px] text-slate-500">Questions</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2">
                        <p className="text-sm font-extrabold text-[#142B46]">{m.mockTestsTarget}</p>
                        <p className="text-[10px] text-slate-500">Tests</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {planSubTab === 'annual' && (
              <div className="space-y-3">
                {plan.annualRoadmap.map((ph) => (
                  <div key={ph.phaseIndex} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display text-sm font-bold text-[#142B46]">{ph.title}</h4>
                      <span className="font-mono text-[11px] font-semibold text-slate-600">
                        {ph.startDate} → {ph.endDate} ({ph.weeksCount} wks)
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">{ph.primaryGoal}</p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600 pt-1">
                      {ph.keyDeliverables.map((d) => (
                        <li key={d} className="flex items-start gap-1.5">
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[11px] font-semibold text-blue-900 pt-1">
                      Mock Cadence: {ph.mockFrequency}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {planSubTab === 'revision' && (
              <div className="space-y-6">
                <div>
                  <h4 className="font-display text-sm font-bold text-[#142B46] mb-2">
                    Spaced Revision Calendar ({plan.input.use1471530Revision ? '1-4-7-15-30 Framework' : 'Weekly Spaced Recall'})
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                      <thead className="bg-slate-100 text-slate-700 font-bold">
                        <tr>
                          <th className="p-2.5">Chapter</th>
                          <th className="p-2.5">Day 1</th>
                          <th className="p-2.5">Day 4</th>
                          <th className="p-2.5">Day 7</th>
                          <th className="p-2.5">Day 15</th>
                          <th className="p-2.5">Day 30</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {plan.revisionSchedule.map((rev) => (
                          <tr key={rev.id} className="hover:bg-slate-50">
                            <td className="p-2.5">
                              <p className="font-bold text-slate-900">{rev.chapter}</p>
                              <p className="text-[10px] text-slate-500">{rev.subject}</p>
                            </td>
                            <td className="p-2.5 font-mono text-[11px]">{rev.day1}</td>
                            <td className="p-2.5 font-mono text-[11px]">{rev.day4}</td>
                            <td className="p-2.5 font-mono text-[11px]">{rev.day7}</td>
                            <td className="p-2.5 font-mono text-[11px]">{rev.day15}</td>
                            <td className="p-2.5 font-mono text-[11px]">{rev.day30}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h4 className="font-display text-sm font-bold text-[#142B46] mb-2">Upcoming Mock &amp; Test Schedule</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {plan.mockTestSchedule.map((mk) => (
                      <div key={mk.id} className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/60">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{mk.label}</span>
                          <span className="font-mono text-[11px] font-semibold text-blue-900">{mk.scheduledDate}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1">
                          {mk.type} · {mk.targetQuestions} Qs · {mk.durationMinutes} mins
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{mk.focusArea}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {planSubTab === 'nda' && plan.ndaPhysicalSsbTrack && (
              <div className="space-y-5">
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-3.5 text-xs text-orange-950 font-medium">
                  <strong>Strict Track Separation:</strong> {plan.ndaPhysicalSsbTrack.separateTrackNote}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-bold text-[#142B46]">Daily Physical Fitness Track</h4>
                    {plan.ndaPhysicalSsbTrack.dailyPhysicalRoutine.map((pr, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 p-3.5 bg-white">
                        <p className="text-xs font-bold text-orange-900">{pr.slot} ({pr.durationMinutes} min)</p>
                        <p className="text-xs font-semibold text-slate-900 mt-1">{pr.activity}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">Benchmark: {pr.benchmarkGoal}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2.5">
                    <h4 className="font-display text-sm font-bold text-[#142B46]">Weekly SSB Interview &amp; OLQ Track</h4>
                    {plan.ndaPhysicalSsbTrack.weeklySsbSchedule.map((ssb) => (
                      <div key={ssb.day} className="rounded-xl border border-purple-200/80 p-3 bg-purple-50/40">
                        <div className="flex items-center justify-between text-xs font-bold text-purple-950">
                          <span>{ssb.day} — {ssb.module}</span>
                          <span>{ssb.durationMinutes} min</span>
                        </div>
                        <p className="text-[11px] text-slate-700 mt-0.5">{ssb.focus}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="rai-public-shell min-h-screen bg-[#FAF8F4] text-[#0B192B]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6DAC3] bg-white/95 backdrop-blur-md shadow-[0_2px_10px_rgba(11,25,43,0.03)] print:hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToRaiPlus}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Rai Plus
            </button>
            <div className="flex items-center gap-2">
              <img
                src={RAI_PLUS_LOGO_URL}
                alt="Rai Plus StudyIQ"
                className="h-8 w-8 rounded-lg border border-[#D6B66D]/70 object-cover"
              />
              <div>
                <div className="font-display text-sm sm:text-base font-extrabold text-[#142B46] leading-none">
                  RAI PLUS <span className="text-[#937024]">STUDYIQ</span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium">
                  {config?.tagline || 'Your Goal. Your Study Plan. Your Success.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {FEATURED_ROUTE_PILLS.map((pill) => {
              const isActive =
                viewMode === 'planner' &&
                ((pill.slug === '' && !initialExamSlug) ||
                  (pill.slug !== '' && selectedExamSlug.toLowerCase() === pill.slug));
              return (
                <button
                  key={pill.path}
                  type="button"
                  onClick={() => {
                    setViewMode('planner');
                    if (pill.slug) setSelectedExamSlug(pill.slug);
                    onNavigatePath(pill.path);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#142B46] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setViewMode('parent')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'parent'
                  ? 'bg-emerald-700 text-white'
                  : 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100'
              }`}
            >
              Parent View
            </button>
            {account ? (
              <button
                type="button"
                onClick={() => setViewMode('dashboard')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === 'dashboard'
                    ? 'bg-[#D6B66D] text-[#142B46]'
                    : 'bg-[#142B46] text-white hover:bg-[#1E3B5C]'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                My Dashboard ({account.name.split(' ')[0]})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C] transition-colors"
              >
                Student Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Non-blocking notifications */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-xl border border-emerald-200 bg-emerald-950 px-4 py-3 text-xs font-semibold text-emerald-50 shadow-xl flex items-center gap-2 print:hidden">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4 print:hidden">
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900 flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg(null)} className="text-rose-700 hover:text-rose-950">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {/* ======================== VIEW 1: PUBLIC PLANNER & FREE PREVIEW ======================== */}
        {viewMode === 'planner' && (
          <>
            {/* Exam-Specific Hero */}
            <section className="rounded-3xl bg-gradient-to-br from-[#142B46] via-[#1B3A5E] to-[#10243C] p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D6B66D]/40 bg-[#D6B66D]/15 px-3.5 py-1 text-xs font-bold text-[#F3D892]">
                    <Brain className="h-3.5 w-3.5" />
                    <span>AI Study Planning &amp; Target Achievement System · Free Instant Preview</span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                    {activeExam
                      ? `${activeExam.name} — Personalised AI Study Planner`
                      : 'Rai Plus StudyIQ — Your Goal. Your Study Plan. Your Success.'}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
                    {activeExam?.tagline ||
                      'Understand your goal, baseline, available hours, and weak topics — generate an adaptive 4-level study roadmap without forced signup.'}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-200 pt-1">
                    {activeExam && (
                      <>
                        <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/15">
                          <strong>Authority:</strong> {activeExam.officialAuthority}
                        </span>
                        <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/15">
                          <strong>Syllabus:</strong> {activeExam.syllabusVersion}
                        </span>
                        <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/15">
                          <strong>Target Exam Date:</strong> {activeExam.examDate}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="lg:col-span-4 rounded-2xl bg-white/10 border border-white/15 p-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F3D892]">
                    Why Students &amp; Parents Trust StudyIQ
                  </p>
                  <ul className="space-y-2 text-xs text-slate-100">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                      <span>Preview your full 4-level roadmap FREE before signing up</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                      <span>Adaptive AI replanning without burnout or punitive overload</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                      <span>Verified exam syllabi + optional 1-4-7-15-30 spaced revision</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                      <span>Permission-based Parent Progress View &amp; honest milestones</span>
                    </li>
                  </ul>
                  <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[11px] text-slate-300">
                    <span>{stats.activeExamsCount || exams.length} Supported Tracks</span>
                    <span>{stats.totalPlansGenerated} Plans Generated</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Category & Exam Picker */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#142B46]">
                    1. Choose Your Examination or Daily Study Routine
                  </h2>
                  <p className="text-xs text-slate-500">
                    Every track uses verified syllabus structures — select General Daily Study Routine for non-competitive school habits.
                  </p>
                </div>
                {loadingCatalog && <span className="text-xs text-slate-500">Loading exam catalog...</span>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {groupedExams.map(([category, items]) => (
                  <div key={category} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 space-y-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      {category}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((ex) => {
                        const selected = activeExam?.id === ex.id;
                        return (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => handleSelectExamRoute(ex)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all text-left ${
                              selected
                                ? 'bg-[#142B46] text-white shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400'
                            }`}
                          >
                            {ex.shortName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Step 2: Dynamic Student Onboarding Form */}
            {activeExam && (
              <form
                onSubmit={handleGeneratePreview}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-6 print:hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#142B46]">
                      2. Tell StudyIQ About Your Routine ({activeExam.name})
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activeExam.isGeneralRoutine
                        ? 'Simple, child-friendly routine builder — competitive-exam fields are automatically hidden.'
                        : 'Personalised inputs power your Target Achievement Calculator, time-blocked daily schedule & chapter roadmap.'}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-800">
                    No Login Needed to Preview
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Student Name</label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g., Aarav Sharma"
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#142B46] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Class / Academic Stage</label>
                    <input
                      type="text"
                      value={classOrStage}
                      onChange={(e) => setClassOrStage(e.target.value)}
                      placeholder="e.g., Class 12 / Dropper / Graduate"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#142B46] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Target Year</label>
                    <select
                      value={targetYear}
                      onChange={(e) => setTargetYear(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#142B46] focus:outline-none"
                    >
                      {[2026, 2027, 2028, 2029].map((yr) => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Daily Self-Study Hours ({dailyHours}h/day)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={activeExam.isGeneralRoutine ? 6 : 12}
                      step={0.5}
                      value={dailyHours}
                      onChange={(e) => setDailyHours(Number(e.target.value))}
                      className="w-full accent-[#142B46] mt-2"
                    />
                  </div>
                </div>

                {/* Competitive-Exam Specific Fields (Hidden for General Daily Routine!) */}
                {!activeExam.isGeneralRoutine && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Your Target Score (Max {activeExam.maxScore} {activeExam.scoreUnit})
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={activeExam.maxScore}
                        value={targetScore}
                        onChange={(e) => setTargetScore(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {activeExam.supportsRankGoal ? 'Target Rank / College Goal' : 'Personal Goal'}
                      </label>
                      <input
                        type="text"
                        value={targetRankOrGoal}
                        onChange={(e) => setTargetRankOrGoal(e.target.value)}
                        placeholder={activeExam.supportsRankGoal ? 'e.g., Top 1% / IIT / AIIMS / NDA Merit' : 'e.g., 92%+ Distinction'}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Current Preparation Level</label>
                      <select
                        value={prepLevel}
                        onChange={(e) => setPrepLevel(e.target.value as StudyIqPreparationLevel)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="Beginner">Beginner (Starting syllabus)</option>
                        <option value="Intermediate">Intermediate (Half syllabus done)</option>
                        <option value="Advanced">Advanced (Revision &amp; Mocks)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Last Mock Test Score (Optional)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={activeExam.maxScore}
                        value={lastMockScore}
                        onChange={(e) => setLastMockScore(e.target.value)}
                        placeholder={`0 – ${activeExam.maxScore}`}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Preparation Mode</label>
                      <select
                        value={studyMode}
                        onChange={(e) => setStudyMode(e.target.value as StudyIqStudyMode)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="Coaching + Self-Study">Coaching + Self-Study</option>
                        <option value="Self-Study Only">Self-Study Only</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Backlog Chapters (Optional, comma-separated)
                      </label>
                      <input
                        type="text"
                        value={backlogText}
                        onChange={(e) => setBacklogText(e.target.value)}
                        placeholder="e.g., Rotational Motion, Thermodynamics, Organic GOC"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* NDA Separate Physical Fitness & SSB Track Controls */}
                {activeExam.hasPhysicalSsbTrack && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
                    <div>
                      <label className="block text-xs font-bold text-orange-950 mb-1">
                        Separate Daily Physical Fitness Track ({ndaPhysMin} mins)
                      </label>
                      <input
                        type="range"
                        min={25}
                        max={90}
                        step={5}
                        value={ndaPhysMin}
                        onChange={(e) => setNdaPhysMin(Number(e.target.value))}
                        className="w-full accent-orange-700"
                      />
                      <p className="text-[11px] text-orange-900/80">
                        Running, push-ups, chin-ups &amp; mobility — tracked separately from written study hours.
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-purple-950 mb-1">
                        Separate Daily SSB &amp; OLQ Track ({ndaSsbMin} mins)
                      </label>
                      <input
                        type="range"
                        min={15}
                        max={60}
                        step={5}
                        value={ndaSsbMin}
                        onChange={(e) => setNdaSsbMin(Number(e.target.value))}
                        className="w-full accent-purple-700"
                      />
                      <p className="text-[11px] text-purple-900/80">
                        OIR, PPDT, WAT, TAT, SRT &amp; Lecturette schedule without eating into Maths/GAT hours.
                      </p>
                    </div>
                  </div>
                )}

                {/* Weak vs Strong Subjects */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                    <p className="text-xs font-bold text-rose-800">
                      {activeExam.isGeneralRoutine ? 'Subjects Needing Extra Attention' : 'Weak Subjects (Get Peak Energy Slots)'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeExam.subjects.map((sub) => {
                        const active = weakSubjects.includes(sub.name);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => toggleSubjectChoice(sub.name, 'weak')}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                              active
                                ? 'bg-rose-600 border-rose-600 text-white'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-rose-50'
                            }`}
                          >
                            {sub.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                    <p className="text-xs font-bold text-emerald-800">Strong / Confident Subjects</p>
                    <div className="flex flex-wrap gap-2">
                      {activeExam.subjects.map((sub) => {
                        const active = strongSubjects.includes(sub.name);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => toggleSubjectChoice(sub.name, 'strong')}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                              active
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-emerald-50'
                            }`}
                          >
                            {sub.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Protected School, Sleep & Revision Settings */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                  <div>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-1.5">
                      <input
                        type="checkbox"
                        checked={hasSchoolOrCoaching}
                        onChange={(e) => setHasSchoolOrCoaching(e.target.checked)}
                      />
                      School / Coaching Block
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        disabled={!hasSchoolOrCoaching}
                        value={schoolStart}
                        onChange={(e) => setSchoolStart(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs disabled:opacity-50"
                      />
                      <span className="text-xs text-slate-400">to</span>
                      <input
                        type="time"
                        disabled={!hasSchoolOrCoaching}
                        value={schoolEnd}
                        onChange={(e) => setSchoolEnd(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs disabled:opacity-50"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Protected Sleep Window</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        value={sleepStart}
                        onChange={(e) => setSleepStart(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                      />
                      <span className="text-xs text-slate-400">to</span>
                      <input
                        type="time"
                        value={sleepEnd}
                        onChange={(e) => setSleepEnd(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Weekly Rest Day</label>
                    <select
                      value={weeklyHoliday}
                      onChange={(e) => setWeeklyHoliday(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      <option value="Sunday">Sunday</option>
                      <option value="Saturday">Saturday</option>
                      <option value="None">Light Review Every Day</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Peak Slot</label>
                    <select
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value as StudyIqStudentInput['preferredStudySlot'])}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      <option value="Balanced">Balanced</option>
                      <option value="Early Morning">Early Morning</option>
                      <option value="Afternoon">Afternoon</option>
                      <option value="Evening">Evening</option>
                      <option value="Late Night">Late Night</option>
                    </select>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-amber-950 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={use1471530}
                        onChange={(e) => setUse1471530(e.target.checked)}
                      />
                      1-4-7-15-30 Revision
                    </label>
                    <p className="text-[10px] text-amber-900/80 mt-0.5">Spaced memory cycles</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500">
                    Instant free preview · No forced registration · Realistic anti-burnout pacing
                  </p>
                  <button
                    type="submit"
                    disabled={generating}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#142B46] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#1E3D63] shadow-md transition-all disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4 text-[#D6B66D]" />
                    {generating ? 'Generating Your AI Study Plan...' : 'Generate My Free AI Study Plan'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}

            {/* Instant Preview Output */}
            {previewPlan && renderPlanViewer(previewPlan, true)}

            {/* Free vs Pro Feature Comparison (Admin-Configurable — Zero Hardcoded Prices!) */}
            {config && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 print:hidden">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#142B46]">
                      Free Plan vs StudyIQ Pro
                    </h3>
                    <p className="text-xs text-slate-500">{config.premiumOfferSubtext}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEnqIntent('Premium Upgrade Enquiry');
                      setEnquiryModalOpen(true);
                    }}
                    className="rounded-lg bg-[#D6B66D] px-4 py-2 text-xs font-extrabold text-[#142B46] hover:bg-[#E5C87E]"
                  >
                    Enquire About StudyIQ Pro
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                    <p className="text-sm font-extrabold text-slate-900">Free Student Tier</p>
                    <ul className="text-xs text-slate-600 space-y-1.5">
                      <li>• Full 4-level AI study plan preview &amp; print/download</li>
                      <li>• Save up to {config.freeTierLimits.maxSavedPlans} active study plan</li>
                      <li>• Daily task tracker &amp; gentle missed-task redistribution</li>
                      <li>• Up to {config.freeTierLimits.maxAdaptiveReplansPerMonth} adaptive AI replans / month</li>
                      <li>• Parent Dashboard: {config.freeTierLimits.parentDashboardEnabled ? 'Included' : 'Pro Upgrade'}</li>
                    </ul>
                  </div>
                  <div className="rounded-xl border-2 border-[#D6B66D] bg-amber-50/40 p-4 space-y-2">
                    <p className="text-sm font-extrabold text-[#142B46]">{config.premiumOfferLabel}</p>
                    <ul className="text-xs text-slate-700 space-y-1.5">
                      <li>• Up to {config.premiumTierLimits.maxSavedPlans} parallel examination study plans</li>
                      <li>
                        • Adaptive AI Replanning:{' '}
                        {config.premiumTierLimits.maxAdaptiveReplansPerMonth < 0
                          ? 'Unlimited'
                          : `${config.premiumTierLimits.maxAdaptiveReplansPerMonth}/month`}
                      </li>
                      <li>• Permission-Based Parent Progress Dashboard &amp; AI Parent Guidance</li>
                      <li>• Advanced Mock-Test Accuracy, Speed &amp; Weak-Topic Analytics</li>
                      <li>• Custom Reminders &amp; Counsellor Progress Reviews</li>
                    </ul>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* ======================== VIEW 2: PERSONAL STUDENT STUDYIQ DASHBOARD ======================== */}
        {viewMode === 'dashboard' && (
          <div className="space-y-6">
            {!account ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
                <h2 className="font-display text-xl font-bold text-[#142B46]">Sign In to Your StudyIQ Dashboard</h2>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Generate your free plan first or sign in with your standalone StudyIQ account to track daily tasks, log mock tests, and activate adaptive replanning.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setViewMode('planner')}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                  >
                    Create Free Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('login')}
                    className="rounded-lg bg-[#142B46] px-4 py-2 text-xs font-bold text-white"
                  >
                    Student Sign In
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Account Header Bar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-xl font-extrabold text-[#142B46]">
                        {account.name}’s StudyIQ Workspace
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          account.tier === 'premium'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {account.tier === 'premium' ? 'StudyIQ Pro' : 'Free Tier'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {account.classOrStage} · {account.email} · Isolated Standalone StudyIQ Account
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {savedPlans.length > 1 && (
                      <select
                        value={activePlanId || ''}
                        onChange={(e) => setActivePlanId(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                      >
                        {savedPlans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.examName} ({p.examYear})
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewMode('planner')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      New Plan
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOutStudyIq}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>

                {activeDashboardPlan ? (
                  <>
                    {/* Dashboard Summary Metrics */}
                    {(() => {
                      const totalT = activeDashboardPlan.tasks.length || 1;
                      const compT = activeDashboardPlan.tasks.filter((t) => t.status === 'Completed').length;
                      const partT = activeDashboardPlan.tasks.filter((t) => t.status === 'Partially Completed').length;
                      const pct = Math.round(((compT + partT * 0.5) / totalT) * 100);
                      return (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-[11px] font-bold text-slate-500 uppercase">Syllabus / Task Progress</p>
                            <p className="text-2xl font-extrabold text-[#142B46] mt-1">{pct}%</p>
                            <p className="text-[11px] text-slate-500">{compT} completed · {partT} partial</p>
                          </div>
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-[11px] font-bold text-slate-500 uppercase">Target Achievement Gap</p>
                            <p className="text-2xl font-extrabold text-[#142B46] mt-1">
                              {activeDashboardPlan.targetAchievement.currentBaseline} → {activeDashboardPlan.targetAchievement.studentDefinedTarget}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {activeDashboardPlan.targetAchievement.remainingDays} days remaining
                            </p>
                          </div>
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-[11px] font-bold text-slate-500 uppercase">Mocks Logged</p>
                            <p className="text-2xl font-extrabold text-[#142B46] mt-1">
                              {activeDashboardPlan.mockAttempts.length}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {activeDashboardPlan.mockAttempts.length > 0
                                ? `Latest: ${activeDashboardPlan.mockAttempts[activeDashboardPlan.mockAttempts.length - 1].score}/${activeDashboardPlan.targetAchievement.maxScore}`
                                : 'Log your first mock below'}
                            </p>
                          </div>
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-[11px] font-bold text-slate-500 uppercase">Adaptive AI Replans</p>
                            <p className="text-2xl font-extrabold text-[#142B46] mt-1">
                              {entitlement?.remainingReplans ?? '—'}
                            </p>
                            <button
                              type="button"
                              disabled={dashBusy}
                              onClick={() => void handleManualAdaptiveReplan()}
                              className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-blue-800 hover:underline"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Run Adaptive Replan Now
                            </button>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Main Interactive Dashboard Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Left 7 cols: Today's Study Tasks + Revision + Backlog */}
                      <div className="lg:col-span-7 space-y-6">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="font-display text-base font-bold text-[#142B46]">
                              Today’s Study Tasks (Auto-Adaptive)
                            </h3>
                            <span className="text-[11px] text-slate-500">
                              Marking Missed redistributes gently without overload
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {activeDashboardPlan.tasks.map((t) => (
                              <div
                                key={t.id}
                                className="rounded-xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                              >
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                      {t.blockType}
                                    </span>
                                    <span className="text-[10px] font-mono text-slate-500">{t.date} · {t.durationMinutes}m</span>
                                    {t.rescheduledFromDate && (
                                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                        Gentle Catch-Up
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs font-bold text-slate-900 mt-1">{t.title}</p>
                                </div>
                                <div className="flex flex-wrap gap-1 shrink-0">
                                  {(['Completed', 'Partially Completed', 'Missed'] as StudyIqTaskStatus[]).map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      disabled={dashBusy}
                                      onClick={() => void handleTaskStatusChange(activeDashboardPlan.id, t.id, st)}
                                      className={`rounded-md px-2 py-1 text-[10px] font-bold border transition-colors ${
                                        t.status === st
                                          ? st === 'Completed'
                                            ? 'bg-emerald-600 border-emerald-600 text-white'
                                            : st === 'Partially Completed'
                                              ? 'bg-amber-500 border-amber-500 text-white'
                                              : 'bg-rose-600 border-rose-600 text-white'
                                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                      }`}
                                    >
                                      {st === 'Partially Completed' ? 'Partial' : st}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Interactive 1-4-7-15-30 Revision Tracker */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                          <h3 className="font-display text-base font-bold text-[#142B46]">
                            1-4-7-15-30 Spaced Revision Tracker
                          </h3>
                          <div className="space-y-2">
                            {activeDashboardPlan.revisionSchedule.slice(0, 6).map((rev) => (
                              <div key={rev.id} className="rounded-xl border border-slate-200/80 p-3 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="text-xs font-bold text-slate-900">{rev.chapter}</p>
                                  <p className="text-[10px] text-slate-500">{rev.subject}</p>
                                </div>
                                <div className="flex gap-1.5">
                                  {[1, 4, 7, 15, 30].map((step) => {
                                    const done = rev.completedSteps.includes(step);
                                    return (
                                      <button
                                        key={step}
                                        type="button"
                                        onClick={() => void handleToggleRevisionStep(activeDashboardPlan.id, rev.id, step)}
                                        className={`rounded-md px-2 py-1 text-[10px] font-bold border ${
                                          done
                                            ? 'bg-emerald-600 border-emerald-600 text-white'
                                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-emerald-50'
                                        }`}
                                      >
                                        D{step}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Backlog Clearance Tracker */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                          <h3 className="font-display text-base font-bold text-[#142B46]">Backlog Clearance Tracker</h3>
                          <div className="flex flex-wrap gap-2">
                            <input
                              type="text"
                              value={newBacklogSubject}
                              onChange={(e) => setNewBacklogSubject(e.target.value)}
                              placeholder="Subject (e.g., Physics)"
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs flex-1 min-w-[120px]"
                            />
                            <input
                              type="text"
                              value={newBacklogChapter}
                              onChange={(e) => setNewBacklogChapter(e.target.value)}
                              placeholder="Backlog chapter name"
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs flex-[2] min-w-[180px]"
                            />
                            <button
                              type="button"
                              disabled={dashBusy || !newBacklogChapter.trim()}
                              onClick={() =>
                                void handleBacklogAction(activeDashboardPlan.id, {
                                  action: 'add',
                                  subject: newBacklogSubject || activeDashboardPlan.subjectStrategies[0]?.subject,
                                  chapter: newBacklogChapter,
                                })
                              }
                              className="rounded-lg bg-[#142B46] px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                            >
                              Add Backlog
                            </button>
                          </div>
                          {activeDashboardPlan.backlogItems.length === 0 ? (
                            <p className="text-xs text-slate-500">Zero pending backlog chapters — great momentum!</p>
                          ) : (
                            <div className="space-y-2">
                              {activeDashboardPlan.backlogItems.map((bk) => (
                                <div key={bk.id} className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between gap-2 text-xs">
                                  <div>
                                    <p className="font-bold text-slate-900">{bk.chapter}</p>
                                    <p className="text-[10px] text-slate-500">{bk.subject} · Target {bk.targetClearanceDate}</p>
                                  </div>
                                  <select
                                    value={bk.status}
                                    onChange={(e) =>
                                      void handleBacklogAction(activeDashboardPlan.id, {
                                        backlogId: bk.id,
                                        status: e.target.value,
                                      })
                                    }
                                    className="rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold"
                                  >
                                    <option value="Queued">Queued</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Cleared">Cleared</option>
                                  </select>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right 5 cols: Mock Test Logger + Adaptive History + AI Recommendations + Parent Access */}
                      <div className="lg:col-span-5 space-y-6">
                        {/* Log Mock Test */}
                        <form onSubmit={handleLogMockTest} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                          <h3 className="font-display text-base font-bold text-[#142B46]">
                            Log Mock Test &amp; Trigger Adaptive AI
                          </h3>
                          <div className="grid grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={mockName}
                              onChange={(e) => setMockName(e.target.value)}
                              placeholder="Test name (e.g., Full Mock 1)"
                              className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                            />
                            <div>
                              <label className="text-[11px] font-bold text-slate-600">
                                Score (/{activeDashboardPlan.targetAchievement.maxScore})
                              </label>
                              <input
                                type="number"
                                required
                                min={0}
                                max={activeDashboardPlan.targetAchievement.maxScore}
                                value={mockScore}
                                onChange={(e) => setMockScore(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs mt-0.5"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-slate-600">Accuracy %</label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={mockAccuracy}
                                onChange={(e) => setMockAccuracy(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs mt-0.5"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-slate-600">Speed / Attempt %</label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={mockSpeed}
                                onChange={(e) => setMockSpeed(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs mt-0.5"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold text-slate-600">Weak Topics</label>
                              <input
                                type="text"
                                value={mockWeakTopics}
                                onChange={(e) => setMockWeakTopics(e.target.value)}
                                placeholder="Optics, Integrals"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs mt-0.5"
                              />
                            </div>
                          </div>
                          <button
                            type="submit"
                            disabled={dashBusy}
                            className="w-full rounded-lg bg-[#142B46] py-2 text-xs font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
                          >
                            Save Mock &amp; Auto-Adapt Study Plan
                          </button>

                          {activeDashboardPlan.mockAttempts.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 space-y-1.5">
                              {activeDashboardPlan.mockAttempts.slice(-4).reverse().map((mk) => (
                                <div key={mk.id} className="rounded-lg bg-slate-50 p-2 text-[11px] flex items-center justify-between">
                                  <div>
                                    <p className="font-bold text-slate-900">{mk.testName}</p>
                                    <p className="text-slate-500">Acc {mk.accuracyPct}% · Speed {mk.speedPct}%</p>
                                  </div>
                                  <span className="font-mono font-extrabold text-[#142B46]">
                                    {mk.score}/{mk.maxScore}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </form>

                        {/* Adaptive AI Replanning Feed */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                          <h3 className="font-display text-base font-bold text-[#142B46] flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-600" />
                            Adaptive AI Recommendations &amp; Log
                          </h3>
                          <ul className="space-y-1.5 text-xs text-slate-700">
                            {activeDashboardPlan.aiRecommendations.map((rec, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                          {activeDashboardPlan.adaptiveHistory.length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-slate-100">
                              {activeDashboardPlan.adaptiveHistory.slice(0, 3).map((adj) => (
                                <div key={adj.id} className="rounded-xl bg-blue-50/70 border border-blue-200 p-3 text-[11px] space-y-1">
                                  <p className="font-bold text-blue-950">{adj.headline}</p>
                                  {adj.actionsTaken.map((act, i) => (
                                    <p key={i} className="text-slate-700">• {act}</p>
                                  ))}
                                  <p className="text-[10px] text-emerald-800 font-semibold">{adj.dailyLoadGuardNote}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Permission-Based Parent Dashboard Sharing */}
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="font-display text-base font-bold text-emerald-950 flex items-center gap-2">
                              <Users className="h-4 w-4 text-emerald-700" />
                              Permission-Based Parent Dashboard
                            </h3>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-900 border border-emerald-200">
                              {activeDashboardPlan.parentAccessEnabled ? 'ACTIVE' : 'OFF'}
                            </span>
                          </div>
                          <p className="text-xs text-emerald-950/80">
                            Only parents with your explicit permission and unique share code can view your study routine, task completion, mock progress &amp; supportive parent guidance.
                          </p>
                          <div className="rounded-lg bg-white border border-emerald-200 p-3 flex items-center justify-between">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-slate-500">Parent Share Code</p>
                              <p className="font-mono text-sm font-extrabold text-[#142B46]">
                                {activeDashboardPlan.parentShareCode}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={dashBusy}
                              onClick={() =>
                                void handleToggleParentAccess(
                                  activeDashboardPlan,
                                  !activeDashboardPlan.parentAccessEnabled,
                                )
                              }
                              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                                activeDashboardPlan.parentAccessEnabled
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-emerald-700 text-white'
                              }`}
                            >
                              {activeDashboardPlan.parentAccessEnabled ? 'Revoke Access' : 'Enable Parent View'}
                            </button>
                          </div>
                          {activeDashboardPlan.parentAccessEnabled && (
                            <button
                              type="button"
                              onClick={() => {
                                setParentCodeInput(activeDashboardPlan.parentShareCode);
                                setViewMode('parent');
                                onNavigatePath(`/study-planner/parent/${encodeURIComponent(activeDashboardPlan.parentShareCode)}`);
                                void fetchParentReport(activeDashboardPlan.parentShareCode);
                              }}
                              className="w-full rounded-lg border border-emerald-300 bg-white py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                            >
                              Open Parent Progress Report Now →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Full 4-Level Plan Viewer inside Dashboard */}
                    {renderPlanViewer(activeDashboardPlan, false)}
                  </>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                    <p className="text-sm text-slate-600">No saved study plans yet. Generate your first plan now!</p>
                    <button
                      type="button"
                      onClick={() => setViewMode('planner')}
                      className="mt-3 rounded-lg bg-[#142B46] px-4 py-2 text-xs font-bold text-white"
                    >
                      Build Study Plan
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ======================== VIEW 3: PERMISSION-BASED PARENT PROGRESS DASHBOARD ======================== */}
        {viewMode === 'parent' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#142B46]">
                    StudyIQ Parent Progress View
                  </h2>
                  <p className="text-xs text-slate-600">
                    Permission-gated view of your child’s study routine, task consistency, mock progress, and constructive parent guidance.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                  <Lock className="h-3.5 w-3.5" />
                  Consent-Protected Access
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void fetchParentReport(parentCodeInput);
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={parentCodeInput}
                  onChange={(e) => setParentCodeInput(e.target.value)}
                  placeholder="Enter Student Parent Share Code (e.g., SIQ-XXXX-YYYY)"
                  className="flex-1 min-w-[240px] rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm uppercase"
                />
                <button
                  type="submit"
                  disabled={parentLoading || !parentCodeInput.trim()}
                  className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {parentLoading ? 'Loading Report...' : 'View Student Progress'}
                </button>
              </form>

              {parentError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900">
                  {parentError}
                </div>
              )}
            </div>

            {parentReport && (
              <div className="space-y-6">
                <div className="rounded-2xl bg-[#142B46] text-white p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <p className="text-xs text-[#F3D892] font-bold uppercase">{parentReport.examName} ({parentReport.examYear})</p>
                    <h3 className="font-display text-2xl font-extrabold mt-1">{parentReport.studentName}</h3>
                    <p className="text-xs text-slate-300 mt-1">
                      {parentReport.classOrStage} · {parentReport.dailyStudyHours} hrs/day planned · {parentReport.targetSummary.remainingDays} days to target
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <p className="text-[11px] text-slate-300">Weekly Completion</p>
                    <p className="text-2xl font-extrabold text-emerald-300 mt-1">{parentReport.weeklyCompletionPct}%</p>
                    <p className="text-[10px] text-slate-300">
                      {parentReport.tasksSummary.completed} done · {parentReport.tasksSummary.partiallyCompleted} partial · {parentReport.tasksSummary.missed} missed
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <p className="text-[11px] text-slate-300">Baseline → Student Target</p>
                    <p className="text-2xl font-extrabold text-[#F3D892] mt-1 font-mono">
                      {parentReport.targetSummary.currentBaseline} → {parentReport.targetSummary.studentDefinedTarget}
                    </p>
                    <p className="text-[10px] text-slate-300">Out of {parentReport.targetSummary.maxScore} {parentReport.targetSummary.scoreUnit}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
                    <h4 className="font-display text-base font-bold text-emerald-950">
                      AI-Generated Parent Support Guidance
                    </h4>
                    <ul className="space-y-2 text-xs text-emerald-950">
                      {parentReport.parentGuidance.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <HeartHandshake className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                    <h4 className="font-display text-base font-bold text-[#142B46]">
                      Recent Mock Tests &amp; Upcoming Milestones
                    </h4>
                    {parentReport.recentMockTests.length === 0 ? (
                      <p className="text-xs text-slate-500">No mock test attempts logged yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {parentReport.recentMockTests.map((mk) => (
                          <div key={mk.id} className="rounded-lg bg-slate-50 p-2.5 flex items-center justify-between text-xs">
                            <span><strong>{mk.testName}</strong> ({mk.date})</span>
                            <span className="font-mono font-bold text-[#142B46]">
                              {mk.score}/{mk.maxScore} · Acc {mk.accuracyPct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      {parentReport.upcomingMilestones.slice(0, 3).map((m) => (
                        <div key={m.label} className="flex items-center justify-between text-xs">
                          <span className="text-slate-700">{m.label} ({m.targetDate})</span>
                          <span className="font-mono font-bold text-blue-900">Est. {m.estimatedScore}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-3 text-[11px] text-slate-600">
                  {parentReport.targetSummary.governanceDisclaimer}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ======================== MODAL: SAVE & REGISTER / STUDENT SIGN IN ======================== */}
      {authModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#142B46]">
                  {authModalMode === 'register' ? 'Save Your Study Plan (Free)' : 'StudyIQ Student Sign In'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Standalone StudyIQ account — kept strictly separate from school ERP portals.
                </p>
              </div>
              <button type="button" onClick={() => setAuthModalMode(null)} className="text-slate-500 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthModalMode('register')}
                className={`flex-1 rounded-md py-1.5 ${authModalMode === 'register' ? 'bg-white text-[#142B46] shadow-xs' : 'text-slate-600'}`}
              >
                Create Free Account &amp; Save
              </button>
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className={`flex-1 rounded-md py-1.5 ${authModalMode === 'login' ? 'bg-white text-[#142B46] shadow-xs' : 'text-slate-600'}`}
              >
                Existing Student Sign In
              </button>
            </div>

            {authModalMode === 'register' ? (
              <form onSubmit={handleRegisterAndSave} className="space-y-3">
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Student Full Name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder="Phone (10 digits)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Password (min 6 chars)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={authCity}
                    onChange={(e) => setAuthCity(e.target.value)}
                    placeholder="City / District"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2 text-xs">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isUnder18}
                      onChange={(e) => setIsUnder18(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>Student is under 18 years old</span>
                  </label>
                  {isUnder18 && (
                    <>
                      <input
                        type="text"
                        value={parentContact}
                        onChange={(e) => setParentContact(e.target.value)}
                        placeholder="Parent / Guardian Phone or Email (Optional)"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <label className="flex items-start gap-2 cursor-pointer font-semibold text-emerald-900">
                        <input
                          type="checkbox"
                          required
                          checked={parentConsentConfirmed}
                          onChange={(e) => setParentConsentConfirmed(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>I confirm my parent / guardian is aware of and consents to creating this StudyIQ account.</span>
                      </label>
                    </>
                  )}
                  <label className="flex items-start gap-2 cursor-pointer font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      required
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>I agree to Rai Plus privacy practices and optional StudyIQ academic guidance updates.</span>
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-xl bg-[#142B46] py-2.5 text-sm font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
                >
                  {authBusy ? 'Saving Plan...' : 'Save Plan & Open Dashboard'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleStudentLogin} className="space-y-3">
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="StudyIQ Email"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-xl bg-[#142B46] py-2.5 text-sm font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
                >
                  {authBusy ? 'Signing In...' : 'Sign In to StudyIQ'}
                </button>
                <p className="text-[11px] text-center text-slate-500">
                  Looking for School ERP / Principal / Teacher Portal?{' '}
                  <button type="button" onClick={() => { setAuthModalMode(null); onOpenErpLogin(); }} className="font-bold text-blue-800 underline">
                    Open School ERP Login
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ======================== MODAL: COUNSELLING / PRO ENQUIRY ======================== */}
      {enquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-extrabold text-[#142B46]">
                {enqIntent === 'Premium Upgrade Enquiry' ? 'StudyIQ Pro Enquiry' : 'Academic Counselling Request'}
              </h3>
              <button type="button" onClick={() => setEnquiryModalOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmitEnquiry} className="space-y-3">
              <input
                type="text"
                required
                value={enqName || studentName}
                onChange={(e) => setEnqName(e.target.value)}
                placeholder="Student or Parent Name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  required
                  value={enqPhone}
                  onChange={(e) => setEnqPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  value={enqEmail}
                  onChange={(e) => setEnqEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={enqCity}
                onChange={(e) => setEnqCity(e.target.value)}
                placeholder="City / State"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={enqNotes}
                onChange={(e) => setEnqNotes(e.target.value)}
                placeholder="Tell us about your target exam, study challenges, or mentorship questions..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                <input type="checkbox" required checked={enqConsent} onChange={(e) => setEnqConsent(e.target.checked)} className="mt-0.5" />
                <span>I consent to Rai Plus contacting me regarding StudyIQ guidance (deduplicated &amp; privacy-protected).</span>
              </label>
              <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                <input type="checkbox" checked={enqParentConsent} onChange={(e) => setEnqParentConsent(e.target.checked)} className="mt-0.5" />
                <span>Parent / guardian awareness confirmed (if student is under 18).</span>
              </label>
              <button
                type="submit"
                disabled={enqBusy}
                className="w-full rounded-xl bg-[#142B46] py-2.5 text-sm font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
              >
                {enqBusy ? 'Submitting...' : 'Submit Consented Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
