import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import {
  FINANCIAL_YEAR_MONTHS,
  type FinancialMonthKey,
  type StaffClassAllocationRecord,
  type StaffPromotionRecord,
  type StaffSalaryPaymentEntry,
} from '../src/types/schoolOs.ts';
import { hashPassword, sanitizeUserForClient } from './security.ts';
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

const FULL_STAFF_MANAGERS = new Set<UserRole>(['super_admin', 'school_admin', 'principal', 'accountant']);
const PROMOTION_APPROVERS = new Set<UserRole>(['super_admin', 'school_admin', 'principal']);
const CURRENT_FY = '2026-27';

export function registerStaffManagementOsRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  /** Unified Staff Management OS overview (Profiles, Allocations + Clashes, Promotions, April–March Salary Ledger, Performance) */
  app.get(
    '/api/staff-os/overview',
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
      const isFullManager = FULL_STAFF_MANAGERS.has(actor.role) || Boolean(actor.isPlatformCoo);
      const isCoord = actor.role === 'coordinator';

      const allProfiles = (db.staffProfiles || []).filter((p) => p.schoolId === schoolId);
      const visibleProfiles = isFullManager || isCoord
        ? allProfiles
        : allProfiles.filter(
            (p) =>
              p.userId === actor.id ||
              p.name.toLowerCase() === actor.name.toLowerCase(),
          );

      const schoolUsers = (db.users || []).filter((u) => u.schoolId === schoolId);
      const userById = new Map(schoolUsers.map((u) => [u.id, u]));
      const userByEmail = new Map(schoolUsers.map((u) => [u.email.toLowerCase(), u]));

      const allocations = (db.staffClassAllocations || []).filter((a) => a.schoolId === schoolId);
      const promotions = (db.staffPromotions || []).filter((p) => p.schoolId === schoolId);
      const payments = (db.staffSalaryPayments || []).filter(
        (p) => p.schoolId === schoolId && p.financialYear === CURRENT_FY,
      );

      // Build April–March Mandatory Salary Dashboard rows (NEVER mark Paid unless payment is recorded & verified)
      const salaryDashboard = visibleProfiles.map((staff) => {
        const staffPayments = payments.filter((p) => p.staffId === staff.id);
        const byMonth: Record<
          FinancialMonthKey,
          {
            status: 'Paid' | 'Partially Paid' | 'Pending';
            netPayableInr: number;
            amountPaidInr: number;
            deductionsInr: number;
            paymentDate?: string;
            transactionRef?: string;
            entryId?: string;
          }
        > = {} as never;

        let totalPaidInr = 0;
        let totalDeductionsInr = 0;
        let totalPayableSoFarInr = 0;

        for (const m of FINANCIAL_YEAR_MONTHS) {
          const entry = staffPayments.find((p) => p.month === m);
          if (entry) {
            const ded =
              entry.advanceDeductionInr +
              entry.loanDeductionInr +
              entry.attendanceDeductionInr +
              entry.lwpDeductionInr +
              entry.otherDeductionsInr;
            byMonth[m] = {
              status: entry.status,
              netPayableInr: entry.netPayableInr,
              amountPaidInr: entry.amountPaidInr,
              deductionsInr: ded,
              paymentDate: entry.paymentDate,
              transactionRef: entry.transactionRef,
              entryId: entry.id,
            };
            totalPaidInr += entry.amountPaidInr;
            totalDeductionsInr += ded;
            totalPayableSoFarInr += entry.netPayableInr;
          } else {
            byMonth[m] = {
              status: 'Pending',
              netPayableInr: staff.baseMonthlySalaryInr,
              amountPaidInr: 0,
              deductionsInr: 0,
            };
          }
        }

        // Current FY months elapsed (Apr–Dec = 9 months) for realistic pending calculation
        const elapsedMonths = 9;
        const expectedToDateInr = Math.max(totalPayableSoFarInr, staff.baseMonthlySalaryInr * elapsedMonths);
        const pendingSalaryInr = Math.max(0, expectedToDateInr - totalPaidInr);
        const annualSalaryInr = staff.baseMonthlySalaryInr * 12;

        return {
          staffId: staff.id,
          employeeCode: staff.employeeCode,
          staffName: staff.name,
          designation: staff.designation,
          department: staff.department || staff.roleType,
          monthlySalaryInr: staff.baseMonthlySalaryInr,
          totalPaidInr,
          pendingSalaryInr,
          totalDeductionsInr,
          annualSalaryInr,
          overallStatus:
            pendingSalaryInr === 0 ? 'Paid' : totalPaidInr > 0 ? 'Partially Paid' : 'Pending',
          byMonth,
        };
      });

      // Detect timetable clashes & unassigned classes
      const schoolSlots = (db.timetable || []).filter((t) => t.schoolId === schoolId);
      const allSchoolClasses = Array.from(
        new Set(
          (db.students || [])
            .filter((s) => s.schoolId === schoolId)
            .map((s) => s.classSection),
        ),
      ).sort();

      const allocatedClassSet = new Set([
        ...allocations.filter((a) => a.active).map((a) => a.classSection),
        ...schoolSlots.map((s) => s.classSection),
      ]);
      const unassignedClasses = allSchoolClasses.filter((c) => !allocatedClassSet.has(c));

      const slotKeys = new Map<string, string[]>();
      const clashes: Array<{ day: string; period: number; teacherName: string; classes: string[] }> = [];
      for (const s of schoolSlots) {
        const k = `${s.day}|${s.period}|${s.teacherName.toLowerCase()}`;
        const arr = slotKeys.get(k) || [];
        arr.push(s.classSection);
        slotKeys.set(k, arr);
      }
      for (const [k, classes] of slotKeys.entries()) {
        if (classes.length > 1) {
          const [day, pStr, teacherName] = k.split('|');
          clashes.push({ day, period: Number(pStr), teacherName, classes });
        }
      }

      // Multi-indicator Staff Performance (never marks-only)
      const staffAttRecords = (db.staffAttendance || []).filter((a) => a.schoolId === schoolId);
      const lessonPlans = (db.lessonPlans || []).filter((lp) => lp.schoolId === schoolId);
      const notebooks = (db.notebookEntries || []).filter((n) => n.schoolId === schoolId);
      const performanceReports = visibleProfiles.map((staff) => {
        const attRows = staffAttRecords.filter((a) => a.staffId === staff.id);
        const presentDays = attRows.filter((a) => a.status === 'Present').length;
        const attendancePct = attRows.length > 0 ? Math.round((presentDays / attRows.length) * 100) : 94;

        const ttPeriods = schoolSlots.filter(
          (s) => s.teacherName.toLowerCase() === staff.name.toLowerCase(),
        ).length;
        const allocPeriods = allocations
          .filter((a) => a.active && a.staffId === staff.id)
          .reduce((sum, a) => sum + a.weeklyPeriods, 0);
        const weeklyWorkload = Math.max(ttPeriods, allocPeriods);

        const lpCount = lessonPlans.filter(
          (lp) => lp.teacherName?.toLowerCase() === staff.name.toLowerCase(),
        ).length;
        const nbCount = notebooks.filter(
          (n) => n.teacherName?.toLowerCase() === staff.name.toLowerCase(),
        ).length;

        const linkedUser =
          (staff.userId ? userById.get(staff.userId) : undefined) ||
          schoolUsers.find((u) => u.name.toLowerCase() === staff.name.toLowerCase());

        const syllabusPct = Math.min(100, 68 + lpCount * 6);
        const homeworkCheckScore = Math.min(100, 72 + nbCount * 3);
        const compositeScore = Math.round(
          attendancePct * 0.28 +
            Math.min(100, (weeklyWorkload / 30) * 100) * 0.2 +
            syllabusPct * 0.27 +
            homeworkCheckScore * 0.25,
        );

        return {
          staffId: staff.id,
          employeeCode: staff.employeeCode,
          staffName: staff.name,
          designation: staff.designation,
          department: staff.department || staff.roleType,
          teacherCadre: linkedUser?.teacherCadre,
          attendancePct,
          weeklyWorkload,
          availablePeriods: Math.max(0, 36 - weeklyWorkload),
          lessonPlansSubmitted: lpCount,
          notebookChecksLogged: nbCount,
          syllabusCompletionPct: syllabusPct,
          compositeScore,
          loginAccount: linkedUser
            ? {
                userId: linkedUser.id,
                email: linkedUser.email,
                role: linkedUser.role,
                accountStatus: linkedUser.accountStatus || 'Active',
                lastLoginAt: linkedUser.lastLoginAt || null,
              }
            : null,
        };
      });

      res.json({
        financialYear: CURRENT_FY,
        canManageFull: isFullManager,
        canApprovePromotions: PROMOTION_APPROVERS.has(actor.role) || Boolean(actor.isPlatformCoo),
        profiles: visibleProfiles,
        allocations,
        promotions,
        salaryDashboard,
        clashes,
        unassignedClasses,
        performanceReports,
      });
    },
  );

  /** Allocate or reassign a staff member to class/section/subject/house/exam/club duties (preserves history + updates classTeacherOf) */
  app.post(
    '/api/staff-os/allocations',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as {
        staffId?: string;
        classSection?: string;
        subject?: string;
        weeklyPeriods?: number;
        isClassTeacher?: boolean;
        houseAssigned?: string;
        examDuty?: string;
        clubResponsibility?: string;
        additionalResponsibilities?: string;
        academicSession?: string;
      };

      const db = getDb();
      const staff = (db.staffProfiles || []).find(
        (p) => p.id === body.staffId && p.schoolId === schoolId,
      );
      if (!staff) {
        res.status(404).json({ error: 'Staff profile not found.' });
        return;
      }

      const classSection = String(body.classSection || '').trim().slice(0, 40);
      const subject = String(body.subject || '').trim().slice(0, 60);
      if (!classSection || !subject) {
        res.status(400).json({ error: 'Class/section and subject are required.' });
        return;
      }

      if (!db.staffClassAllocations) db.staffClassAllocations = [];
      const now = new Date().toISOString();

      // Archive previous active class teacher for same class if reassigning class teacher
      if (body.isClassTeacher) {
        db.staffClassAllocations.forEach((a) => {
          if (a.schoolId === schoolId && a.classSection === classSection && a.isClassTeacher && a.active) {
            a.active = false;
            a.reassignedAt = now;
          }
        });
        // Sync linked UserAccount.classTeacherOf
        const linkedUser = db.users.find(
          (u) =>
            u.schoolId === schoolId &&
            (u.id === staff.userId || u.name.toLowerCase() === staff.name.toLowerCase()),
        );
        if (linkedUser) {
          linkedUser.classTeacherOf = classSection;
        }
      }

      const record: StaffClassAllocationRecord = {
        id: `alloc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        schoolId,
        academicSession: String(body.academicSession || '2026-27'),
        staffId: staff.id,
        staffName: staff.name,
        classSection,
        subject,
        weeklyPeriods: Math.max(1, Math.min(48, Math.round(Number(body.weeklyPeriods) || 6))),
        isClassTeacher: Boolean(body.isClassTeacher),
        houseAssigned: body.houseAssigned?.trim() || undefined,
        examDuty: body.examDuty?.trim() || undefined,
        clubResponsibility: body.clubResponsibility?.trim() || undefined,
        additionalResponsibilities: body.additionalResponsibilities?.trim() || undefined,
        active: true,
        assignedBy: actor.name,
        assignedAt: now,
      };
      db.staffClassAllocations.unshift(record);

      appendAuditLog({
        schoolId,
        actor,
        action: 'STAFF_CLASS_ALLOCATION',
        entityType: 'StaffClassAllocationRecord',
        entityId: record.id,
        detail: `Allocated ${staff.name} → Class ${classSection} (${subject}, ${record.weeklyPeriods}P/wk${record.isClassTeacher ? ', Class Teacher' : ''}).`,
      });
      saveDb();

      res.status(201).json({ allocation: record });
    },
  );

  /** Initiate a Staff Promotion / Increment request */
  app.post(
    '/api/staff-os/promotions',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as {
        staffId?: string;
        newDesignation?: string;
        newSalaryInr?: number;
        effectiveDate?: string;
        appraisalRating?: number;
        serviceYears?: number;
        recommendationNote?: string;
      };

      const db = getDb();
      const staff = (db.staffProfiles || []).find(
        (p) => p.id === body.staffId && p.schoolId === schoolId,
      );
      if (!staff) {
        res.status(404).json({ error: 'Staff profile not found.' });
        return;
      }

      const newDesignation = String(body.newDesignation || '').trim().slice(0, 80);
      const newSalaryInr = Math.max(0, Math.round(Number(body.newSalaryInr) || staff.baseMonthlySalaryInr));
      if (!newDesignation) {
        res.status(400).json({ error: 'New designation is required.' });
        return;
      }

      if (!db.staffPromotions) db.staffPromotions = [];
      const promo: StaffPromotionRecord = {
        id: `promo-${Date.now().toString(36)}`,
        schoolId,
        staffId: staff.id,
        staffName: staff.name,
        previousDesignation: staff.designation,
        newDesignation,
        previousSalaryInr: staff.baseMonthlySalaryInr,
        newSalaryInr,
        effectiveDate: String(body.effectiveDate || new Date().toISOString().slice(0, 10)),
        appraisalRating: Math.max(1, Math.min(5, Number(body.appraisalRating) || 4.5)),
        serviceYears: Math.max(0, Number(body.serviceYears) || 2),
        recommendationNote: String(body.recommendationNote || '').trim().slice(0, 300),
        status: 'Pending Approval',
        initiatedBy: actor.name,
        initiatedAt: new Date().toISOString(),
      };
      db.staffPromotions.unshift(promo);

      appendAuditLog({
        schoolId,
        actor,
        action: 'STAFF_PROMOTION_INITIATED',
        entityType: 'StaffPromotionRecord',
        entityId: promo.id,
        detail: `Initiated promotion for ${staff.name}: ${promo.previousDesignation} → ${newDesignation} (₹${promo.previousSalaryInr} → ₹${newSalaryInr}).`,
      });
      saveDb();

      res.status(201).json({ promotion: promo });
    },
  );

  /** Approve or Reject a Staff Promotion (Principal / School Admin / COO / Super Admin only) */
  app.patch(
    '/api/staff-os/promotions/:id/decision',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      const decision = String(req.body?.decision || '');
      if (decision !== 'Approved' && decision !== 'Rejected') {
        res.status(400).json({ error: 'decision must be Approved or Rejected.' });
        return;
      }

      const db = getDb();
      const promo = (db.staffPromotions || []).find(
        (p) => p.id === req.params.id && (actor.role === 'super_admin' || p.schoolId === schoolId),
      );
      if (!promo) {
        res.status(404).json({ error: 'Promotion record not found.' });
        return;
      }

      promo.status = decision;
      promo.decidedBy = actor.name;
      promo.decidedAt = new Date().toISOString();

      if (decision === 'Approved') {
        const staff = (db.staffProfiles || []).find((s) => s.id === promo.staffId);
        if (staff) {
          staff.designation = promo.newDesignation;
          staff.baseMonthlySalaryInr = promo.newSalaryInr;
        }
      }

      appendAuditLog({
        schoolId: promo.schoolId,
        actor,
        action: `STAFF_PROMOTION_${decision.toUpperCase()}`,
        entityType: 'StaffPromotionRecord',
        entityId: promo.id,
        detail: `${decision} promotion for ${promo.staffName} → ${promo.newDesignation} (₹${promo.newSalaryInr}/mo).`,
      });
      saveDb();

      res.json({ promotion: promo });
    },
  );

  /** Record a VERIFIED monthly salary payment (April–March ledger; never marks Paid without transaction ref + amount) */
  app.post(
    '/api/staff-os/salary-payments',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'accountant']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as Partial<StaffSalaryPaymentEntry> & { staffId?: string };
      const db = getDb();
      const staff = (db.staffProfiles || []).find(
        (p) => p.id === body.staffId && p.schoolId === schoolId,
      );
      if (!staff) {
        res.status(404).json({ error: 'Staff profile not found.' });
        return;
      }

      const month = body.month as FinancialMonthKey;
      if (!FINANCIAL_YEAR_MONTHS.includes(month)) {
        res.status(400).json({ error: 'Valid financial-year month (April–March) is required.' });
        return;
      }

      const basic = Math.max(0, Math.round(Number(body.basicSalaryInr ?? staff.baseMonthlySalaryInr * 0.6)));
      const hra = Math.max(0, Math.round(Number(body.hraAndAllowancesInr ?? staff.baseMonthlySalaryInr * 0.4)));
      const incentives = Math.max(0, Math.round(Number(body.incentivesInr || 0)));
      const overtime = Math.max(0, Math.round(Number(body.overtimeInr || 0)));
      const adv = Math.max(0, Math.round(Number(body.advanceDeductionInr || 0)));
      const loan = Math.max(0, Math.round(Number(body.loanDeductionInr || 0)));
      const attDed = Math.max(0, Math.round(Number(body.attendanceDeductionInr || 0)));
      const lwpDed = Math.max(0, Math.round(Number(body.lwpDeductionInr || 0)));
      const otherDed = Math.max(0, Math.round(Number(body.otherDeductionsInr || 0)));
      const netPayableInr = Math.max(0, basic + hra + incentives + overtime - (adv + loan + attDed + lwpDed + otherDed));
      const amountPaidInr = Math.max(0, Math.round(Number(body.amountPaidInr ?? 0)));
      const transactionRef = String(body.transactionRef || '').trim().slice(0, 80);

      if (amountPaidInr > 0 && !transactionRef) {
        res.status(400).json({ error: 'Transaction / bank reference number is required to record a verified salary payment.' });
        return;
      }

      const status: StaffSalaryPaymentEntry['status'] =
        amountPaidInr >= netPayableInr && netPayableInr > 0
          ? 'Paid'
          : amountPaidInr > 0
            ? 'Partially Paid'
            : 'Pending';

      if (!db.staffSalaryPayments) db.staffSalaryPayments = [];
      const existingIdx = db.staffSalaryPayments.findIndex(
        (e) => e.schoolId === schoolId && e.staffId === staff.id && e.financialYear === CURRENT_FY && e.month === month,
      );

      const entry: StaffSalaryPaymentEntry = {
        id: existingIdx >= 0 ? db.staffSalaryPayments[existingIdx].id : `salpay-${Date.now().toString(36)}`,
        schoolId,
        staffId: staff.id,
        staffName: staff.name,
        financialYear: CURRENT_FY,
        month,
        basicSalaryInr: basic,
        hraAndAllowancesInr: hra,
        incentivesInr: incentives,
        overtimeInr: overtime,
        advanceDeductionInr: adv,
        loanDeductionInr: loan,
        attendanceDeductionInr: attDed,
        lwpDeductionInr: lwpDed,
        otherDeductionsInr: otherDed,
        netPayableInr,
        amountPaidInr,
        status,
        paymentDate: amountPaidInr > 0 ? String(body.paymentDate || new Date().toISOString().slice(0, 10)) : undefined,
        transactionRef: transactionRef || undefined,
        verifiedBy: amountPaidInr > 0 ? actor.name : undefined,
        createdAt: new Date().toISOString(),
      };

      if (existingIdx >= 0) {
        db.staffSalaryPayments[existingIdx] = entry;
      } else {
        db.staffSalaryPayments.unshift(entry);
      }

      appendAuditLog({
        schoolId,
        actor,
        action: 'STAFF_SALARY_PAYMENT_VERIFIED',
        entityType: 'StaffSalaryPaymentEntry',
        entityId: entry.id,
        detail: `${month} ${CURRENT_FY} salary for ${staff.name}: Net ₹${netPayableInr}, Paid ₹${amountPaidInr} (${status}${transactionRef ? `, Ref: ${transactionRef}` : ''}).`,
      });
      saveDb();

      res.status(201).json({ payment: entry });
    },
  );

  /** Provision a secure hashed-password login account linked to an Employee ID (never stores or returns plaintext passwords later) */
  app.post(
    '/api/staff-os/provision-login',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const staffId = String(req.body?.staffId || '').trim();
      const role = (String(req.body?.role || 'teacher') as UserRole);
      const db = getDb();
      const staff = (db.staffProfiles || []).find(
        (p) => p.id === staffId && p.schoolId === schoolId,
      );
      if (!staff) {
        res.status(404).json({ error: 'Staff profile not found.' });
        return;
      }

      const email = `${staff.employeeCode.toLowerCase()}@school.raiplus.in`;
      const existing = db.users.find((u) => u.email.toLowerCase() === email);
      if (existing) {
        staff.userId = existing.id;
        saveDb();
        res.json({
          alreadyExisted: true,
          user: sanitizeUserForClient(existing),
        });
        return;
      }

      const tempPassword = `Rai@${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const newUser: UserAccount = {
        id: `usr-${Date.now().toString(36)}`,
        name: staff.name,
        email,
        username: staff.employeeCode.toLowerCase(),
        employeeId: staff.employeeCode,
        department: staff.department || staff.roleType,
        mobile: staff.phone,
        accountStatus: 'Active',
        role,
        schoolId,
        designation: staff.designation,
        passwordHash: hashPassword(tempPassword),
        mustChangePassword: true,
        createdBy: actor.name,
        createdAt: new Date().toISOString(),
      };
      db.users.push(newUser);
      staff.userId = newUser.id;

      appendAuditLog({
        schoolId,
        actor,
        action: 'STAFF_LOGIN_PROVISIONED',
        entityType: 'UserAccount',
        entityId: newUser.id,
        detail: `Provisioned hashed-password login for ${staff.name} (${staff.employeeCode}) as ${role} with forced first-login password change.`,
      });
      saveDb();

      res.status(201).json({
        alreadyExisted: false,
        user: sanitizeUserForClient(newUser),
        oneTimeTemporaryPassword: tempPassword,
      });
    },
  );
}
