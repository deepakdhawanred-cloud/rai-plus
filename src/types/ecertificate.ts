// ============================================================================
// Rai Plus — Digital E-Certificate Studio & Student Permanent Achievement Portfolio
// ============================================================================

export type CertificateOrientation = 'landscape' | 'portrait';

export type CertificateTemplateStyleId =
  | 'academic_excellence'
  | 'sports_achievement'
  | 'cultural_competition'
  | 'participation'
  | 'science_tech'
  | 'olympiad'
  | 'leadership'
  | 'special_recognition'
  | 'modern_minimal'
  | 'premium_gold'
  | 'navy_gold'
  | 'school_signature';

export type CertificatePortfolioDomain =
  | 'Academic'
  | 'Sports'
  | 'Cultural'
  | 'Competition'
  | 'Leadership'
  | 'External';

export type CertificateStatus = 'Draft' | 'Pending Approval' | 'Valid' | 'Revoked' | 'Reissued';

export interface CertificateFieldPosition {
  xPct: number; // 0..100
  yPct: number; // 0..100
  fontSizePx?: number;
}

export interface CertificateTemplate {
  id: string;
  schoolId: string | 'GLOBAL';
  name: string;
  styleId: CertificateTemplateStyleId;
  category: CertificatePortfolioDomain;
  orientation: CertificateOrientation;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: 'Georgia, serif' | 'Inter, sans-serif' | 'Playfair Display, serif' | 'Trebuchet MS, sans-serif';
  borderStyle: 'double_gold' | 'ornate_crest' | 'modern_frame' | 'ribbon_band' | 'minimal_line';
  backgroundImageDataUrl?: string;
  showQrCode: boolean;
  showSchoolSeal: boolean;
  showRaiPlusCoBranding: boolean;
  fieldPositions: {
    title: CertificateFieldPosition;
    recipient: CertificateFieldPosition;
    body: CertificateFieldPosition;
    eventDate: CertificateFieldPosition;
    signatures: CertificateFieldPosition;
    qr: CertificateFieldPosition;
  };
  isCustom?: boolean;
  approvedByPrincipal?: boolean;
  createdBy: string;
  createdAt: string;
}

export interface CertificateEvent {
  id: string;
  schoolId: string;
  name: string;
  category: CertificatePortfolioDomain;
  eventDate: string;
  academicSession: string;
  description: string;
  classesEligible: string[]; // e.g. ['ALL'] or ['9-A', '10-A']
  participatingStudentIds: string[];
  organizingDepartment: string;
  organizerName: string;
  createdBy: string;
  createdAt: string;
}

export interface CertificateCategory {
  id: string;
  name: string;
  domain: CertificatePortfolioDomain;
  badgeText: string;
  isPositionAward: boolean;
  sortOrder: number;
}

export interface CertificateSignatory {
  id: string;
  name: string;
  title: string;
  signatureImageDataUrl?: string;
}

export interface SchoolCertificateBranding {
  schoolId: string;
  schoolName: string;
  logoUrl?: string;
  address: string;
  contactInfo: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  principalName: string;
  schoolSealText: string;
  schoolSealImageDataUrl?: string;
  signatories: CertificateSignatory[];
  enableRaiPlusCoBranding: boolean;
  partnerBrandingText?: string;
  updatedBy: string;
  updatedAt: string;
}

export interface SchoolCertificateSettings {
  certificateNumberPrefix: string; // e.g. VIS-CERT
  publicVerifyShowStudentName: boolean;
  publicVerifyShowClass: boolean;
  requirePrincipalApprovalForCoordinator: boolean;
  allowTeacherDrafts: boolean;
  defaultOrientation: CertificateOrientation;
}

export interface CertificateAssignment {
  id: string;
  eventId: string;
  studentIds: string[]; // 1 for individual, >1 for team certificate
  categoryId: string;
  customAchievementText?: string;
  isTeamCertificate: boolean;
  teamName?: string;
  recommendedBy: string;
  recommendedAt: string;
}

export interface CertificateApprovalRecord {
  id: string;
  certificateId: string;
  action: 'submitted' | 'approved' | 'rejected' | 'revoked' | 'reissued';
  actorId: string;
  actorName: string;
  actorRole: string;
  note: string;
  timestamp: string;
}

export interface IssuedCertificate {
  id: string;
  certificateNumber: string; // Unique readable ID e.g. VIS-2026-A8F3K9
  verificationToken: string; // Non-guessable cryptographic token for QR verification
  schoolId: string;
  academicSession: string;
  eventId: string;
  eventName: string;
  eventDate: string;
  domain: CertificatePortfolioDomain;
  categoryId: string;
  achievementTitle: string; // e.g. "First Position", "Participation Certificate"
  customCitation?: string;
  templateId: string;
  orientation: CertificateOrientation;
  // Student link(s) — reused from existing db.students (zero duplicate student DB!)
  studentIds: string[];
  studentNames: string[];
  primaryStudentId: string;
  primaryStudentName: string;
  classSection: string;
  admissionNo: string;
  house?: string;
  isTeamCertificate: boolean;
  teamName?: string;
  status: CertificateStatus;
  issuedAt: string;
  issuedById: string;
  issuedByName: string;
  approvedByName?: string;
  approvedAt?: string;
  revokedAt?: string;
  revokedByName?: string;
  revokeReason?: string;
  reissuedFromCertificateId?: string;
  reissuedToCertificateId?: string;
  reissuedToCertificateNumber?: string;
  version: number;
  isExternalAchievement?: boolean;
  externalIssuerName?: string;
}

export interface CertificateAuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityId: string;
  detail: string;
}

export interface SchoolCertificateStore {
  branding: SchoolCertificateBranding;
  settings: SchoolCertificateSettings;
  categories: CertificateCategory[];
  templates: CertificateTemplate[];
  events: CertificateEvent[];
  assignments: CertificateAssignment[];
  certificates: IssuedCertificate[];
  approvals: CertificateApprovalRecord[];
  auditLogs: CertificateAuditLogEntry[];
}
