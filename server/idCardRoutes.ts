import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import {
  ID_CARD_STATUSES,
  type IdCardCategory,
  type IdCardRecord,
  type IdCardStatus,
  type IdCardTemplateConfig,
} from '../src/types/idCardAndFamily.ts';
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

function generateSecureToken(): string {
  return `VRF-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

function defaultTemplatesForSchool(schoolId: string): IdCardTemplateConfig[] {
  const now = new Date().toISOString();
  return [
    {
      id: `tpl-${schoolId}-student`,
      schoolId,
      category: 'Student',
      templateName: 'Classic Royal Navy Student CR80',
      primaryColor: '#142B46',
      accentColor: '#D6B66D',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Inter, system-ui, sans-serif',
      showDob: true,
      showBloodGroup: true,
      showGuardianName: true,
      showEmergencyContact: true,
      showBackSide: true,
      authorizedSignatoryLabel: 'Principal Signature',
      validityLabel: 'Valid Academic Session 2026–27',
      updatedBy: 'System Default',
      updatedAt: now,
    },
    {
      id: `tpl-${schoolId}-teaching`,
      schoolId,
      category: 'Teaching Staff',
      templateName: 'Emerald Educator CR80',
      primaryColor: '#065F46',
      accentColor: '#F59E0B',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Inter, system-ui, sans-serif',
      showDob: false,
      showBloodGroup: true,
      showGuardianName: false,
      showEmergencyContact: true,
      showBackSide: true,
      authorizedSignatoryLabel: 'Principal / HR Director',
      validityLabel: 'Valid FY 2026–27',
      updatedBy: 'System Default',
      updatedAt: now,
    },
    {
      id: `tpl-${schoolId}-nonteaching`,
      schoolId,
      category: 'Non-Teaching Staff',
      templateName: 'Slate Campus Operations CR80',
      primaryColor: '#334155',
      accentColor: '#38BDF8',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Inter, system-ui, sans-serif',
      showDob: false,
      showBloodGroup: true,
      showGuardianName: false,
      showEmergencyContact: true,
      showBackSide: true,
      authorizedSignatoryLabel: 'Campus Admin Signature',
      validityLabel: 'Valid FY 2026–27',
      updatedBy: 'System Default',
      updatedAt: now,
    },
    {
      id: `tpl-${schoolId}-management`,
      schoolId,
      category: 'Management',
      templateName: 'Executive Gold Leadership CR80',
      primaryColor: '#1E1B4B',
      accentColor: '#EAB308',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Inter, system-ui, sans-serif',
      showDob: false,
      showBloodGroup: true,
      showGuardianName: false,
      showEmergencyContact: false,
      showBackSide: true,
      authorizedSignatoryLabel: 'Chairman / COO',
      validityLabel: 'Valid FY 2026–27',
      updatedBy: 'System Default',
      updatedAt: now,
    },
  ];
}

export function registerIdCardRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  /** Unified ID Card Management Dashboard (always pulls live data from db.students & db.staffProfiles!) */
  app.get(
    '/api/id-cards/overview',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'accountant', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const db = getDb();
      if (!db.idCardTemplates) db.idCardTemplates = [];
      if (!db.idCardRecords) db.idCardRecords = [];

      let templates = db.idCardTemplates.filter((t) => t.schoolId === schoolId);
      if (templates.length === 0) {
        templates = defaultTemplatesForSchool(schoolId);
        db.idCardTemplates.push(...templates);
        saveDb();
      }

      const school = db.schools.find((s) => s.id === schoolId);
      const isTeacherSelfOnly = actor.role === 'teacher';
      const students = isTeacherSelfOnly
        ? []
        : (db.students || []).filter((s) => s.schoolId === schoolId);
      const staffProfiles = (db.staffProfiles || []).filter(
        (p) =>
          p.schoolId === schoolId &&
          (!isTeacherSelfOnly ||
            p.userId === actor.id ||
            p.name.toLowerCase() === actor.name.toLowerCase()),
      );

      const records = db.idCardRecords.filter((r) => r.schoolId === schoolId);
      const recByKey = new Map(records.map((r) => [`${r.holderType}:${r.holderId}`, r]));

      const studentCards = students.map((st) => {
        const rec = recByKey.get(`student:${st.id}`);
        return {
          holderType: 'student' as const,
          holderId: st.id,
          name: st.name,
          code: st.admissionNo,
          rollNo: st.rollNo,
          classSection: st.classSection,
          house: st.house,
          guardianName: st.guardianName,
          emergencyContact: st.guardianPhone,
          department: `Class ${st.classSection}`,
          category: 'Student' as IdCardCategory,
          card: rec || null,
          status: (rec?.status || 'Not Generated') as IdCardStatus,
        };
      });

      const staffCards = staffProfiles.map((sp) => {
        const rec = recByKey.get(`staff:${sp.id}`);
        const cat: IdCardCategory =
          sp.roleType === 'Teacher'
            ? 'Teaching Staff'
            : /principal|director|coo|admin/i.test(sp.designation)
              ? 'Management'
              : 'Non-Teaching Staff';
        return {
          holderType: 'staff' as const,
          holderId: sp.id,
          name: sp.name,
          code: sp.employeeCode,
          designation: sp.designation,
          department: sp.department || sp.roleType,
          emergencyContact: sp.phone || '',
          category: cat,
          card: rec || null,
          status: (rec?.status || 'Not Generated') as IdCardStatus,
        };
      });

      const allCombined = [...studentCards, ...staffCards];
      const summary = {
        totalStudentCards: studentCards.length,
        totalStaffCards: staffCards.length,
        generated: allCombined.filter((c) => c.status !== 'Not Generated').length,
        pendingApprovals: allCombined.filter(
          (c) => c.status === 'Draft' || c.status === 'Pending Verification',
        ).length,
        pendingPrinting: allCombined.filter(
          (c) => c.status === 'Approved' || c.status === 'Ready for Printing',
        ).length,
        issued: allCombined.filter((c) => c.status === 'Issued' || c.status === 'Reissued').length,
        expired: allCombined.filter((c) => c.status === 'Expired').length,
        replacementRequests: allCombined.filter((c) => c.status === 'Replacement Requested').length,
        deactivated: allCombined.filter((c) => c.status === 'Deactivated').length,
      };

      res.json({
        school: school
          ? {
              id: school.id,
              name: school.name,
              code: school.code,
              city: school.city,
              session: school.session,
            }
          : null,
        statuses: ID_CARD_STATUSES,
        templates,
        studentCards,
        staffCards,
        summary,
        canApprove: ['super_admin', 'school_admin', 'principal'].includes(actor.role),
        canDesignTemplates: ['super_admin', 'school_admin', 'principal'].includes(actor.role),
      });
    },
  );

  /** Bulk or Individual ID Card Draft Generation (pulls directly from existing Student/Staff records) */
  app.post(
    '/api/id-cards/generate',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'accountant']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as {
        holderType?: 'student' | 'staff';
        holderIds?: string[];
        classSection?: string;
        department?: string;
        validUntil?: string;
      };

      const db = getDb();
      if (!db.idCardRecords) db.idCardRecords = [];
      const school = db.schools.find((s) => s.id === schoolId);
      const prefix = (school?.code || 'RAI').split('-')[0].toUpperCase();
      const now = new Date().toISOString();
      const validUntil = body.validUntil || '2027-03-31';

      const targets: Array<{ holderType: 'student' | 'staff'; holderId: string; category: IdCardCategory }> = [];

      if (body.holderType === 'student' || !body.holderType) {
        const list = (db.students || []).filter((s) => {
          if (s.schoolId !== schoolId) return false;
          if (body.holderIds?.length) return body.holderIds.includes(s.id);
          if (body.classSection && body.classSection !== 'ALL') return s.classSection === body.classSection;
          return body.holderType === 'student';
        });
        list.forEach((s) => targets.push({ holderType: 'student', holderId: s.id, category: 'Student' }));
      }

      if (body.holderType === 'staff') {
        const list = (db.staffProfiles || []).filter((p) => {
          if (p.schoolId !== schoolId) return false;
          if (body.holderIds?.length) return body.holderIds.includes(p.id);
          if (body.department && body.department !== 'ALL') return (p.department || p.roleType) === body.department;
          return true;
        });
        list.forEach((p) => {
          const cat: IdCardCategory =
            p.roleType === 'Teacher'
              ? 'Teaching Staff'
              : /principal|director|coo|admin/i.test(p.designation)
                ? 'Management'
                : 'Non-Teaching Staff';
          targets.push({ holderType: 'staff', holderId: p.id, category: cat });
        });
      }

      let createdCount = 0;
      let updatedCount = 0;

      for (const t of targets) {
        const existing = db.idCardRecords.find(
          (r) => r.schoolId === schoolId && r.holderType === t.holderType && r.holderId === t.holderId,
        );
        if (existing) {
          if (existing.status === 'Not Generated' || existing.needsRegeneration) {
            existing.status = 'Draft';
            existing.needsRegeneration = false;
            existing.version += 1;
            existing.updatedAt = now;
            updatedCount += 1;
          }
        } else {
          const seq = String(db.idCardRecords.length + 1).padStart(4, '0');
          const rec: IdCardRecord = {
            id: `idc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
            schoolId,
            holderType: t.holderType,
            holderId: t.holderId,
            cardNumber: `${prefix}-${t.holderType === 'student' ? 'STU' : 'STF'}-${seq}`,
            category: t.category,
            academicSession: school?.session || '2026-27',
            status: 'Draft',
            verificationToken: generateSecureToken(),
            tokenActive: true,
            validUntil,
            version: 1,
            createdBy: actor.name,
            createdAt: now,
            updatedAt: now,
          };
          db.idCardRecords.unshift(rec);
          createdCount += 1;
        }
      }

      appendAuditLog({
        schoolId,
        actor,
        action: 'ID_CARDS_BULK_DRAFT_GENERATED',
        entityType: 'IdCardRecord',
        entityId: body.classSection || body.department || 'BULK',
        detail: `Generated ${createdCount} new ID card draft(s) and refreshed ${updatedCount} card(s).`,
      });
      saveDb();

      res.status(201).json({ createdCount, updatedCount });
    },
  );

  /** Update ID Card lifecycle status (Approval gate enforced before Printing/Issuance; Deactivation invalidates QR token) */
  app.patch(
    '/api/id-cards/:id/status',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'accountant', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const body = (req.body || {}) as {
        status?: IdCardStatus;
        bloodGroup?: string;
        dob?: string;
        replacementReason?: string;
        recipientAcknowledgedBy?: string;
      };

      const db = getDb();
      const card = (db.idCardRecords || []).find(
        (r) => r.id === req.params.id && (actor.role === 'super_admin' || r.schoolId === schoolId),
      );
      if (!card) {
        res.status(404).json({ error: 'ID card record not found.' });
        return;
      }

      const nextStatus = body.status;
      if (nextStatus && !ID_CARD_STATUSES.includes(nextStatus)) {
        res.status(400).json({ error: 'Invalid ID card lifecycle status.' });
        return;
      }

      const isApprover = ['super_admin', 'school_admin', 'principal'].includes(actor.role);
      if (
        nextStatus &&
        ['Approved', 'Ready for Printing', 'Deactivated', 'Reissued'].includes(nextStatus) &&
        !isApprover
      ) {
        res.status(403).json({ error: 'Only Principal, School Admin, COO, or Super Admin can approve or deactivate ID cards.' });
        return;
      }

      // Enforce approval before printing/issuance
      if (
        nextStatus &&
        ['Printed', 'Issued'].includes(nextStatus) &&
        !card.approvedBy &&
        !isApprover
      ) {
        res.status(400).json({ error: 'Card must be Approved before printing or issuance.' });
        return;
      }

      const now = new Date().toISOString();
      if (typeof body.bloodGroup === 'string') card.bloodGroup = body.bloodGroup.trim().slice(0, 12);
      if (typeof body.dob === 'string') card.dob = body.dob.trim().slice(0, 20);
      if (typeof body.replacementReason === 'string') card.replacementReason = body.replacementReason.trim().slice(0, 200);
      if (typeof body.recipientAcknowledgedBy === 'string') {
        card.recipientAcknowledgedBy = body.recipientAcknowledgedBy.trim().slice(0, 80);
      }

      if (nextStatus) {
        card.status = nextStatus;
        if (nextStatus === 'Approved' || nextStatus === 'Ready for Printing') {
          card.approvedBy = actor.name;
          card.approvedAt = now;
        }
        if (nextStatus === 'Printed') card.printedAt = now;
        if (nextStatus === 'Issued' || nextStatus === 'Reissued') {
          card.issuedAt = now;
          if (!card.approvedBy) {
            card.approvedBy = actor.name;
            card.approvedAt = now;
          }
        }
        if (nextStatus === 'Deactivated' || nextStatus === 'Expired') {
          // Immediately invalidate QR verification token!
          card.tokenActive = false;
        }
        if (nextStatus === 'Reissued') {
          // Rotate QR verification token for replaced card
          card.verificationToken = generateSecureToken();
          card.tokenActive = true;
          card.version += 1;
        }
      }
      card.updatedAt = now;

      appendAuditLog({
        schoolId: card.schoolId,
        actor,
        action: `ID_CARD_STATUS_${(card.status || 'UPDATED').toUpperCase().replace(/\s+/g, '_')}`,
        entityType: 'IdCardRecord',
        entityId: card.id,
        detail: `ID Card ${card.cardNumber} status → ${card.status}${!card.tokenActive ? ' (QR Token Invalidated)' : ''}.`,
      });
      saveDb();

      res.json({ card });
    },
  );

  /** Update ID Card Design Studio template per school & category */
  app.put(
    '/api/id-cards/templates/:id',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const db = getDb();
      const tpl = (db.idCardTemplates || []).find(
        (t) => t.id === req.params.id && (actor.role === 'super_admin' || t.schoolId === schoolId),
      );
      if (!tpl) {
        res.status(404).json({ error: 'Template not found.' });
        return;
      }

      const b = (req.body || {}) as Partial<IdCardTemplateConfig>;
      if (typeof b.templateName === 'string' && b.templateName.trim()) tpl.templateName = b.templateName.trim().slice(0, 80);
      if (typeof b.primaryColor === 'string') tpl.primaryColor = b.primaryColor.slice(0, 20);
      if (typeof b.accentColor === 'string') tpl.accentColor = b.accentColor.slice(0, 20);
      if (typeof b.backgroundColor === 'string') tpl.backgroundColor = b.backgroundColor.slice(0, 20);
      if (typeof b.fontFamily === 'string') tpl.fontFamily = b.fontFamily.slice(0, 80);
      if (typeof b.showDob === 'boolean') tpl.showDob = b.showDob;
      if (typeof b.showBloodGroup === 'boolean') tpl.showBloodGroup = b.showBloodGroup;
      if (typeof b.showGuardianName === 'boolean') tpl.showGuardianName = b.showGuardianName;
      if (typeof b.showEmergencyContact === 'boolean') tpl.showEmergencyContact = b.showEmergencyContact;
      if (typeof b.showBackSide === 'boolean') tpl.showBackSide = b.showBackSide;
      if (typeof b.authorizedSignatoryLabel === 'string') tpl.authorizedSignatoryLabel = b.authorizedSignatoryLabel.slice(0, 60);
      if (typeof b.validityLabel === 'string') tpl.validityLabel = b.validityLabel.slice(0, 60);
      tpl.updatedBy = actor.name;
      tpl.updatedAt = new Date().toISOString();

      saveDb();
      res.json({ template: tpl });
    },
  );

  /** Secure QR Verification Endpoint — returns ONLY permitted non-confidential fields, NEVER phone/fee/medical/DB IDs */
  app.get('/api/id-cards/verify/:token', (req: Request, res: Response) => {
    const token = String(req.params.token || '').trim();
    const db = getDb();
    const card = (db.idCardRecords || []).find((r) => r.verificationToken === token);
    if (!card) {
      res.status(404).json({ valid: false, status: 'Invalid Token', message: 'Card token not recognized.' });
      return;
    }

    const school = db.schools.find((s) => s.id === card.schoolId);
    const active = card.tokenActive && card.status !== 'Deactivated' && card.status !== 'Expired';

    if (card.holderType === 'student') {
      const stu = db.students.find((s) => s.id === card.holderId);
      res.json({
        valid: active,
        holderType: 'Student',
        schoolName: school?.name || 'Rai Plus School',
        name: stu?.name || 'Unknown',
        cardNumber: card.cardNumber,
        classSection: stu?.classSection || '—',
        validUntil: card.validUntil,
        cardStatus: active ? 'Active' : 'Inactive / Deactivated',
      });
      return;
    }

    const sp = (db.staffProfiles || []).find((p) => p.id === card.holderId);
    res.json({
      valid: active,
      holderType: 'Staff',
      schoolName: school?.name || 'Rai Plus School',
      name: sp?.name || 'Unknown',
      cardNumber: card.cardNumber,
      designation: sp?.designation || '—',
      department: sp?.department || sp?.roleType || '—',
      validUntil: card.validUntil,
      cardStatus: active ? 'Active' : 'Inactive / Deactivated',
    });
  });
}
