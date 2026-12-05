import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type { School, StudentRecord, UserAccount } from '../src/types';
import type {
  CertificateCategory,
  CertificateEvent,
  CertificateOrientation,
  CertificatePortfolioDomain,
  CertificateTemplate,
  IssuedCertificate,
  SchoolCertificateBranding,
  SchoolCertificateStore,
} from '../src/types/ecertificate';
import { getDb, saveDb } from './store.ts';
import type { DatabaseState } from './seedData.ts';
import { ensureRbacGovernanceInitialized, requirePermission } from './rbacGovernanceRoutes.ts';
import { hasRbacPermission } from '../src/utils/rbacPermissionEngine.ts';
import { canActorAccessSchool } from '../src/utils/userAccessPolicy.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface EcertificateRouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

export function buildDefaultCertificateCategories(): CertificateCategory[] {
  return [
    { id: 'cat-participation', name: 'Participation Certificate', domain: 'Competition', badgeText: 'CERTIFICATE OF PARTICIPATION', isPositionAward: false, sortOrder: 1 },
    { id: 'cat-first', name: 'First Position', domain: 'Competition', badgeText: 'FIRST POSITION', isPositionAward: true, sortOrder: 2 },
    { id: 'cat-second', name: 'Second Position', domain: 'Competition', badgeText: 'SECOND POSITION', isPositionAward: true, sortOrder: 3 },
    { id: 'cat-third', name: 'Third Position', domain: 'Competition', badgeText: 'THIRD POSITION', isPositionAward: true, sortOrder: 4 },
    { id: 'cat-gold', name: 'Gold Medal', domain: 'Sports', badgeText: 'GOLD MEDALIST', isPositionAward: true, sortOrder: 5 },
    { id: 'cat-silver', name: 'Silver Medal', domain: 'Sports', badgeText: 'SILVER MEDALIST', isPositionAward: true, sortOrder: 6 },
    { id: 'cat-bronze', name: 'Bronze Medal', domain: 'Sports', badgeText: 'BRONZE MEDALIST', isPositionAward: true, sortOrder: 7 },
    { id: 'cat-winner', name: 'Winner', domain: 'Competition', badgeText: 'CHAMPION · WINNER', isPositionAward: true, sortOrder: 8 },
    { id: 'cat-runner-up', name: 'Runner-up', domain: 'Competition', badgeText: 'RUNNER-UP', isPositionAward: true, sortOrder: 9 },
    { id: 'cat-academic', name: 'Academic Excellence', domain: 'Academic', badgeText: 'ACADEMIC EXCELLENCE AWARD', isPositionAward: true, sortOrder: 10 },
    { id: 'cat-outstanding', name: 'Outstanding Achievement', domain: 'Academic', badgeText: 'OUTSTANDING ACHIEVEMENT', isPositionAward: true, sortOrder: 11 },
    { id: 'cat-special', name: 'Special Recognition', domain: 'Cultural', badgeText: 'SPECIAL RECOGNITION', isPositionAward: false, sortOrder: 12 },
    { id: 'cat-leadership', name: 'Leadership Award', domain: 'Leadership', badgeText: 'LEADERSHIP EXCELLENCE', isPositionAward: true, sortOrder: 13 },
    { id: 'cat-custom', name: 'Custom Achievement', domain: 'External', badgeText: 'CERTIFICATE OF MERIT', isPositionAward: false, sortOrder: 14 },
  ];
}

const DEFAULT_FIELD_POSITIONS = {
  title: { xPct: 50, yPct: 24, fontSizePx: 42 },
  recipient: { xPct: 50, yPct: 48, fontSizePx: 48 },
  body: { xPct: 50, yPct: 60, fontSizePx: 22 },
  eventDate: { xPct: 50, yPct: 71, fontSizePx: 18 },
  signatures: { xPct: 50, yPct: 84, fontSizePx: 17 },
  qr: { xPct: 89, yPct: 82, fontSizePx: 12 },
};

export function buildDefaultCertificateTemplates(): CertificateTemplate[] {
  const now = new Date().toISOString();
  const base = {
    schoolId: 'GLOBAL' as const,
    showQrCode: true,
    showSchoolSeal: true,
    showRaiPlusCoBranding: true,
    fieldPositions: DEFAULT_FIELD_POSITIONS,
    isCustom: false,
    approvedByPrincipal: true,
    createdBy: 'Rai Plus Studio',
    createdAt: now,
  };

  return [
    { ...base, id: 'tpl-academic-excellence', name: 'Academic Excellence', styleId: 'academic_excellence', category: 'Academic', orientation: 'landscape', primaryColor: '#0B1D39', secondaryColor: '#F8FAFC', accentColor: '#C9A227', fontFamily: 'Georgia, serif', borderStyle: 'double_gold' },
    { ...base, id: 'tpl-sports-achievement', name: 'Sports Achievement', styleId: 'sports_achievement', category: 'Sports', orientation: 'landscape', primaryColor: '#0F2E4D', secondaryColor: '#FFFBEB', accentColor: '#D97706', fontFamily: 'Trebuchet MS, sans-serif', borderStyle: 'ribbon_band' },
    { ...base, id: 'tpl-cultural-competition', name: 'Cultural Competition', styleId: 'cultural_competition', category: 'Cultural', orientation: 'landscape', primaryColor: '#4C1D95', secondaryColor: '#FAF5FF', accentColor: '#D4AF37', fontFamily: 'Playfair Display, serif', borderStyle: 'ornate_crest' },
    { ...base, id: 'tpl-participation', name: 'Participation', styleId: 'participation', category: 'Competition', orientation: 'landscape', primaryColor: '#1E3A5F', secondaryColor: '#FFFFFF', accentColor: '#2563EB', fontFamily: 'Inter, sans-serif', borderStyle: 'modern_frame' },
    { ...base, id: 'tpl-science-tech', name: 'Science & Technology', styleId: 'science_tech', category: 'Academic', orientation: 'landscape', primaryColor: '#0F172A', secondaryColor: '#F0F9FF', accentColor: '#0284C7', fontFamily: 'Inter, sans-serif', borderStyle: 'modern_frame' },
    { ...base, id: 'tpl-olympiad', name: 'Olympiad Distinction', styleId: 'olympiad', category: 'Competition', orientation: 'landscape', primaryColor: '#1E293B', secondaryColor: '#FFFDF5', accentColor: '#B45309', fontFamily: 'Georgia, serif', borderStyle: 'double_gold' },
    { ...base, id: 'tpl-leadership', name: 'Leadership Honour', styleId: 'leadership', category: 'Leadership', orientation: 'portrait', primaryColor: '#142B46', secondaryColor: '#F8FAFC', accentColor: '#D6B66D', fontFamily: 'Georgia, serif', borderStyle: 'ornate_crest' },
    { ...base, id: 'tpl-special-recognition', name: 'Special Recognition', styleId: 'special_recognition', category: 'Cultural', orientation: 'landscape', primaryColor: '#064E3B', secondaryColor: '#ECFDF5', accentColor: '#D4AF37', fontFamily: 'Playfair Display, serif', borderStyle: 'double_gold' },
    { ...base, id: 'tpl-modern-minimal', name: 'Modern Minimal', styleId: 'modern_minimal', category: 'Academic', orientation: 'landscape', primaryColor: '#111827', secondaryColor: '#FFFFFF', accentColor: '#0EA5E9', fontFamily: 'Inter, sans-serif', borderStyle: 'minimal_line' },
    { ...base, id: 'tpl-premium-gold', name: 'Premium Gold', styleId: 'premium_gold', category: 'Academic', orientation: 'landscape', primaryColor: '#1C1917', secondaryColor: '#FFFBEB', accentColor: '#CA8A04', fontFamily: 'Playfair Display, serif', borderStyle: 'ornate_crest' },
    { ...base, id: 'tpl-navy-gold', name: 'Navy & Gold Executive', styleId: 'navy_gold', category: 'Leadership', orientation: 'landscape', primaryColor: '#0B1D39', secondaryColor: '#FDFBF7', accentColor: '#D6B66D', fontFamily: 'Georgia, serif', borderStyle: 'double_gold' },
    { ...base, id: 'tpl-school-signature', name: 'School Signature Design', styleId: 'school_signature', category: 'Academic', orientation: 'portrait', primaryColor: '#142B46', secondaryColor: '#FFFFFF', accentColor: '#C59B27', fontFamily: 'Georgia, serif', borderStyle: 'ribbon_band' },
  ];
}

export function buildDefaultBrandingForSchool(school: School, db: DatabaseState): SchoolCertificateBranding {
  const isVis =
    school.id.toLowerCase().includes('vis') ||
    /virat\s+international/i.test(school.name);

  const principalUser = db.users.find(
    (u) => u.schoolId === school.id && u.role === 'principal',
  );
  const principalName = principalUser?.name || 'Principal';

  if (isVis) {
    return {
      schoolId: school.id,
      schoolName: school.name,
      logoUrl: '/assets/schools/vis/vis-logo.png',
      address: school.address || `${school.city}, ${school.state}`,
      contactInfo: school.phone || school.website || 'Virat International School',
      tagline: 'READ | LEAD | SUCCEED',
      primaryColor: '#142B46',
      accentColor: '#D6B66D',
      principalName,
      schoolSealText: 'VIRAT INTERNATIONAL SCHOOL · OFFICIAL SEAL',
      signatories: [
        { id: 'sig-principal', name: principalName, title: 'Principal' },
        { id: 'sig-coord', name: 'Event Coordinator', title: 'Academic & Co-Curricular Head' },
      ],
      enableRaiPlusCoBranding: true,
      partnerBrandingText: 'Verified on Rai Plus',
      updatedBy: 'System Default (VIS Official)',
      updatedAt: new Date().toISOString(),
    };
  }

  // Strictly isolated per-school branding — NEVER uses VIS logo on another school!
  return {
    schoolId: school.id,
    schoolName: school.name,
    logoUrl: undefined,
    address: school.address || `${school.city}, ${school.state}`,
    contactInfo: school.phone || school.website || `${school.city}, ${school.state}`,
    tagline: `${school.board} · ${school.city}`,
    primaryColor: '#0F2E4D',
    accentColor: '#C9A227',
    principalName,
    schoolSealText: `${school.name.toUpperCase()} · OFFICIAL SEAL`,
    signatories: [
      { id: 'sig-principal', name: principalName, title: 'Principal' },
      { id: 'sig-coord', name: 'Event Coordinator', title: 'Activity Incharge' },
    ],
    enableRaiPlusCoBranding: true,
    partnerBrandingText: 'Verified on Rai Plus',
    updatedBy: 'School Auto-Branding',
    updatedAt: new Date().toISOString(),
  };
}

export function ensureSchoolCertificateStore(db: DatabaseState, schoolId: string): SchoolCertificateStore {
  if (!db.ecertificatesBySchool) db.ecertificatesBySchool = {};
  if (db.ecertificatesBySchool[schoolId]) return db.ecertificatesBySchool[schoolId];

  const school = db.schools.find((s) => s.id === schoolId) || db.schools[0];
  const session = school?.session || '2026-27';
  const now = new Date().toISOString();
  const prefix = `${(school?.code || 'RP').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6)}-CERT`;

  const defaultEvents: CertificateEvent[] = [
    { id: `evt-${schoolId}-sports`, schoolId, name: 'Annual Sports Day', category: 'Sports', eventDate: '2026-11-18', academicSession: session, description: 'Inter-house athletics, track & field championships.', classesEligible: ['ALL'], participatingStudentIds: [], organizingDepartment: 'Physical Education & Sports', organizerName: 'Sports Department', createdBy: 'System', createdAt: now },
    { id: `evt-${schoolId}-science`, schoolId, name: 'Science Exhibition', category: 'Academic', eventDate: '2026-10-12', academicSession: session, description: 'Innovation models, robotics & STEM inquiry exhibition.', classesEligible: ['ALL'], participatingStudentIds: [], organizingDepartment: 'Science & Innovation', organizerName: 'Science Faculty', createdBy: 'System', createdAt: now },
    { id: `evt-${schoolId}-olympiad`, schoolId, name: 'Mathematics Olympiad', category: 'Competition', eventDate: '2026-09-24', academicSession: session, description: 'School-wide mathematical reasoning & Olympiad assessment.', classesEligible: ['ALL'], participatingStudentIds: [], organizingDepartment: 'Mathematics Department', organizerName: 'Maths HoD', createdBy: 'System', createdAt: now },
    { id: `evt-${schoolId}-annual`, schoolId, name: 'Annual Function & Cultural Festival', category: 'Cultural', eventDate: '2026-12-01', academicSession: session, description: 'Dance, music, drama & cultural celebration.', classesEligible: ['ALL'], participatingStudentIds: [], organizingDepartment: 'Performing Arts', organizerName: 'Cultural Committee', createdBy: 'System', createdAt: now },
    { id: `evt-${schoolId}-debate`, schoolId, name: 'Inter-House Debate & English Quiz', category: 'Competition', eventDate: '2026-08-28', academicSession: session, description: 'Public speaking, debating & literary quiz competition.', classesEligible: ['ALL'], participatingStudentIds: [], organizingDepartment: 'Languages & Humanities', organizerName: 'Literary Club', createdBy: 'System', createdAt: now },
    { id: `evt-${schoolId}-academic`, schoolId, name: 'Academic Excellence & Attendance Awards', category: 'Academic', eventDate: '2026-11-30', academicSession: session, description: 'Merit honours for top academic scholars & 100% attendance.', classesEligible: ['ALL'], participatingStudentIds: [], organizingDepartment: 'Examination Cell', organizerName: 'Principal Office', createdBy: 'System', createdAt: now },
    { id: `evt-${schoolId}-leadership`, schoolId, name: 'Student Council & Leadership Awards', category: 'Leadership', eventDate: '2026-07-15', academicSession: session, description: 'Prefects, House Captains & exemplary student leadership.', classesEligible: ['ALL'], participatingStudentIds: [], organizingDepartment: 'Student Welfare', organizerName: 'Principal Office', createdBy: 'System', createdAt: now },
  ];

  const store: SchoolCertificateStore = {
    branding: buildDefaultBrandingForSchool(school, db),
    settings: {
      certificateNumberPrefix: prefix,
      publicVerifyShowStudentName: true,
      publicVerifyShowClass: false,
      requirePrincipalApprovalForCoordinator: true,
      allowTeacherDrafts: true,
      defaultOrientation: 'landscape',
    },
    categories: buildDefaultCertificateCategories(),
    templates: buildDefaultCertificateTemplates(),
    events: defaultEvents,
    assignments: [],
    certificates: [],
    approvals: [],
    auditLogs: [],
  };

  db.ecertificatesBySchool[schoolId] = store;
  return store;
}

function generateCertificateNumber(prefix: string): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}-${rand}`;
}

function generateVerificationToken(): string {
  return crypto.randomBytes(12).toString('hex'); // 24 hex chars — non-guessable!
}

function appendCertAudit(
  store: SchoolCertificateStore,
  actor: UserAccount,
  action: string,
  entityId: string,
  detail: string,
) {
  store.auditLogs.unshift({
    id: `caud-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action,
    entityId,
    detail,
  });
  if (store.auditLogs.length > 250) store.auditLogs.length = 250;
}

export function registerEcertificateRoutes(app: Express, deps: EcertificateRouteDeps) {
  const { requireAuth, appendAuditLog } = deps;

  /** Main Studio Payload (Role-Scoped: Student sees own only; Parent sees linked children only!) */
  app.get(
    '/api/ecertificates/studio',
    requireAuth,
    requirePermission('ecertificates.view'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = String(req.query.schoolId || '').trim() || req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Not authorized to access certificates for this school.' });
        return;
      }

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const store = ensureSchoolCertificateStore(db, schoolId);
      const isFamily = actor.role === 'student' || actor.role === 'parent';
      const linkedSet = new Set(actor.linkedStudentIds || []);

      const scopedCerts = isFamily
        ? store.certificates.filter(
            (c) =>
              (c.status === 'Valid' || c.status === 'Reissued' || c.status === 'Revoked') &&
              c.studentIds.some((sid) => linkedSet.has(sid)),
          )
        : store.certificates;

      const scopedStudents = db.students
        .filter((s) => s.schoolId === schoolId && (!isFamily || linkedSet.has(s.id)))
        .map((s) => ({
          id: s.id,
          name: s.name,
          admissionNo: s.admissionNo,
          rollNo: s.rollNo,
          classSection: s.classSection,
          house: s.house,
        }));

      const metrics = {
        totalIssued: scopedCerts.filter((c) => c.status === 'Valid').length,
        participationCount: scopedCerts.filter(
          (c) => c.status === 'Valid' && /participation/i.test(c.achievementTitle),
        ).length,
        positionCount: scopedCerts.filter(
          (c) => c.status === 'Valid' && !/participation/i.test(c.achievementTitle),
        ).length,
        pendingCount: scopedCerts.filter((c) => c.status === 'Pending Approval' || c.status === 'Draft').length,
        revokedCount: scopedCerts.filter((c) => c.status === 'Revoked').length,
        reissuedCount: scopedCerts.filter((c) => c.status === 'Reissued').length,
      };

      res.json({
        schoolId,
        isFamilyPortal: isFamily,
        branding: store.branding,
        settings: store.settings,
        categories: store.categories,
        templates: store.templates,
        events: store.events,
        certificates: scopedCerts,
        students: scopedStudents,
        metrics,
        auditLogs: isFamily ? [] : store.auditLogs.slice(0, 60),
        capabilities: {
          canCreate: hasRbacPermission(actor, 'ecertificates.create', policy),
          canBulk: hasRbacPermission(actor, 'ecertificates.bulk', policy),
          canApprove: hasRbacPermission(actor, 'ecertificates.approve', policy),
          canRevoke: hasRbacPermission(actor, 'ecertificates.revoke', policy),
          canTemplates: hasRbacPermission(actor, 'ecertificates.templates', policy),
          canBranding: hasRbacPermission(actor, 'ecertificates.branding', policy),
          canExport: hasRbacPermission(actor, 'ecertificates.export', policy),
        },
      });
    },
  );

  /** Student Permanent Year-by-Year Digital Achievement Portfolio */
  app.get(
    '/api/ecertificates/student-portfolio/:studentId',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const studentId = String(req.params.studentId || '').trim();
      const db = getDb();
      const student = db.students.find((s) => s.id === studentId);
      if (!student) {
        res.status(404).json({ error: 'Student not found.' });
        return;
      }
      if (!canActorAccessSchool(actor, student.schoolId)) {
        res.status(403).json({ error: 'Cross-school portfolio access denied.' });
        return;
      }
      if (
        (actor.role === 'student' || actor.role === 'parent') &&
        !(actor.linkedStudentIds || []).includes(studentId)
      ) {
        res.status(403).json({ error: 'You may only view your own or linked child achievement portfolio.' });
        return;
      }

      const store = ensureSchoolCertificateStore(db, student.schoolId);
      const studentCerts = store.certificates.filter(
        (c) => c.studentIds.includes(studentId) && c.status === 'Valid',
      );

      const byDomain: Record<CertificatePortfolioDomain, IssuedCertificate[]> = {
        Academic: [],
        Sports: [],
        Cultural: [],
        Competition: [],
        Leadership: [],
        External: [],
      };
      const bySession: Record<string, IssuedCertificate[]> = {};

      for (const cert of studentCerts) {
        const dom: CertificatePortfolioDomain = cert.isExternalAchievement ? 'External' : cert.domain;
        byDomain[dom].push(cert);
        if (!bySession[cert.academicSession]) bySession[cert.academicSession] = [];
        bySession[cert.academicSession].push(cert);
      }

      res.json({
        student: {
          id: student.id,
          name: student.name,
          classSection: student.classSection,
          admissionNo: student.admissionNo,
          house: student.house,
        },
        branding: store.branding,
        totalCertificates: studentCerts.length,
        byDomain,
        bySession,
        certificates: studentCerts,
      });
    },
  );

  /** Create Custom Event */
  app.post(
    '/api/ecertificates/events',
    requireAuth,
    requirePermission('ecertificates.create'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }
      const b = (req.body || {}) as Partial<CertificateEvent>;
      const name = String(b.name || '').trim();
      if (name.length < 3) {
        res.status(400).json({ error: 'Event name (min 3 chars) is required.' });
        return;
      }

      const db = getDb();
      const store = ensureSchoolCertificateStore(db, schoolId);
      const school = db.schools.find((s) => s.id === schoolId);
      const evt: CertificateEvent = {
        id: `evt-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        schoolId,
        name,
        category: (b.category as CertificatePortfolioDomain) || 'Competition',
        eventDate: String(b.eventDate || new Date().toISOString().slice(0, 10)),
        academicSession: String(b.academicSession || school?.session || '2026-27'),
        description: String(b.description || '').trim(),
        classesEligible: Array.isArray(b.classesEligible) && b.classesEligible.length > 0 ? b.classesEligible : ['ALL'],
        participatingStudentIds: Array.isArray(b.participatingStudentIds) ? b.participatingStudentIds : [],
        organizingDepartment: String(b.organizingDepartment || 'Academics & Activities').trim(),
        organizerName: String(b.organizerName || actor.name).trim(),
        createdBy: actor.name,
        createdAt: new Date().toISOString(),
      };
      store.events.unshift(evt);
      appendCertAudit(store, actor, 'EVENT_CREATED', evt.id, `Created certificate event "${evt.name}".`);
      saveDb(db, { schoolId });
      res.status(201).json({ event: evt });
    },
  );

  /** Save or Duplicate Custom Template */
  app.post(
    '/api/ecertificates/templates',
    requireAuth,
    requirePermission('ecertificates.templates'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }
      const b = (req.body || {}) as Partial<CertificateTemplate>;
      const name = String(b.name || '').trim();
      if (name.length < 2) {
        res.status(400).json({ error: 'Template name is required.' });
        return;
      }

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const store = ensureSchoolCertificateStore(db, schoolId);
      const tpl: CertificateTemplate = {
        id: b.id && b.isCustom ? b.id : `tpl-custom-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        schoolId,
        name,
        styleId: b.styleId || 'navy_gold',
        category: b.category || 'Academic',
        orientation: (b.orientation as CertificateOrientation) || 'landscape',
        primaryColor: b.primaryColor || store.branding.primaryColor,
        secondaryColor: b.secondaryColor || '#FFFFFF',
        accentColor: b.accentColor || store.branding.accentColor,
        fontFamily: b.fontFamily || 'Georgia, serif',
        borderStyle: b.borderStyle || 'double_gold',
        backgroundImageDataUrl: b.backgroundImageDataUrl,
        showQrCode: b.showQrCode !== false,
        showSchoolSeal: b.showSchoolSeal !== false,
        showRaiPlusCoBranding: b.showRaiPlusCoBranding !== false,
        fieldPositions: b.fieldPositions || DEFAULT_FIELD_POSITIONS,
        isCustom: true,
        approvedByPrincipal: hasRbacPermission(actor, 'ecertificates.approve', policy),
        createdBy: actor.name,
        createdAt: new Date().toISOString(),
      };

      const existingIdx = store.templates.findIndex((t) => t.id === tpl.id);
      if (existingIdx >= 0) store.templates[existingIdx] = tpl;
      else store.templates.unshift(tpl);

      appendCertAudit(store, actor, 'TEMPLATE_SAVED', tpl.id, `Saved custom template "${tpl.name}" (${tpl.orientation}).`);
      saveDb(db, { schoolId });
      res.status(201).json({ template: tpl });
    },
  );

  /** Update School Branding & Signatories */
  app.put(
    '/api/ecertificates/branding',
    requireAuth,
    requirePermission('ecertificates.branding'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }

      const db = getDb();
      const store = ensureSchoolCertificateStore(db, schoolId);
      const b = (req.body || {}) as Partial<SchoolCertificateBranding>;

      store.branding = {
        ...store.branding,
        ...b,
        schoolId, // never allow overriding schoolId
        updatedBy: actor.name,
        updatedAt: new Date().toISOString(),
      };

      appendCertAudit(store, actor, 'BRANDING_UPDATED', schoolId, `Updated certificate school branding & signatories.`);
      saveDb(db, { schoolId });
      res.json({ branding: store.branding });
    },
  );

  /** Update Certificate Settings */
  app.put(
    '/api/ecertificates/settings',
    requireAuth,
    requirePermission('ecertificates.branding'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }
      const db = getDb();
      const store = ensureSchoolCertificateStore(db, schoolId);
      store.settings = { ...store.settings, ...(req.body || {}) };
      appendCertAudit(store, actor, 'SETTINGS_UPDATED', schoolId, `Updated certificate privacy & approval settings.`);
      saveDb(db, { schoolId });
      res.json({ settings: store.settings });
    },
  );

  /** Issue Individual or Team Certificate (with duplicate detection & approval workflow) */
  app.post(
    '/api/ecertificates/issue',
    requireAuth,
    requirePermission('ecertificates.create'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const store = ensureSchoolCertificateStore(db, schoolId);

      const b = (req.body || {}) as {
        eventId?: string;
        categoryId?: string;
        customAchievementTitle?: string;
        customCitation?: string;
        templateId?: string;
        orientation?: CertificateOrientation;
        studentIds?: string[];
        isTeamCertificate?: boolean;
        teamName?: string;
        isExternalAchievement?: boolean;
        externalIssuerName?: string;
        externalEventName?: string;
        externalEventDate?: string;
        domain?: CertificatePortfolioDomain;
      };

      const studentIds = Array.isArray(b.studentIds) ? b.studentIds.filter(Boolean) : [];
      if (studentIds.length === 0) {
        res.status(400).json({ error: 'Select at least one student from the school roster.' });
        return;
      }

      const matchedStudents: StudentRecord[] = [];
      for (const sid of studentIds) {
        const st = db.students.find((s) => s.id === sid && s.schoolId === schoolId);
        if (!st) {
          res.status(404).json({ error: `Student ${sid} does not belong to this school.` });
          return;
        }
        matchedStudents.push(st);
      }

      const event = store.events.find((e) => e.id === b.eventId) || store.events[0];
      const category = store.categories.find((c) => c.id === b.categoryId) || store.categories[0];
      const template = store.templates.find((t) => t.id === b.templateId) || store.templates[0];
      const achievementTitle = String(b.customAchievementTitle || category.name).trim();
      const eventName = b.isExternalAchievement
        ? String(b.externalEventName || 'External Competition').trim()
        : event.name;

      // Duplicate check (prevent accidental duplicate valid certificate for same student + event + achievement)
      const duplicate = store.certificates.find(
        (c) =>
          c.status === 'Valid' &&
          c.primaryStudentId === matchedStudents[0].id &&
          c.eventName.toLowerCase() === eventName.toLowerCase() &&
          c.achievementTitle.toLowerCase() === achievementTitle.toLowerCase() &&
          !b.isTeamCertificate,
      );
      if (duplicate) {
        res.status(409).json({
          error: `Duplicate prevented: ${matchedStudents[0].name} already holds certificate ${duplicate.certificateNumber} for "${eventName}" (${achievementTitle}).`,
          existingCertificateNumber: duplicate.certificateNumber,
        });
        return;
      }

      const canDirectApprove = hasRbacPermission(actor, 'ecertificates.approve', policy);
      const status = canDirectApprove
        ? 'Valid'
        : actor.role === 'teacher'
          ? 'Draft'
          : store.settings.requirePrincipalApprovalForCoordinator
            ? 'Pending Approval'
            : 'Valid';

      const now = new Date().toISOString();
      const cert: IssuedCertificate = {
        id: `cert-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        certificateNumber: generateCertificateNumber(store.settings.certificateNumberPrefix),
        verificationToken: generateVerificationToken(),
        schoolId,
        academicSession: event.academicSession,
        eventId: b.isExternalAchievement ? 'external' : event.id,
        eventName,
        eventDate: b.isExternalAchievement ? String(b.externalEventDate || now.slice(0, 10)) : event.eventDate,
        domain: b.isExternalAchievement ? 'External' : b.domain || event.category || category.domain,
        categoryId: category.id,
        achievementTitle,
        customCitation: b.customCitation?.trim() || undefined,
        templateId: template.id,
        orientation: b.orientation || template.orientation,
        studentIds: matchedStudents.map((s) => s.id),
        studentNames: matchedStudents.map((s) => s.name),
        primaryStudentId: matchedStudents[0].id,
        primaryStudentName: matchedStudents[0].name,
        classSection: matchedStudents[0].classSection,
        admissionNo: matchedStudents[0].admissionNo,
        house: matchedStudents[0].house,
        isTeamCertificate: Boolean(b.isTeamCertificate && matchedStudents.length > 1),
        teamName: b.teamName?.trim() || undefined,
        status,
        issuedAt: now,
        issuedById: actor.id,
        issuedByName: actor.name,
        approvedByName: status === 'Valid' ? actor.name : undefined,
        approvedAt: status === 'Valid' ? now : undefined,
        version: 1,
        isExternalAchievement: Boolean(b.isExternalAchievement),
        externalIssuerName: b.externalIssuerName?.trim() || undefined,
      };

      store.certificates.unshift(cert);
      store.approvals.unshift({
        id: `cappr-${Date.now()}`,
        certificateId: cert.id,
        action: status === 'Valid' ? 'approved' : 'submitted',
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        note: `Issued (${status}) for ${cert.primaryStudentName} — ${cert.eventName} (${cert.achievementTitle}).`,
        timestamp: now,
      });

      appendCertAudit(store, actor, 'CERTIFICATE_ISSUED', cert.id, `Created ${cert.certificateNumber} (${status}) for ${cert.studentNames.join(', ')}.`);
      appendAuditLog({
        schoolId,
        actor,
        action: 'ECERTIFICATE_ISSUED',
        entityType: 'IssuedCertificate',
        entityId: cert.id,
        detail: `${cert.certificateNumber} (${cert.status}) for ${cert.primaryStudentName} — ${cert.eventName} (${cert.achievementTitle}).`,
      });
      saveDb(db, { schoolId });
      res.status(201).json({ certificate: cert });
    },
  );

  /** Bulk Preview & Duplicate Validation */
  app.post(
    '/api/ecertificates/bulk-preview',
    requireAuth,
    requirePermission('ecertificates.bulk'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }

      const db = getDb();
      const store = ensureSchoolCertificateStore(db, schoolId);
      const b = (req.body || {}) as {
        eventId?: string;
        items?: Array<{ studentId?: string; admissionNo?: string; categoryId?: string; customAchievementTitle?: string }>;
      };
      const event = store.events.find((e) => e.id === b.eventId) || store.events[0];
      const items = Array.isArray(b.items) ? b.items : [];

      const ready: Array<{ studentId: string; studentName: string; classSection: string; admissionNo: string; categoryId: string; achievementTitle: string }> = [];
      const duplicates: Array<{ studentName: string; existingNumber: string; achievementTitle: string }> = [];
      const missing: Array<{ rawInput: string; reason: string }> = [];
      const seenBatch = new Set<string>();

      for (const item of items) {
        const stu = db.students.find(
          (s) =>
            s.schoolId === schoolId &&
            ((item.studentId && s.id === item.studentId) ||
              (item.admissionNo && s.admissionNo.toLowerCase() === item.admissionNo.trim().toLowerCase())),
        );
        if (!stu) {
          missing.push({ rawInput: item.admissionNo || item.studentId || 'Unknown', reason: 'Student not found in this school roster.' });
          continue;
        }
        const cat = store.categories.find((c) => c.id === item.categoryId) || store.categories[0];
        const title = String(item.customAchievementTitle || cat.name).trim();
        const batchKey = `${stu.id}::${title.toLowerCase()}`;
        if (seenBatch.has(batchKey)) {
          duplicates.push({ studentName: stu.name, existingNumber: 'Duplicate in upload batch', achievementTitle: title });
          continue;
        }
        const existing = store.certificates.find(
          (c) =>
            c.status === 'Valid' &&
            c.primaryStudentId === stu.id &&
            c.eventId === event.id &&
            c.achievementTitle.toLowerCase() === title.toLowerCase(),
        );
        if (existing) {
          duplicates.push({ studentName: stu.name, existingNumber: existing.certificateNumber, achievementTitle: title });
          continue;
        }
        seenBatch.add(batchKey);
        ready.push({
          studentId: stu.id,
          studentName: stu.name,
          classSection: stu.classSection,
          admissionNo: stu.admissionNo,
          categoryId: cat.id,
          achievementTitle: title,
        });
      }

      res.json({
        eventName: event.name,
        totalSubmitted: items.length,
        readyCount: ready.length,
        duplicateCount: duplicates.length,
        missingCount: missing.length,
        ready,
        duplicates,
        missing,
      });
    },
  );

  /** Bulk Certificate Generation */
  app.post(
    '/api/ecertificates/bulk-issue',
    requireAuth,
    requirePermission('ecertificates.bulk'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }

      const db = getDb();
      const policy = ensureRbacGovernanceInitialized(db);
      const store = ensureSchoolCertificateStore(db, schoolId);
      const b = (req.body || {}) as {
        eventId?: string;
        templateId?: string;
        orientation?: CertificateOrientation;
        items?: Array<{ studentId: string; categoryId: string; customAchievementTitle?: string }>;
      };

      const event = store.events.find((e) => e.id === b.eventId) || store.events[0];
      const template = store.templates.find((t) => t.id === b.templateId) || store.templates[0];
      const items = Array.isArray(b.items) ? b.items : [];
      if (items.length === 0) {
        res.status(400).json({ error: 'No valid student records provided for bulk generation.' });
        return;
      }

      const canDirectApprove = hasRbacPermission(actor, 'ecertificates.approve', policy);
      const status = canDirectApprove
        ? 'Valid'
        : store.settings.requirePrincipalApprovalForCoordinator
          ? 'Pending Approval'
          : 'Valid';

      const now = new Date().toISOString();
      const created: IssuedCertificate[] = [];
      let skippedDuplicates = 0;

      for (const item of items) {
        const stu = db.students.find((s) => s.id === item.studentId && s.schoolId === schoolId);
        if (!stu) continue;
        const cat = store.categories.find((c) => c.id === item.categoryId) || store.categories[0];
        const title = String(item.customAchievementTitle || cat.name).trim();

        const dup = store.certificates.find(
          (c) =>
            c.status === 'Valid' &&
            c.primaryStudentId === stu.id &&
            c.eventId === event.id &&
            c.achievementTitle.toLowerCase() === title.toLowerCase(),
        );
        if (dup) {
          skippedDuplicates += 1;
          continue;
        }

        const cert: IssuedCertificate = {
          id: `cert-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          certificateNumber: generateCertificateNumber(store.settings.certificateNumberPrefix),
          verificationToken: generateVerificationToken(),
          schoolId,
          academicSession: event.academicSession,
          eventId: event.id,
          eventName: event.name,
          eventDate: event.eventDate,
          domain: event.category || cat.domain,
          categoryId: cat.id,
          achievementTitle: title,
          templateId: template.id,
          orientation: b.orientation || template.orientation,
          studentIds: [stu.id],
          studentNames: [stu.name],
          primaryStudentId: stu.id,
          primaryStudentName: stu.name,
          classSection: stu.classSection,
          admissionNo: stu.admissionNo,
          house: stu.house,
          isTeamCertificate: false,
          status,
          issuedAt: now,
          issuedById: actor.id,
          issuedByName: actor.name,
          approvedByName: status === 'Valid' ? actor.name : undefined,
          approvedAt: status === 'Valid' ? now : undefined,
          version: 1,
        };
        store.certificates.unshift(cert);
        created.push(cert);
      }

      appendCertAudit(
        store,
        actor,
        'BULK_CERTIFICATES_ISSUED',
        event.id,
        `Bulk generated ${created.length} certificate(s) for "${event.name}" (skipped ${skippedDuplicates} duplicates).`,
      );
      appendAuditLog({
        schoolId,
        actor,
        action: 'ECERTIFICATE_BULK_ISSUED',
        entityType: 'CertificateEvent',
        entityId: event.id,
        detail: `Bulk issued ${created.length} certificate(s) for ${event.name}.`,
      });
      saveDb(db, { schoolId });

      res.status(201).json({
        ok: true,
        createdCount: created.length,
        skippedDuplicates,
        certificates: created,
      });
    },
  );

  /** Approve Pending / Draft Certificate (Principal / Admin) */
  app.post(
    '/api/ecertificates/:certId/approve',
    requireAuth,
    requirePermission('ecertificates.approve'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }
      const db = getDb();
      const store = ensureSchoolCertificateStore(db, schoolId);
      const cert = store.certificates.find((c) => c.id === req.params.certId);
      if (!cert) {
        res.status(404).json({ error: 'Certificate not found.' });
        return;
      }
      const now = new Date().toISOString();
      cert.status = 'Valid';
      cert.approvedByName = actor.name;
      cert.approvedAt = now;
      appendCertAudit(store, actor, 'CERTIFICATE_APPROVED', cert.id, `Approved & issued ${cert.certificateNumber}.`);
      saveDb(db, { schoolId });
      res.json({ certificate: cert });
    },
  );

  /** Revoke Certificate (Immutable History Preserved) */
  app.post(
    '/api/ecertificates/:certId/revoke',
    requireAuth,
    requirePermission('ecertificates.revoke'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }
      const reason = String(req.body?.reason || '').trim();
      if (reason.length < 5) {
        res.status(400).json({ error: 'Please provide a revocation reason (min 5 chars).' });
        return;
      }
      const db = getDb();
      const store = ensureSchoolCertificateStore(db, schoolId);
      const cert = store.certificates.find((c) => c.id === req.params.certId);
      if (!cert) {
        res.status(404).json({ error: 'Certificate not found.' });
        return;
      }
      const now = new Date().toISOString();
      cert.status = 'Revoked';
      cert.revokedAt = now;
      cert.revokedByName = actor.name;
      cert.revokeReason = reason;
      appendCertAudit(store, actor, 'CERTIFICATE_REVOKED', cert.id, `Revoked ${cert.certificateNumber}: ${reason}`);
      saveDb(db, { schoolId });
      res.json({ certificate: cert });
    },
  );

  /** Reissue Corrected Certificate (Traceable Chain: Old -> Reissued, New -> Valid v+1) */
  app.post(
    '/api/ecertificates/:certId/reissue',
    requireAuth,
    requirePermission('ecertificates.revoke'),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId || !canActorAccessSchool(actor, schoolId)) {
        res.status(403).json({ error: 'Unauthorized school scope.' });
        return;
      }
      const db = getDb();
      const store = ensureSchoolCertificateStore(db, schoolId);
      const oldCert = store.certificates.find((c) => c.id === req.params.certId);
      if (!oldCert) {
        res.status(404).json({ error: 'Original certificate not found.' });
        return;
      }

      const b = (req.body || {}) as {
        achievementTitle?: string;
        customCitation?: string;
        templateId?: string;
        reason?: string;
      };
      const reason = String(b.reason || 'Corrected details reissued by authorized officer').trim();
      const now = new Date().toISOString();

      const newCert: IssuedCertificate = {
        ...oldCert,
        id: `cert-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        certificateNumber: generateCertificateNumber(store.settings.certificateNumberPrefix),
        verificationToken: generateVerificationToken(),
        achievementTitle: String(b.achievementTitle || oldCert.achievementTitle).trim(),
        customCitation: b.customCitation !== undefined ? b.customCitation : oldCert.customCitation,
        templateId: b.templateId || oldCert.templateId,
        status: 'Valid',
        issuedAt: now,
        issuedById: actor.id,
        issuedByName: actor.name,
        approvedByName: actor.name,
        approvedAt: now,
        reissuedFromCertificateId: oldCert.id,
        reissuedToCertificateId: undefined,
        reissuedToCertificateNumber: undefined,
        revokedAt: undefined,
        revokedByName: undefined,
        revokeReason: undefined,
        version: (oldCert.version || 1) + 1,
      };

      oldCert.status = 'Reissued';
      oldCert.reissuedToCertificateId = newCert.id;
      oldCert.reissuedToCertificateNumber = newCert.certificateNumber;
      oldCert.revokeReason = reason;

      store.certificates.unshift(newCert);
      appendCertAudit(
        store,
        actor,
        'CERTIFICATE_REISSUED',
        newCert.id,
        `Reissued ${oldCert.certificateNumber} -> ${newCert.certificateNumber} (v${newCert.version}). Reason: ${reason}`,
      );
      saveDb(db, { schoolId });
      res.status(201).json({ original: oldCert, reissued: newCert });
    },
  );

  // ============================================================================
  // PUBLIC QR VERIFICATION API & STANDALONE HTML PAGE (Zero PII Leakage!)
  // ============================================================================
  function lookupPublicCertificate(code: string) {
    const db = getDb();
    const cleaned = code.trim();
    if (!cleaned || cleaned.length < 6) return null;

    for (const [schoolId, store] of Object.entries(db.ecertificatesBySchool || {})) {
      const cert = store.certificates.find(
        (c) =>
          c.verificationToken === cleaned ||
          c.certificateNumber.toLowerCase() === cleaned.toLowerCase(),
      );
      if (cert && (cert.status === 'Valid' || cert.status === 'Revoked' || cert.status === 'Reissued')) {
        return {
          valid: cert.status === 'Valid',
          status: cert.status,
          certificateNumber: cert.certificateNumber,
          issuingSchool: store.branding.schoolName,
          schoolTagline: store.branding.tagline,
          schoolLogoUrl: store.branding.logoUrl || null,
          // Strictly respect school privacy settings — NEVER expose admissionNo, phone, email, DOB!
          studentName: store.settings.publicVerifyShowStudentName
            ? cert.isTeamCertificate
              ? `${cert.teamName || 'Team'}: ${cert.studentNames.join(', ')}`
              : cert.primaryStudentName
            : 'Verified Student (Name Protected by School Privacy Policy)',
          classSection: store.settings.publicVerifyShowClass ? cert.classSection : undefined,
          eventName: cert.eventName,
          achievementCategory: cert.achievementTitle,
          domain: cert.domain,
          issueDate: cert.issuedAt.slice(0, 10),
          academicSession: cert.academicSession,
          reissuedToCertificateNumber: cert.reissuedToCertificateNumber || null,
          schoolId,
        };
      }
    }
    return null;
  }

  app.get('/api/public/verify-certificate/:code', (req: Request, res: Response) => {
    const result = lookupPublicCertificate(String(req.params.code || ''));
    if (!result) {
      res.status(404).json({
        valid: false,
        status: 'Not Found',
        error: 'Certificate record not found or not publicly issued.',
      });
      return;
    }
    res.json(result);
  });

  app.get('/verify-certificate/:code', (req: Request, res: Response) => {
    const code = String(req.params.code || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const data = lookupPublicCertificate(code);
    const esc = (v: string) =>
      String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const statusBadge = !data
      ? '<span style="background:#fee2e2;color:#991b1b;padding:6px 14px;border-radius:999px;font-weight:800;font-size:13px;">INVALID / NOT FOUND</span>'
      : data.status === 'Valid'
        ? '<span style="background:#dcfce7;color:#166534;padding:6px 14px;border-radius:999px;font-weight:800;font-size:13px;">✓ AUTHENTIC · VALID CERTIFICATE</span>'
        : data.status === 'Reissued'
          ? '<span style="background:#fef3c7;color:#92400e;padding:6px 14px;border-radius:999px;font-weight:800;font-size:13px;">↻ REISSUED (SUPERSEDED)</span>'
          : '<span style="background:#fee2e2;color:#991b1b;padding:6px 14px;border-radius:999px;font-weight:800;font-size:13px;">✕ REVOKED</span>';

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Certificate Verification · Rai Plus</title></head>
<body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#0B1D39;color:#0f172a;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;">
  <div style="max-width:520px;width:100%;background:#ffffff;border-radius:24px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,0.35);border-top:6px solid #D6B66D;">
    <div style="text-align:center;margin-bottom:20px;">
      ${data?.schoolLogoUrl ? `<img src="${esc(data.schoolLogoUrl)}" alt="School Crest" style="height:64px;margin-bottom:10px;" />` : ''}
      <div style="font-size:11px;font-weight:800;letter-spacing:0.15em;color:#64748b;text-transform:uppercase;">Rai Plus Digital Certificate Verification</div>
      <h1 style="margin:6px 0 12px;font-size:20px;color:#0B1D39;">${data ? esc(data.issuingSchool) : 'Verification Result'}</h1>
      ${statusBadge}
    </div>
    ${
      data
        ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px;font-size:14px;line-height:1.7;">
      <div><strong>Certificate No:</strong> <span style="font-family:monospace;">${esc(data.certificateNumber)}</span></div>
      <div><strong>Recipient:</strong> ${esc(data.studentName)}</div>
      <div><strong>Event:</strong> ${esc(data.eventName)}</div>
      <div><strong>Achievement:</strong> ${esc(data.achievementCategory)}</div>
      <div><strong>Issue Date:</strong> ${esc(data.issueDate)} (${esc(data.academicSession)})</div>
      ${data.reissuedToCertificateNumber ? `<div style="color:#92400e;"><strong>Superseded By:</strong> ${esc(data.reissuedToCertificateNumber)}</div>` : ''}
    </div>`
        : `<p style="text-align:center;color:#475569;font-size:14px;">No valid public certificate matches code <code>${esc(code)}</code>.</p>`
    }
    <p style="margin-top:18px;text-align:center;font-size:11px;color:#64748b;">
      Privacy Protected: Admission numbers, contact details &amp; DOB are never exposed publicly.
    </p>
  </div>
</body></html>`);
  });
}
