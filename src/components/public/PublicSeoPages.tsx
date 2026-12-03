import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Building2,
  Bus,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Compass,
  GraduationCap,
  HelpCircle,
  Home,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import type { BlogArticle } from '../../types';
import { apiRequest } from '../../utils/api';
import { trackAnalyticsEvent } from '../../utils/seoClient';

export type PublicSeoSlug =
  | 'platform'
  | 'solutions'
  | 'ai-solutions'
  | 'about'
  | 'resources'
  | 'contact'
  | 'privacy'
  | 'terms';

interface PublicSeoPageProps {
  slug: PublicSeoSlug;
  publishedBlogs: BlogArticle[];
  onNavigate: (path: string) => void;
  onOpenLogin: () => void;
  onOpenExternalPublic?: (path: string) => void;
}

const INTERNAL_PAGE_META: Record<
  PublicSeoSlug,
  { label: string; section: string; path: string; audienceHint: string }
> = {
  platform: {
    label: 'Platform Overview',
    section: 'Product',
    path: '/platform',
    audienceHint: 'For school directors, principals & educators evaluating Rai Plus.',
  },
  solutions: {
    label: 'Solutions by Role',
    section: 'Solutions',
    path: '/solutions',
    audienceHint: 'See how Owners, Principals, Teachers, Parents & Students use Rai Plus.',
  },
  'ai-solutions': {
    label: 'AI Solutions',
    section: 'Intelligence',
    path: '/ai-solutions',
    audienceHint: 'Cognitive profiling (VCIP), 279 interactive chapters, counselling & SSB prep.',
  },
  about: {
    label: 'About Us',
    section: 'Company',
    path: '/about',
    audienceHint: 'Learn who builds Rai Plus and how we protect school data.',
  },
  resources: {
    label: 'Resources & Tools',
    section: 'Resources',
    path: '/resources',
    audienceHint: 'Free public tools, Study Planner, Student Hub, and published guides.',
  },
  contact: {
    label: 'Contact & Book a Demo',
    section: 'Get Started',
    path: '/contact',
    audienceHint: 'Schedule a live walkthrough or connect directly with our onboarding team.',
  },
  privacy: {
    label: 'Privacy Policy',
    section: 'Legal',
    path: '/privacy-policy',
    audienceHint: 'How we isolate school tenants and protect student & parent data.',
  },
  terms: {
    label: 'Terms & Conditions',
    section: 'Legal',
    path: '/terms-and-conditions',
    audienceHint: 'Clear terms for institutional deployments and individual student trials.',
  },
};

const QUICK_SIBLING_LINKS: Array<{ slug: PublicSeoSlug; label: string; path: string }> = [
  { slug: 'platform', label: 'Platform', path: '/platform' },
  { slug: 'solutions', label: 'Solutions', path: '/solutions' },
  { slug: 'ai-solutions', label: 'AI Solutions', path: '/ai-solutions' },
  { slug: 'about', label: 'About', path: '/about' },
  { slug: 'resources', label: 'Resources', path: '/resources' },
  { slug: 'contact', label: 'Contact', path: '/contact' },
];

const InternalPageBreadcrumbBar: React.FC<{
  slug: PublicSeoSlug;
  onNavigate: (path: string) => void;
}> = ({ slug, onNavigate }) => {
  const meta = INTERNAL_PAGE_META[slug];
  return (
    <div
      className="border-b border-slate-200/90 bg-slate-50/90"
      data-testid="internal-page-orientation-bar"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-[#142B46] transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-slate-500 hidden sm:inline">{meta.section}</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 hidden sm:inline" />
          <span className="font-bold text-[#142B46]" aria-current="page">
            {meta.label}
          </span>
        </nav>

        <div className="flex items-center gap-2 overflow-x-auto max-w-full">
          <div className="hidden lg:inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 p-0.5">
            {QUICK_SIBLING_LINKS.map((item) => {
              const active = item.slug === slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#142B46] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

interface NextStepCard {
  eyebrow: string;
  title: string;
  desc: string;
  cta: string;
  action: () => void;
}

const InternalPageNextSteps: React.FC<{
  title?: string;
  items: NextStepCard[];
  onNavigate: (path: string) => void;
}> = ({ title = 'Where would you like to go next?', items, onNavigate }) => (
  <section
    aria-label="Recommended next steps"
    data-testid="internal-page-next-steps"
    className="border-t border-slate-200 pt-10 space-y-5"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-900">
          Continue Exploring
        </p>
        <h2 className="text-xl font-bold text-slate-900 mt-0.5">{title}</h2>
      </div>
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#142B46]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Return to Homepage
      </button>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((item) => (
        <button
          key={item.title}
          type="button"
          onClick={item.action}
          className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#142B46]/40 hover:shadow-md transition-all flex flex-col justify-between gap-3"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
              {item.eyebrow}
            </p>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-[#142B46]">
              {item.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#142B46]">
            {item.cta}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>
      ))}
    </div>
  </section>
);

const DemoContactForm: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [schoolOrOrgName, setSchoolOrOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cityState, setCityState] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!schoolOrOrgName.trim() || !contactName.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setError('Please complete your institution name, name, email, phone number, and message.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest<{ ok?: boolean }>('/api/public/enquiry', {
        method: 'POST',
        body: JSON.stringify({
          type: 'School Demo & Onboarding',
          schoolOrOrgName: schoolOrOrgName.trim(),
          contactName: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          cityState: cityState.trim(),
          board,
          message: message.trim(),
        }),
      });
      trackAnalyticsEvent('contact_submit', { form_type: 'school_demo' });
      setSuccess(
        'Thank you. Your demo request has been recorded and our institutional onboarding team will connect with you shortly.',
      );
      setSchoolOrOrgName('');
      setContactName('');
      setEmail('');
      setPhone('');
      setCityState('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-slate-200 bg-white ${compact ? 'p-5' : 'p-6 sm:p-8'} shadow-sm space-y-4`}
      data-testid="public-demo-form"
    >
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-slate-900">Request Your Personalised Walkthrough</h2>
        <p className="text-xs text-slate-500">
          Takes under 60 seconds. Fields marked with * are required.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">School / Institution Name *</span>
          <input
            type="text"
            required
            value={schoolOrOrgName}
            onChange={(e) => setSchoolOrOrgName(e.target.value)}
            placeholder="e.g., Saraswati Vidya Mandir"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">Your Name &amp; Role *</span>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="e.g., Principal / Director Name"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">Phone / WhatsApp Number *</span>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">Official Email *</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="principal@school.edu.in"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">City &amp; State</span>
          <input
            type="text"
            value={cityState}
            onChange={(e) => setCityState(e.target.value)}
            placeholder="e.g., Kurukshetra, Haryana"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">Education Board</span>
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
          >
            <option value="CBSE">CBSE</option>
            <option value="HBSE">HBSE</option>
            <option value="ICSE">ICSE</option>
            <option value="State Board">State Board</option>
            <option value="Multi-Campus Group">Multi-Campus Group</option>
          </select>
        </label>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-semibold text-slate-700">Modules of Interest / Message *</span>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your student strength and what you want to simplify first (Fees, Attendance, GPS Transport, Class Learning Hub, Student Counselling)..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#142B46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E3B5C] disabled:opacity-60 transition-colors min-h-[44px]"
      >
        {submitting ? 'Submitting Request...' : 'Schedule Institutional Demo'}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
};

export const PublicSeoPages: React.FC<PublicSeoPageProps> = ({
  slug,
  publishedBlogs,
  onNavigate,
  onOpenLogin,
  onOpenExternalPublic,
}) => {
  const [selectedRoleIdx, setSelectedRoleIdx] = useState<number | null>(null);
  const [liveContact, setLiveContact] = useState<{
    phone: string;
    whatsappNumber: string;
    email: string;
  }>({
    phone: '+91 99920 23224',
    whatsappNumber: '+91 99920 23224',
    email: 'https://thecounsellorai.com',
  });

  useEffect(() => {
    let active = true;
    apiRequest<{
      config?: { contact?: { phone?: string; whatsappNumber?: string; email?: string } };
    }>('/api/public/website-config')
      .then((res) => {
        if (!active || !res.config?.contact) return;
        const c = res.config.contact;
        setLiveContact({
          phone: c.phone || '+91 99920 23224',
          whatsappNumber: c.whatsappNumber || c.phone || '+91 99920 23224',
          email: c.email || 'https://thecounsellorai.com',
        });
      })
      .catch(() => {
        // Keep default contact fallback
      });
    return () => {
      active = false;
    };
  }, []);

  if (slug === 'platform') {
    const modules = [
      {
        icon: Wallet,
        tag: 'Finance & Recovery',
        title: 'School Fee Management Software',
        desc: 'Monthly & quarterly fee ledgers, sibling family billing, automated receipt generation, defaulter reminders, and staff salary management.',
      },
      {
        icon: ClipboardCheck,
        tag: 'Daily Operations',
        title: 'Attendance, Visitor Register & Photo Gate Pass',
        desc: 'One-go class attendance, RFID/manual School In & Out logs, Morning & Evening bus boarding, digital visitor register, and photo gate passes with SMS alerts.',
      },
      {
        icon: Bus,
        tag: 'Campus Safety',
        title: 'GPS Transport Monitoring',
        desc: 'Live bus GPS tracking, route & stop allocation, driver records, and parent visibility scoped strictly to their child’s assigned bus.',
      },
      {
        icon: BookOpen,
        tag: 'Classroom & Revision',
        title: 'Academic Management & Class Learning Hub',
        desc: '279 unified chapters across Classes 6–12, 48 animated storyboards, Quick Revision Arena, Interactive Learning Lab, timetable, and exam report cards.',
      },
      {
        icon: Brain,
        tag: 'Student Growth',
        title: 'Student Performance & Developmental Analytics',
        desc: '15 Officer-Like Qualities (OLQ) longitudinal tracking, 6-domain VCIP cognitive profiling, reading/numeracy screening, and clinical care records.',
      },
      {
        icon: ShieldCheck,
        tag: 'Multi-Campus Control',
        title: 'Multi-School Tenant Governance',
        desc: 'Role-based user access management (Super Admin, COO, Principal, Teacher, Accountant, Parent, Student) with strict school-level data isolation.',
      },
    ];

    return (
      <div>
        <InternalPageBreadcrumbBar slug="platform" onNavigate={onNavigate} />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-14">
          <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                Rai Plus · More Than a School ERP
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                More Than an ERP — A Complete Education Intelligence Ecosystem.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Ordinary ERPs stop at fee slips and attendance sheets. Rai Plus by The Counsellor AI unites campus operations, fee recovery, GPS safety, 279 interactive chapters, 48 animated storyboards, cognitive intelligence, SSB readiness, and 1-on-1 counselling in one connected ecosystem.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#142B46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E3B5C] min-h-[44px]"
                >
                  Book a Demo
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 min-h-[44px]"
                >
                  Portal Login
                </button>
              </div>
            </div>

            <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
                At a Glance — First-Time Visitor Guide
              </p>
              <ul className="space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Who it’s for:</strong> K-12 schools (CBSE / HBSE / ICSE), multi-campus groups &amp; individual learners.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Modular activation:</strong> Start with Fees &amp; Attendance, or deploy the full AI &amp; Learning Ecosystem.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Fast onboarding:</strong> Role-based staff logins &amp; student rosters go live without IT headaches.</span>
                </li>
              </ul>
            </aside>
          </header>

          <section aria-labelledby="platform-modules-heading" className="space-y-6">
            <div className="space-y-1">
              <h2 id="platform-modules-heading" className="text-2xl font-bold text-slate-900">
                Six Integrated Pillars Inside One Workspace
              </h2>
              <p className="text-sm text-slate-600">
                Every module shares one student record—eliminating duplicate spreadsheets across departments.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modules.map((m) => {
                const Icon = m.icon;
                return (
                  <article
                    key={m.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#142B46]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-900">
                        {m.tag}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{m.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{m.desc}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <InternalPageNextSteps
            onNavigate={onNavigate}
            items={[
              {
                eyebrow: 'Step 2 · By Role',
                title: 'Solutions by Stakeholder',
                desc: 'See exact daily workflows for School Owners, Principals, Teachers, Parents, and Students.',
                cta: 'Explore Solutions',
                action: () => onNavigate('/solutions'),
              },
              {
                eyebrow: 'Step 3 · Intelligence',
                title: 'AI Education & Learning Tools',
                desc: 'Discover VCIP cognitive profiling, 279 chapters, storyboards, SSB prep, and counselling.',
                cta: 'Explore AI Solutions',
                action: () => onNavigate('/ai-solutions'),
              },
              {
                eyebrow: 'Ready to See It Live?',
                title: 'Book a Tailored School Demo',
                desc: 'Get a 20-minute walkthrough customized to your board, campus size, and priority modules.',
                cta: 'Schedule Demo',
                action: () => onNavigate('/contact'),
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (slug === 'solutions') {
    const roles = [
      {
        icon: Building2,
        shortLabel: 'School Owners',
        title: 'School Owners & Directors',
        subtitle: 'Multi-campus visibility and financial governance',
        outcome: 'Faster executive decisions & higher fee recovery',
        points: [
          'Unified oversight across K-12 schools and coaching campuses from one COO/Director view',
          'Real-time fee collection ledgers, pending dues tracking, and staff payroll governance',
          'Custom module allotment per campus (enable only the services each institution needs)',
        ],
      },
      {
        icon: ShieldCheck,
        shortLabel: 'Principals & Admins',
        title: 'Principals & Administrators',
        subtitle: 'Daily campus control without spreadsheet sprawl',
        outcome: 'Complete campus visibility in one morning dashboard',
        points: [
          'Role-based user creation, account activation/suspension, and session audit logs',
          'Digital visitor register, photo gate passes, and morning/evening bus attendance monitoring',
          'Report card approvals, teacher workload tracking, and UDISE+ / Haryana MIS readiness',
        ],
      },
      {
        icon: GraduationCap,
        shortLabel: 'Teachers',
        title: 'Teachers & Academic Faculty',
        subtitle: 'Faster daily workflows and interactive classroom teaching',
        outcome: 'Save 10+ hours weekly on routine admin & lesson prep',
        points: [
          'One-go batch attendance and notebook checking that auto-updates student records',
          'Class Learning Hub with 279 chapters, 48 animated storyboards, and Quick Revision Arena',
          'Built-in Raise Content Query button to suggest edits on any chapter or visual directly',
        ],
      },
      {
        icon: Users,
        shortLabel: 'Parents & Students',
        title: 'Parents & Students',
        subtitle: 'Clear visibility into learning, attendance, and safety',
        outcome: 'Live safety updates + guided self-study every day',
        points: [
          'Live attendance, School In/Out & bus boarding alerts, and transparent fee timelines',
          'Class-locked Learning Hub, Study Games, Concept Labs, and exam study planner',
          'Access to structured personal counselling and career guidance pathways',
        ],
      },
    ];

    const displayedRoles =
      selectedRoleIdx === null ? roles : [roles[selectedRoleIdx]];

    return (
      <div>
        <InternalPageBreadcrumbBar slug="solutions" onNavigate={onNavigate} />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-10">
          <header className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
              Role-Specific Solutions
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
              Designed Around Every Stakeholder in Your School Ecosystem.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Each role receives a focused, permission-isolated workspace—removing clutter while keeping the entire institution aligned. Select your role below to focus on what matters most to you.
            </p>

            {/* First-time visitor role selector pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2" role="group" aria-label="Filter by role">
              <button
                type="button"
                onClick={() => setSelectedRoleIdx(null)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  selectedRoleIdx === null
                    ? 'bg-[#142B46] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All 4 Roles
              </button>
              {roles.map((r, idx) => (
                <button
                  key={r.title}
                  type="button"
                  onClick={() => setSelectedRoleIdx(idx)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    selectedRoleIdx === idx
                      ? 'bg-[#142B46] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>
          </header>

          <div className={`grid grid-cols-1 ${displayedRoles.length > 1 ? 'md:grid-cols-2' : ''} gap-6`}>
            {displayedRoles.map((r) => {
              const Icon = r.icon;
              return (
                <section
                  key={r.title}
                  className="rounded-2xl border border-slate-200 bg-white p-7 space-y-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#142B46] text-white shrink-0">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">{r.title}</h2>
                        <p className="text-xs text-slate-500">{r.subtitle}</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200/70 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                    Key Outcome: {r.outcome}
                  </div>
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    {r.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#142B46] p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">See your role workspace live</h2>
              <p className="text-sm text-slate-300 mt-1">
                Schedule a walkthrough tailored to your school size and board.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#142B46] hover:bg-slate-100 min-h-[44px]"
              >
                Book a Demo
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20 min-h-[44px]"
              >
                Portal Login
              </button>
            </div>
          </div>

          <InternalPageNextSteps
            onNavigate={onNavigate}
            items={[
              {
                eyebrow: 'Full Architecture',
                title: 'Explore Platform Modules',
                desc: 'Review all 6 integrated operational, academic, and governance pillars.',
                cta: 'View Platform',
                action: () => onNavigate('/platform'),
              },
              {
                eyebrow: 'Student Growth',
                title: 'AI Education Solutions',
                desc: 'See how VCIP cognitive profiling, storyboards, and counselling help students thrive.',
                cta: 'Explore AI Solutions',
                action: () => onNavigate('/ai-solutions'),
              },
              {
                eyebrow: 'Try Free Tools',
                title: 'Public Student Resources',
                desc: 'Try the Student Hub, Smart Study Planner, and Personal Counselling portal.',
                cta: 'Browse Resources',
                action: () => onNavigate('/resources'),
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (slug === 'ai-solutions') {
    const aiCapabilities = [
      {
        icon: Brain,
        title: 'Student Performance & Cognitive Intelligence (VCIP)',
        desc: '6-domain cognitive reasoning profiles, longitudinal baseline-to-latest progression charts, and 15 Officer-Like Qualities (OLQ) development tracking.',
        ctaLabel: 'Explore Career Intelligence',
        path: '/career-intelligence',
      },
      {
        icon: Sparkles,
        title: 'AI Interactive Learning Lab & Chapter Storyboards',
        desc: '279 structured CBSE/HBSE chapters, 48 animated chapter storyboards, interactive simulations, Virtual Soroban Abacus, and Quick Revision Arena.',
        ctaLabel: 'Open Rai Plus Student Hub',
        path: '/student-hub',
      },
      {
        icon: Compass,
        title: 'Career Clarity, SSB Prep & Personal Counselling',
        desc: 'Structured 1-on-1 counselling workflows, N3C developmental guidance, SSB preparation modules, and goal-based Smart Study Planner (Study IQ).',
        ctaLabel: 'Open Personal Counselling',
        path: '/counselling',
      },
      {
        icon: Lock,
        title: 'Protected Clinical & Remedial Care',
        desc: 'Role-restricted developmental screening and remedial intervention notes accessible strictly to authorized counsellors and specialists.',
        ctaLabel: 'Explore SSB Prep Academy',
        path: '/ssb-academy',
      },
    ];

    return (
      <div>
        <InternalPageBreadcrumbBar slug="ai-solutions" onNavigate={onNavigate} />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-12">
          <header className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
              AI-Powered Education Solutions
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
              Practical Educational Intelligence—Beyond Simple Marks.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              The Counsellor AI combines structured assessments, interactive learning tools, and clear analytics so educators and families can support every student’s real growth.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {aiCapabilities.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-7 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-900">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenExternalPublic?.(item.path)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#142B46] hover:underline self-start"
                  >
                    {item.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenExternalPublic?.('/student-hub')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#142B46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E3B5C] min-h-[44px]"
            >
              Explore Rai Plus Student Hub
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenExternalPublic?.('/counselling')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 min-h-[44px]"
            >
              Explore Personal Counselling
            </button>
            <button
              type="button"
              onClick={() => onOpenExternalPublic?.('/study-planner')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 min-h-[44px]"
            >
              Try Smart Study Planner
            </button>
          </div>

          <InternalPageNextSteps
            onNavigate={onNavigate}
            items={[
              {
                eyebrow: 'For Schools',
                title: 'Platform Overview',
                desc: 'See how AI learning modules connect directly with School ERP, Fees, and Attendance.',
                cta: 'Explore Platform',
                action: () => onNavigate('/platform'),
              },
              {
                eyebrow: 'Free Public Tools',
                title: 'Resources & Guides',
                desc: 'Access Student Hub, Study IQ Planner, and Counselling from one directory.',
                cta: 'Open Resources',
                action: () => onNavigate('/resources'),
              },
              {
                eyebrow: 'Live Walkthrough',
                title: 'Book a Demo for Your School',
                desc: 'See cognitive profiles, storyboards, and teacher tools live with your curriculum.',
                cta: 'Contact Us',
                action: () => onNavigate('/contact'),
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (slug === 'about') {
    return (
      <div>
        <InternalPageBreadcrumbBar slug="about" onNavigate={onNavigate} />
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-16 space-y-12">
          <header className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
              About The Counsellor AI
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
              Building Clarity, Governance &amp; Student Growth for Modern Schools.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              The Counsellor AI develops <strong className="text-slate-900">Rai Plus</strong>—an integrated education intelligence platform uniting school operations, academic delivery, cognitive development, and personal counselling.
            </p>
          </header>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">Our Philosophy</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Schools shouldn’t have to stitch together separate tools for fees, attendance, GPS buses, gate security, revision content, and student counselling. One coherent platform reduces administrative friction and keeps educators focused on learners.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">Security &amp; Multi-School Isolation</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every institution operates in an isolated tenant scope with role-based permissions, salted password hashing, HttpOnly refresh-rotated sessions, and auditable administrative actions.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">How Schools Get Started in 3 Simple Steps</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { step: '01', title: 'Register Your Campus', desc: 'Share your board (CBSE/HBSE/ICSE), classes, and required modules.' },
                { step: '02', title: 'Configure Roles & Data', desc: 'Provision isolated logins for Directors, Principals, Teachers, Parents & Students.' },
                { step: '03', title: 'Run & Measure Growth', desc: 'Track daily attendance, fees, chapter mastery, and student development from one hub.' },
              ].map((s) => (
                <div key={s.step} className="rounded-xl bg-white border border-slate-200 p-4 space-y-1.5">
                  <span className="text-xs font-extrabold text-blue-900">STEP {s.step}</span>
                  <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <InternalPageNextSteps
            onNavigate={onNavigate}
            items={[
              {
                eyebrow: 'See What’s Included',
                title: 'Explore Rai Plus Platform',
                desc: 'Review the 6 core operational, learning, and intelligence modules.',
                cta: 'View Platform',
                action: () => onNavigate('/platform'),
              },
              {
                eyebrow: 'Data Governance',
                title: 'Read Our Privacy Policy',
                desc: 'Understand multi-school data isolation and session security.',
                cta: 'Privacy Policy',
                action: () => onNavigate('/privacy-policy'),
              },
              {
                eyebrow: 'Talk to Our Team',
                title: 'Connect & Book a Demo',
                desc: 'Reach our onboarding team via form, phone, or WhatsApp.',
                cta: 'Contact Us',
                action: () => onNavigate('/contact'),
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (slug === 'resources') {
    return (
      <div>
        <InternalPageBreadcrumbBar slug="resources" onNavigate={onNavigate} />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-12">
          <header className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
              Resources &amp; Public Tools
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
              Guides, Study Tools &amp; Institutional Insights.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Start exploring immediately—open our publicly accessible learning tools, study planners, career &amp; SSB pathways, or read published articles from The Counsellor AI.
            </p>
          </header>

          <section aria-labelledby="public-tools-heading" className="space-y-4">
            <h2 id="public-tools-heading" className="text-xl font-bold text-slate-900">
              Direct Public Tools (No School Login Required to Explore)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-900">
                    Students · Classes 6–12
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Rai Plus Student Hub</h3>
                  <p className="text-sm text-slate-600">
                    Class-wise interactive chapters, animated storyboards, study games, and concept labs with a 7-day free trial.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenExternalPublic?.('/student-hub')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline"
                >
                  Open Student Hub <ArrowRight className="h-4 w-4" />
                </button>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                    Exam Preparation
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Smart Study Planner (Study IQ)</h3>
                  <p className="text-sm text-slate-600">
                    Structured exam timelines and parent-shareable progress trackers for board and competitive exams.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenExternalPublic?.('/study-planner')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline"
                >
                  Open Study Planner <ArrowRight className="h-4 w-4" />
                </button>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    1-on-1 Guidance
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Personal Counselling Portal</h3>
                  <p className="text-sm text-slate-600">
                    Book 1-on-1 counselling sessions and explore N3C developmental guidance pathways.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenExternalPublic?.('/counselling')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline"
                >
                  Open Counselling <ArrowRight className="h-4 w-4" />
                </button>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900">
                    Defence &amp; Leadership
                  </span>
                  <h3 className="text-base font-bold text-slate-900">SSB Prep Academy</h3>
                  <p className="text-sm text-slate-600">
                    OLQ-aligned TAT, WAT, SRT, and PPDT thinking readiness modules for defence aspirants.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenExternalPublic?.('/ssb-academy')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline"
                >
                  Open SSB Academy <ArrowRight className="h-4 w-4" />
                </button>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-900">
                    Career Clarity
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Career Intelligence Workspace</h3>
                  <p className="text-sm text-slate-600">
                    Stream selection and long-term career mapping aligned with student strengths and interests.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenExternalPublic?.('/career-intelligence')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B46] hover:underline"
                >
                  Explore Career Intelligence <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            </div>
          </section>

          {publishedBlogs.length > 0 && (
            <section className="space-y-5">
              <h2 className="text-2xl font-bold text-slate-900">Published Articles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedBlogs.map((b) => (
                  <article
                    key={b.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5 shadow-xs"
                  >
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {b.category || 'Education Insight'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{b.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-3">{b.excerpt}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          <InternalPageNextSteps
            onNavigate={onNavigate}
            items={[
              {
                eyebrow: 'For Institutions',
                title: 'Rai Plus Platform Overview',
                desc: 'See how these learning tools integrate with school operations and fee recovery.',
                cta: 'View Platform',
                action: () => onNavigate('/platform'),
              },
              {
                eyebrow: 'Have Questions?',
                title: 'Contact Our Team',
                desc: 'Speak directly with our onboarding or counselling coordinators.',
                cta: 'Get in Touch',
                action: () => onNavigate('/contact'),
              },
              {
                eyebrow: 'Existing Member?',
                title: 'Sign In to Your Portal',
                desc: 'Access your school workspace, teacher desk, or parent/student dashboard.',
                cta: 'Portal Login',
                action: onOpenLogin,
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (slug === 'contact') {
    return (
      <div>
        <InternalPageBreadcrumbBar slug="contact" onNavigate={onNavigate} />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
                  Contact &amp; Institutional Onboarding
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                  Book a Demo of Rai Plus for Your School.
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Share your institution details and our onboarding team will walk you through School ERP, Attendance &amp; Gate Pass, Fee Management, GPS Transport, and the Class Learning Hub.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-sm shadow-xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Direct Channels
                </p>
                <div className="flex items-center gap-3 text-slate-800">
                  <Phone className="h-4 w-4 text-[#142B46] shrink-0" />
                  <a
                    href={`tel:${liveContact.phone.replace(/[^+\d]/g, '')}`}
                    data-testid="public-contact-phone"
                    className="font-semibold hover:underline"
                  >
                    {liveContact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3 text-slate-800">
                  <MessageCircle className="h-4 w-4 text-emerald-700 shrink-0" />
                  <a
                    href={`https://wa.me/${liveContact.whatsappNumber.replace(/\D/g, '')}?text=Hello%20The%20Counsellor%20AI%20team%2C%20I%20would%20like%20to%20book%20a%20demo%20of%20Rai%20Plus.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-800 hover:underline"
                  >
                    WhatsApp Direct Support ({liveContact.whatsappNumber})
                  </a>
                </div>
                <div className="flex items-center gap-3 text-slate-800">
                  <Mail className="h-4 w-4 text-[#142B46] shrink-0" />
                  <span>{liveContact.email}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-950">
                  <Clock className="h-4 w-4 text-blue-900" />
                  What happens after you submit?
                </div>
                <ol className="space-y-2 text-xs text-slate-700 list-decimal list-inside">
                  <li>Our onboarding specialist reviews your board &amp; module priorities.</li>
                  <li>We schedule a live 20-minute walkthrough at a time convenient for your leadership team.</li>
                  <li>You receive a clear rollout plan with zero obligation.</li>
                </ol>
              </div>
            </div>

            <div className="lg:col-span-7">
              <DemoContactForm />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'privacy') {
    return (
      <div>
        <InternalPageBreadcrumbBar slug="privacy" onNavigate={onNavigate} />
        <article className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 space-y-7 text-slate-700">
          <header className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Privacy Policy
            </h1>
            <p className="text-sm text-slate-500">The Counsellor AI &amp; Rai Plus · https://thecounsellorai.com/</p>
          </header>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4" />
              Plain-English Summary
            </p>
            <p className="text-xs text-emerald-950 leading-relaxed">
              Your school’s student, parent, staff, and fee data stays strictly isolated to your institution. We never sell student data or display plaintext passwords.
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. Multi-School Data Isolation</h2>
            <p className="text-sm leading-relaxed">
              Each school or educational group onboarded onto Rai Plus operates in a strictly isolated tenant scope. Student, parent, teacher, and financial records are never shared across unrelated institutions.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. Information We Collect</h2>
            <p className="text-sm leading-relaxed">
              Public demo and contact forms collect only the institution name, contact name, phone number, email, and message you voluntarily submit to respond to your enquiry. Authenticated institutional portals store academic, attendance, transport, and fee records governed by your school administrator.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. Authentication &amp; Session Security</h2>
            <p className="text-sm leading-relaxed">
              Passwords are stored using salted cryptographic hashes (scrypt) and never displayed in plaintext. Portal sessions use HttpOnly cookies with secure refresh-token rotation and immediate revocation upon account deactivation.
            </p>
          </section>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => onNavigate('/terms-and-conditions')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Read Terms &amp; Conditions <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3B5C]"
            >
              Contact Privacy &amp; Support Team
            </button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div>
      <InternalPageBreadcrumbBar slug="terms" onNavigate={onNavigate} />
      <article className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16 space-y-7 text-slate-700">
        <header className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-slate-500">The Counsellor AI &amp; Rai Plus · https://thecounsellorai.com/</p>
        </header>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4" />
            Plain-English Summary
          </p>
          <p className="text-xs text-blue-950 leading-relaxed">
            School accounts are provisioned by authorized campus administrators according to subscribed modules. Individual student trials follow transparent 7-day trial terms.
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">1. Platform Usage</h2>
          <p className="text-sm leading-relaxed">
            Rai Plus is provided by The Counsellor AI for authorized schools, educators, students, and parents. Institutional accounts are provisioned and governed according to the modules subscribed by each campus.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">2. Subscriptions &amp; Verification</h2>
          <p className="text-sm leading-relaxed">
            Paid subscriptions to Rai Plus are activated following payment verification through The Counsellor’s authorized UPI verification workflow. Individual student trials remain subject to the configured 7-day trial terms.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">3. Support &amp; Contact</h2>
          <p className="text-sm leading-relaxed">
            For institutional support or account queries, contact our team at +91 99920 23224 or via the Contact page.
          </p>
        </section>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => onNavigate('/privacy-policy')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Read Privacy Policy <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3B5C]"
          >
            Contact Support Team
          </button>
        </div>
      </article>
    </div>
  );
};

export { DemoContactForm };
