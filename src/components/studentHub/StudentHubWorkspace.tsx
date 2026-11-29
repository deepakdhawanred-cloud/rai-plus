import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Download,
  GraduationCap,
  HeartHandshake,
  Lock,
  LogOut,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import type { UserAccount } from '../../types';
import type {
  BrainGameAttempt,
  BrainGameId,
  BrainGameSpec,
  CounsellingAppointment,
  GuardianRelationship,
  HabitProgramme,
  HubNotificationRecord,
  HubPaymentTransaction,
  HubSubscription,
  IndividualProfile,
  ServiceCatalogItem,
  StressCheckInRecord,
  StudentAchievementState,
  StudentGoalRecord,
  StudentObjectiveId,
  UnifiedPersonalGrowthReport,
} from '../../types/counsellingAndHub';
import type { StudyIqExamConfig, StudyIqGeneratedPlan } from '../../types/studyIq';
import type {
  PaymentOrderRecord,
  PublicCheckoutMerchantInfo,
} from '../../types/paymentConfig';
import type { IndividualAccessEvaluation } from '../../utils/trialAccessEngine';
import { calculateAgeFromDob, calculateCheckoutPricing } from '../../utils/studentHubEngine';
import { apiRequest } from '../../utils/api';
import { RAI_PLUS_LOGO_URL } from '../../utils/transportEngine';
import { BrainGamesArcade } from './BrainGamesArcade';
import { RaiPlusPaymentCard } from '../payments/RaiPlusPaymentCard';
import { StudentStaticUpiPaymentPanel } from '../payments/StudentStaticUpiPaymentPanel';
import { LearningPortalModule } from '../modules/LearningPortalModule';

interface StudentHubWorkspaceProps {
  initialSection?: string | null;
  currentUser?: UserAccount | null;
  token?: string | null;
  onNavigatePath: (path: string) => void;
  onBackHome: () => void;
  onOpenLogin: () => void;
  onLogout?: () => void;
  onAuthSuccess?: (payload: { token: string; user: UserAccount; activeSchoolId: string | null }) => void;
}

type HubDashTab =
  | 'profile'
  | 'goals'
  | 'today'
  | 'learning_hub'
  | 'games'
  | 'study_planner'
  | 'tests'
  | 'performance'
  | 'achievements'
  | 'counselling'
  | 'reports'
  | 'subscription';

interface HubMePayload {
  user: UserAccount;
  profile: IndividualProfile;
  guardian: GuardianRelationship | null;
  ageBand: 'Under 12' | '12–15' | '16–18' | '18+';
  subscriptions: HubSubscription[];
  activeEntitlements: string[];
  accessState?: IndividualAccessEvaluation | null;
  platformOrders?: PaymentOrderRecord[];
  notifications?: HubNotificationRecord[];
  receipts: HubPaymentTransaction[];
  catalogServices: ServiceCatalogItem[];
  brainGames: BrainGameSpec[];
  goals: StudentGoalRecord[];
  gameAttempts: BrainGameAttempt[];
  achievements: StudentAchievementState;
  appointments: CounsellingAppointment[];
  sharedActionPlans: Array<{
    id: string;
    counsellorName: string;
    sessionDate: string;
    actionPlan: string;
    followUpExercises: string[];
  }>;
  habitProgrammes: HabitProgramme[];
  stressCheckIns: StressCheckInRecord[];
  studyPlans: StudyIqGeneratedPlan[];
  studyExams: StudyIqExamConfig[];
  growthReport: UnifiedPersonalGrowthReport | null;
}

const OBJECTIVES_LIST: Array<{ id: StudentObjectiveId; label: string }> = [
  { id: 'memory_concentration', label: 'Improve Memory & Concentration' },
  { id: 'study_habits', label: 'Develop Better Study Habits' },
  { id: 'jee', label: 'Prepare for JEE' },
  { id: 'neet', label: 'Prepare for NEET' },
  { id: 'nda', label: 'Prepare for NDA' },
  { id: 'ssb', label: 'Prepare for SSB' },
  { id: 'other_exam', label: 'CUET / Sainik / Other Exam' },
  { id: 'personality_life_skills', label: 'Personality & Life Skills' },
];

export const StudentHubWorkspace: React.FC<StudentHubWorkspaceProps> = ({
  initialSection,
  currentUser,
  token,
  onNavigatePath,
  onBackHome,
  onOpenLogin,
  onLogout,
  onAuthSuccess,
}) => {
  const [publicServices, setPublicServices] = useState<ServiceCatalogItem[]>([]);
  const [publicGames, setPublicGames] = useState<BrainGameSpec[]>([]);
  const [publicCoupons, setPublicCoupons] = useState<Array<{ code: string; discountPct: number; maxDiscountInr: number }>>([]);
  const [platformMerchant, setPlatformMerchant] = useState<PublicCheckoutMerchantInfo | null>(null);
  const [hubData, setHubData] = useState<HubMePayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Public view vs 5-Step Registration Wizard
  const [publicView, setPublicView] = useState<'landing' | 'register' | 'games'>(() =>
    initialSection === 'register' ? 'register' : initialSection === 'games' ? 'games' : 'landing',
  );
  const [regStep, setRegStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // 5-Step Registration State
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('2010-06-15');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Haryana');
  const [classLevel, setClassLevel] = useState('Class 11');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState<'Father' | 'Mother' | 'Legal Guardian'>('Father');
  const [guardianMobile, setGuardianMobile] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [growthConsent, setGrowthConsent] = useState(true);

  const [objectives, setObjectives] = useState<StudentObjectiveId[]>(['memory_concentration', 'study_habits']);
  const [strengthsText, setStrengthsText] = useState('Mathematics, Curiosity');
  const [weaknessesText, setWeaknessesText] = useState('Time management, Revision consistency');
  const [learningPref, setLearningPref] = useState<'Visual' | 'Auditory' | 'Practice-First' | 'Reading/Notes'>('Visual');
  const [dailyHours, setDailyHours] = useState(3.5);
  const [targetExamSlug, setTargetExamSlug] = useState('jee');
  const [personalGoalText, setPersonalGoalText] = useState('Build consistent study routine & sharpen focus');

  const [selectedServiceId, setSelectedServiceId] = useState('svc-brain-basic');
  const [billingPref, setBillingPref] = useState<'Monthly' | 'Annual'>('Monthly');
  const [couponCode, setCouponCode] = useState('');
  const [paymentMode] = useState<'UPI'>('UPI');
  const [useFreeTrial, setUseFreeTrial] = useState(true);
  const [regUtrNumber, setRegUtrNumber] = useState('');
  const [regUtrNote, setRegUtrNote] = useState('');
  const [pendingVerificationResult, setPendingVerificationResult] = useState<{
    orderRef: string;
    amountInr: number;
    utrNumber?: string;
    email: string;
    serviceName: string;
    policy: string[];
  } | null>(null);

  // Authenticated 11-Section Dashboard State
  const [dashTab, setDashTab] = useState<HubDashTab>('today');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState<StudentGoalRecord['category']>('Exam');
  const [newGoalDate, setNewGoalDate] = useState('2027-02-01');
  const [studyExamSlug, setStudyExamSlug] = useState('jee');
  const [studyHoursInput, setStudyHoursInput] = useState(4);
  const [checkoutCoupon, setCheckoutCoupon] = useState('');
  const [latestReceipt, setLatestReceipt] = useState<HubPaymentTransaction | null>(null);

  const ageYears = useMemo(() => calculateAgeFromDob(dob), [dob]);
  const isMinorReg = ageYears < 18;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Rai Plus Student Hub — Independent Learning, Brain Games & Study Planner';
    return () => {
      document.title = prevTitle || 'Rai Plus — Education Intelligence Platform';
    };
  }, []);

  useEffect(() => {
    if (initialSection === 'register') setPublicView('register');
    else if (initialSection === 'games') setPublicView('games');
  }, [initialSection]);

  useEffect(() => {
    void apiRequest<{
      services: ServiceCatalogItem[];
      games: BrainGameSpec[];
      couponsHint: Array<{ code: string; discountPct: number; maxDiscountInr: number }>;
    }>('/api/public/counselling-hub/catalog')
      .then((res) => {
        setPublicServices((res.services || []).filter((s) => s.vertical !== 'Personal Counselling'));
        setPublicGames(res.games || []);
        setPublicCoupons(res.couponsHint || []);
      })
      .catch(() => {});
    void apiRequest<{ merchant: PublicCheckoutMerchantInfo }>('/api/public/payments/platform-checkout-info')
      .then((res) => setPlatformMerchant(res.merchant))
      .catch(() => {});
  }, []);

  const loadHubMe = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const res = await apiRequest<HubMePayload>('/api/hub/me', {}, token || undefined);
      setHubData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Student Hub workspace.');
    } finally {
      setLoading(false);
    }
  }, [currentUser, token]);

  useEffect(() => {
    if (currentUser) {
      void loadHubMe();
    }
  }, [currentUser, loadHubMe]);

  const selectedServiceObj = useMemo(
    () => publicServices.find((s) => s.id === selectedServiceId) || publicServices[0] || null,
    [publicServices, selectedServiceId],
  );

  const previewPricing = useMemo(() => {
    if (!selectedServiceObj) return null;
    return calculateCheckoutPricing({
      service: selectedServiceObj,
      billingCycle: billingPref,
      couponCode,
      coupons: publicCoupons.map((c) => ({
        ...c,
        applicableVerticals: ['Student Hub', 'Bundle', 'Personal Counselling'],
        validUntil: '2027-03-31',
        active: true,
      })),
    });
  }, [selectedServiceObj, billingPref, couponCode, publicCoupons]);

  async function handleCompleteRegistration(e: React.FormEvent) {
    e.preventDefault();
    if (regStep < 5) {
      setRegStep((s) => Math.min(5, s + 1) as 1 | 2 | 3 | 4 | 5);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        pendingVerification?: boolean;
        token: string | null;
        user: UserAccount | null;
        activeSchoolId: string | null;
        receipt: HubPaymentTransaction;
        order?: { orderRef: string; amountInr: number; manualClaim?: { utrNumber?: string } } | null;
        verificationPolicy?: string[];
        message?: string;
      }>('/api/public/counselling-hub/register', {
        method: 'POST',
        body: JSON.stringify({
          accountScope: 'independent_student',
          fullName,
          dateOfBirth: dob,
          mobile,
          email,
          password,
          city,
          state: stateName,
          classOrEducationLevel: classLevel,
          guardianName: isMinorReg ? guardianName : undefined,
          guardianRelation,
          guardianMobile,
          guardianEmail,
          guardianConsentConfirmed: isMinorReg ? guardianConsent : true,
          consentAccepted: privacyConsent,
          unifiedGrowthConsent: growthConsent,
          objectives,
          initialAssessment: {
            academicLevel: classLevel,
            strengths: strengthsText.split(',').map((s) => s.trim()).filter(Boolean),
            weaknesses: weaknessesText.split(',').map((s) => s.trim()).filter(Boolean),
            learningPreference: learningPref,
            availableHoursPerDay: dailyHours,
            targetExamSlug,
            personalGoalsSummary: personalGoalText,
          },
          selectedServiceId,
          billingPreference: billingPref,
          couponCode,
          paymentMode,
          freeTrial: useFreeTrial,
          utrNumber: regUtrNumber.trim() || undefined,
          utrNote: regUtrNote.trim() || undefined,
        }),
      });
      if (!res.token || !res.user) {
        setPendingVerificationResult({
          orderRef: res.order?.orderRef || res.receipt.receiptNo,
          amountInr: res.order?.amountInr || res.receipt.totalPaidInr,
          utrNumber: res.order?.manualClaim?.utrNumber || regUtrNumber.trim() || undefined,
          email,
          serviceName: res.receipt.serviceName,
          policy: res.verificationPolicy || [
            'Portal access will not be granted until payment is verified.',
            'Login credentials will be issued only after verification.',
            'Payment verification will be conducted by the COO.',
          ],
        });
        setNotice(
          res.message ||
            'Payment submission recorded. Portal access and login credentials will be issued only after verification by the COO.',
        );
        return;
      }
      setLatestReceipt(res.receipt);
      setNotice(res.message || `7-Day Free Trial activated! Reference: ${res.receipt.receiptNo}`);
      onAuthSuccess?.({
        token: res.token,
        user: res.user,
        activeSchoolId: null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRecordGameAttempt(payload: {
    gameId: BrainGameId;
    difficulty: 1 | 2 | 3;
    score: number;
    accuracyPct: number;
    durationSeconds: number;
  }) {
    if (!currentUser) {
      setNotice(`Demo score ${payload.score}/100! Register free to save scores, badges & streaks.`);
      return;
    }
    try {
      await apiRequest(
        '/api/hub/games/attempt',
        { method: 'POST', body: JSON.stringify(payload) },
        token || undefined,
      );
      await loadHubMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save game attempt.');
    }
  }

  async function handleAddGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    setBusy(true);
    try {
      await apiRequest(
        '/api/hub/goals',
        {
          method: 'POST',
          body: JSON.stringify({ title: newGoalTitle, category: newGoalCategory, targetDate: newGoalDate }),
        },
        token || undefined,
      );
      setNewGoalTitle('');
      await loadHubMe();
      setNotice('New personal goal added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add goal.');
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateGoalProgress(goalId: string, progressPct: number) {
    try {
      await apiRequest(
        `/api/hub/goals/${goalId}`,
        { method: 'PATCH', body: JSON.stringify({ progressPct }) },
        token || undefined,
      );
      await loadHubMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update goal.');
    }
  }

  async function handleGenerateHubStudyPlan(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiRequest(
        '/api/hub/study-plan',
        {
          method: 'POST',
          body: JSON.stringify({
            examSlug: studyExamSlug,
            dailyAvailableHours: studyHoursInput,
            classOrStage: hubData?.profile.classOrEducationLevel || 'Class 12',
          }),
        },
        token || undefined,
      );
      await loadHubMe();
      setNotice('Personalised StudyIQ 4-level roadmap & 1-4-7-15-30 revision schedule created!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate study plan.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubscribeUpgrade(serviceId: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ receipt: HubPaymentTransaction }>(
        '/api/hub/checkout',
        {
          method: 'POST',
          body: JSON.stringify({
            serviceId,
            billingCycle: 'Monthly',
            couponCode: checkoutCoupon,
            paymentMode: 'UPI',
          }),
        },
        token || undefined,
      );
      setLatestReceipt(res.receipt);
      setNotice(`Programme activated! Receipt ${res.receipt.receiptNo} generated.`);
      await loadHubMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleExportMyData() {
    try {
      const exported = await apiRequest<Record<string, unknown>>(
        '/api/hub/privacy/export',
        {},
        token || undefined,
      );
      const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `raiplus-my-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice('DPDP personal data export downloaded (access audited).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to export data.');
    }
  }

  async function handleRequestDeletion() {
    setBusy(true);
    try {
      const res = await apiRequest<{ message: string }>(
        '/api/hub/privacy/delete-request',
        { method: 'POST', body: JSON.stringify({ reason: 'User self-service DPDP request' }) },
        token || undefined,
      );
      setNotice(res.message);
      await loadHubMe();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log deletion request.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleUnifiedConsent(next: boolean) {
    try {
      await apiRequest(
        '/api/hub/profile',
        { method: 'PATCH', body: JSON.stringify({ unifiedGrowthConsent: next }) },
        token || undefined,
      );
      await loadHubMe();
      setNotice(next ? 'Unified Personal Growth Report enabled with your consent.' : 'Unified Personal Growth Report paused.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update consent.');
    }
  }

  const toggleObjective = (id: StudentObjectiveId) => {
    setObjectives((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // ============================================================================
  // AUTHENTICATED 11-SECTION INDEPENDENT STUDENT & CLIENT DASHBOARD
  // ============================================================================
  if (currentUser && (currentUser.role === 'independent_student' || currentUser.role === 'counselling_client')) {
    const navTabs: Array<{ id: HubDashTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
      { id: 'today', label: "Today's Plan", icon: Calendar },
      { id: 'learning_hub', label: 'Class Learning Hub', icon: GraduationCap },
      { id: 'games', label: 'Brain Games (10)', icon: Brain },
      { id: 'study_planner', label: 'Study Planner', icon: BookOpen },
      { id: 'goals', label: 'My Goals', icon: Target },
      { id: 'tests', label: 'My Tests', icon: ClipboardList },
      { id: 'performance', label: 'My Performance', icon: TrendingUp },
      { id: 'achievements', label: 'Achievements', icon: Award },
      { id: 'counselling', label: 'Counselling', icon: HeartHandshake },
      { id: 'reports', label: 'My Reports', icon: Sparkles },
      { id: 'subscription', label: 'My Subscription', icon: CreditCard },
      { id: 'profile', label: 'My Profile & Privacy', icon: User },
    ];

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img src={RAI_PLUS_LOGO_URL} alt="Rai Plus Student Hub" className="h-8 w-8 rounded-lg border border-[#D6B66D]/70 object-cover" />
              <div>
                <p className="font-display text-sm font-extrabold text-[#142B46] leading-none">
                  RAI PLUS <span className="text-[#937024]">STUDENT HUB</span>
                </p>
                <p className="text-[10px] text-slate-500">
                  Independent Learner Workspace · Strictly Isolated from School ERP
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => onNavigatePath('/counselling')} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                Personal Counselling
              </button>
              <button type="button" onClick={() => onNavigatePath('/study-planner')} className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-900">
                Full StudyIQ
              </button>
              <button type="button" onClick={onLogout || onBackHome} className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-800">
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 11-Section Sidebar */}
          <aside className="lg:col-span-3 space-y-3">
            <div className="rounded-2xl bg-[#142B46] text-white p-4 space-y-1.5">
              <span className="inline-block rounded-full bg-[#D6B66D]/25 px-2.5 py-0.5 text-[10px] font-extrabold text-[#F3D892]">
                {hubData?.profile.isMinor ? 'Independent Minor · Guardian Consent' : 'Independent Adult Account'}
              </span>
              <h2 className="font-display text-base font-extrabold">{currentUser.name}</h2>
              <p className="text-[11px] text-slate-300">{hubData?.profile.classOrEducationLevel}</p>
              <div className="pt-2 flex items-center justify-between text-xs border-t border-white/15">
                <span>Level {hubData?.achievements.level ?? 1}</span>
                <span className="font-mono font-bold text-[#F3D892]">{hubData?.achievements.totalPoints ?? 0} pts</span>
              </div>
            </div>

            <nav className="rounded-2xl border border-slate-200 bg-white p-2 space-y-1">
              {navTabs.map((t) => {
                const Icon = t.icon;
                const active = dashTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDashTab(t.id)}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                      active ? 'bg-[#142B46] text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="lg:col-span-9 space-y-5">
            {notice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center justify-between">
                <span>{notice}</span>
                <button type="button" onClick={() => setNotice(null)}><X className="h-4 w-4" /></button>
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900 flex items-center justify-between">
                <span>{error}</span>
                <button type="button" onClick={() => setError(null)}><X className="h-4 w-4" /></button>
              </div>
            )}
            {loading && !hubData && (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Loading your independent Student Hub workspace...
              </div>
            )}

            {hubData && hubData.accessState && !hubData.accessState.hasAccess && dashTab !== 'profile' && (
              <StudentStaticUpiPaymentPanel
                token={token || ''}
                accessState={hubData.accessState}
                merchant={platformMerchant}
                services={hubData.catalogServices}
                orders={hubData.platformOrders || []}
                receipts={hubData.receipts}
                defaultServiceId={hubData.user.trialProductId || undefined}
                onSubmitted={loadHubMe}
                onNotice={(m) => setNotice(m)}
                onError={(m) => setError(m)}
              />
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'today' && (
              <div className="space-y-5">
                {/* Official 7-Day Free Trial Status Card */}
                {hubData.accessState?.isTrialActive && (
                  <div className="rounded-2xl bg-gradient-to-br from-[#142B46] via-[#1C3B61] to-[#10243C] p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-300">My Rai Plus Account</span>
                        <span className="rounded-full bg-[#D6B66D] px-2.5 py-0.5 text-[10px] font-extrabold text-[#142B46]">
                          FREE TRIAL
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2.5">
                        <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#F5D88A]">
                          {hubData.accessState.trialDaysRemaining}{' '}
                          {hubData.accessState.trialDaysRemaining === 1 ? 'Day' : 'Days'}
                        </p>
                        <span className="text-xs text-slate-300">
                          Remaining trial period (expires {hubData.accessState.trialExpiresAt?.slice(0, 10)})
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 max-w-xl">
                        Upgrade to a paid plan via The Counsellor’s Static UPI QR to continue after your 7-day trial.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setDashTab('games')}
                        className="rounded-xl bg-[#D6B66D] px-4 py-2.5 text-xs font-extrabold text-[#142B46] hover:bg-[#E7CA82]"
                      >
                        Explore Your Products
                      </button>
                      <button
                        type="button"
                        onClick={() => setDashTab('subscription')}
                        className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
                      >
                        Upgrade to Paid Plan (UPI QR)
                      </button>
                    </div>
                  </div>
                )}

                {hubData.notifications && hubData.notifications.length > 0 && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-950 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>{hubData.notifications[0].title}:</strong> {hubData.notifications[0].message}
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">Streak</p>
                    <p className="text-2xl font-extrabold text-[#142B46]">{hubData.achievements.streakDays}d</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">Brain Games Played</p>
                    <p className="text-2xl font-extrabold text-indigo-900">{hubData.gameAttempts.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">Active Goals</p>
                    <p className="text-2xl font-extrabold text-emerald-800">{hubData.goals.length}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">Active Plans</p>
                    <p className="text-2xl font-extrabold text-amber-800">{hubData.subscriptions.length}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <h3 className="font-display text-base font-extrabold text-[#142B46]">Today’s Actionable Plan</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <button type="button" onClick={() => setDashTab('learning_hub')} className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-left hover:border-amber-400">
                      <p className="font-extrabold text-[#142B46]">1. Class Learning Hub</p>
                      <p className="text-slate-600 mt-1">233 chapters, 234 visual packs &amp; Quick Revise Study Games + Lab for <strong>{hubData.profile.classOrEducationLevel}</strong>.</p>
                    </button>
                    <button type="button" onClick={() => setDashTab('games')} className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-left hover:border-indigo-400">
                      <p className="font-extrabold text-indigo-950">2. Daily 5-Min Brain Workout</p>
                      <p className="text-slate-600 mt-1">Play Memory Matrix or Focus Challenge to extend your streak.</p>
                    </button>
                    <button type="button" onClick={() => setDashTab('study_planner')} className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-left hover:border-blue-400">
                      <p className="font-extrabold text-blue-950">3. StudyIQ Daily Blocks</p>
                      <p className="text-slate-600 mt-1">{hubData.studyPlans.length > 0 ? `${hubData.studyPlans[0].examName} timetable active` : 'Generate your 4-level AI study timetable.'}</p>
                    </button>
                    <button type="button" onClick={() => setDashTab('reports')} className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-left hover:border-emerald-400">
                      <p className="font-extrabold text-emerald-950">4. Personal Growth Insights</p>
                      <p className="text-slate-600 mt-1">Review non-diagnostic coaching reflections across study &amp; mood.</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'learning_hub' && (
              <LearningPortalModule
                token={token || ''}
                standaloneContext={{
                  user: currentUser,
                  classLevel: hubData.profile.classOrEducationLevel,
                }}
                embedded
              />
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'games' && (
              <BrainGamesArcade
                games={hubData.brainGames}
                activeEntitlements={hubData.activeEntitlements}
                attempts={hubData.gameAttempts}
                ageBand={hubData.ageBand}
                onRecordAttempt={handleRecordGameAttempt}
                onRequestUpgrade={() => setDashTab('subscription')}
              />
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'study_planner' && (
              <div className="space-y-5">
                <form onSubmit={handleGenerateHubStudyPlan} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-extrabold text-[#142B46]">Integrated AI Study Planner (1-4-7-15-30 Revision)</h3>
                      <p className="text-xs text-slate-500">Powered by Rai Plus StudyIQ — supports exam-specific syllabi for JEE, NEET, NDA, CUET, Sainik &amp; Boards.</p>
                    </div>
                    <button type="button" onClick={() => onNavigatePath('/study-planner')} className="text-xs font-bold text-indigo-800 underline">
                      Open Full-Screen StudyIQ ↗
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3 items-end">
                    <label className="text-xs font-bold text-slate-700">Target Track
                      <select value={studyExamSlug} onChange={(e) => setStudyExamSlug(e.target.value)} className="block mt-1 rounded-lg border border-slate-300 px-3 py-2 text-xs">
                        {hubData.studyExams.map((ex) => <option key={ex.id} value={ex.slug}>{ex.name}</option>)}
                      </select>
                    </label>
                    <label className="text-xs font-bold text-slate-700">Daily Hours
                      <input type="number" min={1} max={12} step={0.5} value={studyHoursInput} onChange={(e) => setStudyHoursInput(Number(e.target.value))} className="block mt-1 w-24 rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                    </label>
                    <button type="submit" disabled={busy} className="rounded-xl bg-[#142B46] px-4 py-2 text-xs font-bold text-white">
                      {busy ? 'Building...' : 'Generate Study Plan'}
                    </button>
                  </div>
                </form>

                {hubData.studyPlans.map((plan) => (
                  <div key={plan.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display text-base font-extrabold text-[#142B46]">{plan.examName} ({plan.examYear})</h4>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                        Target {plan.targetAchievement.studentDefinedTarget}/{plan.targetAchievement.maxScore} · {plan.targetAchievement.remainingDays}d left
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                      {plan.dailyTimetable.slice(0, 6).map((b) => (
                        <div key={b.id} className="rounded-lg border border-slate-200 p-2.5 bg-slate-50">
                          <span className="font-mono font-bold text-[#142B46]">{b.startTime}–{b.endTime}</span> · <strong>{b.category}</strong>
                          <p className="text-slate-700 mt-0.5">{b.title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'goals' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <h3 className="font-display text-base font-extrabold text-[#142B46]">My Personal &amp; Exam Goals</h3>
                <form onSubmit={handleAddGoal} className="flex flex-wrap gap-2">
                  <input type="text" required value={newGoalTitle} onChange={(e) => setNewGoalTitle(e.target.value)} placeholder="Add a clear milestone goal..." className="flex-1 min-w-[200px] rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                  <select value={newGoalCategory} onChange={(e) => setNewGoalCategory(e.target.value as StudentGoalRecord['category'])} className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs">
                    <option value="Exam">Exam</option>
                    <option value="Brain Fitness">Brain Fitness</option>
                    <option value="Study Habit">Study Habit</option>
                    <option value="Personality & Life Skills">Personality &amp; Life Skills</option>
                  </select>
                  <input type="date" value={newGoalDate} onChange={(e) => setNewGoalDate(e.target.value)} className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs" />
                  <button type="submit" disabled={busy} className="rounded-lg bg-[#142B46] px-4 py-2 text-xs font-bold text-white">Add Goal</button>
                </form>
                <div className="space-y-2.5">
                  {hubData.goals.map((g) => (
                    <div key={g.id} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">{g.title}</span>
                        <span className="font-mono font-bold text-[#142B46]">{g.progressPct}% · Target {g.targetDate}</span>
                      </div>
                      <input type="range" min={0} max={100} step={5} value={g.progressPct} onChange={(e) => void handleUpdateGoalProgress(g.id, Number(e.target.value))} className="w-full accent-[#142B46]" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'tests' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="font-display text-base font-extrabold text-[#142B46]">My Tests &amp; Mock Schedule</h3>
                {hubData.studyPlans.length === 0 ? (
                  <p className="text-xs text-slate-500">Generate a Study Plan first to unlock your timed sectional and full-length mock test calendar.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {hubData.studyPlans[0].mockTestSchedule.map((mk) => (
                      <div key={mk.id} className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70">
                        <p className="font-bold text-[#142B46]">{mk.label}</p>
                        <p className="text-slate-600 mt-0.5">{mk.scheduledDate} · {mk.type} · {mk.durationMinutes} min</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'performance' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="font-display text-base font-extrabold text-[#142B46]">My Performance History</h3>
                {hubData.gameAttempts.length === 0 ? (
                  <p className="text-xs text-slate-500">Play any Brain Game to start tracking your personal accuracy and improvement curve.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {hubData.gameAttempts.slice(0, 12).map((a) => (
                      <div key={a.id} className="rounded-lg border border-slate-200 p-3 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{a.gameName} (Level {a.difficulty})</p>
                          <p className="text-[11px] text-slate-500">{a.playedAt.slice(0, 10)} · {a.durationSeconds}s</p>
                        </div>
                        <span className="font-mono font-extrabold text-[#142B46]">{a.score}/100 · Acc {a.accuracyPct}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'achievements' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-extrabold text-[#142B46]">Achievements, Levels &amp; Streaks</h3>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                    Level {hubData.achievements.level} · {hubData.achievements.totalPoints} Points · {hubData.achievements.streakDays}-Day Streak
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {hubData.achievements.badges.map((b) => (
                    <div key={b.id} className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 flex items-center gap-3">
                      <Award className="h-6 w-6 text-amber-700 shrink-0" />
                      <div>
                        <p className="text-xs font-extrabold text-[#142B46]">{b.title}</p>
                        <p className="text-[10px] text-slate-500">Earned {b.earnedAt.slice(0, 10)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'counselling' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-extrabold text-[#142B46]">Private Counselling &amp; Permitted Action Plans</h3>
                    <p className="text-xs text-slate-500">Strictly separated from School ERP records.</p>
                  </div>
                  <button type="button" onClick={() => onNavigatePath('/counselling/book')} className="rounded-lg bg-[#142B46] px-3.5 py-2 text-xs font-bold text-white">
                    Book Counselling Session
                  </button>
                </div>
                {hubData.appointments.length === 0 ? (
                  <p className="text-xs text-slate-500">No counselling sessions booked yet.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {hubData.appointments.map((ap) => (
                      <div key={ap.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{ap.category.replace('_', ' ')} ({ap.mode})</p>
                          <p className="text-[11px] text-slate-500">Counsellor: {ap.assignedCounsellorName} · {ap.preferredSlot}</p>
                        </div>
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-900">{ap.status}</span>
                      </div>
                    ))}
                  </div>
                )}
                {hubData.sharedActionPlans.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <p className="text-xs font-bold text-emerald-900">Counsellor Action Plans Shared With You</p>
                    {hubData.sharedActionPlans.map((p) => (
                      <div key={p.id} className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs space-y-1">
                        <p className="font-bold">{p.counsellorName} ({p.sessionDate})</p>
                        <p>{p.actionPlan}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'reports' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#142B46]">Unified Personal Growth Report</h3>
                    <p className="text-xs text-slate-500">Optional consent-driven coaching summary uniting Brain Games, Study Plans, Goals &amp; Wellbeing.</p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hubData.profile.unifiedGrowthConsent}
                      onChange={(e) => void handleToggleUnifiedConsent(e.target.checked)}
                    />
                    Consent Active
                  </label>
                </div>

                {hubData.growthReport ? (
                  <>
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-950 font-medium">
                      {hubData.growthReport.ethicalGovernanceNote}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {hubData.growthReport.insights.map((ins) => (
                        <div key={ins.area} className="rounded-xl border border-slate-200 p-4 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <p className="font-extrabold text-[#142B46]">{ins.area}</p>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              ins.status === 'Strong' ? 'bg-emerald-100 text-emerald-900' : ins.status === 'Improving' ? 'bg-blue-100 text-blue-900' : 'bg-amber-100 text-amber-900'
                            }`}>{ins.status}</span>
                          </div>
                          <p className="text-slate-700"><strong>Observation:</strong> {ins.observation}</p>
                          <p className="text-slate-600"><strong>Suggested Action:</strong> {ins.suggestedAction}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-500">Enable "Consent Active" above to generate your private Unified Personal Growth Report.</p>
                )}
              </div>
            )}

            {hubData && (!hubData.accessState || hubData.accessState.hasAccess) && dashTab === 'subscription' && (
              <StudentStaticUpiPaymentPanel
                token={token || ''}
                accessState={hubData.accessState}
                merchant={platformMerchant}
                services={hubData.catalogServices}
                orders={hubData.platformOrders || []}
                receipts={hubData.receipts}
                defaultServiceId={hubData.user.trialProductId || undefined}
                onSubmitted={loadHubMe}
                onNotice={(m) => setNotice(m)}
                onError={(m) => setError(m)}
              />
            )}

            {hubData && dashTab === 'profile' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
                <h3 className="font-display text-base font-extrabold text-[#142B46]">My Independent Profile &amp; DPDP Privacy Controls</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3.5"><span className="text-slate-500">Full Name:</span> <strong>{hubData.profile.fullName}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-3.5"><span className="text-slate-500">Account Scope:</span> <strong className="uppercase">{hubData.profile.accountScope} (Standalone)</strong></div>
                  <div className="rounded-xl bg-slate-50 p-3.5"><span className="text-slate-500">Age / Safeguarding:</span> <strong>{hubData.profile.ageYears} yrs ({hubData.profile.isMinor ? 'Minor — Guardian Consent Logged' : 'Adult — Strictly Private'})</strong></div>
                  <div className="rounded-xl bg-slate-50 p-3.5"><span className="text-slate-500">Location:</span> <strong>{hubData.profile.city}, {hubData.profile.state}</strong></div>
                  <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3.5 sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-indigo-900 font-bold">Class Learning Hub Grade:</span>{' '}
                      <strong className="text-[#142B46]">{hubData.profile.classOrEducationLevel}</strong>
                      <p className="text-[11px] text-slate-600">Your Class Learning Hub is locked strictly to your selected class (Classes 6–12).</p>
                    </div>
                    <select
                      value={(hubData.profile.classOrEducationLevel.match(/\b(1[0-2]|[6-9])\b/)?.[1]) || '11'}
                      onChange={(e) => {
                        const nextCls = `Class ${e.target.value}`;
                        void apiRequest(
                          '/api/hub/profile',
                          { method: 'PATCH', body: JSON.stringify({ classOrEducationLevel: nextCls }) },
                          token || undefined,
                        ).then(() => {
                          setNotice(`Updated Class Learning Hub to ${nextCls}.`);
                          void loadHubMe();
                        });
                      }}
                      className="rounded-lg border border-indigo-300 bg-white px-3 py-1.5 font-bold text-[#142B46]"
                    >
                      {['6', '7', '8', '9', '10', '11', '12'].map((c) => (
                        <option key={c} value={c}>Class {c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {hubData.guardian && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs">
                    <strong>Verified Guardian ({hubData.guardian.relation}):</strong> {hubData.guardian.guardianName} · Consent logged on {hubData.guardian.consentTimestamp.slice(0, 10)}
                  </div>
                )}
                <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                  <button type="button" onClick={() => void handleExportMyData()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50">
                    <Download className="h-3.5 w-3.5" /> Export My Data (JSON)
                  </button>
                  <button type="button" disabled={busy} onClick={() => void handleRequestDeletion()} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100">
                    <Trash2 className="h-3.5 w-3.5" /> Request Data Deletion
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  // ============================================================================
  // PUBLIC STUDENT HUB LANDING + 5-STEP INDEPENDENT REGISTRATION WIZARD
  // ============================================================================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={onBackHome} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <ArrowLeft className="h-3.5 w-3.5" /> Rai Plus
            </button>
            <div className="flex items-center gap-2">
              <img src={RAI_PLUS_LOGO_URL} alt="Rai Plus Student Hub" className="h-8 w-8 rounded-lg border border-[#D6B66D]/70 object-cover" />
              <div>
                <p className="font-display text-sm sm:text-base font-extrabold text-[#142B46] leading-none">
                  RAI PLUS <span className="text-[#937024]">STUDENT HUB</span>
                </p>
                <p className="text-[10px] text-slate-500">Open to Every Student Independently — No School ERP Needed</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setPublicView('landing')} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${publicView === 'landing' ? 'bg-[#142B46] text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              Programmes
            </button>
            <button type="button" onClick={() => setPublicView('games')} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${publicView === 'games' ? 'bg-[#142B46] text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              Try Brain Games Free
            </button>
            <button type="button" onClick={() => setPublicView('register')} className="rounded-lg bg-[#D6B66D] px-3.5 py-1.5 text-xs font-extrabold text-[#142B46] hover:bg-[#E5C87E]">
              Register Independently
            </button>
            <button type="button" onClick={onOpenLogin} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700">
              Sign In
            </button>
          </div>
        </div>
      </header>

      {notice && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">{notice}</div>
        </div>
      )}
      {error && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900">{error}</div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {publicView === 'landing' && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-[#142B46] via-[#1C3B63] to-[#0F233A] p-7 sm:p-10 text-white shadow-xl">
              <div className="max-w-3xl space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6B66D]/20 px-3 py-1 text-xs font-bold text-[#F3D892]">
                  <Sparkles className="h-3.5 w-3.5" /> Direct-to-Student Learning &amp; Growth Platform
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                  Train Your Brain. Master Your Exams. Grow Independently.
                </h1>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  Join Rai Plus directly even if your school does not use our ERP. Access 10 cognitive Brain Games, AI Personalised Study Plans (JEE, NEET, NDA, CUET, Sainik), SSB Academy, Personality &amp; Life Skills, and an optional Unified Personal Growth Report.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button type="button" onClick={() => { setPublicView('register'); setRegStep(1); }} className="inline-flex items-center gap-2 rounded-xl bg-[#D6B66D] px-5 py-3 text-sm font-extrabold text-[#142B46] hover:bg-[#E7CB82]">
                    Register Independently (5 Simple Steps) <ArrowRight className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setPublicView('games')} className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20">
                    Try Free Brain Games Now
                  </button>
                </div>
              </div>
            </section>

            {/* 5 Student Hub Categories */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { title: '1. Brain Games & Cognitive Development', desc: '10 structured games for Working Memory, Attention, Pattern Recognition, Logic, Spatial Reasoning & Mental Maths.', cta: 'Try Games Free', action: () => setPublicView('games') },
                { title: '2. Personalised Study Programmes', desc: 'Daily study routines, homework planning, 1-4-7-15-30 spaced revision & weak-topic improvement.', cta: 'Open StudyIQ Planner', action: () => onNavigatePath('/study-planner') },
                { title: '3. Competitive Examination Academy', desc: 'Exam-specific syllabi & adaptive schedules for JEE, NEET, NDA, CUET, Sainik School & Olympiads.', cta: 'Explore Exam Tracks', action: () => onNavigatePath('/study-planner/jee') },
                { title: '4. SSB Preparation Academy', desc: 'Timed WAT, SRT, TAT, PPDT practice sets & 15 Officer-Like Qualities (OLQ) development.', cta: 'Register for SSB', action: () => setPublicView('register') },
                { title: '5. Personality & Life Skills', desc: 'Communication, confidence, leadership, emotional intelligence & decision-making missions.', cta: 'Join Student Hub', action: () => setPublicView('register') },
                { title: 'Personal Counselling Integration', desc: 'Optional consent-driven support for exam stress, study discipline, habits & emotional wellbeing.', cta: 'Visit Counselling Centre', action: () => onNavigatePath('/counselling') },
              ].map((c) => (
                <div key={c.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-extrabold text-[#142B46]">{c.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{c.desc}</p>
                  </div>
                  <button type="button" onClick={c.action} className="self-start text-xs font-extrabold text-indigo-900 hover:underline">
                    {c.cta} →
                  </button>
                </div>
              ))}
            </section>

            {/* Live Configurable Pricing & Bundles */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#142B46]">Flexible Student Programmes &amp; Bundles</h2>
                <p className="text-xs text-slate-500">Illustrative launch pricing configurable in Super Admin · Use promo code <code className="font-mono font-bold text-indigo-800">RAIPLUS20</code> for 20% off.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {publicServices.map((svc) => (
                  <div key={svc.id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 ${svc.vertical === 'Bundle' ? 'border-2 border-[#D6B66D] bg-amber-50/40' : 'border-slate-200 bg-white'}`}>
                    <div className="space-y-1.5">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">{svc.categoryTag}</span>
                      <h3 className="font-display text-base font-extrabold text-[#142B46]">{svc.name}</h3>
                      <p className="text-xl font-extrabold font-mono text-[#142B46]">
                        {svc.priceInr === 0 ? '₹0 Free' : `₹${svc.priceInr}`}<span className="text-xs font-normal text-slate-500">{svc.priceInr > 0 ? ` / ${svc.billingCycle}` : ''}</span>
                      </p>
                      <p className="text-xs text-slate-600">{svc.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedServiceId(svc.id);
                        setPublicView('register');
                        setRegStep(1);
                      }}
                      className="w-full rounded-xl bg-[#142B46] py-2 text-xs font-bold text-white hover:bg-[#1E3B5C]"
                    >
                      Select &amp; Enrol
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {publicView === 'games' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold text-[#142B46]">Try Free Brain Games (Instant Preview)</h2>
              <button type="button" onClick={() => setPublicView('register')} className="rounded-xl bg-[#D6B66D] px-4 py-2 text-xs font-extrabold text-[#142B46]">
                Create Free Account to Save Progress
              </button>
            </div>
            <BrainGamesArcade
              games={publicGames}
              activeEntitlements={['brain_games_basic']}
              attempts={[]}
              ageBand="16–18"
              onRecordAttempt={handleRecordGameAttempt}
              onRequestUpgrade={() => {
                setSelectedServiceId('svc-brain-premium');
                setPublicView('register');
              }}
            />
          </div>
        )}

        {/* 5-STEP INDEPENDENT STUDENT REGISTRATION WIZARD */}
        {publicView === 'register' && (
          <form onSubmit={handleCompleteRegistration} className="max-w-3xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">Step {regStep} of 5 · Independent Student Enrolment</p>
              <h2 className="font-display text-2xl font-extrabold text-[#142B46] mt-0.5">
                {regStep === 1 && 'Step 1 — Create Your Independent Account'}
                {regStep === 2 && 'Step 2 — Choose Your Primary Objectives'}
                {regStep === 3 && 'Step 3 — Quick Initial Learning Assessment'}
                {regStep === 4 && 'Step 4 — Select Your Programme or Bundle'}
                {regStep === 5 && 'Step 5 — Activation, Coupon & Automatic Receipt'}
              </h2>
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div key={s} className={`h-1.5 rounded-full ${s <= regStep ? 'bg-[#142B46]' : 'bg-slate-200'}`} />
                ))}
              </div>
            </div>

            {regStep === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Student Full Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <label className="text-xs font-bold text-slate-600">Date of Birth ({ageYears} yrs — {isMinorReg ? 'Minor' : 'Adult'})
                    <input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm mt-0.5" />
                  </label>
                  <input type="tel" required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Mobile Number" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create Password (min 6 chars)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="text" value={classLevel} onChange={(e) => setClassLevel(e.target.value)} placeholder="Current Class / Stage (e.g., Class 11)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="text" value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="State" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>

                {isMinorReg && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
                    <p className="text-xs font-extrabold text-amber-950">Parent / Guardian Safeguarding Details (Required for Students Under 18)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input type="text" required value={guardianName} onChange={(e) => setGuardianName(e.target.value)} placeholder="Parent / Guardian Name" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
                      <select value={guardianRelation} onChange={(e) => setGuardianRelation(e.target.value as typeof guardianRelation)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                      </select>
                      <input type="tel" value={guardianMobile} onChange={(e) => setGuardianMobile(e.target.value)} placeholder="Guardian Mobile" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
                      <input type="email" value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} placeholder="Guardian Email" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs" />
                    </div>
                    <label className="flex items-start gap-2 text-xs font-bold text-amber-950">
                      <input type="checkbox" required checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)} className="mt-0.5" />
                      <span>Parent / guardian consents to creating this independent Rai Plus Student Hub account.</span>
                    </label>
                  </div>
                )}

                <label className="flex items-start gap-2 text-xs font-semibold text-slate-800">
                  <input type="checkbox" required checked={privacyConsent} onChange={(e) => setPrivacyConsent(e.target.checked)} className="mt-0.5" />
                  <span>I accept Rai Plus DPDP privacy safeguards (independent account scope — isolated from school tenants).</span>
                </label>
              </div>
            )}

            {regStep === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {OBJECTIVES_LIST.map((obj) => {
                  const sel = objectives.includes(obj.id);
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => toggleObjective(obj.id)}
                      className={`rounded-xl border p-4 text-left text-xs font-bold transition-all ${
                        sel ? 'bg-[#142B46] border-[#142B46] text-white' : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400'
                      }`}
                    >
                      {obj.label}
                    </button>
                  );
                })}
              </div>
            )}

            {regStep === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-xs font-bold text-slate-700">Strengths (comma-separated)
                    <input type="text" value={strengthsText} onChange={(e) => setStrengthsText(e.target.value)} className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                  </label>
                  <label className="text-xs font-bold text-slate-700">Areas to Improve
                    <input type="text" value={weaknessesText} onChange={(e) => setWeaknessesText(e.target.value)} className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-xs" />
                  </label>
                  <label className="text-xs font-bold text-slate-700">Learning Preference
                    <select value={learningPref} onChange={(e) => setLearningPref(e.target.value as typeof learningPref)} className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-xs">
                      <option value="Visual">Visual &amp; Mindmaps</option>
                      <option value="Practice-First">Practice-First / Problem Solving</option>
                      <option value="Reading/Notes">Reading &amp; Written Notes</option>
                      <option value="Auditory">Auditory / Discussion</option>
                    </select>
                  </label>
                  <label className="text-xs font-bold text-slate-700">Available Self-Study Hours / Day ({dailyHours}h)
                    <input type="range" min={1} max={10} step={0.5} value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value))} className="w-full mt-2 accent-[#142B46]" />
                  </label>
                </div>
                <label className="block text-xs font-bold text-slate-700">Primary Personal Goal
                  <input type="text" value={personalGoalText} onChange={(e) => setPersonalGoalText(e.target.value)} className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </label>
                <label className="flex items-start gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={growthConsent} onChange={(e) => setGrowthConsent(e.target.checked)} className="mt-0.5" />
                  <span>Enable optional Unified Personal Growth Report (coaching insights only, never shared with schools).</span>
                </label>
              </div>
            )}

            {regStep === 4 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span>Billing Cycle:</span>
                  {(['Monthly', 'Annual'] as const).map((b) => (
                    <button key={b} type="button" onClick={() => setBillingPref(b)} className={`rounded-lg px-3 py-1 ${billingPref === b ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {b} {b === 'Annual' ? '(Save 20–25%)' : ''}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {publicServices.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setSelectedServiceId(svc.id)}
                      className={`rounded-xl border p-4 text-left space-y-1 ${
                        selectedServiceId === svc.id ? 'border-2 border-[#142B46] bg-blue-50/50' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span>{svc.name}</span>
                        <span className="font-mono text-amber-800">{svc.priceInr === 0 ? 'FREE' : `₹${svc.priceInr}/${svc.billingCycle}`}</span>
                      </div>
                      <p className="text-[11px] text-slate-600">{svc.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {regStep === 5 && selectedServiceObj && previewPricing && (
              <div className="space-y-4">
                {pendingVerificationResult ? (
                  <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                          Enrolment Queued · Pending COO Verification
                        </p>
                        <h3 className="font-display text-lg font-extrabold text-[#142B46] mt-0.5">
                          Payment Verification Required Before Portal Access
                        </h3>
                      </div>
                      <span className="rounded-full bg-amber-200 px-3 py-1 font-mono text-xs font-extrabold text-amber-950">
                        {pendingVerificationResult.orderRef}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-white rounded-xl border border-amber-200 p-3.5">
                      <div><span className="text-slate-500">Programme:</span> <strong>{pendingVerificationResult.serviceName}</strong></div>
                      <div><span className="text-slate-500">Amount Payable:</span> <strong className="font-mono">₹{pendingVerificationResult.amountInr}</strong></div>
                      <div><span className="text-slate-500">Registered Email:</span> <strong className="font-mono">{pendingVerificationResult.email}</strong></div>
                      <div><span className="text-slate-500">UTR Submitted:</span> <strong className="font-mono">{pendingVerificationResult.utrNumber || 'Awaiting UTR'}</strong></div>
                    </div>

                    <div className="rounded-xl bg-[#142B46] text-white p-4 space-y-1.5 text-xs">
                      <p className="font-extrabold text-[#F5C542]">Important: Payment Verification</p>
                      {pendingVerificationResult.policy.map((line) => (
                        <p key={line}>• {line}</p>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPendingVerificationResult(null);
                          setPublicView('landing');
                          setRegStep(1);
                        }}
                        className="rounded-xl bg-[#142B46] px-4 py-2 text-xs font-bold text-white"
                      >
                        Return to Student Hub
                      </button>
                      <button
                        type="button"
                        onClick={onOpenLogin}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
                      >
                        Go to Portal Sign In (After COO Verification)
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-extrabold text-emerald-950">
                          7 DAYS FREE TRIAL — Activated Automatically on First Account Activation
                        </p>
                        <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                          ₹0 TODAY
                        </span>
                      </div>
                      <p className="text-emerald-900">
                        Experience full eligible access to <strong>{selectedServiceObj.name}</strong> for 7 full days. After your trial expires, upgrade via <strong>The Counsellor’s Static UPI QR</strong> (verified manually by the COO) — all your data &amp; progress remain preserved.
                      </p>
                    </div>

                    <RaiPlusPaymentCard
                      upiId={platformMerchant?.upiId}
                      businessName={platformMerchant?.merchantLegalName || 'The Counsellor'}
                      productName={`Rai Plus — ${selectedServiceObj.name}`}
                      underlyingPayeeName={platformMerchant?.upiUnderlyingPayeeName}
                      staticQrUrl={platformMerchant?.staticQrImageDataUrl}
                      verificationLines={platformMerchant?.verificationNoticeLines}
                      amountInr={previewPricing.totalPayableInr}
                    />

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                      <div className="flex justify-between font-bold"><span>Selected Programme</span><span>{selectedServiceObj.name}</span></div>
                      <div className="flex justify-between"><span>First 7 Days (Eligible New Identity)</span><span className="font-mono font-bold text-emerald-700">₹0 (7-Day Free Trial)</span></div>
                      <div className="flex justify-between"><span>Post-Trial Upgrade Price ({billingPref} incl. GST)</span><span className="font-mono">₹{previewPricing.totalPayableInr}</span></div>
                      <div className="flex justify-between"><span>Payment Method (Post-Trial)</span><span className="font-bold text-[#142B46]">The Counsellor’s Static UPI QR Only</span></div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <input type="text" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Promo Code (e.g., RAIPLUS20)" className="rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase" />
                      <input
                        type="text"
                        value={regUtrNumber}
                        onChange={(e) => setRegUtrNumber(e.target.value.toUpperCase())}
                        placeholder="Optional: Already paid via UPI? Enter 12-digit UTR"
                        className="rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              {regStep > 1 ? (
                <button type="button" onClick={() => setRegStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700">
                  ← Previous Step
                </button>
              ) : (
                <button type="button" onClick={() => setPublicView('landing')} className="text-xs font-semibold text-slate-500">
                  Cancel
                </button>
              )}

              {!pendingVerificationResult && (regStep < 5 ? (
                <button
                  key="reg-continue-btn"
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setRegStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5);
                  }}
                  className="rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-extrabold text-white"
                >
                  Continue →
                </button>
              ) : (
                <button
                  key="reg-activate-btn"
                  type="submit"
                  disabled={busy}
                  className="rounded-xl bg-emerald-700 px-6 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {busy
                    ? 'Activating 7-Day Trial...'
                    : 'Start 7-Day Free Trial & Open Dashboard'}
                </button>
              ))}
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
