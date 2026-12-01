/**
 * Client-side SEO metadata sync & consent-aware Google Analytics 4 helper.
 * Never fabricates a GA4 Measurement ID — activates ONLY when VITE_GA4_MEASUREMENT_ID is configured.
 */

export const CANONICAL_ORIGIN = 'https://thecounsellorai.com';

export interface RouteMetaEntry {
  title: string;
  description: string;
  canonicalPath: string;
  robots?: string;
}

const ROUTE_META_MAP: Record<string, RouteMetaEntry> = {
  '/': {
    title: 'The Counsellor AI — Rai Plus | AI School Management Software & Education Intelligence Platform',
    description:
      'Intelligence that transforms education. The Counsellor AI & Rai Plus unify School ERP Software India, academic management, student development, cognitive intelligence, and counselling in one platform.',
    canonicalPath: '/',
  },
  '/platform': {
    title: 'Rai Plus — More Than an ERP: Complete Education Intelligence Ecosystem | The Counsellor AI',
    description:
      'Explore the Rai Plus School Management Platform: automated attendance, School Fee Management Software, GPS transport monitoring, photo gate pass, digital visitor register, and academic management.',
    canonicalPath: '/platform',
  },
  '/solutions': {
    title: 'Solutions for School Owners, Principals, Teachers & Parents | The Counsellor AI',
    description:
      'Role-specific education technology solutions for school directors, principals, teachers, parents, and students.',
    canonicalPath: '/solutions',
  },
  '/ai-solutions': {
    title: 'AI Education Tools & Student Performance Analytics | The Counsellor AI',
    description:
      'AI-Powered Education Platform combining Student Performance Analytics, 15 OLQ tracking, VCIP cognitive profiling, interactive learning labs, and chapter storyboards.',
    canonicalPath: '/ai-solutions',
  },
  '/student-hub': {
    title: 'Rai Plus Student Hub — Class Learning Hub, Animated Storyboards & Study Games',
    description:
      'Independent student learning hub with 279 interactive chapters, 48 animated storyboards, Quick Revision Arena, and Concept Labs for Classes 6–12.',
    canonicalPath: '/student-hub',
  },
  '/counselling': {
    title: 'Personal Counselling & Career Guidance | The Counsellor AI',
    description:
      'Structured 1-on-1 personal counselling, N3C cognitive & developmental guidance, and career clarity programmes by The Counsellor.',
    canonicalPath: '/counselling',
  },
  '/study-planner': {
    title: 'Smart Study Planner (Study IQ) — Exam Revision Schedules | The Counsellor AI',
    description:
      'Goal-based exam study planner and parent-shareable progress tracker for CBSE, HBSE, IIT-JEE, NEET, and NDA preparation.',
    canonicalPath: '/study-planner',
  },
  '/about': {
    title: 'About The Counsellor AI — Education Technology & Student Intelligence',
    description:
      'Learn about The Counsellor AI and Rai Plus: our mission to bring clarity, governance, and holistic student development to schools across India.',
    canonicalPath: '/about',
  },
  '/resources': {
    title: 'Resources & Education Insights | The Counsellor AI',
    description:
      'Guides, articles, and institutional resources on AI school management, NEP 2020 holistic student development, fee governance, and academic excellence.',
    canonicalPath: '/resources',
  },
  '/contact': {
    title: 'Contact & Book a Demo — The Counsellor AI | Rai Plus',
    description:
      'Book a personalized institutional demo of Rai Plus School Management Software or contact The Counsellor AI team for campus onboarding.',
    canonicalPath: '/contact',
  },
  '/privacy': {
    title: 'Privacy Policy | The Counsellor AI & Rai Plus',
    description:
      'Data privacy, multi-school tenant isolation, and student data protection standards for The Counsellor AI and Rai Plus.',
    canonicalPath: '/privacy',
  },
  '/terms': {
    title: 'Terms & Conditions | The Counsellor AI & Rai Plus',
    description:
      'Terms of service governing institutional and individual use of The Counsellor AI and Rai Plus education platform.',
    canonicalPath: '/terms',
  },
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyPublicPageSeo(pathname: string, isPrivateDashboard = false): void {
  if (typeof document === 'undefined') return;
  const clean = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const entry =
    ROUTE_META_MAP[clean] ||
    (clean.startsWith('/student-hub')
      ? ROUTE_META_MAP['/student-hub']
      : clean.startsWith('/counselling')
        ? ROUTE_META_MAP['/counselling']
        : clean.startsWith('/study-planner')
          ? ROUTE_META_MAP['/study-planner']
          : ROUTE_META_MAP['/']);

  const canonicalHref = `${CANONICAL_ORIGIN}${entry.canonicalPath === '/' ? '/' : entry.canonicalPath}`;
  document.title = isPrivateDashboard ? `Workspace — Rai Plus | The Counsellor AI` : entry.title;
  upsertMeta('name', 'description', entry.description);
  upsertMeta('name', 'robots', isPrivateDashboard ? 'noindex, nofollow' : entry.robots || 'index, follow');
  upsertCanonical(canonicalHref);
  upsertMeta('property', 'og:title', entry.title);
  upsertMeta('property', 'og:description', entry.description);
  upsertMeta('property', 'og:url', canonicalHref);
  upsertMeta('name', 'twitter:title', entry.title);
  upsertMeta('name', 'twitter:description', entry.description);
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let ga4Initialized = false;

export function getConfiguredGa4Id(): string | null {
  const raw = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_GA4_MEASUREMENT_ID;
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  return /^G-[A-Z0-9]+$/i.test(trimmed) ? trimmed : null;
}

export function initGa4IfConfigured(): void {
  if (ga4Initialized || typeof window === 'undefined' || typeof document === 'undefined') return;
  const measurementId = getConfiguredGa4Id();
  if (!measurementId) return;

  ga4Initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    anonymize_ip: true,
    send_page_view: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

export function trackAnalyticsEvent(
  eventName:
    | 'page_view'
    | 'book_demo_click'
    | 'contact_submit'
    | 'login_click'
    | 'explore_rai_plus'
    | 'cta_click',
  params?: Record<string, string | number | boolean>,
): void {
  if (typeof window === 'undefined') return;
  initGa4IfConfigured();
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
}
