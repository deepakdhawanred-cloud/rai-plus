export type WebsitePresetTheme =
  | 'royal_navy'
  | 'emerald_heritage'
  | 'crimson_scholar'
  | 'midnight_indigo'
  | 'custom';

export type WebsiteFontPairing =
  | 'editorial_serif'
  | 'modern_sans'
  | 'classic_institutional';

export type WebsiteBorderRadius = 'sharp' | 'rounded' | 'pill';

export type WebsiteHeroStyle =
  | 'split_showcase'
  | 'centered_banner'
  | 'editorial_minimal';

export interface WebsiteDesignConfig {
  presetTheme: WebsitePresetTheme;
  primaryColor: string;
  accentColor: string;
  surfaceColor: string;
  fontPairing: WebsiteFontPairing;
  borderRadius: WebsiteBorderRadius;
  heroStyle: WebsiteHeroStyle;
}

export interface WebsiteContactConfig {
  phone: string;
  whatsappNumber: string;
  admissionsPhone: string;
  email: string;
  address: string;
  officeHours: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
}

export type WebsiteSectionType =
  | 'hero'
  | 'value_pillars'
  | 'features_grid'
  | 'solutions_roles'
  | 'interactive_preview'
  | 'pricing_models'
  | 'onboarded_schools'
  | 'testimonials_trust'
  | 'admissions_cta'
  | 'contact_footer'
  | 'custom_block';

export interface WebsiteSectionBlock {
  id: string;
  type: WebsiteSectionType;
  title: string;
  subtitle: string;
  badge?: string;
  bodyText?: string;
  ctaLabel?: string;
  ctaLink?: string;
  visible: boolean;
  order: number;
}

export interface WebsiteFeatureItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  metricLabel?: string;
  ctaLabel?: string;
  ctaLink?: string;
  iconKey:
    | 'academics'
    | 'stem'
    | 'transport'
    | 'safety'
    | 'sports'
    | 'transparency'
    | 'leadership'
    | 'digital';
  visible: boolean;
  order: number;
}

export interface WebsiteCustomizationConfig {
  siteId: string; // 'public-main' for COO main site, or schoolId for school microsite
  siteType: 'public_main' | 'school_microsite';
  siteName: string;
  tagline: string;
  logoText: string;
  logoUrl?: string;
  published: boolean;
  design: WebsiteDesignConfig;
  contact: WebsiteContactConfig;
  sections: WebsiteSectionBlock[];
  features: WebsiteFeatureItem[];
  updatedAt: string;
  updatedBy: string;
}

export interface OnboardedSchoolWebsiteSummary {
  schoolId: string;
  schoolName: string;
  slug: string;
  cityState: string;
  board: string;
  livePath: string;
  published: boolean;
  primaryColor: string;
  accentColor: string;
  presetTheme: WebsitePresetTheme;
  phone: string;
  email: string;
  visibleSectionsCount: number;
  totalSectionsCount: number;
  featuresCount: number;
  updatedAt: string;
  updatedBy: string;
}
