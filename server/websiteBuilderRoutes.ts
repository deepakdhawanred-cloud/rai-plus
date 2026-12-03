import type { Express, NextFunction, Request, Response } from 'express';
import type { School, UserAccount, UserRole } from '../src/types';
import type { SchoolAccentTheme } from '../src/types/schoolWebsite';
import type {
  OnboardedSchoolWebsiteSummary,
  WebsiteCustomizationConfig,
  WebsiteFeatureItem,
  WebsiteSectionBlock,
} from '../src/types/websiteBuilder';
import {
  buildDefaultSchoolWebsiteProfile,
  resolveSchoolBySlugOrId,
  toSchoolWebsiteSlug,
} from '../src/utils/schoolWebsiteEngine.ts';
import { getDb, saveDb } from './store.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface RouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  requireRoles: (roles: UserRole[]) => (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

const PUBLIC_MAIN_SITE_ID = 'public-main';

function buildDefaultPublicMainConfig(): WebsiteCustomizationConfig {
  const now = new Date().toISOString();
  return {
    siteId: PUBLIC_MAIN_SITE_ID,
    siteType: 'public_main',
    siteName: 'The Counsellor AI — Rai Plus',
    tagline: 'More Than an ERP — A Complete Education Intelligence Ecosystem',
    logoText: 'RAI PLUS',
    published: true,
    design: {
      presetTheme: 'royal_navy',
      primaryColor: '#142B46',
      accentColor: '#D6B66D',
      surfaceColor: '#FAF8F3',
      fontPairing: 'editorial_serif',
      borderRadius: 'rounded',
      heroStyle: 'split_showcase',
    },
    contact: {
      phone: '+91 99920 23224',
      whatsappNumber: '+91 99920 23224',
      admissionsPhone: '+91 99920 23224',
      email: 'support@thecounsellorai.com',
      address: 'Haryana & Pan-India Institutional Onboarding Desk',
      officeHours: 'Mon–Sat · 9:00 AM – 6:30 PM IST',
      primaryCtaLabel: 'Book a Live Demo',
      primaryCtaLink: '/contact',
    },
    sections: [
      {
        id: 'sec-hero',
        type: 'hero',
        title: 'Intelligence That Transforms Education',
        subtitle:
          'Unite school ERP, fee recovery, GPS safety, 279 interactive chapters, cognitive profiling, and personal counselling.',
        badge: 'Education Intelligence Ecosystem',
        ctaLabel: 'Book a Demo',
        ctaLink: '/contact',
        visible: true,
        order: 0,
      },
      {
        id: 'sec-value-pillars',
        type: 'value_pillars',
        title: 'Measurable Institutional Impact',
        subtitle: 'Save 10+ hrs/wk per teacher, accelerate fee recovery by 25–40%, and make 3× faster leadership decisions.',
        visible: true,
        order: 1,
      },
      {
        id: 'sec-features',
        type: 'features_grid',
        title: 'Integrated Product Ecosystem',
        subtitle: 'School ERP, Class Learning Portal, Interactive Labs, SSB Prep Academy, Study IQ & Personal Counselling.',
        visible: true,
        order: 2,
      },
      {
        id: 'sec-preview',
        type: 'interactive_preview',
        title: 'Live Interactive Product Playground',
        subtitle: 'Try Perception Games, Lab Simulations, Storyboards, and School ROI Estimator right on the page.',
        visible: true,
        order: 3,
      },
      {
        id: 'sec-roles',
        type: 'solutions_roles',
        title: 'Solutions by Stakeholder',
        subtitle: 'Dedicated workspaces for School Owners, Principals, Teachers, Parents, and Students.',
        visible: true,
        order: 4,
      },
      {
        id: 'sec-schools',
        type: 'onboarded_schools',
        title: 'Onboarded Partner Schools',
        subtitle: 'Explore live school websites powered by Rai Plus across Haryana and India.',
        visible: true,
        order: 5,
      },
      {
        id: 'sec-pricing',
        type: 'pricing_models',
        title: 'Flexible Product Models & Pricing',
        subtitle: 'Start with Core ERP or deploy the full Education Intelligence Ecosystem.',
        visible: true,
        order: 6,
      },
      {
        id: 'sec-cta',
        type: 'admissions_cta',
        title: 'Ready to Transform Your Institution?',
        subtitle: 'Schedule a 20-minute live walkthrough tailored to your campus and board.',
        ctaLabel: 'Schedule Demo',
        ctaLink: '/contact',
        visible: true,
        order: 7,
      },
    ],
    features: [
      {
        id: 'feat-erp',
        title: 'School ERP & Fee Recovery',
        badge: 'Operations',
        description: 'Automated fee ledgers, sibling billing, one-go attendance, digital gate pass, and payroll governance.',
        metricLabel: '25–40% faster fee recovery',
        ctaLabel: 'Explore Platform',
        ctaLink: '/platform',
        iconKey: 'transparency',
        visible: true,
        order: 0,
      },
      {
        id: 'feat-learning-hub',
        title: 'Class Learning Portal (Nursery–12)',
        badge: 'Academics',
        description: 'Unified lessons, 233+ visual packs, Quick Revise games, interactive labs, and Class 10 Board Revision.',
        metricLabel: 'Save 10+ hrs/wk per teacher',
        ctaLabel: 'Explore AI Solutions',
        ctaLink: '/ai-solutions',
        iconKey: 'academics',
        visible: true,
        order: 1,
      },
      {
        id: 'feat-counselling',
        title: 'Personal Counselling, VCIP & SSB Prep',
        badge: 'Intelligence',
        description: '6-domain cognitive reasoning profiles, 15 OLQ developmental tracking, Study IQ planner, and 1-on-1 guidance.',
        metricLabel: '360° student clarity',
        ctaLabel: 'Explore Counselling',
        ctaLink: '/counselling',
        iconKey: 'leadership',
        visible: true,
        order: 2,
      },
      {
        id: 'feat-transport',
        title: 'GPS Transport & Campus Safety',
        badge: 'Safety',
        description: 'Live bus GPS tracking, Morning & Evening boarding alerts, and digital visitor photo gate passes.',
        metricLabel: 'Real-time parent peace of mind',
        ctaLabel: 'View Solutions',
        ctaLink: '/solutions',
        iconKey: 'transport',
        visible: true,
        order: 3,
      },
    ],
    updatedAt: now,
    updatedBy: 'COO · Platform Admin',
  };
}

function buildDefaultSchoolBuilderConfig(school: School): WebsiteCustomizationConfig {
  const db = getDb();
  const profile =
    db.schoolWebsitesBySchool?.[school.id] || buildDefaultSchoolWebsiteProfile(school);

  const themePalette: Record<
    SchoolAccentTheme,
    { primaryColor: string; accentColor: string; surfaceColor: string }
  > = {
    royal_navy: { primaryColor: '#142B46', accentColor: '#D6B66D', surfaceColor: '#FAF8F3' },
    emerald_heritage: { primaryColor: '#0F3D35', accentColor: '#F59E0B', surfaceColor: '#F6FBF9' },
    crimson_scholar: { primaryColor: '#4C1D24', accentColor: '#F59E0B', surfaceColor: '#FDF8F6' },
  };
  const palette = themePalette[profile.accentTheme] || themePalette.royal_navy;

  const features: WebsiteFeatureItem[] = (profile.salientFeatures || []).map((f, idx) => ({
    id: f.id || `sf-${idx + 1}`,
    title: f.title,
    badge: f.badge || 'Highlight',
    description: f.description,
    metricLabel: f.highlightMetric || '',
    iconKey: f.iconKey || 'academics',
    visible: f.active !== false,
    order: f.displayOrder ?? idx,
  }));

  return {
    siteId: school.id,
    siteType: 'school_microsite',
    siteName: school.name,
    tagline: profile.tagline || `${school.board} Campus · ${school.city}`,
    logoText: profile.shortName || school.code,
    logoUrl: profile.logoUrl,
    published: true,
    design: {
      presetTheme: profile.accentTheme || 'royal_navy',
      primaryColor: palette.primaryColor,
      accentColor: palette.accentColor,
      surfaceColor: palette.surfaceColor,
      fontPairing: 'editorial_serif',
      borderRadius: 'rounded',
      heroStyle: 'split_showcase',
    },
    contact: {
      phone: profile.contact.phone || '+91 99920 23224',
      whatsappNumber: profile.contact.admissionsPhone || profile.contact.phone || '+91 99920 23224',
      admissionsPhone: profile.contact.admissionsPhone || profile.contact.phone || '+91 99920 23224',
      email: profile.contact.email || 'admissions@school.edu.in',
      address: profile.contact.address || school.city,
      officeHours: profile.contact.officeHours || 'Mon–Sat · 8:30 AM – 2:30 PM',
      primaryCtaLabel: 'Apply for Admission',
      primaryCtaLink: '#admissions',
    },
    sections: [
      {
        id: 'sch-hero',
        type: 'hero',
        title: school.name,
        subtitle: profile.tagline,
        badge: profile.heroHighlightBadge || `${school.board} Affiliated`,
        ctaLabel: 'Apply for Admission',
        ctaLink: '#admissions',
        visible: true,
        order: 0,
      },
      {
        id: 'sch-features',
        type: 'features_grid',
        title: 'Why Parents Choose Our Campus',
        subtitle: 'Academic excellence, digital transparency, and holistic student development.',
        visible: true,
        order: 1,
      },
      {
        id: 'sch-leadership',
        type: 'testimonials_trust',
        title: 'Principal & Management Message',
        subtitle: profile.principalMessage?.quote || 'Committed to every child’s growth.',
        visible: true,
        order: 2,
      },
      {
        id: 'sch-updates',
        type: 'value_pillars',
        title: 'Campus Updates, Facilities & Gallery',
        subtitle: 'Explore classrooms, STEM labs, sports, and live daily notices.',
        visible: true,
        order: 3,
      },
      {
        id: 'sch-admissions',
        type: 'admissions_cta',
        title: profile.admissionsHeadline || `Admissions Open · ${profile.admissionsSession}`,
        subtitle: 'Submit an admission enquiry or connect directly with our admissions desk.',
        ctaLabel: 'Book Campus Visit',
        ctaLink: '#admissions',
        visible: profile.admissionsOpen !== false,
        order: 4,
      },
      {
        id: 'sch-contact',
        type: 'contact_footer',
        title: 'Contact & Campus Location',
        subtitle: profile.contact.address,
        visible: true,
        order: 5,
      },
    ],
    features,
    updatedAt: profile.updatedAt || new Date().toISOString(),
    updatedBy: profile.updatedBy || 'School Admin',
  };
}

function getOrCreateConfig(siteId: string): WebsiteCustomizationConfig | null {
  const db = getDb();
  if (!db.websiteBuilderConfigs) {
    db.websiteBuilderConfigs = {};
  }
  if (db.websiteBuilderConfigs[siteId]) {
    return db.websiteBuilderConfigs[siteId];
  }
  if (siteId === PUBLIC_MAIN_SITE_ID) {
    const def = buildDefaultPublicMainConfig();
    db.websiteBuilderConfigs[PUBLIC_MAIN_SITE_ID] = def;
    return def;
  }
  const school = db.schools.find((s) => s.id === siteId);
  if (!school) return null;
  const def = buildDefaultSchoolBuilderConfig(school);
  db.websiteBuilderConfigs[school.id] = def;
  return def;
}

function sanitizeHex(val: unknown, fallback: string): string {
  const s = typeof val === 'string' ? val.trim() : '';
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
}

function mergeConfigUpdate(
  existing: WebsiteCustomizationConfig,
  body: Partial<WebsiteCustomizationConfig>,
  actorName: string,
): WebsiteCustomizationConfig {
  const sections: WebsiteSectionBlock[] = Array.isArray(body.sections)
    ? body.sections.map((sec, idx) => ({
        id: String(sec.id || `sec-${idx + 1}`).slice(0, 80),
        type: sec.type || 'custom_block',
        title: String(sec.title || 'Untitled Section').trim().slice(0, 140),
        subtitle: String(sec.subtitle || '').trim().slice(0, 400),
        badge: sec.badge ? String(sec.badge).trim().slice(0, 60) : undefined,
        bodyText: sec.bodyText ? String(sec.bodyText).trim().slice(0, 1200) : undefined,
        ctaLabel: sec.ctaLabel ? String(sec.ctaLabel).trim().slice(0, 60) : undefined,
        ctaLink: sec.ctaLink ? String(sec.ctaLink).trim().slice(0, 200) : undefined,
        visible: sec.visible !== false,
        order: idx,
      }))
    : existing.sections;

  const features: WebsiteFeatureItem[] = Array.isArray(body.features)
    ? body.features.map((f, idx) => ({
        id: String(f.id || `feat-${idx + 1}`).slice(0, 80),
        title: String(f.title || 'New Feature').trim().slice(0, 120),
        badge: String(f.badge || 'Feature').trim().slice(0, 48),
        description: String(f.description || '').trim().slice(0, 500),
        metricLabel: f.metricLabel ? String(f.metricLabel).trim().slice(0, 80) : undefined,
        ctaLabel: f.ctaLabel ? String(f.ctaLabel).trim().slice(0, 60) : undefined,
        ctaLink: f.ctaLink ? String(f.ctaLink).trim().slice(0, 200) : undefined,
        iconKey: f.iconKey || 'academics',
        visible: f.visible !== false,
        order: idx,
      }))
    : existing.features;

  return {
    ...existing,
    siteName: typeof body.siteName === 'string' && body.siteName.trim() ? body.siteName.trim().slice(0, 140) : existing.siteName,
    tagline: typeof body.tagline === 'string' ? body.tagline.trim().slice(0, 240) : existing.tagline,
    logoText: typeof body.logoText === 'string' && body.logoText.trim() ? body.logoText.trim().slice(0, 40) : existing.logoText,
    logoUrl: typeof body.logoUrl === 'string' ? body.logoUrl.trim().slice(0, 300) : existing.logoUrl,
    published: typeof body.published === 'boolean' ? body.published : existing.published,
    design: {
      presetTheme: body.design?.presetTheme || existing.design.presetTheme,
      primaryColor: sanitizeHex(body.design?.primaryColor, existing.design.primaryColor),
      accentColor: sanitizeHex(body.design?.accentColor, existing.design.accentColor),
      surfaceColor: sanitizeHex(body.design?.surfaceColor, existing.design.surfaceColor),
      fontPairing: body.design?.fontPairing || existing.design.fontPairing,
      borderRadius: body.design?.borderRadius || existing.design.borderRadius,
      heroStyle: body.design?.heroStyle || existing.design.heroStyle,
    },
    contact: {
      phone: typeof body.contact?.phone === 'string' ? body.contact.phone.trim().slice(0, 40) : existing.contact.phone,
      whatsappNumber:
        typeof body.contact?.whatsappNumber === 'string'
          ? body.contact.whatsappNumber.trim().slice(0, 40)
          : existing.contact.whatsappNumber,
      admissionsPhone:
        typeof body.contact?.admissionsPhone === 'string'
          ? body.contact.admissionsPhone.trim().slice(0, 40)
          : existing.contact.admissionsPhone,
      email: typeof body.contact?.email === 'string' ? body.contact.email.trim().slice(0, 120) : existing.contact.email,
      address: typeof body.contact?.address === 'string' ? body.contact.address.trim().slice(0, 240) : existing.contact.address,
      officeHours:
        typeof body.contact?.officeHours === 'string'
          ? body.contact.officeHours.trim().slice(0, 100)
          : existing.contact.officeHours,
      primaryCtaLabel:
        typeof body.contact?.primaryCtaLabel === 'string'
          ? body.contact.primaryCtaLabel.trim().slice(0, 60)
          : existing.contact.primaryCtaLabel,
      primaryCtaLink:
        typeof body.contact?.primaryCtaLink === 'string'
          ? body.contact.primaryCtaLink.trim().slice(0, 200)
          : existing.contact.primaryCtaLink,
    },
    sections,
    features,
    updatedAt: new Date().toISOString(),
    updatedBy: actorName,
  };
}

export function registerWebsiteBuilderRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  // 1. Public read endpoint for main website customization (phone, theme, custom features)
  app.get('/api/public/website-config', (_req, res) => {
    const config = getOrCreateConfig(PUBLIC_MAIN_SITE_ID);
    res.json({ config });
  });

  // 2. Public read endpoint for a school microsite's customization by slug or schoolId
  app.get('/api/public/school-website-config/:slug', (req, res) => {
    const db = getDb();
    const school = resolveSchoolBySlugOrId(db.schools, String(req.params.slug || ''));
    if (!school) {
      res.status(404).json({ error: 'School website configuration not found.' });
      return;
    }
    const config = getOrCreateConfig(school.id);
    res.json({ config });
  });

  // 3. COO / Super Admin ONLY: Read main public website config
  app.get(
    '/api/website-builder/public',
    requireAuth,
    requireRoles(['super_admin']),
    (_req: AuthedRequest, res: Response) => {
      const config = getOrCreateConfig(PUBLIC_MAIN_SITE_ID);
      res.json({ config });
    },
  );

  // 4. COO / Super Admin ONLY: Save & publish main public website customization
  app.put(
    '/api/website-builder/public',
    requireAuth,
    requireRoles(['super_admin']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const db = getDb();
      const existing = getOrCreateConfig(PUBLIC_MAIN_SITE_ID)!;
      const updated = mergeConfigUpdate(existing, req.body || {}, actor.name);
      db.websiteBuilderConfigs![PUBLIC_MAIN_SITE_ID] = updated;

      appendAuditLog({
        schoolId: null,
        actor,
        action: 'PUBLIC_WEBSITE_CUSTOMIZED',
        entityType: 'WebsiteCustomizationConfig',
        entityId: PUBLIC_MAIN_SITE_ID,
        detail: `COO updated main public website (phone: ${updated.contact.phone}, ${updated.sections.length} sections, ${updated.features.length} features).`,
      });
      saveDb();
      res.json({ config: updated });
    },
  );

  // 5. COO / Super Admin ONLY: Onboarded Schools Website Panel directory
  app.get(
    '/api/website-builder/schools',
    requireAuth,
    requireRoles(['super_admin']),
    (_req: AuthedRequest, res: Response) => {
      const db = getDb();
      const schools: OnboardedSchoolWebsiteSummary[] = db.schools.map((school) => {
        const cfg = getOrCreateConfig(school.id)!;
        const slug = toSchoolWebsiteSlug(school.name);
        return {
          schoolId: school.id,
          schoolName: school.name,
          slug,
          cityState: school.city,
          board: school.board,
          livePath: `/schools/${slug}`,
          published: cfg.published,
          primaryColor: cfg.design.primaryColor,
          accentColor: cfg.design.accentColor,
          presetTheme: cfg.design.presetTheme,
          phone: cfg.contact.phone,
          email: cfg.contact.email,
          visibleSectionsCount: cfg.sections.filter((s) => s.visible).length,
          totalSectionsCount: cfg.sections.length,
          featuresCount: cfg.features.filter((f) => f.visible).length,
          updatedAt: cfg.updatedAt,
          updatedBy: cfg.updatedBy,
        };
      });
      res.json({ schools });
    },
  );

  // 6. School Admin / Principal (own school ONLY) & COO: Read school website config
  app.get(
    '/api/website-builder/school/:schoolId',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const targetSchoolId = String(req.params.schoolId || '');
      if (actor.role !== 'super_admin' && actor.schoolId !== targetSchoolId) {
        res.status(403).json({
          error: 'Access denied. School Admins can only customize their own school website.',
        });
        return;
      }
      const config = getOrCreateConfig(targetSchoolId);
      if (!config) {
        res.status(404).json({ error: 'School not found.' });
        return;
      }
      const db = getDb();
      const school = db.schools.find((s) => s.id === targetSchoolId)!;
      res.json({
        config,
        slug: toSchoolWebsiteSlug(school.name),
        livePath: `/schools/${toSchoolWebsiteSlug(school.name)}`,
      });
    },
  );

  // 7. School Admin / Principal (own school ONLY) & COO: Save school website customization
  app.put(
    '/api/website-builder/school/:schoolId',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const targetSchoolId = String(req.params.schoolId || '');
      if (actor.role !== 'super_admin' && actor.schoolId !== targetSchoolId) {
        res.status(403).json({
          error: 'Access denied. School Admins can only customize their own school website.',
        });
        return;
      }
      const db = getDb();
      const school = db.schools.find((s) => s.id === targetSchoolId);
      if (!school) {
        res.status(404).json({ error: 'School not found.' });
        return;
      }

      const existing = getOrCreateConfig(targetSchoolId)!;
      const updated = mergeConfigUpdate(existing, req.body || {}, actor.name);
      db.websiteBuilderConfigs![targetSchoolId] = updated;

      // Sync key fields directly into live SchoolWebsiteProfile so /schools/:slug reflects edits immediately
      if (!db.schoolWebsitesBySchool) db.schoolWebsitesBySchool = {};
      const profile =
        db.schoolWebsitesBySchool[targetSchoolId] || buildDefaultSchoolWebsiteProfile(school);
      const mappedTheme: SchoolAccentTheme =
        updated.design.presetTheme === 'emerald_heritage' ||
        updated.design.presetTheme === 'crimson_scholar'
          ? updated.design.presetTheme
          : 'royal_navy';

      db.schoolWebsitesBySchool[targetSchoolId] = {
        ...profile,
        tagline: updated.tagline || profile.tagline,
        shortName: updated.logoText || profile.shortName,
        accentTheme: mappedTheme,
        contact: {
          ...profile.contact,
          phone: updated.contact.phone || profile.contact.phone,
          admissionsPhone: updated.contact.admissionsPhone || profile.contact.admissionsPhone,
          email: updated.contact.email || profile.contact.email,
          address: updated.contact.address || profile.contact.address,
          officeHours: updated.contact.officeHours || profile.contact.officeHours,
        },
        salientFeatures: updated.features.map((f, idx) => ({
          id: f.id,
          title: f.title,
          badge: f.badge,
          description: f.description,
          highlightMetric: f.metricLabel,
          iconKey: f.iconKey,
          displayOrder: idx,
          active: f.visible,
        })),
        updatedAt: updated.updatedAt,
        updatedBy: actor.name,
      };

      appendAuditLog({
        schoolId: targetSchoolId,
        actor,
        action: 'SCHOOL_WEBSITE_CUSTOMIZED',
        entityType: 'WebsiteCustomizationConfig',
        entityId: targetSchoolId,
        detail: `${actor.name} updated ${school.name} website (phone: ${updated.contact.phone}, ${updated.sections.length} sections, ${updated.features.length} features).`,
      });
      saveDb();
      res.json({
        config: updated,
        slug: toSchoolWebsiteSlug(school.name),
        livePath: `/schools/${toSchoolWebsiteSlug(school.name)}`,
      });
    },
  );
}
