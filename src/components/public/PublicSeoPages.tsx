import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  Building2,
  Bus,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  GraduationCap,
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
            placeholder="e.g., Jind, Haryana"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">Education Board</span>
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none"
          >
            <option value="CBSE">CBSE</option>
            <option value="HBSE">HBSE / State Board</option>
            <option value="ICSE">ICSE / ISC</option>
            <option value="Coaching">Coaching Institute (JEE / NEET / NDA)</option>
            <option value="Other">Other</option>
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
          placeholder="Tell us about your campus strength, fee/attendance/transport needs, or student development goals..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#142B46] focus:outline-none focus:ring-2 focus:ring-[#142B46]/10"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#142B46] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E3B5C] disabled:opacity-60 transition-colors min-h-[44px]"
      >
        {submitting ? 'Submitting Request…' : 'Book a Personalized Demo'}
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
  if (slug === 'platform') {
    const modules = [
      {
        icon: Wallet,
        title: 'School Fee Management Software',
        desc: 'Monthly & quarterly fee ledgers, sibling family billing, automated receipt generation, defaulter reminders, and staff salary management.',
      },
      {
        icon: ClipboardCheck,
        title: 'Attendance, Visitor Register & Photo Gate Pass',
        desc: 'One-go class attendance, RFID/manual School In & Out logs, Morning & Evening bus boarding, digital visitor register, and photo gate passes with SMS alerts.',
      },
      {
        icon: Bus,
        title: 'GPS Transport Monitoring',
        desc: 'Live bus GPS tracking, route & stop allocation, driver records, and parent visibility scoped strictly to their child’s assigned bus.',
      },
      {
        icon: BookOpen,
        title: 'Academic Management & Class Learning Hub',
        desc: '279 unified chapters across Classes 6–12, 48 animated storyboards, Quick Revision Arena, Interactive Learning Lab, timetable, and exam report cards.',
      },
      {
        icon: Brain,
        title: 'Student Performance & Developmental Analytics',
        desc: '15 Officer-Like Qualities (OLQ) longitudinal tracking, 6-domain VCIP cognitive profiling, reading/numeracy screening, and clinical care records.',
      },
      {
        icon: ShieldCheck,
        title: 'Multi-School Tenant Governance',
        desc: 'Role-based user access management (Super Admin, COO, Principal, Teacher, Accountant, Parent, Student) with strict school-level data isolation.',
      },
    ];

    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 space-y-14">
        <header className="max-w-3xl space-y-4">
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
        </header>

        <section aria-labelledby="platform-modules-heading" className="space-y-6">
          <h2 id="platform-modules-heading" className="text-2xl font-bold text-slate-900">
            Core Platform Modules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <article
                  key={m.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#142B46]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{m.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{m.desc}</p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (slug === 'solutions') {
    const roles = [
      {
        icon: Building2,
        title: 'School Owners & Directors',
        subtitle: 'Multi-campus visibility and financial governance',
        points: [
          'Unified oversight across K-12 schools and coaching campuses from one COO/Director view',
          'Real-time fee collection ledgers, pending dues tracking, and staff payroll governance',
          'Custom module allotment per campus (enable only the services each institution needs)',
        ],
      },
      {
        icon: ShieldCheck,
        title: 'Principals & Administrators',
        subtitle: 'Daily campus control without spreadsheet sprawl',
        points: [
          'Role-based user creation, account activation/suspension, and session audit logs',
          'Digital visitor register, photo gate passes, and morning/evening bus attendance monitoring',
          'Report card approvals, teacher workload tracking, and UDISE+ / Haryana MIS readiness',
        ],
      },
      {
        icon: GraduationCap,
        title: 'Teachers & Academic Faculty',
        subtitle: 'Faster daily workflows and interactive classroom teaching',
        points: [
          'One-go batch attendance and notebook checking that auto-updates student records',
          'Class Learning Hub with 279 chapters, 48 animated storyboards, and Quick Revision Arena',
          'Built-in Raise Content Query button to suggest edits on any chapter or visual directly',
        ],
      },
      {
        icon: Users,
        title: 'Parents & Students',
        subtitle: 'Clear visibility into learning, attendance, and safety',
        points: [
          'Live attendance, School In/Out & bus boarding alerts, and transparent fee timelines',
          'Class-locked Learning Hub, Study Games, Concept Labs, and exam study planner',
          'Access to structured personal counselling and career guidance pathways',
        ],
      },
    ];

    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 space-y-12">
        <header className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
            Role-Specific Solutions
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            Designed Around Every Stakeholder in Your School Ecosystem.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Each role receives a focused, permission-isolated workspace—removing clutter while keeping the entire institution aligned.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <section
                key={r.title}
                className="rounded-2xl border border-slate-200 bg-white p-7 space-y-4 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#142B46] text-white shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{r.title}</h2>
                    <p className="text-xs text-slate-500">{r.subtitle}</p>
                  </div>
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
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#142B46] hover:bg-slate-100 min-h-[44px]"
          >
            Book a Demo
            <ArrowRight className="h-4 w-4" />
          </button>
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
      },
      {
        icon: Sparkles,
        title: 'AI Interactive Learning Lab & Chapter Storyboards',
        desc: '279 structured CBSE/HBSE chapters, 48 animated chapter storyboards, interactive simulations, Virtual Soroban Abacus, and Quick Revision Arena.',
      },
      {
        icon: Compass,
        title: 'Career Clarity & Personal Counselling',
        desc: 'Structured 1-on-1 counselling workflows, N3C developmental guidance, SSB preparation modules, and goal-based Smart Study Planner (Study IQ).',
      },
      {
        icon: Lock,
        title: 'Protected Clinical & Remedial Care',
        desc: 'Role-restricted developmental screening and remedial intervention notes accessible strictly to authorized counsellors and specialists.',
      },
    ];

    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 space-y-12">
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
                className="rounded-2xl border border-slate-200 bg-white p-7 space-y-3 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-900">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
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
        </div>
      </div>
    );
  }

  if (slug === 'about') {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 sm:py-20 space-y-10">
        <header className="space-y-4">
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
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900">Our Philosophy</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Schools shouldn’t have to stitch together separate tools for fees, attendance, GPS buses, gate security, revision content, and student counselling. One coherent platform reduces administrative friction and keeps educators focused on learners.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900">Security &amp; Multi-School Isolation</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every institution operates in an isolated tenant scope with role-based permissions, salted password hashing, HttpOnly refresh-rotated sessions, and auditable administrative actions.
            </p>
          </div>
        </section>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#142B46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1E3B5C] min-h-[44px]"
          >
            Connect With Our Team
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  if (slug === 'resources') {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 space-y-12">
        <header className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-900">
            Resources &amp; Public Tools
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            Guides, Study Tools &amp; Institutional Insights.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Explore publicly accessible learning resources, study planners, and published articles from The Counsellor AI.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">Rai Plus Student Hub</h2>
              <p className="text-sm text-slate-600">
                Class-wise interactive chapters, animated storyboards, study games, and concept labs for independent learners.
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

          <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">Smart Study Planner (Study IQ)</h2>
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

          <article className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">Personal Counselling Portal</h2>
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
        </section>

        {publishedBlogs.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-slate-900">Published Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedBlogs.map((b) => (
                <article
                  key={b.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5"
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
      </div>
    );
  }

  if (slug === 'contact') {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20">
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

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-sm">
              <div className="flex items-center gap-3 text-slate-800">
                <Phone className="h-4 w-4 text-[#142B46] shrink-0" />
                <a href="tel:+919992023224" className="font-semibold hover:underline">
                  +91 99920 23224
                </a>
              </div>
              <div className="flex items-center gap-3 text-slate-800">
                <MessageCircle className="h-4 w-4 text-emerald-700 shrink-0" />
                <a
                  href="https://wa.me/919992023224?text=Hello%20The%20Counsellor%20AI%20team%2C%20I%20would%20like%20to%20book%20a%20demo%20of%20Rai%20Plus."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-800 hover:underline"
                >
                  WhatsApp Direct Support
                </a>
              </div>
              <div className="flex items-center gap-3 text-slate-800">
                <Mail className="h-4 w-4 text-[#142B46] shrink-0" />
                <span>https://thecounsellorai.com</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <DemoContactForm />
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'privacy') {
    return (
      <article className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20 space-y-6 text-slate-700">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500">The Counsellor AI &amp; Rai Plus · https://thecounsellorai.com/</p>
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
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20 space-y-6 text-slate-700">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
        Terms &amp; Conditions
      </h1>
      <p className="text-sm text-slate-500">The Counsellor AI &amp; Rai Plus · https://thecounsellorai.com/</p>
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
    </article>
  );
};

export { DemoContactForm };
