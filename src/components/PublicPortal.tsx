import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  Building2,
  Bus,
  Calculator,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  HeartHandshake,
  Layers,
  Lock,
  Medal,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import type { BlogArticle, UserAccount } from '../types';
import type { PublicDemoAccount } from './UnifiedLoginModal';
import { PublicInteractivePreview } from './PublicInteractivePreview';
import {
  FloatingWhatsAppDemoButton,
  PublicPricingAndRoiSection,
} from './PublicMarketingEnhancements';
import {
  CareerIntelligenceLandingPage,
  DynamicPricingPage,
  SsbAcademyLandingPage,
} from './public/FlagshipPublicPages';
import {
  DemoContactForm,
  PublicSeoPages,
  type PublicSeoSlug,
} from './public/PublicSeoPages';
import { applyPublicPageSeo, initGa4IfConfigured, trackAnalyticsEvent } from '../utils/seoClient';
import { RAI_PLUS_LOGO_URL } from '../utils/transportEngine';

export interface PublicSchoolSummary {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  board: string;
}

interface PublicPortalProps {
  schoolsCount: number;
  schools?: PublicSchoolSummary[];
  demoAccounts?: PublicDemoAccount[];
  publishedBlogs: BlogArticle[];
  onOpenLogin: () => void;
  onOpenStudyPlanner?: (path?: string) => void;
  onQuickLoginRole?: (userId: string) => Promise<void>;
  onAuthSuccess?: (payload: {
    token: string;
    user: UserAccount;
    activeSchoolId: string | null;
  }) => void;
}

type PublicView = 'home' | 'ssb_academy' | 'career_intelligence' | 'pricing' | PublicSeoSlug;

const NAV_ITEMS: Array<{
  label: string;
  path: string;
  view?: PublicView;
  externalPublic?: boolean;
}> = [
  { label: 'Home', path: '/', view: 'home' },
  { label: 'Platform', path: '/platform', view: 'platform' },
  { label: 'Pricing', path: '/pricing', view: 'pricing' },
  { label: 'SSB Prep', path: '/ssb-academy', view: 'ssb_academy' },
  { label: 'Student Hub', path: '/student-hub', externalPublic: true },
  { label: 'Counselling', path: '/counselling', externalPublic: true },
  { label: 'Study IQ', path: '/study-planner', externalPublic: true },
  { label: 'Contact', path: '/contact', view: 'contact' },
];

function parsePublicViewFromPath(pathname: string): PublicView {
  const clean = (pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/platform') return 'platform';
  if (clean === '/solutions') return 'solutions';
  if (clean === '/ai-solutions') return 'ai-solutions';
  if (clean === '/pricing') return 'pricing';
  if (clean === '/ssb-academy' || clean === '/products/ssb-academy') return 'ssb_academy';
  if (clean === '/career-intelligence' || clean === '/products/career-intelligence') return 'career_intelligence';
  if (clean === '/about') return 'about';
  if (clean === '/resources' || clean.startsWith('/resources/')) return 'resources';
  if (clean === '/contact') return 'contact';
  if (clean === '/privacy') return 'privacy';
  if (clean === '/terms') return 'terms';
  return 'home';
}

const IMPACT_HOOKS = [
  {
    icon: Clock,
    metric: '10+ Hours Saved',
    unit: 'per teacher, every week',
    title: 'Zero Register & Excel Drudgery',
    before: 'Paper attendance registers, manual diary notes & late-night report card spreadsheets.',
    after: '30-second one-go batch attendance, 1-tap notebook checks & auto-compiled report cards.',
    accent: 'text-blue-900 bg-blue-50 border-blue-200',
  },
  {
    icon: Wallet,
    metric: '25–40% Faster',
    unit: 'on-time fee recovery',
    title: 'Stop Fee Leakage & Delayed Collections',
    before: 'Untracked sibling balances, manual receipt books & awkward follow-up phone calls.',
    after: 'Automated monthly/quarterly ledgers, sibling family accounts & instant parent SMS reminders.',
    accent: 'text-emerald-900 bg-emerald-50 border-emerald-200',
  },
  {
    icon: TrendingUp,
    metric: '3× Faster',
    unit: 'management decisions',
    title: 'Real-Time Owner & Principal Control Room',
    before: 'Waiting days for clerk summaries across campuses, classes, fees & attendance.',
    after: 'Live multi-campus dashboard for fee inflows, absentees, staff workload & syllabus pace.',
    accent: 'text-amber-900 bg-amber-50 border-amber-200',
  },
  {
    icon: ShieldCheck,
    metric: '100% Live',
    unit: 'campus & bus visibility',
    title: 'Digital Visitor Register, Photo Gate Pass & GPS',
    before: 'Unverified paper gate slips and anxious parent calls about bus delays.',
    after: 'Photo gate passes, Morning/Evening bus boarding logs, live GPS & instant parent SMS alerts.',
    accent: 'text-violet-900 bg-violet-50 border-violet-200',
  },
];

const SCHOOL_ECOSYSTEM_CARDS = [
  {
    id: 'erp-finance',
    icon: Building2,
    badge: 'School ERP & Finance 360°',
    name: 'Fees, Attendance, Gate Pass & GPS Transport',
    summary:
      'Run K–12 schools, coaching institutes, or multi-campus groups with strict tenant isolation and custom module allotment.',
    points: [
      'Monthly/quarterly fee ledgers, sibling billing & salary governance',
      'Morning/Evening bus boarding + School In/Out RFID/manual attendance',
      'Digital Visitor Register, Photo Gate Pass & live bus GPS with SMS alerts',
    ],
    cta: 'Explore School ERP',
    path: '/platform',
    external: false,
  },
  {
    id: 'learning-hub',
    icon: BookOpenCheck,
    badge: 'Unified Class Learning Hub',
    name: '279 Chapters, 48 Storyboards & Interactive Lab',
    summary:
      'All class learning content merged into one studio—giving teachers ready visual lessons and students active recall.',
    points: [
      '279 CBSE/HBSE chapters + 48 animated Class 11–12 storyboards + Class 10 Hub (82 ch)',
      'Quick Revision Arena, 2,422 Study Games, Concept Labs & Virtual Soroban',
      'Built-in Teacher "Raise Content Query" button to request edits on any page',
    ],
    cta: 'Explore AI & Learning Hub',
    path: '/ai-solutions',
    external: false,
  },
  {
    id: 'student-intel',
    icon: Brain,
    badge: 'NEP 2020 Student Intelligence',
    name: 'Student 360°, 15 OLQs & VCIP Cognitive Profiles',
    summary:
      'Go beyond rote exam percentages with longitudinal cognitive reasoning, character traits, and protected clinical care.',
    points: [
      '6-domain VCIP cognitive progression charts & 15 Officer-Like Qualities (OLQs)',
      'Reading & numeracy screening with targeted remedial tracking',
      'Role-protected Clinical & Remedial Care records for authorized specialists',
    ],
    cta: 'Explore Student Intelligence',
    path: '/ai-solutions',
    external: false,
  },
  {
    id: 'admission-strategist',
    icon: Compass,
    badge: 'Flagship · Adaptive Growth Engine',
    name: 'AI Admission Strategist, CRM & Auto Plan A–E',
    summary:
      'Live ERP-connected admission control room that automatically re-plans into Plan B, C, D, or E if live admissions slip.',
    points: [
      'Auto-shifts across Plan A → E (Referrals, Scholarships, Field Blitz & Retention Shield)',
      'Customizable Teacher Admission Team with 1-click target allotment & feasibility doubts',
      'Realistic 6–8% net annual revenue modeling (10% ceiling + bad-debt & retention protection)',
    ],
    cta: 'Explore Admission Strategist',
    path: '/platform',
    external: false,
  },
];

const DIRECT_B2C_PRODUCTS = [
  {
    id: 'student-hub-trial',
    icon: UserPlus,
    badge: '7-Day Free Trial · Direct Access',
    name: 'Individual Student Registration (Student Hub)',
    summary:
      'No school ERP needed. Any Class 6–12 student or independent learner can register directly and start a 7-day free trial in 60 seconds.',
    highlights: [
      'Class-locked Learning Hub (Chapters, Animated Storyboards & Visual Packs)',
      'Quick Revision Arena, Study Games & Interactive Concept Labs',
      'Daily Brain Gym & longitudinal cognitive skill tracking',
    ],
    primaryCta: 'Start 7-Day Free Trial',
    primaryPath: '/student-hub/register',
    secondaryCta: 'Explore Student Hub',
    secondaryPath: '/student-hub',
    accentBg: 'from-[#142B46] to-[#1E3B5C]',
  },
  {
    id: 'personal-counselling',
    icon: HeartHandshake,
    badge: '1-on-1 Confidential Guidance',
    name: 'Personal Counselling & N3C Clarity',
    summary:
      'Structured 1-on-1 personal counselling for students, parents, and young adults—covering exam stress, focus, stream selection, and career roadmaps.',
    highlights: [
      'Confidential 1-on-1 booking with verified counsellors',
      'N3C developmental & parent-child alignment framework',
      'Actionable career clarity & SSB preparation guidance',
    ],
    primaryCta: 'Book 1-on-1 Counselling',
    primaryPath: '/counselling/book',
    secondaryCta: 'Explore Counselling',
    secondaryPath: '/counselling',
    accentBg: 'from-[#0F4C5C] to-[#1B6B7A]',
  },
  {
    id: 'study-iq',
    icon: CalendarCheck2,
    badge: 'Board & Competitive Exams',
    name: 'Study IQ · Smart Study Planner',
    summary:
      'Turn syllabus overwhelm into a daily, achievable exam countdown for CBSE, HBSE, IIT-JEE, NEET & NDA—with live Parent Share Links.',
    highlights: [
      'Chapter-by-chapter daily revision schedules & milestone tracking',
      'Instant Parent Share Code so parents monitor progress without nagging',
      'Built-in backlog recovery & high-yield exam revision focus',
    ],
    primaryCta: 'Launch Study IQ Planner',
    primaryPath: '/study-planner',
    secondaryCta: 'View Study Resources',
    secondaryPath: '/resources',
    accentBg: 'from-[#4C1D95] to-[#6D28D9]',
  },
];

const AUDIENCE_SOLUTIONS = [
  {
    id: 'owners',
    icon: Building2,
    role: 'School Owners & Directors',
    hook: '25–40% faster fee recovery & multi-campus clarity',
    headline: 'Control every campus, fee ledger, and operational metric from one Director view.',
    points: [
      'Live collection vs. pending dues across K–12 schools and coaching campuses',
      'Enable only the exact modules each branch wants (e.g., Fees + Gate Pass + Bus GPS)',
      'Complete audit logs for user creation, fee receipts, and staff payroll',
    ],
  },
  {
    id: 'principals',
    icon: ShieldCheck,
    role: 'Principals & Administrators',
    hook: '3× faster daily academic & campus decisions',
    headline: 'Spot absent students, syllabus gaps, and gate activity in seconds—not days.',
    points: [
      'Create and manage teacher, staff, student & parent accounts with strict RBAC',
      'Monitor digital visitor register, photo gate passes, and morning/evening bus boarding',
      'Approve report cards and review teacher content edit queries in one click',
    ],
  },
  {
    id: 'teachers',
    icon: GraduationCap,
    role: 'Teachers',
    hook: 'Save 10+ hours every single week',
    headline: 'Finish attendance, notebooks, and lesson prep in minutes so you can focus on students.',
    points: [
      '30-second one-go batch attendance and notebook checking',
      'Teach directly from 279 unified chapters, 48 animated storyboards & Interactive Lab',
      'Raise content edit queries on any slide or chapter directly from the hub',
    ],
  },
  {
    id: 'families',
    icon: Users,
    role: 'Parents & Students',
    hook: 'Real-time safety alerts + 7-day free student hub trial',
    headline: 'Peace of mind for parents and structured, enjoyable daily revision for students.',
    points: [
      'Instant School In/Out & Morning/Evening bus boarding SMS updates and fee receipts',
      'Class-locked Learning Hub, Animated Storyboards, Study Games & Study IQ Planner',
      'Direct access to 1-on-1 Personal Counselling & career clarity pathways',
    ],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Register your institution (or student trial)',
    description:
      'Schools choose their exact module bundle (ERP essentials to full AI Intelligence); independent students start a 7-day free trial immediately.',
  },
  {
    step: '02',
    title: 'Configure your campus ecosystem',
    description:
      'We set up your isolated school tenant, classes, fee structure, GPS bus routes, and secure role-based login IDs in days—not months.',
  },
  {
    step: '03',
    title: 'Save hours, recover fees & elevate results',
    description:
      'Teachers reclaim 10+ hours/week, management acts on live data, and students revise faster with storyboards, games & Study IQ.',
  },
];

export const PublicPortal: React.FC<PublicPortalProps> = ({
  publishedBlogs,
  onOpenLogin,
  onOpenStudyPlanner,
  onAuthSuccess,
}) => {
  const [activeView, setActiveView] = useState<PublicView>(() =>
    typeof window === 'undefined' ? 'home' : parsePublicViewFromPath(window.location.pathname),
  );
  const [heroAudience, setHeroAudience] = useState<'schools' | 'students'>('schools');
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const isHi = lang === 'hi';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedAudience, setSelectedAudience] = useState<string>('owners');

  // Interactive School ROI & Edition Estimator state
  const [roiTeachers, setRoiTeachers] = useState<number>(35);
  const [roiStudents, setRoiStudents] = useState<number>(600);
  const [roiEdition, setRoiEdition] = useState<'foundation' | 'growth' | 'intelligence' | 'infinity'>('intelligence');
  const [activePublicPlan, setActivePublicPlan] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('A');

  const ROI_EDITIONS: Array<{
    id: 'foundation' | 'growth' | 'intelligence' | 'infinity';
    label: string;
    rate: number;
  }> = [
    { id: 'foundation', label: 'Foundation', rate: 199 },
    { id: 'growth', label: 'Growth', rate: 399 },
    { id: 'intelligence', label: 'Intelligence', rate: 649 },
    { id: 'infinity', label: 'Infinity', rate: 999 },
  ];

  const activeRoiEdition = ROI_EDITIONS.find((e) => e.id === roiEdition) || ROI_EDITIONS[2];
  const weeklyTeacherHoursSaved = roiTeachers * 10;
  const monthlyTeacherHoursSaved = weeklyTeacherHoursSaved * 4;
  const yearlyTeacherHoursSaved = weeklyTeacherHoursSaved * 36;
  // Conservative benchmark: ₹2,500 avg monthly fee, improving on-time recovery on ~18% delayed pool
  const estimatedMonthlyFeeAcceleratedLakhs = ((roiStudents * 2500 * 0.18) / 100000).toFixed(1);
  // Conservative annual value of reclaimed teacher hours (@ ₹220/hr) + administrative savings
  const estimatedAnnualSavingsLakhs = (
    (yearlyTeacherHoursSaved * 220 + roiStudents * 450) /
    100000
  ).toFixed(1);
  const estimatedEditionAnnualLakhs = ((roiStudents * activeRoiEdition.rate) / 100000).toFixed(2);

  useEffect(() => {
    initGa4IfConfigured();
    const path = typeof window !== 'undefined' ? window.location.pathname : '/';
    applyPublicPageSeo(path, false);
    trackAnalyticsEvent('page_view', { page_path: path });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const nextView = parsePublicViewFromPath(window.location.pathname);
      setActiveView(nextView);
      applyPublicPageSeo(window.location.pathname, false);
      trackAnalyticsEvent('page_view', { page_path: window.location.pathname });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  function navigateInternal(path: string) {
    const nextView = parsePublicViewFromPath(path);
    setActiveView(nextView);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== path) {
        window.history.pushState({}, '', path);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      applyPublicPageSeo(path, false);
      trackAnalyticsEvent('page_view', { page_path: path });
    }
  }

  function handlePublicProductRoute(path: string, source: string) {
    trackAnalyticsEvent('explore_rai_plus', { source, target: path });
    setMobileMenuOpen(false);
    onOpenStudyPlanner?.(path);
  }

  function handleBookDemoClick(source: string) {
    trackAnalyticsEvent('book_demo_click', { source });
    if (activeView === 'home') {
      const el = document.getElementById('book-demo-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setMobileMenuOpen(false);
        return;
      }
    }
    navigateInternal('/contact');
  }

  function handleLoginClick(source: string) {
    trackAnalyticsEvent('login_click', { source });
    setMobileMenuOpen(false);
    onOpenLogin();
  }

  const activeAudienceData =
    AUDIENCE_SOLUTIONS.find((a) => a.id === selectedAudience) || AUDIENCE_SOLUTIONS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5EC] text-[#142B46] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[#142B46] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* ROYAL INSTITUTIONAL STICKY HEADER (CONCEPT 1) */}
      <header className="sticky top-0 z-40 border-b border-[#E6DAC3] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateInternal('/');
            }}
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142B46] rounded-lg"
          >
            <img
              src={RAI_PLUS_LOGO_URL}
              alt="The Counsellor AI — Rai Plus logo"
              width={38}
              height={38}
              className="h-9 w-9 rounded-lg border border-[#D6B66D]/80 object-cover bg-[#F3E6D8]"
            />
            <div className="leading-tight">
              <span className="flex items-baseline gap-1.5 text-sm font-extrabold tracking-tight text-[#142B46]">
                <span>RAI PLUS</span>
                <span className="text-[#D6B66D] font-normal">|</span>
                <span className="font-bold text-slate-700">The Counsellor AI</span>
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#937024]">
                Education Intelligence Ecosystem
              </span>
            </div>
          </a>

          <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = item.view ? activeView === item.view : false;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.externalPublic) {
                      handlePublicProductRoute(item.path, 'header_nav');
                    } else {
                      navigateInternal(item.path);
                    }
                  }}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FAF5EC] text-[#142B46] border border-[#E6DAC3]'
                      : 'text-slate-600 hover:bg-[#FAF5EC]/70 hover:text-[#142B46]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-[#E6DAC3] bg-[#FAF5EC] p-0.5 text-[11px] font-bold"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  !isHi ? 'bg-[#142B46] text-white' : 'text-slate-600 hover:text-[#142B46]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-full px-2.5 py-1 transition-colors ${
                  isHi ? 'bg-[#142B46] text-white' : 'text-slate-600 hover:text-[#142B46]'
                }`}
              >
                हिं
              </button>
            </div>
            <button
              type="button"
              data-testid="public-header-login-btn"
              onClick={() => handleLoginClick('header')}
              className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#142B46] hover:bg-[#FAF5EC] transition-colors min-h-[40px]"
            >
              {isHi ? 'पोर्टल लॉगिन' : 'Portal Login'}
            </button>
            <button
              type="button"
              data-testid="public-header-demo-btn"
              onClick={() => handleBookDemoClick('header')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C] shadow-xs transition-colors min-h-[40px]"
            >
              {isHi ? 'डेमो बुक करें' : 'Book a Demo'}
              <ArrowRight className="h-3.5 w-3.5 text-[#D6B66D]" />
            </button>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoginClick('mobile-header')}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 min-h-[44px]"
            >
              Login
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 shadow-lg"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.view ? activeView === item.view : false;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.externalPublic) {
                      handlePublicProductRoute(item.path, 'mobile_nav');
                    } else {
                      navigateInternal(item.path);
                    }
                  }}
                  className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium min-h-[44px] ${
                    isActive
                      ? 'bg-slate-100 text-[#142B46] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handlePublicProductRoute('/student-hub/register', 'mobile_drawer_trial')}
                className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs font-bold text-amber-950 min-h-[44px]"
              >
                7-Day Free Trial
              </button>
              <button
                type="button"
                onClick={() => handleBookDemoClick('mobile-drawer')}
                className="rounded-xl bg-[#142B46] px-3 py-2.5 text-xs font-semibold text-white min-h-[44px]"
              >
                Book a Demo
              </button>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {activeView === 'ssb_academy' ? (
          <SsbAcademyLandingPage
            onBackHome={() => navigateInternal('/')}
            onNavigatePricing={() => navigateInternal('/pricing')}
            onOpenLogin={() => handleLoginClick('ssb_page')}
            onRegistered={(payload) => onAuthSuccess?.(payload)}
          />
        ) : activeView === 'career_intelligence' ? (
          <CareerIntelligenceLandingPage
            onBackHome={() => navigateInternal('/')}
            onNavigatePricing={() => navigateInternal('/pricing')}
            onOpenLogin={() => handleLoginClick('career_page')}
            onRegistered={(payload) => onAuthSuccess?.(payload)}
          />
        ) : activeView === 'pricing' ? (
          <DynamicPricingPage
            onBackHome={() => navigateInternal('/')}
            onNavigateSsb={() => navigateInternal('/ssb-academy')}
            onNavigateCareer={() => navigateInternal('/career-intelligence')}
          />
        ) : activeView !== 'home' ? (
          <PublicSeoPages
            slug={activeView}
            publishedBlogs={publishedBlogs}
            onNavigate={navigateInternal}
            onOpenLogin={() => handleLoginClick(`page-${activeView}`)}
            onOpenExternalPublic={(p) => handlePublicProductRoute(p, `page-${activeView}`)}
          />
        ) : (
          <>
            {/* SECTION 1 — CONCEPT 1: ROYAL INSTITUTIONAL SAAS HERO (WARM IVORY + NAVY & GOLD) */}
            <section
              id="section-home"
              className="relative overflow-hidden border-b border-[#E6DAC3] bg-gradient-to-b from-[#FAF5EC] via-[#FDF9F1] to-[#F3EAD8]"
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                  <div className="lg:col-span-6 space-y-6">
                    {/* Dual-Audience Instant Switcher */}
                    <div
                      className="inline-flex rounded-full border border-[#DFD2B8] bg-white/90 p-1 shadow-xs"
                      role="tablist"
                      aria-label="Choose your journey"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={heroAudience === 'schools'}
                        data-testid="hero-switch-schools"
                        onClick={() => setHeroAudience('schools')}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                          heroAudience === 'schools'
                            ? 'bg-[#142B46] text-white shadow-xs'
                            : 'text-slate-600 hover:text-[#142B46]'
                        }`}
                      >
                        {isHi ? 'स्कूल और कोचिंग के लिए' : 'For Schools & Coaching'}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={heroAudience === 'students'}
                        data-testid="hero-switch-students"
                        onClick={() => setHeroAudience('students')}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                          heroAudience === 'students'
                            ? 'bg-[#142B46] text-white shadow-xs'
                            : 'text-slate-600 hover:text-[#142B46]'
                        }`}
                      >
                        {isHi ? 'छात्रों और अभिभावकों के लिए' : 'For Students & Parents'}
                      </button>
                    </div>

                    {heroAudience === 'schools' ? (
                      <>
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#D6B66D]/70 bg-white/80 px-3.5 py-1 text-[11px] font-bold text-[#142B46]">
                          <Sparkles className="h-3.5 w-3.5 text-[#B88D38]" />
                          <span>More Than an ERP · Complete Education Intelligence Ecosystem</span>
                        </div>
                        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B46] leading-[1.07]">
                          More Than an ERP. A Complete Education Intelligence Ecosystem.
                        </h1>
                        <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl">
                          Uniting campus operations, <strong className="text-[#142B46]">10+ weekly teacher hours saved</strong>, <strong className="text-[#142B46]">25–40% faster fee recovery</strong>, 48 Animated Storyboards, Interactive Labs, SSB Prep &amp; 4D N3C Counselling in one unified platform.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            data-testid="hero-book-demo-btn"
                            onClick={() => handleBookDemoClick('hero_schools')}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#142B46] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#1E3B5C] shadow-md shadow-[#142B46]/15 transition-all min-h-[48px]"
                          >
                            Book a Live Demo
                            <ArrowRight className="h-4 w-4 text-[#D6B66D]" />
                          </button>
                          <button
                            type="button"
                            data-testid="hero-explore-platform-btn"
                            onClick={() => handlePublicProductRoute('/student-hub/register', 'hero_trial_gold')}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#D6B66D] px-6 py-3.5 text-sm font-extrabold text-[#142B46] hover:bg-[#E4C77F] shadow-sm transition-all min-h-[48px]"
                          >
                            Start 7-Day Free Trial
                          </button>
                        </div>
                        {/* 3 Crisp White KPI Cards with Gold Left Accent (Concept 1) */}
                        <div className="grid grid-cols-3 gap-3 pt-2">
                          <div className="rounded-xl border border-[#E6DAC3] border-l-4 border-l-[#D6B66D] bg-white px-3.5 py-3 shadow-xs">
                            <p className="text-base sm:text-lg font-extrabold text-[#142B46]">10+ hrs/wk</p>
                            <p className="text-[11px] font-medium text-slate-600">Saved per Teacher</p>
                          </div>
                          <div className="rounded-xl border border-[#E6DAC3] border-l-4 border-l-[#D6B66D] bg-white px-3.5 py-3 shadow-xs">
                            <p className="text-base sm:text-lg font-extrabold text-[#142B46]">25–40%</p>
                            <p className="text-[11px] font-medium text-slate-600">Faster Fee Recovery</p>
                          </div>
                          <div className="rounded-xl border border-[#E6DAC3] border-l-4 border-l-[#D6B66D] bg-white px-3.5 py-3 shadow-xs">
                            <p className="text-base sm:text-lg font-extrabold text-[#142B46]">3× Faster</p>
                            <p className="text-[11px] font-medium text-slate-600">Campus Decisions</p>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#D6B66D]/70 bg-white/80 px-3.5 py-1 text-[11px] font-bold text-[#142B46]">
                          <Sparkles className="h-3.5 w-3.5 text-[#B88D38]" />
                          <span>Direct Student &amp; Parent Access · Zero School ERP Needed</span>
                        </div>
                        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B46] leading-[1.07]">
                          279 Chapters, Animated Storyboards, Personal Counselling &amp; Study IQ.
                        </h1>
                        <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl">
                          Open to every student &amp; parent independently. Start your <strong className="text-[#142B46]">7-Day Free Trial</strong>, build a board/JEE/NEET/NDA study timetable, try Perception Games &amp; Labs, or book confidential 1-on-1 counselling.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            data-testid="hero-start-trial-btn"
                            onClick={() => handlePublicProductRoute('/student-hub/register', 'hero_students')}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#D6B66D] px-6 py-3.5 text-sm font-extrabold text-[#142B46] hover:bg-[#E4C77F] shadow-sm transition-all min-h-[48px]"
                          >
                            Start 7-Day Free Trial
                            <ArrowRight className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePublicProductRoute('/counselling/book', 'hero_counselling')}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#142B46] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#1E3B5C] transition-all min-h-[48px]"
                          >
                            Book 1-on-1 Counselling
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-3 pt-2">
                          <div className="rounded-xl border border-[#E6DAC3] border-l-4 border-l-[#D6B66D] bg-white px-3.5 py-3 shadow-xs">
                            <p className="text-base sm:text-lg font-extrabold text-[#142B46]">279 Ch + 48</p>
                            <p className="text-[11px] font-medium text-slate-600">Animated Storyboards</p>
                          </div>
                          <div className="rounded-xl border border-[#E6DAC3] border-l-4 border-l-[#D6B66D] bg-white px-3.5 py-3 shadow-xs">
                            <p className="text-base sm:text-lg font-extrabold text-[#142B46]">4D N3C</p>
                            <p className="text-[11px] font-medium text-slate-600">Private Counselling</p>
                          </div>
                          <div className="rounded-xl border border-[#E6DAC3] border-l-4 border-l-[#D6B66D] bg-white px-3.5 py-3 shadow-xs">
                            <p className="text-base sm:text-lg font-extrabold text-[#142B46]">100 Sets</p>
                            <p className="text-[11px] font-medium text-slate-600">SSB Prep + Free Career</p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Concept 1 Right Column: Campus Visual + Overlapping VCIP Cognitive Radar + 4 Mini Ecosystem Tiles */}
                  <div className="lg:col-span-6">
                    <div className="relative rounded-3xl border border-[#E4D7BE] bg-white p-4 sm:p-5 shadow-2xl shadow-[#142B46]/10 space-y-4">
                      <div className="relative">
                        <div className="overflow-hidden rounded-2xl border border-[#E6DAC3]">
                          <img
                            src="/assets/images/hero_campus_india_1794713007660.jpg"
                            alt="Rai Plus Education Intelligence Ecosystem campus showcase"
                            width={800}
                            height={460}
                            loading="eager"
                            decoding="async"
                            className="w-full h-52 sm:h-60 object-cover"
                          />
                        </div>

                        {/* Floating VCIP Cognitive Radar Overlay Card (Concept 1 signature) */}
                        <div className="hidden sm:block absolute -bottom-10 right-3 w-48 rounded-2xl border border-[#E6DAC3] bg-white/95 backdrop-blur-sm p-3 shadow-xl shadow-[#142B46]/15">
                          <p className="text-[10px] font-extrabold text-[#142B46] text-center tracking-wide">
                            VCIP Cognitive Radar
                          </p>
                          <svg viewBox="0 0 160 130" className="w-full h-24 mt-1">
                            {/* Outer & inner hexagon rings */}
                            <polygon points="80,18 126,42 126,88 80,112 34,88 34,42" fill="#FAF5EC" stroke="#DFD2B8" strokeWidth="1" />
                            <polygon points="80,34 112,51 112,79 80,96 48,79 48,51" fill="none" stroke="#DFD2B8" strokeWidth="1" />
                            <polygon points="80,50 98,59 98,71 80,80 62,71 62,59" fill="none" stroke="#E6DAC3" strokeWidth="1" />
                            {/* Cognitive profile polygon */}
                            <polygon
                              points="80,24 114,48 110,84 80,100 44,82 54,48"
                              fill="rgba(20, 43, 70, 0.72)"
                              stroke="#D6B66D"
                              strokeWidth="2"
                            />
                            <text x="80" y="12" textAnchor="middle" fill="#142B46" fontSize="8" fontWeight="700">EQ</text>
                            <text x="142" y="45" textAnchor="middle" fill="#475569" fontSize="7.5" fontWeight="600">N3C</text>
                            <text x="142" y="92" textAnchor="middle" fill="#475569" fontSize="7.5" fontWeight="600">Verbal</text>
                            <text x="80" y="125" textAnchor="middle" fill="#475569" fontSize="7.5" fontWeight="600">Memory</text>
                            <text x="18" y="92" textAnchor="middle" fill="#475569" fontSize="7.5" fontWeight="600">Spatial</text>
                            <text x="18" y="45" textAnchor="middle" fill="#475569" fontSize="7.5" fontWeight="600">Logic</text>
                          </svg>
                        </div>
                      </div>

                      <div className="pt-1 sm:pr-52 space-y-1.5">
                        <p className="text-xs font-extrabold text-[#142B46]">
                          Campus Intelligence · Live Sync
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            <strong className="text-[#142B46]">Live</strong> Attendance &amp; GPS
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#D6B66D]" />
                            <strong className="text-[#142B46]">Isolated</strong> School Tenants
                          </span>
                        </div>
                      </div>

                      {/* 4 Color-Tinted Mini Ecosystem Tiles (Concept 1) */}
                      <div className="pt-2 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Mini Ecosystem Tiles
                          </p>
                          <button
                            type="button"
                            onClick={() => handleLoginClick('hero-preview-card')}
                            className="rounded-full bg-[#FAF5EC] border border-[#E6DAC3] px-2.5 py-0.5 text-[10px] font-bold text-[#142B46] hover:bg-[#D6B66D]/30"
                          >
                            Portal Login →
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <button
                            type="button"
                            onClick={() => navigateInternal('/platform')}
                            className="rounded-2xl border border-slate-200 bg-[#EEF2F7] p-3 text-center hover:border-[#142B46] hover:shadow-xs transition-all flex flex-col items-center gap-1.5"
                          >
                            <Wallet className="h-5 w-5 text-[#142B46]" />
                            <span className="text-xs font-extrabold text-[#142B46]">School ERP</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePublicProductRoute('/study-planner', 'hero_tile_studyiq')}
                            className="rounded-2xl border border-[#E9D9B4] bg-[#FBF4E2] p-3 text-center hover:border-[#B88D38] hover:shadow-xs transition-all flex flex-col items-center gap-1.5"
                          >
                            <CalendarCheck2 className="h-5 w-5 text-[#937024]" />
                            <span className="text-xs font-extrabold text-[#142B46]">Study IQ AI</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePublicProductRoute('/counselling', 'hero_tile_counselling')}
                            className="rounded-2xl border border-teal-200 bg-[#E6F6F4] p-3 text-center hover:border-teal-500 hover:shadow-xs transition-all flex flex-col items-center gap-1.5"
                          >
                            <HeartHandshake className="h-5 w-5 text-teal-800" />
                            <span className="text-xs font-extrabold text-[#142B46]">4D N3C Care</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateInternal('/ssb-academy')}
                            className="rounded-2xl border border-amber-200 bg-[#FDF3E3] p-3 text-center hover:border-amber-500 hover:shadow-xs transition-all flex flex-col items-center gap-1.5"
                          >
                            <Medal className="h-5 w-5 text-amber-800" />
                            <span className="text-xs font-extrabold text-[#142B46]">SSB Academy</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2 — MEASURABLE SCHOOL OUTCOMES (THE REAL NEED & HOOKS) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12">
              <div className="max-w-3xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                  Why Schools Switch to Rai Plus
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Built around the four operational bottlenecks every school feels daily.
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {IMPACT_HOOKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.title}
                      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-4 shadow-2xs hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 ${item.accent}`}>
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="text-xs font-extrabold">{item.metric}</span>
                          <span className="text-[11px] font-medium opacity-80">{item.unit}</span>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                        <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-3 space-y-1">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-rose-700">
                            Without Rai Plus
                          </span>
                          <p className="text-slate-700 leading-relaxed">{item.before}</p>
                        </div>
                        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3 space-y-1">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-800">
                            With Rai Plus
                          </span>
                          <p className="text-slate-800 font-medium leading-relaxed">{item.after}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* SECTION 3 — DARK-GLASS INTELLIGENCE COMMAND SCHOOL ROI ESTIMATOR (CONCEPT 2 + 3) */}
            <section
              className="relative overflow-hidden border-y border-[#233E5F] bg-gradient-to-br from-[#0B192B] via-[#122640] to-[#0D1E34] text-white py-16 sm:py-20"
              data-testid="school-roi-estimator-section"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[#D6B66D]/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
              />

              <div className="relative mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  <div className="max-w-2xl space-y-3">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#D6B66D]/40 px-3.5 py-1 text-xs font-bold text-[#F3D892]">
                      <Calculator className="h-3.5 w-3.5" />
                      <span>Interactive School ROI &amp; Impact Command Estimator</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                      Calculate what your campus reclaims —{' '}
                      <span className="text-[#F3D892]">every week &amp; academic year.</span>
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                    Slide your student &amp; faculty count and pick an edition to see live teacher hours saved, delayed-fee acceleration, and projected annual institutional value.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left 5 Cols: Crisp Interactive Sliders + 4 Edition Selector */}
                  <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-white/5 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="space-y-5">
                      <label className="block space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-200">Total Students Enrolled</span>
                          <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-sm font-extrabold text-emerald-300">
                            {roiStudents.toLocaleString()} Students
                          </span>
                        </div>
                        <input
                          type="range"
                          min={100}
                          max={3000}
                          step={50}
                          value={roiStudents}
                          onChange={(e) => setRoiStudents(Number(e.target.value))}
                          aria-label="Total students"
                          className="w-full accent-[#D6B66D] cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                          <span>100</span>
                          <span>1,500</span>
                          <span>3,000</span>
                        </div>
                      </label>

                      <label className="block space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-200">Faculty / Teachers</span>
                          <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-sm font-extrabold text-[#F3D892]">
                            {roiTeachers} Teachers
                          </span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={150}
                          step={5}
                          value={roiTeachers}
                          onChange={(e) => setRoiTeachers(Number(e.target.value))}
                          aria-label="Number of teachers"
                          className="w-full accent-sky-400 cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                          <span>10</span>
                          <span>75</span>
                          <span>150</span>
                        </div>
                      </label>

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-200">Target Rai Plus Edition</span>
                          <span className="font-mono text-[#F3D892]">
                            ₹{activeRoiEdition.rate}/stu/yr (~₹{estimatedEditionAnnualLakhs}L/yr)
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                          {ROI_EDITIONS.map((ed) => {
                            const active = ed.id === roiEdition;
                            return (
                              <button
                                key={ed.id}
                                type="button"
                                onClick={() => setRoiEdition(ed.id)}
                                className={`rounded-xl px-2.5 py-2 text-[11px] font-bold transition-all border ${
                                  active
                                    ? 'border-[#D6B66D] bg-[#D6B66D] text-[#142B46] shadow-sm'
                                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                                }`}
                              >
                                {ed.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[11px] text-slate-400">
                        * Planning benchmark (10 hrs/teacher/wk &amp; automated fee recovery)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleBookDemoClick('roi_calculator')}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D6B66D] px-5 py-3 text-xs font-extrabold text-[#142B46] hover:bg-[#E7C97F] min-h-[44px]"
                      >
                        Get Custom Campus Plan
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Right 7 Cols: 3 Dark-Glass Intelligence Command Readout Widgets (Concept 2 Aesthetic) */}
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Widget 1: Teacher Hours Reclaimed + Live Sparkline */}
                    <div className="rounded-3xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">Teacher Hours Saved</span>
                        <Clock className="h-4 w-4 text-sky-300" />
                      </div>
                      <svg viewBox="0 0 180 68" className="w-full h-16">
                        <defs>
                          <linearGradient id="roiSpark" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#38BDF8" />
                            <stop offset="100%" stopColor="#D6B66D" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M6 54 C 28 50, 38 26, 62 34 S 98 18, 124 28 S 152 10, 174 14"
                          fill="none"
                          stroke="url(#roiSpark)"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        <circle cx="174" cy="14" r="4" fill="#F3D892" />
                      </svg>
                      <div className="space-y-1">
                        <p className="font-mono text-2xl sm:text-3xl font-extrabold text-[#F3D892]">
                          {monthlyTeacherHoursSaved.toLocaleString()}
                          <span className="text-xs font-semibold text-slate-300 ml-1">hrs/mo</span>
                        </p>
                        <p className="text-[11px] text-slate-300">
                          {weeklyTeacherHoursSaved.toLocaleString()} hrs/wk ·{' '}
                          <strong className="text-white">{yearlyTeacherHoursSaved.toLocaleString()} hrs/yr</strong>
                        </p>
                      </div>
                    </div>

                    {/* Widget 2: Fee Recovery Gauge */}
                    <div className="rounded-3xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">Fee Recovery Lift</span>
                        <Wallet className="h-4 w-4 text-emerald-300" />
                      </div>
                      <div className="flex justify-center py-1">
                        <svg viewBox="0 0 110 110" className="h-24 w-24">
                          <circle
                            cx="55"
                            cy="55"
                            r="42"
                            fill="none"
                            stroke="rgba(255,255,255,0.12)"
                            strokeWidth="9"
                          />
                          <circle
                            cx="55"
                            cy="55"
                            r="42"
                            fill="none"
                            stroke="#D6B66D"
                            strokeWidth="9"
                            strokeDasharray="172 264"
                            strokeLinecap="round"
                            transform="rotate(-90 55 55)"
                          />
                          <text
                            x="55"
                            y="52"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="16"
                            fontWeight="800"
                          >
                            33%
                          </text>
                          <text
                            x="55"
                            y="67"
                            textAnchor="middle"
                            fill="#94A3B8"
                            fontSize="8.5"
                            fontWeight="600"
                          >
                            Faster Dues
                          </text>
                        </svg>
                      </div>
                      <div className="space-y-1">
                        <p className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-300">
                          ₹{estimatedMonthlyFeeAcceleratedLakhs}L
                          <span className="text-xs font-semibold text-slate-300 ml-1">/mo</span>
                        </p>
                        <p className="text-[11px] text-slate-300">
                          Delayed fees accelerated via automated ledgers &amp; SMS
                        </p>
                      </div>
                    </div>

                    {/* Widget 3: Est. Annual Savings & 15-OLQ Radar */}
                    <div className="rounded-3xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">Annual Value &amp; OLQ</span>
                        <Brain className="h-4 w-4 text-[#F3D892]" />
                      </div>
                      <div className="flex justify-center py-1">
                        <svg viewBox="0 0 110 110" className="h-24 w-24">
                          <polygon
                            points="55,12 92,33 92,77 55,98 18,77 18,33"
                            fill="none"
                            stroke="rgba(255,255,255,0.16)"
                            strokeWidth="1.2"
                          />
                          <polygon
                            points="55,27 79,41 79,69 55,83 31,69 31,41"
                            fill="none"
                            stroke="rgba(255,255,255,0.14)"
                            strokeWidth="1"
                          />
                          <polygon
                            points="55,18 86,39 81,74 55,88 26,71 33,38"
                            fill="rgba(56, 189, 248, 0.25)"
                            stroke="#D6B66D"
                            strokeWidth="2"
                          />
                        </svg>
                      </div>
                      <div className="space-y-1">
                        <p className="font-mono text-2xl sm:text-3xl font-extrabold text-white">
                          ₹{estimatedAnnualSavingsLakhs}L
                          <span className="text-xs font-semibold text-[#F3D892] ml-1">/yr</span>
                        </p>
                        <p className="text-[11px] text-slate-300">
                          Projected operational efficiency + full VCIP &amp; 15-OLQ ecosystem
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 3A — MAIN HIGHLIGHT: ADAPTIVE AI ADMISSION STRATEGIST (PLAN A → PLAN E) */}
            <section
              className="mx-auto max-w-7xl px-4 sm:px-6 pt-16 sm:pt-20"
              data-testid="public-admission-strategist-highlight"
            >
              <div className="rounded-3xl border border-[#E6DAC3] bg-[#FAF8F4] overflow-hidden shadow-md">
                <div className="bg-gradient-to-r from-[#0D1E33] via-[#142B46] to-[#1E3A5F] px-6 sm:px-10 py-8 sm:py-10 text-white">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div className="max-w-3xl space-y-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B66D]/40 bg-[#D6B66D]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#D6B66D]">
                        <Sparkles className="h-3.5 w-3.5" />
                        Main Platform Highlight · Zero-Guesswork School Growth
                      </span>
                      <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                        AI Admission Strategist with Live Auto-Replanning (Plan A → Plan E).
                      </h2>
                      <p className="text-sm sm:text-base text-[#E6DAC3]/90 leading-relaxed">
                        Connected live to your Student Roster, Admission CRM, Bus Routes, and Fee Ledger. When live admissions fall behind pace, Rai Plus automatically raises feasibility doubts and shifts your school into Plan B, C, D, or E — reallocating parent referrals, scholarships, teacher field teams, and retention shields to hit your goal.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleBookDemoClick('admission_strategist_highlight')}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#D6B66D] px-5 py-3 text-sm font-extrabold text-[#0D1E33] hover:bg-[#C29E4F] shadow-sm transition cursor-pointer"
                      >
                        Book Strategist Demo
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Interactive Plan A -> E Showcase */}
                <div className="p-6 sm:p-8 space-y-6">
                  {(() => {
                    const PUBLIC_PLANS: Array<{
                      key: 'A' | 'B' | 'C' | 'D' | 'E';
                      title: string;
                      trigger: string;
                      mix: string;
                      summary: string;
                      actions: string[];
                    }> = [
                      {
                        key: 'A',
                        title: 'Plan A · Primary Balanced Execution',
                        trigger: 'On-Track (≥ 90% Attainment)',
                        mix: 'Field 30% · Referrals 25% · Scholarships 20% · Open House 15% · Digital 10%',
                        summary: 'Steady month-by-month weighted execution across all channels with teacher team quotas and early-bird reminders.',
                        actions: [
                          'Auto-allots class & route targets across your customizable Teacher Admission Team',
                          'Tracks realistic 6–8% annual net revenue gain after retention & bad-debt leakage',
                        ],
                      },
                      {
                        key: 'B',
                        title: 'Plan B · Warm Network & Referral Surge',
                        trigger: 'Mild Slippage (75–89% Attainment)',
                        mix: 'Referrals 35% · Open House 25% · Field 20% · Scholarships 12% · Digital 8%',
                        summary: 'Automatically pivots toward fastest-closing warm parent networks and weekend campus visits.',
                        actions: [
                          'Boosts Parent Referral credit slabs & mobilizes village parent ambassadors',
                          'Triggers 48-hour callback sprints on every open CRM enquiry',
                        ],
                      },
                      {
                        key: 'C',
                        title: 'Plan C · Scholarship & Feeder-School Bulk Capture',
                        trigger: 'Moderate Gap (55–74% Attainment)',
                        mix: 'Scholarships 35% · Referrals 25% · Open House 20% · Field 12% · Digital 8%',
                        summary: 'Shifts to high-volume cohort acquisition via Rai Plus Scholarship Test Series at nearby feeder schools.',
                        actions: [
                          'Deploys express scholarship rounds for Class 5→6 & Class 10→11 cohorts',
                          'Ties 15%–50% merit slabs to 7-day immediate registration closing',
                        ],
                      },
                      {
                        key: 'D',
                        title: 'Plan D · Full-School Field Blitz & Fee Flexibility',
                        trigger: 'High Urgency (35–54% Attainment)',
                        mix: 'Field Blitz 35% · Referrals 25% · Scholarships 20% · Digital 12% · Open House 8%',
                        summary: 'Mobilizes extended teacher teams for weekend village outreach across all bus routes with flexible entry offers.',
                        actions: [
                          'Expands field radius to 20 km villages where bus routes have spare seat capacity',
                          'Activates zero-registration-fee window & 4-instalment flexibility',
                        ],
                      },
                      {
                        key: 'E',
                        title: 'Plan E · Emergency Goal-Recovery & Retention Shield',
                        trigger: 'Critical (< 35% Attainment or < 45 Days Left)',
                        mix: 'Referrals 30% · Scholarships 25% · Field 15% · Open House 15% · Digital 15%',
                        summary: 'Protects net school revenue via 100% Retention + Bad-Debt Recovery while capturing late transfers & result-day seats.',
                        actions: [
                          'Principal/Director 1-on-1 warm-lead calls + Class 11 Result-Day counselling camp',
                          'Summer Camp & Rolling Bridge-Class admissions to recover remaining seats',
                        ],
                      },
                    ];
                    const current = PUBLIC_PLANS.find((p) => p.key === activePublicPlan) || PUBLIC_PLANS[0];
                    return (
                      <>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {PUBLIC_PLANS.map((p) => {
                            const selected = p.key === activePublicPlan;
                            return (
                              <button
                                key={p.key}
                                type="button"
                                onClick={() => setActivePublicPlan(p.key)}
                                className={`rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                                  selected
                                    ? 'border-[#142B46] bg-[#142B46] text-white shadow-sm'
                                    : 'border-[#E6DAC3] bg-white text-[#142B46] hover:bg-[#FAF5EC]'
                                }`}
                              >
                                <div
                                  className={`font-display text-xs font-extrabold ${
                                    selected ? 'text-[#D6B66D]' : 'text-[#8A6820]'
                                  }`}
                                >
                                  PLAN {p.key}
                                </div>
                                <div className="text-[11px] font-semibold mt-0.5 line-clamp-1">
                                  {p.title.split('·')[1]?.trim()}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                          <div className="lg:col-span-7 rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="font-display text-lg font-extrabold text-[#142B46]">
                                {current.title}
                              </h3>
                              <span className="rounded-full bg-[#FAF5EC] border border-[#E6DAC3] px-3 py-0.5 text-[11px] font-bold text-[#8A6820]">
                                {current.trigger}
                              </span>
                            </div>
                            <p className="text-xs font-mono font-semibold text-[#2F7A57] bg-[#ECFDF5] border border-[#2F7A57]/20 rounded-lg px-3 py-1.5">
                              {current.mix}
                            </p>
                            <p className="text-sm text-slate-600">{current.summary}</p>
                            <ul className="space-y-1.5 text-xs text-slate-700">
                              {current.actions.map((act) => (
                                <li key={act} className="flex items-start gap-2">
                                  <CheckCircle2 className="h-4 w-4 text-[#2F7A57] shrink-0 mt-0.5" />
                                  <span>{act}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                            {[
                              { label: 'Realistic Net Gain', value: '6–8%/yr', sub: '10% max ceiling · bad-debt aware' },
                              { label: 'Contingency Tiers', value: 'Plan A → E', sub: 'Auto-replan on live slippage' },
                              { label: 'Integrated CRM', value: 'Live Sync', sub: 'Leads, home visits & bus routes' },
                              { label: 'Teacher Team', value: 'Auto-Allot', sub: 'Custom quotas & feasibility doubts' },
                            ].map((stat) => (
                              <div
                                key={stat.label}
                                className="rounded-2xl border border-[#E6DAC3] bg-white p-4 flex flex-col justify-between"
                              >
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                  {stat.label}
                                </span>
                                <div className="font-display text-2xl font-extrabold text-[#142B46] mt-1">
                                  {stat.value}
                                </div>
                                <span className="text-[11px] text-[#8A6820] font-semibold mt-0.5">
                                  {stat.sub}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </section>

            {/* SECTION 3B — MACOS-FRAMED LIVE PRODUCT PLAYGROUND (CONCEPT 3 + 4) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16 sm:pt-20 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="max-w-3xl space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#937024]">
                    Try Live Inside-Portal Experience
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#142B46]">
                    Live Product Playground — Labs, Perception Games, 48 Storyboards &amp; Control Room.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handlePublicProductRoute('/student-hub/register', 'playground_header_trial')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] px-4 py-2.5 text-xs font-extrabold text-[#142B46] hover:bg-[#E7C97F] self-start sm:self-auto min-h-[42px]"
                >
                  Start 7-Day Free Trial
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <PublicInteractivePreview
                lang={lang}
                onOpenLogin={() => handleLoginClick('interactive-preview')}
                onStartTrial={() => handlePublicProductRoute('/student-hub/register', 'interactive_showcase')}
              />
            </section>

            {/* SECTION 4 — DIRECT ACCESS FOR STUDENTS & PARENTS (B2C SPOTLIGHT) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12">
              <div className="max-w-3xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-violet-800">
                  Direct Access · No School ERP Needed
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Individual Student Registration, Personal Counselling &amp; Study IQ Planner.
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Students and families anywhere in India can use our learning hub, 1-on-1 counselling, and smart exam planner directly today.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {DIRECT_B2C_PRODUCTS.map((prod) => {
                  const Icon = prod.icon;
                  return (
                    <article
                      key={prod.id}
                      data-testid={`b2c-card-${prod.id}`}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-lg transition-shadow"
                    >
                      <div>
                        <div className={`bg-gradient-to-r ${prod.accentBg} px-6 py-5 text-white space-y-2`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                              {prod.badge}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold leading-snug">{prod.name}</h3>
                        </div>

                        <div className="p-6 space-y-4">
                          <p className="text-sm text-slate-600 leading-relaxed">{prod.summary}</p>
                          <ul className="space-y-2 text-xs text-slate-700">
                            {prod.highlights.map((h) => (
                              <li key={h} className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="px-6 pb-6 pt-2 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handlePublicProductRoute(prod.primaryPath, `b2c_primary_${prod.id}`)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E3B5C] min-h-[44px]"
                        >
                          {prod.primaryCta}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (prod.secondaryPath === '/resources') {
                              navigateInternal('/resources');
                            } else {
                              handlePublicProductRoute(prod.secondaryPath, `b2c_secondary_${prod.id}`);
                            }
                          }}
                          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 min-h-[44px]"
                        >
                          {prod.secondaryCta}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* SECTION 5 — INSTITUTIONAL PRODUCT ECOSYSTEM (B2B SCHOOLS & COACHING) */}
            <section className="border-y border-slate-200/80 bg-white py-16 sm:py-24">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                      For Schools, Groups &amp; Coaching Institutes
                    </p>
                    <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                      Choose the full Rai Plus suite—or start with the exact modules you need.
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateInternal('/platform')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline self-start sm:self-auto"
                  >
                    See full platform breakdown
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {SCHOOL_ECOSYSTEM_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <article
                        key={card.id}
                        className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7 flex flex-col justify-between gap-5 hover:border-slate-300 hover:bg-white transition-all"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#142B46]">
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="rounded-full bg-slate-200/75 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                              {card.badge}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-slate-900">{card.name}</h3>
                            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                              {card.summary}
                            </p>
                          </div>
                          <ul className="space-y-2 text-xs text-slate-700">
                            {card.points.map((pt) => (
                              <li key={pt} className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigateInternal(card.path)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline min-h-[44px]"
                        >
                          {card.cta}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* SECTION 6 — SOLUTIONS BY USER TYPE (4 Interactive Audience Cards) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                  Solutions by Role
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Every role gets a clear, distraction-free workspace.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5" role="tablist" aria-label="Solutions by user type">
                {AUDIENCE_SOLUTIONS.map((aud) => {
                  const Icon = aud.icon;
                  const active = aud.id === selectedAudience;
                  return (
                    <button
                      key={aud.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedAudience(aud.id)}
                      className={`text-left rounded-2xl border p-5 transition-all min-h-[112px] ${
                        active
                          ? 'border-[#142B46] bg-[#142B46] text-white shadow-md'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <Icon className={`h-5 w-5 mb-2 ${active ? 'text-amber-300' : 'text-[#142B46]'}`} />
                      <span className="block text-sm font-bold">{aud.role}</span>
                      <span className={`block text-[11px] mt-1 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {aud.hook}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-2xs"
              >
                <div className="lg:col-span-5 space-y-3">
                  <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#142B46]">
                    {activeAudienceData.role}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                    {activeAudienceData.headline}
                  </h3>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigateInternal('/solutions')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline"
                    >
                      Explore full role workflows
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <ul className="lg:col-span-7 space-y-3 text-sm text-slate-700">
                  {activeAudienceData.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* SECTION 7 — HOW IT WORKS (3-STEP TIMELINE) */}
            <section className="border-y border-[#E6DAC3] bg-white py-16 sm:py-20">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
                <div className="max-w-2xl space-y-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#937024]">
                    How It Works
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#142B46]">
                    From onboarding to measurable campus impact in three steps.
                  </h2>
                </div>

                <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {HOW_IT_WORKS_STEPS.map((item) => (
                    <li
                      key={item.step}
                      className="rounded-2xl border border-[#E6DAC3] bg-[#FAF5EC]/70 p-7 space-y-3"
                    >
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#142B46] font-mono text-sm font-bold text-[#F3D892]">
                        {item.step}
                      </span>
                      <h3 className="text-lg font-bold text-[#142B46]">{item.title}</h3>
                      <p className="text-sm text-slate-700 leading-relaxed">{item.description}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* SPECIAL HIGHLIGHT — SSB PREP ACADEMY (NDA · CDS · AFCAT · 15 OLQs) */}
            <section
              className="mx-auto max-w-7xl px-4 sm:px-6 pt-16 sm:pt-20"
              data-testid="ssb-prep-highlight-section"
            >
              <div className="rounded-3xl border border-[#2A4A70] bg-gradient-to-br from-[#0F243D] via-[#142B46] to-[#1D3E63] p-8 sm:p-10 lg:p-12 text-white shadow-xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-300/35 px-3.5 py-1 text-xs font-bold text-amber-300">
                      <Medal className="h-3.5 w-3.5" />
                      <span>Special Flagship Wing · Defence &amp; Officer Readiness</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                      Rai Plus SSB Prep Academy — Train All 15 Officer-Like Qualities (OLQs).
                    </h2>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                      Purpose-built for <strong className="text-white">NDA, CDS, AFCAT, TES &amp; Sainik/Military School</strong> aspirants. Practise timed psychological batteries, perception tests, and officer-grade responses with structured OLQ feedback.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                      <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                        <p className="text-xs font-bold text-amber-300">PPDT</p>
                        <p className="text-[11px] text-slate-200 mt-0.5">Picture Perception &amp; GD</p>
                      </div>
                      <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                        <p className="text-xs font-bold text-amber-300">TAT · WAT · SRT</p>
                        <p className="text-[11px] text-slate-200 mt-0.5">Timed Psych Battery</p>
                      </div>
                      <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                        <p className="text-xs font-bold text-amber-300">15 OLQs</p>
                        <p className="text-[11px] text-slate-200 mt-0.5">4-Factor Assessment</p>
                      </div>
                      <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                        <p className="text-xs font-bold text-amber-300">PIQ &amp; GTO</p>
                        <p className="text-[11px] text-slate-200 mt-0.5">Interview Readiness</p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 flex flex-col gap-3 rounded-2xl bg-white/10 border border-white/15 p-6 backdrop-blur-xs">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <Target className="h-4 w-4" />
                      <span>Includes Live Interactive WAT Response Trial</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      Experience our live Word Association Test (WAT) analyser right on the SSB Academy page, or pair SSB Prep with Study IQ NDA schedules and 1-on-1 Personal Counselling.
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <button
                        type="button"
                        data-testid="explore-ssb-academy-btn"
                        onClick={() => navigateInternal('/ssb-academy')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-amber-300 min-h-[44px]"
                      >
                        Explore SSB Prep Academy
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateInternal('/career-intelligence')}
                        className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/20 min-h-[44px]"
                      >
                        Free Career Explorer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* PRODUCT MODELS & VERSIONS PRICING UI (EXACT PREVIOUS COMMERCIAL TIER DESIGN) */}
            <PublicPricingAndRoiSection
              lang={lang}
              onSelectPlan={() => handleBookDemoClick('pricing_tier_select')}
              onOpenFullPricing={() => navigateInternal('/pricing')}
              onOpenSsb={() => navigateInternal('/ssb-academy')}
              onOpenCareer={() => navigateInternal('/career-intelligence')}
            />

            {/* SECTION 8 — TRUST, GOVERNANCE & FINAL CTA + DEMO BOOKING */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-14">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
                  <Lock className="h-5 w-5 text-[#142B46]" />
                  <h3 className="text-base font-bold text-slate-900">Strict Multi-School Isolation</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every school operates in an isolated tenant scope—zero cross-campus leakage across students, fees, or staff.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
                  <Zap className="h-5 w-5 text-[#142B46]" />
                  <h3 className="text-base font-bold text-slate-900">Persistent Sessions &amp; RBAC</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Salted scrypt passwords, HttpOnly refresh-rotated sessions so teachers stay signed in cleanly, and full audit trails.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
                  <Layers className="h-5 w-5 text-[#142B46]" />
                  <h3 className="text-base font-bold text-slate-900">Flexible Module Allotment</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Start with Fees, Attendance, Gate Pass &amp; Bus GPS—or activate the full Academic, Learning Hub &amp; AI Counselling suite.
                  </p>
                </div>
              </div>

              <div
                id="book-demo-section"
                className="rounded-3xl bg-[#142B46] p-8 sm:p-12 lg:p-14 text-white grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
              >
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                    Ready to Begin?
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                    Ready to Transform the Way Your Institution Works?
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    Book a personalized walkthrough for your school—or launch an independent student trial or 1-on-1 counselling session right now.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handlePublicProductRoute('/student-hub/register', 'final_cta_trial')}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-xs font-bold text-slate-950 hover:bg-amber-300 min-h-[44px]"
                    >
                      Start 7-Day Free Trial
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePublicProductRoute('/counselling/book', 'final_cta_counselling')}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/20 min-h-[44px]"
                    >
                      Book Counselling
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateInternal('/contact')}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/20 min-h-[44px]"
                    >
                      Contact Us
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 text-slate-900">
                  <DemoContactForm compact />
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* SECTION 9 — STRUCTURED COMPACT FOOTER */}
      <footer className="border-t border-slate-200 bg-white text-slate-600">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src={RAI_PLUS_LOGO_URL}
                alt="The Counsellor AI logo"
                width={32}
                height={32}
                loading="lazy"
                className="h-8 w-8 rounded-lg border border-slate-200 object-cover bg-[#F3E6D8]"
              />
              <span className="text-sm font-extrabold text-[#142B46]">The Counsellor AI</span>
            </div>
            <p className="text-xs leading-relaxed max-w-xs text-slate-500">
              Saving 10+ weekly teacher hours, accelerating fee recovery, and uniting student learning, counselling, and smart exam planning through Rai Plus.
            </p>
            <div className="flex items-center gap-3 pt-1 text-xs font-semibold text-slate-700">
              <a href="tel:+919992023224" className="hover:text-[#142B46] hover:underline">
                +91 99920 23224
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://wa.me/919992023224"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Direct Products</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/student-hub/register" onClick={(e) => { e.preventDefault(); handlePublicProductRoute('/student-hub/register', 'footer'); }} className="hover:text-[#142B46]">
                  Individual Student Registration (7-Day Trial)
                </a>
              </li>
              <li>
                <a href="/student-hub" onClick={(e) => { e.preventDefault(); handlePublicProductRoute('/student-hub', 'footer'); }} className="hover:text-[#142B46]">
                  Class Learning Hub &amp; Storyboards
                </a>
              </li>
              <li>
                <a href="/counselling" onClick={(e) => { e.preventDefault(); handlePublicProductRoute('/counselling', 'footer'); }} className="hover:text-[#142B46]">
                  Personal Counselling &amp; N3C
                </a>
              </li>
              <li>
                <a href="/study-planner" onClick={(e) => { e.preventDefault(); handlePublicProductRoute('/study-planner', 'footer'); }} className="hover:text-[#142B46]">
                  Study IQ · Smart Planner
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">For Schools</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/platform" onClick={(e) => { e.preventDefault(); navigateInternal('/platform'); }} className="hover:text-[#142B46]">
                  Rai Plus School ERP
                </a>
              </li>
              <li>
                <a href="/solutions" onClick={(e) => { e.preventDefault(); navigateInternal('/solutions'); }} className="hover:text-[#142B46]">
                  Solutions by Role
                </a>
              </li>
              <li>
                <a href="/ai-solutions" onClick={(e) => { e.preventDefault(); navigateInternal('/ai-solutions'); }} className="hover:text-[#142B46]">
                  AI Education Solutions
                </a>
              </li>
              <li>
                <a href="/resources" onClick={(e) => { e.preventDefault(); navigateInternal('/resources'); }} className="hover:text-[#142B46]">
                  Resources &amp; Articles
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Company</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/about" onClick={(e) => { e.preventDefault(); navigateInternal('/about'); }} className="hover:text-[#142B46]">
                  About Us
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => { e.preventDefault(); navigateInternal('/contact'); }} className="hover:text-[#142B46]">
                  Contact &amp; Book Demo
                </a>
              </li>
              <li>
                <a href="/privacy" onClick={(e) => { e.preventDefault(); navigateInternal('/privacy'); }} className="hover:text-[#142B46]">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" onClick={(e) => { e.preventDefault(); navigateInternal('/terms'); }} className="hover:text-[#142B46]">
                  Terms &amp; Conditions
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 py-4 px-4 sm:px-6 text-center text-[11px] text-slate-400">
          © {new Date().getFullYear()} The Counsellor AI · Rai Plus Education Intelligence Platform. All rights reserved.
        </div>
      </footer>

      <FloatingWhatsAppDemoButton isHi={isHi} />
    </div>
  );
};
