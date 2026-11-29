import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Compass,
  Heart,
  HeartHandshake,
  Lock,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Wind,
  X,
} from 'lucide-react';
import type { UserAccount } from '../../types';
import type {
  CounsellingCategoryId,
  HabitProgramme,
  HabitType,
  N3cIndividualAssessment,
  N3cRelationshipReport,
  ServiceCatalogItem,
} from '../../types/counsellingAndHub';
import {
  COUNSELLING_CATEGORIES,
  CRISIS_SUPPORT_HELPLINES,
  N3C_ETHICAL_DISCLAIMER,
  SUBSTANCE_SAFETY_NOTICE,
} from '../../utils/personalCounsellingEngine';
import { apiRequest } from '../../utils/api';
import { RAI_PLUS_LOGO_URL } from '../../utils/transportEngine';
import { RaiPlusPaymentCard } from '../payments/RaiPlusPaymentCard';

interface PersonalCounsellingPageProps {
  initialSection?: string | null;
  currentUser?: UserAccount | null;
  token?: string | null;
  onNavigatePath: (path: string) => void;
  onBackHome: () => void;
  onOpenLogin: () => void;
  onAuthSuccess?: (payload: { token: string; user: UserAccount; activeSchoolId: string | null }) => void;
}

const HABIT_OPTIONS: HabitType[] = [
  'Mobile Addiction',
  'Social Media Scrolling',
  'Procrastination',
  'Gaming',
  'Smoking',
  'Alcohol',
  'Other Custom Habit',
];

export const PersonalCounsellingPage: React.FC<PersonalCounsellingPageProps> = ({
  initialSection,
  currentUser,
  token,
  onNavigatePath,
  onBackHome,
  onOpenLogin,
  onAuthSuccess,
}) => {
  const resolveTab = (s?: string | null) => {
    const clean = (s || '').toLowerCase();
    if (clean === 'n3c') return 'n3c';
    if (clean === 'habits') return 'habits';
    if (clean === 'stress') return 'stress';
    if (clean === 'book') return 'book';
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState<'overview' | 'n3c' | 'habits' | 'stress' | 'book'>(() =>
    resolveTab(initialSection),
  );
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // N3C Interactive Form State
  const [n3cName, setN3cName] = useState(currentUser?.name || '');
  const [n3cContext, setN3cContext] =
    useState<N3cIndividualAssessment['relationshipContext']>('Couple / Partner');
  const [n3cComm, setN3cComm] =
    useState<N3cIndividualAssessment['characteristics']['communicationStyle']>('Reflective');
  const [n3cAttach, setN3cAttach] =
    useState<N3cIndividualAssessment['characteristics']['attachmentPattern']>('Secure');
  const [n3cEmpathy, setN3cEmpathy] = useState(4);
  const [n3cListening, setN3cListening] = useState(3);
  const [n3cConflict, setN3cConflict] = useState(3);
  const [n3cPatience, setN3cPatience] = useState(4);
  const [n3cChange, setN3cChange] = useState(4);
  const [n3cFamily, setN3cFamily] = useState(3);
  const [n3cFinance, setN3cFinance] = useState(3);
  const [n3cWork, setN3cWork] = useState(4);
  const [n3cPartnerConsent, setN3cPartnerConsent] = useState(true);
  const [n3cJoinCode, setN3cJoinCode] = useState('');
  const [n3cResult, setN3cResult] = useState<{
    assessment: N3cIndividualAssessment;
    report: N3cRelationshipReport;
  } | null>(null);

  // Break the Loop Habit Form State
  const [habitName, setHabitName] = useState(currentUser?.name || '');
  const [habitType, setHabitType] = useState<HabitType>('Mobile Addiction');
  const [customHabit, setCustomHabit] = useState('');
  const [habitFreq, setHabitFreq] = useState(6);
  const [habitQty, setHabitQty] = useState('3–4 hours/day');
  const [habitReadiness, setHabitReadiness] = useState(7);
  const [habitTriggers, setHabitTriggers] = useState('Late-night fatigue, exam stress, boredom');
  const [habitResult, setHabitResult] = useState<HabitProgramme | null>(null);

  // Stress & Breathing Timer State
  const [breathActive, setBreathActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale (4s)' | 'Hold (4s)' | 'Exhale (4s)' | 'Rest (4s)'>('Inhale (4s)');
  const [breathStep, setBreathStep] = useState(0);
  const [stressMood, setStressMood] = useState<'Calm' | 'Focused' | 'Tired' | 'Stressed' | 'Anxious' | 'Overwhelmed'>('Stressed');
  const [stressScore, setStressScore] = useState(6);
  const [sleepHours, setSleepHours] = useState(6.5);
  const [journalText, setJournalText] = useState('');
  const [stressFeedback, setStressFeedback] = useState<{
    escalation: boolean;
    tips: string[];
  } | null>(null);

  // Appointment Booking State
  const [bookName, setBookName] = useState(currentUser?.name || '');
  const [bookEmail, setBookEmail] = useState(currentUser?.email || '');
  const [bookPhone, setBookPhone] = useState('');
  const [bookCategory, setBookCategory] = useState<CounsellingCategoryId>('stress_wellbeing');
  const [bookMode, setBookMode] = useState<'Video Session' | 'Audio Session' | 'In-Person (Centre)'>('Video Session');
  const [bookSlot, setBookSlot] = useState('Tomorrow · 11:00 AM IST');
  const [bookMinor, setBookMinor] = useState(false);
  const [bookConcern, setBookConcern] = useState('');
  const [bookConsent, setBookConsent] = useState(false);
  const [bookingConfirmation, setBookingConfirmation] = useState<{
    id: string;
    urgent: boolean;
    urgentMsg?: string;
  } | null>(null);

  // Quick Confidential Client Signup Modal
  const [clientSignupOpen, setClientSignupOpen] = useState(false);
  const [clientDob, setClientDob] = useState('1998-06-15');
  const [clientPassword, setClientPassword] = useState('');
  const [clientCity, setClientCity] = useState('Rewari');
  const [clientGuardianName, setClientGuardianName] = useState('');
  const [clientGuardianConsent, setClientGuardianConsent] = useState(false);

  useEffect(() => {
    setActiveTab(resolveTab(initialSection));
  }, [initialSection]);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Personal Counselling | The Counsellor AI — Rai Plus';
    return () => {
      document.title = prevTitle || 'Rai Plus — Education Intelligence Platform';
    };
  }, []);

  useEffect(() => {
    void apiRequest<{ services: ServiceCatalogItem[] }>('/api/public/counselling-hub/catalog')
      .then((res) =>
        setServices((res.services || []).filter((s) => s.vertical === 'Personal Counselling')),
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!breathActive) return;
    const phases: Array<typeof breathPhase> = ['Inhale (4s)', 'Hold (4s)', 'Exhale (4s)', 'Rest (4s)'];
    const id = setInterval(() => {
      setBreathStep((prev) => {
        const next = (prev + 1) % 4;
        setBreathPhase(phases[next]);
        return next;
      });
    }, 4000);
    return () => clearInterval(id);
  }, [breathActive]);

  const switchTab = (tab: typeof activeTab) => {
    setActiveTab(tab);
    onNavigatePath(tab === 'overview' ? '/counselling' : `/counselling/${tab}`);
  };

  async function handleRunN3c(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        personName: n3cName.trim() || 'Individual A',
        relationshipContext: n3cContext,
        partnerComparisonConsent: n3cPartnerConsent,
        joinPairInviteCode: n3cJoinCode.trim() || undefined,
        characteristics: {
          communicationStyle: n3cComm,
          attachmentPattern: n3cAttach,
          coreValues: ['Respect', 'Trust', 'Growth'],
          temperament: 'Thoughtful',
          emotionalNeeds: ['Being heard', 'Stability'],
          expectations: 'Open dialogue without blame',
        },
        capacity: {
          emotionalMaturity: 4,
          empathy: n3cEmpathy,
          activeListening: n3cListening,
          conflictResolution: n3cConflict,
          patience: n3cPatience,
          responsibility: 4,
          willingnessToChange: n3cChange,
        },
        circumstances: {
          familyInterference: n3cFamily,
          financialStress: n3cFinance,
          workPressure: n3cWork,
          socialExpectations: 3,
          distanceOrTimeGap: 2,
          healthOrCaregivingLoad: 2,
          lifeStageNotes: '',
        },
      };
      const endpoint = currentUser ? '/api/hub/n3c/assessments' : '/api/public/counselling-hub/n3c-preview';
      const res = await apiRequest<{ assessment: N3cIndividualAssessment; report: N3cRelationshipReport }>(
        endpoint,
        { method: 'POST', body: JSON.stringify(payload) },
        token || undefined,
      );
      setN3cResult(res);
      setNotice('N3C Relationship Profile & 30-Day Improvement Plan generated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate N3C report.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRunHabit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        personName: habitName.trim() || 'Guest',
        habitType,
        customHabitName: habitType === 'Other Custom Habit' ? customHabit : undefined,
        frequencyPerWeek: habitFreq,
        dailyDurationOrQuantity: habitQty,
        readinessScore: habitReadiness,
        triggers: habitTriggers.split(',').map((s) => s.trim()).filter(Boolean),
        consequencesNoted: ['Focus & routine disruption'],
      };
      const endpoint = currentUser ? '/api/hub/habits' : '/api/public/counselling-hub/habit-preview';
      const res = await apiRequest<{ programme: HabitProgramme }>(
        endpoint,
        { method: 'POST', body: JSON.stringify(payload) },
        token || undefined,
      );
      setHabitResult(res.programme);
      setNotice('Confidential Break the Loop habit profile generated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to build habit plan.');
    } finally {
      setBusy(false);
    }
  }

  async function handleStressSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (currentUser) {
      setBusy(true);
      try {
        const res = await apiRequest<{
          record: { escalationGuidanceTriggered: boolean; weeklyPlanSuggestions: string[] };
        }>(
          '/api/hub/stress/check-in',
          {
            method: 'POST',
            body: JSON.stringify({
              mood: stressMood,
              stressScore,
              sleepHours,
              primaryStressors: ['Academic / Work Pressure'],
              journalEntry: journalText,
              breathingExerciseCompleted: breathStep > 0,
            }),
          },
          token || undefined,
        );
        setStressFeedback({
          escalation: res.record.escalationGuidanceTriggered,
          tips: res.record.weeklyPlanSuggestions,
        });
        setNotice('Daily wellbeing check-in saved privately.');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not save check-in.');
      } finally {
        setBusy(false);
      }
      return;
    }

    const escalation = stressScore >= 8 || stressMood === 'Overwhelmed';
    setStressFeedback({
      escalation,
      tips: [
        escalation
          ? 'High distress noticed — please reach out to a qualified counsellor or call Tele-MANAS (14416) for free 24×7 support.'
          : 'Your check-in has been reflected below. Consistent sleep and brief pauses reduce cumulative stress.',
        sleepHours < 6.5
          ? `Sleep logged at ${sleepHours}h — aim for a 30-minute earlier screen-free wind-down tonight.`
          : 'Healthy sleep window logged — keep protecting your rest.',
        'Use 4 cycles of Box Breathing before demanding study or work blocks.',
      ],
    });
  }

  async function handleBookAppointment(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        appointment: { id: string };
        emergencyGuidance: { urgent: boolean; message: string } | null;
      }>('/api/public/counselling-hub/book-appointment', {
        method: 'POST',
        body: JSON.stringify({
          clientUserId: currentUser?.id,
          clientName: bookName,
          clientEmail: bookEmail,
          clientPhone: bookPhone,
          category: bookCategory,
          mode: bookMode,
          preferredSlot: bookSlot,
          isMinorClient: bookMinor,
          concernSummary: bookConcern,
          consentAccepted: bookConsent,
        }),
      });
      setBookingConfirmation({
        id: res.appointment.id,
        urgent: Boolean(res.emergencyGuidance?.urgent),
        urgentMsg: res.emergencyGuidance?.message,
      });
      setBookConcern('');
      setNotice('Confidential counselling request logged — isolated strictly from School ERP.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not book appointment.');
    } finally {
      setBusy(false);
    }
  }

  async function handleClientAccountRegister(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        token: string;
        user: UserAccount;
        activeSchoolId: string | null;
      }>('/api/public/counselling-hub/register', {
        method: 'POST',
        body: JSON.stringify({
          accountScope: 'counselling_client',
          fullName: bookName || n3cName || 'Client',
          email: bookEmail,
          mobile: bookPhone,
          password: clientPassword,
          dateOfBirth: clientDob,
          city: clientCity,
          state: 'Haryana',
          classOrEducationLevel: 'Adult / Individual',
          selectedServiceId: 'svc-counselling-individual',
          freeTrial: true,
          consentAccepted: true,
          guardianName: clientGuardianName,
          guardianConsentConfirmed: clientGuardianConsent,
        }),
      });
      setClientSignupOpen(false);
      onAuthSuccess?.(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create confidential client account.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Rai Plus
            </button>
            <div className="flex items-center gap-2">
              <img src={RAI_PLUS_LOGO_URL} alt="The Counsellor AI" className="h-8 w-8 rounded-lg border border-[#D6B66D]/70 object-cover" />
              <div>
                <p className="font-display text-sm sm:text-base font-extrabold text-[#142B46] leading-none">
                  PERSONAL COUNSELLING <span className="text-[#937024]">| THE COUNSELLOR</span>
                </p>
                <p className="text-[10px] text-slate-500">Confidential · Isolated from School ERP · DPDP Compliant</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'overview', label: 'Services' },
              { id: 'n3c', label: 'N3C Relationship Model' },
              { id: 'habits', label: 'Break the Loop (Habits)' },
              { id: 'stress', label: 'Stress & Breathing' },
              { id: 'book', label: 'Book Session' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id as typeof activeTab)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === t.id
                    ? 'bg-[#142B46] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onNavigatePath('/student-hub')}
              className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
            >
              Student Hub →
            </button>
            {!currentUser && (
              <button
                type="button"
                onClick={() => setClientSignupOpen(true)}
                className="rounded-lg bg-[#D6B66D] px-3 py-1.5 text-xs font-extrabold text-[#142B46] hover:bg-[#E5C87E]"
              >
                Client Account
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Emergency Support Top Ribbon */}
      <div className="bg-slate-900 text-slate-100 px-4 py-2 text-[11px] flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span className="inline-flex items-center gap-1 font-bold text-amber-300">
          <PhoneCall className="h-3 w-3" /> Immediate Crisis Support (24×7 India):
        </span>
        {CRISIS_SUPPORT_HELPLINES.map((h) => (
          <span key={h.name}>
            <strong>{h.name.split('(')[0].trim()}:</strong> {h.number}
          </span>
        ))}
      </div>

      {notice && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center justify-between">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)}><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}
      {error && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)}><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-[#142B46] via-[#1C3D5E] to-[#0F2438] p-7 sm:p-10 text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#D6B66D]/20 px-3 py-1 text-xs font-bold text-[#F3D892]">
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>The Counsellor AI · Personal, Behavioural, Habit &amp; N3C Relationship Centre</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Understand Yourself. Improve Your Habits. Build Better Relationships. Become Your Best Self.
              </h1>
              <p className="text-sm text-slate-200 max-w-2xl leading-relaxed">
                Confidential counselling &amp; structured self-awareness tools for individuals, couples, parents, and students — strictly separated from School ERP records with qualified counsellor oversight.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => switchTab('n3c')}
                  className="rounded-xl bg-[#D6B66D] px-4 py-2.5 text-xs font-extrabold text-[#142B46] hover:bg-[#E5C87E]"
                >
                  Try Signature N3C Relationship Model
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('habits')}
                  className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
                >
                  Break the Loop (Habit Assessment)
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('book')}
                  className="rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
                >
                  Book Confidential 1-on-1 Session
                </button>
              </div>
            </div>
            <div className="lg:col-span-4 rounded-2xl bg-white/10 border border-white/15 p-5 space-y-2.5 text-xs">
              <p className="font-bold text-[#F3D892] uppercase tracking-wider text-[11px]">Privacy &amp; Ethical Commitments</p>
              <p className="flex items-start gap-2"><Lock className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />Adult counselling records are NEVER visible to parents or schools.</p>
              <p className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />Counsellors access ONLY clients explicitly assigned to them.</p>
              <p className="flex items-start gap-2"><AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />Non-diagnostic assessments with medical referral &amp; crisis escalation.</p>
            </div>
          </div>
        </section>

        {/* TAB 1: OVERVIEW OF ALL 6 COUNSELLING CATEGORIES + ILLUSTRATIVE FEES */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {COUNSELLING_CATEGORIES.map((cat) => (
                <div key={cat.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                      {cat.badge}
                    </span>
                    <h3 className="font-display text-lg font-extrabold text-[#142B46]">{cat.title}</h3>
                    <p className="text-[11px] font-semibold text-blue-900">{cat.focusAreas}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    {cat.id === 'relationship_n3c' && (
                      <button type="button" onClick={() => switchTab('n3c')} className="rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white">
                        Start N3C Assessment
                      </button>
                    )}
                    {cat.id === 'habit_transformation' && (
                      <button type="button" onClick={() => switchTab('habits')} className="rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white">
                        Open Break the Loop
                      </button>
                    )}
                    {cat.id === 'stress_wellbeing' && (
                      <button type="button" onClick={() => switchTab('stress')} className="rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white">
                        Stress &amp; Breathing Tools
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setBookCategory(cat.id);
                        switchTab('book');
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Book Session
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {services.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#142B46]">Personal Counselling Programmes &amp; Sessions</h3>
                    <p className="text-xs text-slate-500">Illustrative launch pricing configurable in Super Admin — excludes 18% GST.</p>
                  </div>
                  <button type="button" onClick={() => switchTab('book')} className="rounded-lg bg-[#142B46] px-4 py-2 text-xs font-bold text-white">
                    Schedule Confidential Session
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {services.map((s) => (
                    <div key={s.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                      <p className="text-sm font-extrabold text-[#142B46]">{s.name}</p>
                      <p className="text-lg font-extrabold font-mono text-amber-800">
                        ₹{s.priceInr}{s.maxPriceInr ? `–₹${s.maxPriceInr}` : ''} <span className="text-xs font-normal text-slate-500">/ {s.billingCycle}</span>
                      </p>
                      <p className="text-xs text-slate-600">{s.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SIGNATURE N3C RELATIONSHIP COUNSELLING MODEL */}
        {activeTab === 'n3c' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
              <div>
                <strong>Ethical Design Principle:</strong> {N3C_ETHICAL_DISCLAIMER}
              </div>
            </div>

            <form onSubmit={handleRunN3c} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-display text-xl font-extrabold text-[#142B46]">
                  N3C Assessment — Nature/Characteristics · Capacity · Circumstances
                </h2>
                <p className="text-xs text-slate-600">
                  Complete independently. With both individuals’ explicit consent, invite your partner/family member using your Pair Invite Code for a structured professional comparison.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
                  <input type="text" required value={n3cName} onChange={(e) => setN3cName(e.target.value)} placeholder="e.g., Priya" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Relationship Context</label>
                  <select value={n3cContext} onChange={(e) => setN3cContext(e.target.value as N3cIndividualAssessment['relationshipContext'])} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="Couple / Partner">Couple / Partner</option>
                    <option value="Parent & Child">Parent &amp; Child</option>
                    <option value="Family Members">Family Members</option>
                    <option value="Individual Self-Understanding">Individual Self-Understanding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Optional Partner Pair Code</label>
                  <input type="text" value={n3cJoinCode} onChange={(e) => setN3cJoinCode(e.target.value)} placeholder="e.g., N3C-AB12 (if invited)" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase" />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Dimension 1: Characteristics */}
                <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
                  <h3 className="font-display text-sm font-extrabold text-blue-950">1. Nature / Characteristics</h3>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Communication Style</label>
                    <select value={n3cComm} onChange={(e) => setN3cComm(e.target.value as N3cIndividualAssessment['characteristics']['communicationStyle'])} className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
                      <option value="Direct">Direct</option>
                      <option value="Reflective">Reflective</option>
                      <option value="Expressive">Expressive</option>
                      <option value="Avoidant under Stress">Avoidant under Stress</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Emotional Attachment Pattern</label>
                    <select value={n3cAttach} onChange={(e) => setN3cAttach(e.target.value as N3cIndividualAssessment['characteristics']['attachmentPattern'])} className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
                      <option value="Secure">Secure</option>
                      <option value="Anxious / Reassurance-Seeking">Anxious / Reassurance-Seeking</option>
                      <option value="Independent / Space-Seeking">Independent / Space-Seeking</option>
                      <option value="Mixed">Mixed</option>
                    </select>
                  </div>
                </div>

                {/* Dimension 2: Capacity */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5">
                  <h3 className="font-display text-sm font-extrabold text-emerald-950">2. Relational Capacity (1–5)</h3>
                  {[
                    { label: 'Empathy', val: n3cEmpathy, set: setN3cEmpathy },
                    { label: 'Active Listening', val: n3cListening, set: setN3cListening },
                    { label: 'Conflict Resolution', val: n3cConflict, set: setN3cConflict },
                    { label: 'Patience', val: n3cPatience, set: setN3cPatience },
                    { label: 'Willingness to Change', val: n3cChange, set: setN3cChange },
                  ].map((s) => (
                    <label key={s.label} className="block text-xs">
                      <div className="flex justify-between font-semibold text-slate-700"><span>{s.label}</span><span>{s.val}/5</span></div>
                      <input type="range" min={1} max={5} value={s.val} onChange={(e) => s.set(Number(e.target.value))} className="w-full accent-emerald-700" />
                    </label>
                  ))}
                </div>

                {/* Dimension 3: Circumstances */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2.5">
                  <h3 className="font-display text-sm font-extrabold text-amber-950">3. External Circumstances (1–5 Pressure)</h3>
                  {[
                    { label: 'Family Interference / Expectations', val: n3cFamily, set: setN3cFamily },
                    { label: 'Financial Stress', val: n3cFinance, set: setN3cFinance },
                    { label: 'Work / Schedule Pressure', val: n3cWork, set: setN3cWork },
                  ].map((s) => (
                    <label key={s.label} className="block text-xs">
                      <div className="flex justify-between font-semibold text-slate-700"><span>{s.label}</span><span>{s.val}/5</span></div>
                      <input type="range" min={1} max={5} value={s.val} onChange={(e) => s.set(Number(e.target.value))} className="w-full accent-amber-700" />
                    </label>
                  ))}
                  <label className="flex items-start gap-2 text-xs font-semibold text-slate-800 pt-2">
                    <input type="checkbox" checked={n3cPartnerConsent} onChange={(e) => setN3cPartnerConsent(e.target.checked)} className="mt-0.5" />
                    <span>Allow counsellor-assisted N3C comparison if my partner also consents.</span>
                  </label>
                </div>
              </div>

              <button type="submit" disabled={busy} className="rounded-xl bg-[#142B46] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#1E3B5C] disabled:opacity-50">
                {busy ? 'Generating N3C Report...' : 'Generate N3C Profile & 30-Day Improvement Plan'}
              </button>
            </form>

            {n3cResult && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-extrabold text-indigo-900">
                      Primary Finding: {n3cResult.report.primaryFrictionSource}
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-[#142B46] mt-2">
                      N3C Structured Relationship Report — {n3cResult.report.individualA.name}
                      {n3cResult.report.individualB ? ` & ${n3cResult.report.individualB.name}` : ''}
                    </h3>
                  </div>
                  <div className="rounded-xl bg-slate-100 px-4 py-2 text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-500">Partner Pair Invite Code</p>
                    <p className="font-mono text-sm font-extrabold text-[#142B46]">{n3cResult.assessment.pairInviteCode}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 space-y-1">
                    <p className="font-bold text-emerald-950">Shared Strengths</p>
                    {n3cResult.report.sharedStrengths.map((s) => <p key={s}>• {s}</p>)}
                  </div>
                  <div className="rounded-xl bg-blue-50 border border-blue-200 p-3.5 space-y-1">
                    <p className="font-bold text-blue-950">Characteristics &amp; Styles</p>
                    {n3cResult.report.characteristicDifferences.map((s) => <p key={s}>• {s}</p>)}
                  </div>
                  <div className="rounded-xl bg-purple-50 border border-purple-200 p-3.5 space-y-1">
                    <p className="font-bold text-purple-950">Capacity Building</p>
                    {n3cResult.report.capacityGaps.map((s) => <p key={s}>• {s}</p>)}
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-1">
                    <p className="font-bold text-amber-950">Circumstantial Pressures</p>
                    {n3cResult.report.circumstantialPressures.map((s) => <p key={s}>• {s}</p>)}
                  </div>
                </div>

                <div>
                  <h4 className="font-display text-sm font-bold text-[#142B46] mb-2">30-Day Relationship Improvement Plan</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {n3cResult.report.thirtyDayImprovementPlan.map((w) => (
                      <div key={w.week} className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1">
                        <p className="font-extrabold text-[#142B46]">{w.week} — {w.focus}</p>
                        <p><strong>Joint Exercise:</strong> {w.jointExercise}</p>
                        <p className="text-slate-600"><strong>Reflection:</strong> {w.individualReflection}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-3">
                  <strong>Counsellor Notes:</strong> {n3cResult.report.counsellorObservations}
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BREAK THE LOOP – HABIT TRANSFORMATION PROGRAMME */}
        {activeTab === 'habits' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-950 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" />
              <span>{SUBSTANCE_SAFETY_NOTICE}</span>
            </div>

            <form onSubmit={handleRunHabit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#142B46]">
                  Break the Loop – Build Better Habits
                </h2>
                <p className="text-xs text-slate-600">
                  Confidential baseline assessment covering Alcohol, Smoking, Mobile Addiction, Social Media, Gaming, Procrastination, or any custom habit.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
                  <input type="text" required value={habitName} onChange={(e) => setHabitName(e.target.value)} placeholder="Name or Alias" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Habit Area</label>
                  <select value={habitType} onChange={(e) => setHabitType(e.target.value as HabitType)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    {HABIT_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Frequency ({habitFreq} days/week)</label>
                  <input type="range" min={1} max={7} value={habitFreq} onChange={(e) => setHabitFreq(Number(e.target.value))} className="w-full accent-[#142B46] mt-2" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Readiness to Change ({habitReadiness}/10)</label>
                  <input type="range" min={1} max={10} value={habitReadiness} onChange={(e) => setHabitReadiness(Number(e.target.value))} className="w-full accent-emerald-700 mt-2" />
                </div>
                {habitType === 'Other Custom Habit' && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Custom Habit Name</label>
                    <input type="text" required value={customHabit} onChange={(e) => setCustomHabit(e.target.value)} placeholder="e.g., Late-night snacking / Nail biting" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Typical Daily Duration / Quantity</label>
                  <input type="text" value={habitQty} onChange={(e) => setHabitQty(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Primary Triggers (comma-separated)</label>
                  <input type="text" value={habitTriggers} onChange={(e) => setHabitTriggers(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </div>

              <button type="submit" disabled={busy} className="rounded-xl bg-[#142B46] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#1E3B5C]">
                {busy ? 'Generating Habit Profile...' : 'Generate Trigger Report & Habit Improvement Plan'}
              </button>
            </form>

            {habitResult && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#142B46]">{habitResult.baselineSummary}</h3>
                    <p className="text-xs text-slate-500">Triggers mapped: {habitResult.triggers.join(' · ')}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    habitResult.dependenceRiskLevel.startsWith('High') ? 'bg-rose-100 text-rose-900' : 'bg-amber-100 text-amber-900'
                  }`}>
                    Screening: {habitResult.dependenceRiskLevel}
                  </span>
                </div>
                {habitResult.medicalSafetyWarning && (
                  <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-4 text-xs font-semibold text-rose-950">
                    {habitResult.medicalSafetyWarning}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1.5">
                    <p className="font-bold text-emerald-950">Realistic Weekly Targets</p>
                    {habitResult.weeklyTargets.map((t) => <p key={t}>• {t}</p>)}
                  </div>
                  <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-4 space-y-1.5">
                    <p className="font-bold text-blue-950">Relapse-Prevention Strategy</p>
                    {habitResult.relapsePreventionPlan.map((t) => <p key={t}>• {t}</p>)}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: STRESS & EMOTIONAL WELLBEING + LIVE BOX BREATHING */}
        {activeTab === 'stress' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-900 to-[#142B46] p-6 text-white flex flex-col items-center justify-center text-center space-y-4">
              <Wind className="h-8 w-8 text-teal-300" />
              <h3 className="font-display text-xl font-extrabold">Guided Box Breathing (4-4-4-4)</h3>
              <p className="text-xs text-teal-100 max-w-xs">
                Calm exam anxiety, overthinking, or workplace tension in 60 seconds using steady 4-second cycles.
              </p>
              <div className={`h-32 w-32 rounded-full border-4 border-teal-300 flex items-center justify-center font-display text-sm font-extrabold transition-all duration-1000 ${
                breathActive && breathStep === 0 ? 'scale-110 bg-teal-400/30' : breathActive && breathStep === 2 ? 'scale-90 bg-white/10' : 'scale-100 bg-white/15'
              }`}>
                {breathActive ? breathPhase : 'Ready'}
              </div>
              <button
                type="button"
                onClick={() => setBreathActive((p) => !p)}
                className="rounded-xl bg-[#D6B66D] px-5 py-2 text-xs font-extrabold text-[#142B46]"
              >
                {breathActive ? 'Pause Breathing Timer' : 'Start 4-4-4-4 Breathing'}
              </button>
            </div>

            <form onSubmit={handleStressSubmit} className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#142B46]">Daily Mood &amp; Stress Self-Check (Non-Diagnostic)</h3>
                <p className="text-xs text-slate-500">Reflect privately — never auto-diagnoses mental health conditions; routes high distress to qualified professionals.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Current Mood</label>
                  <select value={stressMood} onChange={(e) => setStressMood(e.target.value as typeof stressMood)} className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs">
                    {['Calm', 'Focused', 'Tired', 'Stressed', 'Anxious', 'Overwhelmed'].map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stress Level ({stressScore}/10)</label>
                  <input type="range" min={1} max={10} value={stressScore} onChange={(e) => setStressScore(Number(e.target.value))} className="w-full accent-[#142B46] mt-2" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Last Night’s Sleep ({sleepHours}h)</label>
                  <input type="number" step={0.5} min={0} max={14} value={sleepHours} onChange={(e) => setSleepHours(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Private Journal Reflection</label>
                <textarea rows={3} value={journalText} onChange={(e) => setJournalText(e.target.value)} placeholder="What feels heaviest today, and what is one small calm step you can take?" className="w-full rounded-lg border border-slate-300 p-3 text-xs" />
              </div>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-bold text-white">
                Log Check-In &amp; Get Weekly Calm Plan
              </button>

              {stressFeedback && (
                <div className={`rounded-xl p-4 text-xs space-y-1.5 border ${stressFeedback.escalation ? 'bg-rose-50 border-rose-300 text-rose-950' : 'bg-emerald-50 border-emerald-200 text-emerald-950'}`}>
                  {stressFeedback.tips.map((t) => <p key={t}>• {t}</p>)}
                </div>
              )}
            </form>
          </div>
        )}

        {/* TAB 5: BOOK CONFIDENTIAL APPOINTMENT */}
        {activeTab === 'book' && (
          <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#142B46]">Book a Confidential Personal Counselling Session</h2>
              <p className="text-xs text-slate-600">
                Assigned strictly to a qualified counsellor — never shared with schools, admissions, or marketing modules.
              </p>
            </div>

            {bookingConfirmation ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
                <p className="text-sm font-extrabold text-emerald-950">Appointment Request Confirmed (Ref: {bookingConfirmation.id})</p>
                <p className="text-xs text-emerald-900">Our Counselling Manager will allocate a qualified counsellor to your private profile shortly.</p>
                {bookingConfirmation.urgent && (
                  <div className="rounded-lg bg-rose-100 border border-rose-300 p-3 text-xs font-bold text-rose-950">
                    {bookingConfirmation.urgentMsg}
                  </div>
                )}
                <button type="button" onClick={() => setBookingConfirmation(null)} className="rounded-lg bg-[#142B46] px-4 py-2 text-xs font-bold text-white">
                  Book Another Session
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookAppointment} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" required value={bookName} onChange={(e) => setBookName(e.target.value)} placeholder="Your Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="tel" required value={bookPhone} onChange={(e) => setBookPhone(e.target.value)} placeholder="Mobile Number" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="email" required value={bookEmail} onChange={(e) => setBookEmail(e.target.value)} placeholder="Email Address" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <select value={bookCategory} onChange={(e) => setBookCategory(e.target.value as CounsellingCategoryId)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    {COUNSELLING_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                  <select value={bookMode} onChange={(e) => setBookMode(e.target.value as typeof bookMode)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="Video Session">Video Session</option>
                    <option value="Audio Session">Audio Session</option>
                    <option value="In-Person (Centre)">In-Person (Centre)</option>
                  </select>
                  <input type="text" value={bookSlot} onChange={(e) => setBookSlot(e.target.value)} placeholder="Preferred Time Slot" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <textarea rows={3} required value={bookConcern} onChange={(e) => setBookConcern(e.target.value)} placeholder="Briefly describe what you would like support with..." className="w-full rounded-lg border border-slate-300 p-3 text-sm" />
                <label className="flex items-start gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={bookMinor} onChange={(e) => setBookMinor(e.target.checked)} className="mt-0.5" />
                  <span>Client is under 18 (guardian consent &amp; safeguarding protocol will apply).</span>
                </label>
                <label className="flex items-start gap-2 text-xs font-semibold text-slate-800">
                  <input type="checkbox" required checked={bookConsent} onChange={(e) => setBookConsent(e.target.checked)} className="mt-0.5" />
                  <span>I understand this counselling service is confidential, separate from School ERP, and non-emergency (for emergencies call 14416 / 112).</span>
                </label>
                <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#142B46] py-3 text-sm font-extrabold text-white hover:bg-[#1E3B5C]">
                  {busy ? 'Submitting...' : 'Confirm Confidential Booking Request'}
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-slate-100">
              <RaiPlusPaymentCard compact />
            </div>
          </div>
        )}
      </main>

      {/* Quick Confidential Client Account Modal */}
      {clientSignupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-extrabold text-[#142B46]">Create Confidential Client Account</h3>
              <button type="button" onClick={() => setClientSignupOpen(false)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            <form onSubmit={handleClientAccountRegister} className="space-y-3">
              <input type="text" required value={bookName} onChange={(e) => setBookName(e.target.value)} placeholder="Full Name" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input type="email" required value={bookEmail} onChange={(e) => setBookEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input type="tel" required value={bookPhone} onChange={(e) => setBookPhone(e.target.value)} placeholder="Mobile" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] font-bold text-slate-600">Date of Birth
                  <input type="date" required value={clientDob} onChange={(e) => setClientDob(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs mt-0.5" />
                </label>
                <label className="text-[11px] font-bold text-slate-600">Password (min 6)
                  <input type="password" required minLength={6} value={clientPassword} onChange={(e) => setClientPassword(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs mt-0.5" />
                </label>
              </div>
              <input type="text" value={clientCity} onChange={(e) => setClientCity(e.target.value)} placeholder="City" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="text" value={clientGuardianName} onChange={(e) => setClientGuardianName(e.target.value)} placeholder="Guardian Name (required only if under 18)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
              {clientGuardianName && (
                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={clientGuardianConsent} onChange={(e) => setClientGuardianConsent(e.target.checked)} />
                  <span>Guardian consent confirmed for minor account.</span>
                </label>
              )}
              <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#142B46] py-2.5 text-sm font-bold text-white">
                {busy ? 'Creating Account...' : 'Create Private Account'}
              </button>
              <p className="text-[11px] text-center text-slate-500">
                Already registered? <button type="button" onClick={() => { setClientSignupOpen(false); onOpenLogin(); }} className="font-bold text-blue-800 underline">Sign In</button>
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
