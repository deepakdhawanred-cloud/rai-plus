import fs from 'node:fs';
import path from 'node:path';
import type { Express, NextFunction, Request, Response } from 'express';
import { getDb } from './store.ts';

export const CANONICAL_ORIGIN = 'https://thecounsellorai.com';
export const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/assets/images/hero_campus_india_1794713007660.jpg`;

export interface PublicSeoPageMeta {
  path: string;
  title: string;
  description: string;
  keywords: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  breadcrumbName: string;
  robots?: string;
}

export const PUBLIC_SEO_ROUTES: PublicSeoPageMeta[] = [
  {
    path: '/',
    title: 'The Counsellor AI — Rai Plus | AI School Management Software & Education Intelligence Platform',
    description:
      'Intelligence that transforms education. The Counsellor AI & Rai Plus unify School ERP Software India, academic management, student development, cognitive intelligence, and counselling in one platform.',
    keywords:
      'School Management Software, School ERP Software India, AI School Management Software, Education Technology Solutions, AI-Powered Education Platform, Rai Plus, The Counsellor AI',
    changefreq: 'weekly',
    priority: '1.0',
    breadcrumbName: 'Home',
  },
  {
    path: '/platform',
    title: 'Rai Plus — More Than an ERP: Complete Education Intelligence Ecosystem | The Counsellor AI',
    description:
      'Explore the Rai Plus School Management Platform: automated attendance, School Fee Management Software, GPS transport monitoring, photo gate pass, digital visitor register, and academic management.',
    keywords:
      'School ERP Software India, School Administration Software, School Fee Management Software, Academic Management System, School Management Platform, Rai Plus',
    changefreq: 'weekly',
    priority: '0.9',
    breadcrumbName: 'Platform',
  },
  {
    path: '/solutions',
    title: 'Solutions for School Owners, Principals, Teachers & Parents | The Counsellor AI',
    description:
      'Role-specific education technology solutions for school directors, principals, teachers, parents, and students. Multi-campus governance, teacher desk, and real-time student progress tracking.',
    keywords:
      'Teacher Management Software, Student Progress Tracking, School Management Software, Multi-School ERP India, Parent Portal Software',
    changefreq: 'weekly',
    priority: '0.9',
    breadcrumbName: 'Solutions',
  },
  {
    path: '/ai-solutions',
    title: 'AI Education Tools & Student Performance Analytics | The Counsellor AI',
    description:
      'AI-Powered Education Platform combining Student Performance Analytics, 15 OLQ tracking, VCIP cognitive profiling, interactive learning labs, and chapter storyboards for K-12 institutions.',
    keywords:
      'AI School Management Software, Student Performance Analytics, AI-Powered Education Platform, Cognitive Intelligence Education, Student Development Platform',
    changefreq: 'weekly',
    priority: '0.9',
    breadcrumbName: 'AI Solutions',
  },
  {
    path: '/student-hub',
    title: 'Rai Plus Student Hub — Class Learning Hub, Animated Storyboards & Study Games',
    description:
      'Independent student learning hub with 279 interactive chapters, 48 animated storyboards, Quick Revision Arena, and Concept Labs for Classes 6–12.',
    keywords:
      'Class Learning Hub, Student Study Platform India, CBSE HBSE Revision Hub, Interactive Learning Lab, Rai Plus Student Hub',
    changefreq: 'weekly',
    priority: '0.8',
    breadcrumbName: 'Student Hub',
  },
  {
    path: '/counselling',
    title: 'Personal Counselling & Career Guidance | The Counsellor AI',
    description:
      'Structured 1-on-1 personal counselling, N3C cognitive & developmental guidance, and career clarity programmes by The Counsellor.',
    keywords:
      'Student Counselling India, Career Guidance Platform, Developmental Counselling, The Counsellor AI',
    changefreq: 'weekly',
    priority: '0.8',
    breadcrumbName: 'Counselling',
  },
  {
    path: '/study-planner',
    title: 'Smart Study Planner (Study IQ) — Exam Revision Schedules | The Counsellor AI',
    description:
      'Goal-based exam study planner and parent-shareable progress tracker for CBSE, HBSE, IIT-JEE, NEET, and NDA preparation.',
    keywords:
      'Smart Study Planner, Exam Preparation Tracker, Student Progress Tracking, Study IQ',
    changefreq: 'weekly',
    priority: '0.8',
    breadcrumbName: 'Study Planner',
  },
  {
    path: '/pricing',
    title: 'Rai Plus Pricing & Product Editions — Foundation, Growth, Intelligence & Infinity | The Counsellor AI',
    description:
      'Compare Rai Plus School ERP & Student Intelligence editions (Foundation, Growth, Intelligence, Infinity) with transparent annual school quote estimation.',
    keywords:
      'School ERP Pricing India, School Management Software Plans, Rai Plus Pricing, The Counsellor AI Editions',
    changefreq: 'weekly',
    priority: '0.9',
    breadcrumbName: 'Pricing',
  },
  {
    path: '/ssb-academy',
    title: 'Rai Plus SSB Prep Academy — 15 OLQs, PPDT, TAT, WAT & SRT Training | The Counsellor AI',
    description:
      'Structured SSB interview preparation for NDA, CDS, AFCAT & TES aspirants covering 15 Officer-Like Qualities (OLQs), PPDT, TAT, WAT, SRT, and PIQ readiness.',
    keywords:
      'SSB Prep Academy India, NDA SSB Preparation, 15 OLQs Training, PPDT TAT WAT SRT Practice, Rai Plus SSB',
    changefreq: 'weekly',
    priority: '0.8',
    breadcrumbName: 'SSB Prep Academy',
  },
  {
    path: '/about',
    title: 'About The Counsellor AI — Education Technology & Student Intelligence',
    description:
      'Learn about The Counsellor AI and Rai Plus: our mission to bring clarity, governance, and holistic student development to schools across India.',
    keywords:
      'About The Counsellor AI, Education Technology Solutions India, Rai Plus Education Platform',
    changefreq: 'monthly',
    priority: '0.7',
    breadcrumbName: 'About Us',
  },
  {
    path: '/resources',
    title: 'Resources & Education Insights | The Counsellor AI',
    description:
      'Guides, articles, and institutional resources on AI school management, NEP 2020 holistic student development, fee governance, and academic excellence.',
    keywords:
      'Education Technology Resources, School ERP Guides India, NEP 2020 Student Assessment, The Counsellor AI Blog',
    changefreq: 'weekly',
    priority: '0.7',
    breadcrumbName: 'Resources',
  },
  {
    path: '/contact',
    title: 'Contact & Book a Demo — The Counsellor AI | Rai Plus',
    description:
      'Book a personalized institutional demo of Rai Plus School Management Software or contact The Counsellor AI team for campus onboarding.',
    keywords:
      'Book School ERP Demo, Contact The Counsellor AI, Rai Plus School Onboarding',
    changefreq: 'monthly',
    priority: '0.8',
    breadcrumbName: 'Contact',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | The Counsellor AI & Rai Plus',
    description:
      'Data privacy, multi-school tenant isolation, and student data protection standards for The Counsellor AI and Rai Plus.',
    keywords: 'The Counsellor AI Privacy Policy, School Data Protection India',
    changefreq: 'monthly',
    priority: '0.4',
    breadcrumbName: 'Privacy Policy',
  },
  {
    path: '/terms',
    title: 'Terms & Conditions | The Counsellor AI & Rai Plus',
    description:
      'Terms of service governing institutional and individual use of The Counsellor AI and Rai Plus education platform.',
    keywords: 'The Counsellor AI Terms of Service, Rai Plus Terms and Conditions',
    changefreq: 'monthly',
    priority: '0.4',
    breadcrumbName: 'Terms & Conditions',
  },
];

export function resolvePublicSeoMeta(pathname: string): PublicSeoPageMeta {
  const clean = (pathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const exact = PUBLIC_SEO_ROUTES.find((r) => r.path === clean);
  if (exact) return exact;
  if (clean.startsWith('/student-hub')) {
    return PUBLIC_SEO_ROUTES.find((r) => r.path === '/student-hub')!;
  }
  if (clean.startsWith('/counselling')) {
    return PUBLIC_SEO_ROUTES.find((r) => r.path === '/counselling')!;
  }
  if (clean.startsWith('/study-planner')) {
    return PUBLIC_SEO_ROUTES.find((r) => r.path === '/study-planner')!;
  }
  return PUBLIC_SEO_ROUTES[0];
}

function escapeHtmlAttr(val: string): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(val: string): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildStructuredDataJson(meta: PublicSeoPageMeta): string {
  const canonicalUrl = `${CANONICAL_ORIGIN}${meta.path === '/' ? '/' : meta.path}`;
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Organization',
      '@id': `${CANONICAL_ORIGIN}/#organization`,
      name: 'The Counsellor AI',
      alternateName: 'The Counsellor',
      url: `${CANONICAL_ORIGIN}/`,
      logo: `${CANONICAL_ORIGIN}/assets/brand/rai-plus-logo.png`,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-9992023224',
        contactType: 'sales',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${CANONICAL_ORIGIN}/#website`,
      url: `${CANONICAL_ORIGIN}/`,
      name: 'The Counsellor AI — Rai Plus',
      publisher: { '@id': `${CANONICAL_ORIGIN}/#organization` },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${CANONICAL_ORIGIN}/#software`,
      name: 'Rai Plus by The Counsellor AI',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      url: `${CANONICAL_ORIGIN}/platform`,
      publisher: { '@id': `${CANONICAL_ORIGIN}/#organization` },
      description:
        'Integrated School Management Software, Academic Management System, Student Development, and AI-Powered Education Platform for Indian institutions.',
    },
  ];

  if (meta.path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${CANONICAL_ORIGIN}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.breadcrumbName,
          item: canonicalUrl,
        },
      ],
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

export function buildRobotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Allow: /assets/',
    'Disallow: /api/',
    'Disallow: /app/',
    'Disallow: /school/',
    '',
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildSitemapXml(): string {
  const today = new Date().toISOString().slice(0, 10);
  const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> =
    PUBLIC_SEO_ROUTES.map((r) => ({
      loc: `${CANONICAL_ORIGIN}${r.path === '/' ? '/' : r.path}`,
      lastmod: today,
      changefreq: r.changefreq,
      priority: r.priority,
    }));

  // Include published blog articles if any exist (canonical resources anchor-free URLs only)
  try {
    const db = getDb();
    const published = (db.blogArticles || []).filter((b) => b.status === 'Published' && b.slug);
    for (const art of published.slice(0, 50)) {
      const cleanSlug = encodeURIComponent(String(art.slug).trim());
      if (cleanSlug) {
        urls.push({
          loc: `${CANONICAL_ORIGIN}/resources/${cleanSlug}`,
          lastmod: (art.publishedDate || today).slice(0, 10),
          changefreq: 'monthly',
          priority: '0.6',
        });
      }
    }
  } catch {
    // fallback cleanly to static public routes if DB is not yet warmed
  }

  const body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

/**
 * Injects route-specific canonical URL, title, meta description, Open Graph,
 * Twitter Card, Schema.org JSON-LD, and optional GSC verification token into index.html.
 */
export function injectRouteSeoIntoHtml(rawHtml: string, pathname: string): string {
  const meta = resolvePublicSeoMeta(pathname);
  const canonicalUrl = `${CANONICAL_ORIGIN}${meta.path === '/' ? '/' : meta.path}`;
  const isPrivatePath = /^\/(api|app)\b/i.test(pathname);
  const robotsValue = isPrivatePath ? 'noindex, nofollow' : meta.robots || 'index, follow';

  let html = rawHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtmlAttr(robotsValue)}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`,
  );

  // Replace JSON-LD block cleanly
  const ldJson = buildStructuredDataJson(meta).replace(/<\/script/gi, '<\\/script');
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">${ldJson}</script>`,
  );

  // Optional Google Search Console verification meta tag (only if owner sets GSC_VERIFICATION_TOKEN)
  const gscToken = process.env.GSC_VERIFICATION_TOKEN?.trim();
  if (gscToken && !html.includes('google-site-verification')) {
    html = html.replace(
      '</head>',
      `    <meta name="google-site-verification" content="${escapeHtmlAttr(gscToken)}" />\n  </head>`,
    );
  }

  return html;
}

/**
 * Enforces canonical HTTPS non-www domain (https://thecounsellorai.com) with 301 redirects
 * in production only (never interferes with localhost / 127.0.0.1 development).
 */
export function canonicalDomainMiddleware(req: Request, res: Response, next: NextFunction): void {
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().toLowerCase().split(',')[0].trim();
  const proto = (req.headers['x-forwarded-proto'] || (req.secure ? 'https' : 'http')).toString().toLowerCase().split(',')[0].trim();

  // Only enforce canonical domain redirect on thecounsellorai.com hostnames (never localhost/LAN)
  const isTargetDomain =
    host === 'thecounsellorai.com' ||
    host === 'www.thecounsellorai.com' ||
    host.startsWith('www.thecounsellorai.com:');

  if (isTargetDomain) {
    const needsWwwStrip = host.startsWith('www.');
    const needsHttps = process.env.NODE_ENV === 'production' && proto !== 'https';
    if (needsWwwStrip || needsHttps) {
      res.redirect(301, `${CANONICAL_ORIGIN}${req.originalUrl || '/'}`);
      return;
    }
  }

  // Prevent search engines from indexing private API responses
  if (req.path.startsWith('/api/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  next();
}

export function registerSeoRoutes(app: Express): void {
  app.use(canonicalDomainMiddleware);

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildRobotsTxt());
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildSitemapXml());
  });
}

let cachedDistHtml: string | null = null;

export function sendSeoInjectedSpaHtml(distDir: string, req: Request, res: Response): void {
  const indexPath = path.join(distDir, 'index.html');
  try {
    if (!cachedDistHtml) {
      cachedDistHtml = fs.readFileSync(indexPath, 'utf-8');
    }
    const rendered = injectRouteSeoIntoHtml(cachedDistHtml, req.path || '/');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.send(rendered);
  } catch {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.sendFile(indexPath);
  }
}
