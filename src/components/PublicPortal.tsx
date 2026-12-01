import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  Building2,
  Bus,
  CheckCircle2,
  Compass,
  GraduationCap,
  Layers,
  Lock,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { BlogArticle, UserAccount } from '../types';
import type { PublicDemoAccount } from './UnifiedLoginModal';
import { PublicInteractivePreview } from './PublicInteractivePreview';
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

type PublicView = 'home' | PublicSeoSlug;

const NAV_ITEMS: Array<{ label: string; path: string; view: PublicView }> = [
  { label: 'Home', path: '/', view: 'home' },
  { label: 'Platform', path: '/platform', view: 'platform' },
  { label: 'Solutions', path: '/solutions', view: 'solutions' },
  { label: 'AI Solutions', path: '/ai-solutions', view: 'ai-solutions' },
  { label: 'About Us', path: '/about', view: 'about' },
  { label: 'Resources', path: '/resources', view: 'resources' },
  { label: 'Contact', path: '/contact', view: 'contact' },
];

function parsePublicViewFromPath(pathname: string): PublicView {
  const clean = (pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/platform') return 'platform';
  if (clean === '/solutions') return 'solutions';
  if (clean === '/ai-solutions') return 'ai-solutions';
  if (clean === '/about') return 'about';
  if (clean === '/resources' || clean.startsWith('/resources/')) return 'resources';
  if (clean === '/contact') return 'contact';
  if (clean === '/privacy') return 'privacy';
  if (clean === '/terms') return 'terms';
  return 'home';
}

const VALUE_PILLARS = [
  {
    icon: Layers,
    title: 'Intelligent School Management',
    description:
      'Unify attendance, fee ledgers, GPS transport monitoring, digital visitor register, photo gate passes, and staff operations in one structured ERP.',
  },
  {
    icon: Brain,
    title: 'Student Intelligence & Development',
    description:
      'Track holistic growth beyond marks with 15 Officer-Like Qualities (OLQs), 6-domain VCIP cognitive profiles, and protected developmental counselling.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Educational Solutions',
    description:
      'Deliver interactive CBSE & HBSE chapters, animated storyboards, Quick Revision Arena, Concept Labs, and goal-based exam study planners.',
  },
];

const PRODUCT_ECOSYSTEM = [
  {
    id: 'erp',
    icon: Building2,
    badge: 'Flagship Platform',
    name: 'Rai Plus School ERP & Administration',
    summary:
      'Complete campus administration built for Indian K–12 schools and coaching institutes.',
    benefits: [
      'Fee Management, sibling billing & salary governance',
      'Attendance (School In/Out + Morning/Evening Bus) & SMS alerts',
      'Digital Visitor Register, Photo Gate Pass & Live GPS Transport',
    ],
    ctaLabel: 'Explore Platform',
    targetPath: '/platform',
    external: false,
  },
  {
    id: 'learning-hub',
    icon: BookOpenCheck,
    badge: 'Classes 6–12',
    name: 'Class Learning Hub & Quick Revision Arena',
    summary:
      'Interactive chapter-wise revision, animated storyboards, study games, and concept labs.',
    benefits: [
      '279 unified chapters & 48 animated Class 11–12 storyboards',
      'Class 10 Revision Hub (82 chapters) & Quick Revision Arena',
      'Available inside School ERP and independently via Student Hub',
    ],
    ctaLabel: 'Explore Student Hub',
    targetPath: '/student-hub',
    external: true,
  },
  {
    id: 'ai-dev',
    icon: Brain,
    badge: 'Holistic Growth',
    name: 'Student Development & AI Analytics',
    summary:
      'Longitudinal reasoning, character development, and academic intelligence tools.',
    benefits: [
      '15 OLQ tracking & 6-domain VCIP cognitive progression charts',
      'AI Interactive Learning Lab & Virtual Soroban Abacus',
      'Role-protected Clinical & Remedial Care records',
    ],
    ctaLabel: 'Explore AI Solutions',
    targetPath: '/ai-solutions',
    external: false,
  },
  {
    id: 'counselling',
    icon: Compass,
    badge: '1-on-1 Guidance',
    name: 'Personal Counselling & Career Guidance',
    summary:
      'Structured personal counselling, N3C developmental guidance, and career clarity.',
    benefits: [
      'Book confidential 1-on-1 counselling sessions online',
      'N3C student & parent guidance frameworks',
      'Goal-based Smart Study Planner (Study IQ) for board & competitive exams',
    ],
    ctaLabel: 'Explore Counselling',
    targetPath: '/counselling',
    external: true,
  },
];

const AUDIENCE_SOLUTIONS = [
  {
    id: 'owners',
    icon: Building2,
    role: 'School Owners & Directors',
    headline: 'Multi-campus visibility with strict financial & access governance.',
    points: [
      'Oversee multiple K–12 schools and coaching centres from one Director / COO scope',
      'Real-time fee collection, pending dues, and campus-level module allotment',
      'Complete audit trail for user creation, fee receipts, and operational approvals',
    ],
  },
  {
    id: 'principals',
    icon: ShieldCheck,
    role: 'Principals & Administrators',
    headline: 'Run daily campus operations cleanly without spreadsheet silos.',
    points: [
      'Provision teacher, staff, parent, and student accounts with role-based permissions',
      'Monitor live attendance, visitor logs, photo gate passes, and bus GPS routes',
      'Approve report cards, track syllabus coverage, and review teacher content queries',
    ],
  },
  {
    id: 'teachers',
    icon: GraduationCap,
    role: 'Teachers',
    headline: 'Spend less time on clerical registers and more time teaching.',
    points: [
      'One-go batch attendance and notebook checking in under a minute',
      'Teach directly from the unified Class Learning Hub, Storyboards & Interactive Lab',
      'Raise content edit queries on any chapter or visual right from the teaching screen',
    ],
  },
  {
    id: 'families',
    icon: Users,
    role: 'Parents & Students',
    headline: 'Transparent daily updates and structured self-paced learning.',
    points: [
      'Instant School In/Out & bus boarding visibility, attendance summary, and fee receipts',
      'Class-locked Learning Hub, Animated Storyboards, Study Games, and Concept Labs',
      'Access to Smart Study Planner and Personal Counselling whenever guidance is needed',
    ],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Register your institution',
    description:
      'Share your school or group requirements and choose the exact modules your campus needs—from ERP essentials to full Student Intelligence.',
  },
  {
    step: '02',
    title: 'Configure your school ecosystem',
    description:
      'We set up your isolated school tenant, classes, fee structure, transport routes, and role-based login credentials for staff and families.',
  },
  {
    step: '03',
    title: 'Manage, monitor and improve performance',
    description:
      'Track daily attendance, fees, gate safety, classroom revision, and longitudinal student growth from one unified platform.',
  },
];

export const PublicPortal: React.FC<PublicPortalProps> = ({
  publishedBlogs,
  onOpenLogin,
  onOpenStudyPlanner,
}) => {
  const [activeView, setActiveView] = useState<PublicView>(() =>
    typeof window === 'undefined' ? 'home' : parsePublicViewFromPath(window.location.pathname),
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedAudience, setSelectedAudience] = useState<string>('owners');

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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 overflow-x-clip">
      {/* Skip to main content link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[#142B46] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* PHASE 2: Clean 7-Item Navigation Header + Login + Book a Demo */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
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
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg border border-slate-200 object-cover bg-[#F3E6D8]"
            />
            <div className="leading-tight">
              <span className="block text-sm font-extrabold tracking-tight text-[#142B46]">
                The Counsellor AI
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Rai Plus Ecosystem
              </span>
            </div>
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.view;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateInternal(item.path);
                  }}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-[#142B46] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-testid="public-header-login-btn"
              onClick={() => handleLoginClick('header')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors min-h-[40px]"
            >
              Login
            </button>
            <button
              type="button"
              data-testid="public-header-demo-btn"
              onClick={() => handleBookDemoClick('header')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E3B5C] transition-colors min-h-[40px]"
            >
              Book a Demo
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Menu Button */}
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

        {/* Accessible Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1 shadow-lg"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.view;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateInternal(item.path);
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
                onClick={() => handleLoginClick('mobile-drawer')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 min-h-[44px]"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleBookDemoClick('mobile-drawer')}
                className="rounded-xl bg-[#142B46] px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]"
              >
                Book a Demo
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main id="main-content" className="flex-1">
        {activeView !== 'home' ? (
          <PublicSeoPages
            slug={activeView}
            publishedBlogs={publishedBlogs}
            onNavigate={navigateInternal}
            onOpenLogin={() => handleLoginClick(`page-${activeView}`)}
            onOpenExternalPublic={(p) => {
              trackAnalyticsEvent('explore_rai_plus', { target: p });
              onOpenStudyPlanner?.(p);
            }}
          />
        ) : (
          <>
            {/* SECTION 1 — HERO SECTION */}
            <section
              id="section-home"
              className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F9]"
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 lg:py-28">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-6 space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#142B46] shadow-2xs">
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                      <span>The Counsellor AI · Powered by Rai Plus</span>
                    </div>

                    <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#0F172A] leading-[1.08]">
                      Intelligence That Transforms Education.
                    </h1>

                    <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                      An integrated ecosystem of intelligent school management, student development and AI-powered educational solutions.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        data-testid="hero-explore-platform-btn"
                        onClick={() => {
                          trackAnalyticsEvent('explore_rai_plus', { source: 'hero' });
                          navigateInternal('/platform');
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#142B46] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1E3B5C] shadow-sm transition-colors min-h-[48px]"
                      >
                        Explore Platform
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        data-testid="hero-book-demo-btn"
                        onClick={() => handleBookDemoClick('hero')}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors min-h-[48px]"
                      >
                        Book a Demo
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Multi-School Tenant Isolation
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        CBSE &amp; HBSE Aligned
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Role-Based Security
                      </span>
                    </div>
                  </div>

                  {/* Clean Product Visual Stage */}
                  <div className="lg:col-span-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/5">
                      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 mb-3">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">
                          thecounsellorai.com · Rai Plus Workspace
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Live Platform
                        </span>
                      </div>

                      <div className="relative overflow-hidden rounded-xl border border-slate-100">
                        <img
                          src="/assets/images/hero_campus_india_1794713007660.jpg"
                          alt="Rai Plus intelligent school campus management and classroom ecosystem"
                          width={800}
                          height={480}
                          loading="eager"
                          decoding="async"
                          className="w-full h-56 sm:h-64 object-cover"
                        />
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            <Wallet className="h-3.5 w-3.5 text-[#142B46]" />
                            School ERP
                          </div>
                          <p className="mt-1 text-xs font-bold text-slate-900">
                            Fees, Attendance &amp; Gate Pass
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            <BookOpenCheck className="h-3.5 w-3.5 text-violet-700" />
                            Learning Hub
                          </div>
                          <p className="mt-1 text-xs font-bold text-slate-900">
                            279 Chapters &amp; Storyboards
                          </p>
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            <Bus className="h-3.5 w-3.5 text-emerald-700" />
                            Safety &amp; GPS
                          </div>
                          <p className="mt-1 text-xs font-bold text-slate-900">
                            Live Bus Tracking &amp; SMS
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2 — CORE VALUE PROPOSITIONS (3 Pillars) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24">
              <div className="max-w-2xl space-y-3 mb-12">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                  Core Architecture
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Three pillars working together in one platform.
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {VALUE_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <article
                      key={pillar.title}
                      className="rounded-2xl border border-slate-200 bg-white p-7 space-y-4 shadow-2xs hover:shadow-md transition-shadow"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#142B46] text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{pillar.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{pillar.description}</p>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* SECTION 3 — PRODUCT ECOSYSTEM */}
            <section className="border-y border-slate-200/80 bg-white py-16 sm:py-24">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                      Product Ecosystem
                    </p>
                    <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                      Modular solutions built to grow with your institution.
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateInternal('/platform')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline self-start sm:self-auto"
                  >
                    View all platform modules
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {PRODUCT_ECOSYSTEM.map((prod) => {
                    const Icon = prod.icon;
                    return (
                      <article
                        key={prod.id}
                        className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-7 flex flex-col justify-between gap-6 hover:border-slate-300 hover:bg-white transition-all"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#142B46]">
                              <Icon className="h-5 w-5" />
                            </div>
                            <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              {prod.badge}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-slate-900">{prod.name}</h3>
                            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                              {prod.summary}
                            </p>
                          </div>
                          <ul className="space-y-2 text-sm text-slate-700">
                            {prod.benefits.map((b) => (
                              <li key={b} className="flex items-start gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              trackAnalyticsEvent('explore_rai_plus', { product: prod.id });
                              if (prod.external && onOpenStudyPlanner) {
                                onOpenStudyPlanner(prod.targetPath);
                              } else {
                                navigateInternal(prod.targetPath);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:text-blue-900 hover:underline min-h-[44px]"
                          >
                            {prod.ctaLabel}
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* SECTION 4 — SOLUTIONS BY USER TYPE (4 Interactive Cards) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                  Solutions by Role
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Focused workspaces for every member of your campus.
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
                      className={`text-left rounded-2xl border p-5 transition-all min-h-[96px] ${
                        active
                          ? 'border-[#142B46] bg-[#142B46] text-white shadow-md'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <Icon className={`h-5 w-5 mb-2.5 ${active ? 'text-amber-300' : 'text-[#142B46]'}`} />
                      <span className="block text-sm font-bold">{aud.role}</span>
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
                      Explore role workflows
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <ul className="lg:col-span-7 space-y-3.5 text-sm text-slate-700">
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

            {/* SECTION 5 — HOW IT WORKS (3-Step Timeline) */}
            <section className="border-y border-slate-200/80 bg-white py-16 sm:py-24">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
                <div className="max-w-2xl space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                    Simple Onboarding
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                    Go live cleanly in three structured steps.
                  </h2>
                </div>

                <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {HOW_IT_WORKS_STEPS.map((item) => (
                    <li
                      key={item.step}
                      className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-7 space-y-3 relative"
                    >
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#142B46] font-mono text-sm font-bold text-white">
                        {item.step}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* SECTION 6 — PRODUCT EXPERIENCE (Authentic Interactive Product Preview) */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-10">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                  Product Experience
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Explore the actual Rai Plus interface before you onboard.
                </h2>
              </div>

              <PublicInteractivePreview lang="en" onOpenLogin={() => handleLoginClick('interactive-preview')} />
            </section>

            {/* SECTION 7 — TRUST & CREDIBILITY (100% Verifiable Architecture & Security) */}
            <section className="border-y border-slate-200/80 bg-white py-16 sm:py-24">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
                <div className="max-w-2xl space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                    Security &amp; Institutional Readiness
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900">
                    Built for serious school governance and data privacy.
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-2.5">
                    <Lock className="h-5 w-5 text-[#142B46]" />
                    <h3 className="text-base font-bold text-slate-900">Strict Multi-School Isolation</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Every institution’s students, fees, staff, and reports are isolated at the tenant and API level—zero cross-school data visibility.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-2.5">
                    <ShieldCheck className="h-5 w-5 text-[#142B46]" />
                    <h3 className="text-base font-bold text-slate-900">Encrypted Sessions &amp; RBAC</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Salted password hashing, HttpOnly refresh-rotated sessions, instant account suspension revocation, and full administrative audit logs.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-2.5">
                    <CheckCircle2 className="h-5 w-5 text-[#142B46]" />
                    <h3 className="text-base font-bold text-slate-900">Indian Board &amp; Compliance Ready</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Designed around CBSE, HBSE, and Indian coaching workflows—supporting UDISE+ / MIS identifiers, rupee fee ledgers, and bilingual learning.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 8 — FINAL CTA + VERIFIED DEMO BOOKING */}
            <section
              id="book-demo-section"
              className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24"
            >
              <div className="rounded-3xl bg-[#142B46] p-8 sm:p-12 lg:p-14 text-white grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                    Get Started
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                    Ready to Transform the Way Your Institution Works?
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    Schedule a live walkthrough of Rai Plus tailored to your school, coaching centre, or multi-campus group.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigateInternal('/contact')}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 min-h-[44px]"
                    >
                      Contact Us
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        trackAnalyticsEvent('explore_rai_plus', { source: 'final_cta' });
                        onOpenStudyPlanner?.('/student-hub');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 min-h-[44px]"
                    >
                      Explore Rai Plus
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
              Integrated school management software, student intelligence, and AI-powered educational solutions through Rai Plus.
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
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Products</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/platform" onClick={(e) => { e.preventDefault(); navigateInternal('/platform'); }} className="hover:text-[#142B46]">
                  Rai Plus School ERP
                </a>
              </li>
              <li>
                <a href="/student-hub" onClick={(e) => { e.preventDefault(); onOpenStudyPlanner?.('/student-hub'); }} className="hover:text-[#142B46]">
                  Class Learning Hub
                </a>
              </li>
              <li>
                <a href="/counselling" onClick={(e) => { e.preventDefault(); onOpenStudyPlanner?.('/counselling'); }} className="hover:text-[#142B46]">
                  Personal Counselling
                </a>
              </li>
              <li>
                <a href="/study-planner" onClick={(e) => { e.preventDefault(); onOpenStudyPlanner?.('/study-planner'); }} className="hover:text-[#142B46]">
                  Smart Study Planner
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Solutions</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/solutions" onClick={(e) => { e.preventDefault(); navigateInternal('/solutions'); }} className="hover:text-[#142B46]">
                  For School Owners
                </a>
              </li>
              <li>
                <a href="/solutions" onClick={(e) => { e.preventDefault(); navigateInternal('/solutions'); }} className="hover:text-[#142B46]">
                  For Principals &amp; Teachers
                </a>
              </li>
              <li>
                <a href="/ai-solutions" onClick={(e) => { e.preventDefault(); navigateInternal('/ai-solutions'); }} className="hover:text-[#142B46]">
                  AI Education Solutions
                </a>
              </li>
              <li>
                <a href="/resources" onClick={(e) => { e.preventDefault(); navigateInternal('/resources'); }} className="hover:text-[#142B46]">
                  Resources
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
                  Contact &amp; Demo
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
    </div>
  );
};
