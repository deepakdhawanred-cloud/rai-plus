import type { Express, NextFunction, Request, Response } from 'express';
import type { FeeMonthKey, FeeReminderCalendarEvent, UserAccount, UserRole } from '../src/types';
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

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function registerFeeCommitmentRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;
  const ALLOWED_ROLES: UserRole[] = [
    'super_admin',
    'school_admin',
    'principal',
    'coordinator',
    'accountant',
  ];

  // 1. List all expected fees & parent payment commitments for active school
  app.get(
    '/api/fee-commitments',
    requireAuth,
    requireRoles(ALLOWED_ROLES),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const schoolId = req.activeSchoolId || req.user?.schoolId || db.schools[0]?.id || '';
      const today = getTodayIso();
      const list = (db.feeReminders || [])
        .filter((r) => r.schoolId === schoolId)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

      let totalExpectedInr = 0;
      let dueTodayInr = 0;
      let overdueInr = 0;
      let collectedInr = 0;

      for (const item of list) {
        if (item.status === 'Paid') {
          collectedInr += item.expectedAmountInr || 0;
        } else {
          totalExpectedInr += item.expectedAmountInr || 0;
          if (item.dueDate === today) dueTodayInr += item.expectedAmountInr || 0;
          if (item.dueDate < today) overdueInr += item.expectedAmountInr || 0;
        }
      }

      res.json({
        commitments: list,
        summary: {
          totalExpectedInr,
          dueTodayInr,
          overdueInr,
          collectedInr,
          count: list.length,
        },
      });
    },
  );

  // 2. Create a new expected fee / next-date commitment (and optionally add directly to School Calendar)
  app.post(
    '/api/fee-commitments',
    requireAuth,
    requireRoles(ALLOWED_ROLES),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const db = getDb();
      const schoolId = req.activeSchoolId || actor.schoolId || db.schools[0]?.id || '';
      const body = (req.body || {}) as {
        studentId?: string;
        dueDate?: string;
        expectedAmountInr?: number;
        installmentLabel?: string;
        notes?: string;
        addToCalendar?: boolean;
      };

      const studentId = String(body.studentId || '').trim();
      const dueDate = String(body.dueDate || '').trim();
      const expectedAmountInr = Math.round(Number(body.expectedAmountInr) || 0);

      if (!studentId) {
        res.status(400).json({ error: 'Please select a student.' });
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        res.status(400).json({ error: 'Expected date must be in YYYY-MM-DD format.' });
        return;
      }
      if (expectedAmountInr <= 0) {
        res.status(400).json({ error: 'Expected / committed amount must be greater than ₹0.' });
        return;
      }

      const student = db.students.find((s) => s.id === studentId && s.schoolId === schoolId);
      if (!student) {
        res.status(404).json({ error: 'Student not found in your school.' });
        return;
      }

      const account = (db.feeAccounts || []).find(
        (a) => a.schoolId === schoolId && a.studentId === student.id,
      );

      const id = `fc-${Date.now().toString(36)}`;
      const installmentLabel =
        String(body.installmentLabel || '').trim().slice(0, 80) || 'Parent Fee Commitment';
      const notes = String(body.notes || '').trim().slice(0, 300);
      const addToCalendar = body.addToCalendar !== false;

      const record: FeeReminderCalendarEvent = {
        id,
        schoolId,
        receiptId: `commitment-${id}`,
        receiptNo: `CMT-${id.slice(-5).toUpperCase()}`,
        accountIds: account ? [account.id] : [],
        studentIds: [student.id],
        payerLabel: `${student.name} (${student.guardianName})`,
        className: student.classSection,
        contactNo: student.guardianPhone,
        dueDate,
        expectedAmountInr,
        pendingBalanceInr: account?.balanceFeesInr ?? student.feeBalanceInr ?? expectedAmountInr,
        paidTillMonth: (account?.paidTillMonth || 'April') as FeeMonthKey,
        installmentLabel,
        status: 'Scheduled',
        createdBy: actor.name,
        createdAt: new Date().toISOString(),
        notes: notes || (addToCalendar ? 'Added directly to School Calendar' : undefined),
      };

      if (!db.feeReminders) db.feeReminders = [];
      db.feeReminders.unshift(record);

      // Directly sync to School Calendar Events when addToCalendar is enabled
      if (addToCalendar) {
        if (!db.schoolEvents) db.schoolEvents = [];
        db.schoolEvents.unshift({
          id: `evt-${id}`,
          schoolId,
          title: `Expected Fee: ${student.name} (Cl. ${student.classSection}) — ₹${expectedAmountInr.toLocaleString('en-IN')}`,
          category: 'Administrative',
          eventDate: dueDate,
          timeSlot: '09:00 AM – 02:00 PM',
          venue: 'Accounts & Fee Desk',
          targetClasses: [`Class ${student.classSection}`],
          description: `${installmentLabel} · Guardian: ${student.guardianName} (${student.guardianPhone})${notes ? ` · Note: ${notes}` : ''}`,
          dedicatedCoordinatorName: actor.name,
          assignedTeachers: [],
          registrationDeadline: dueDate,
          maxParticipants: 1,
          status: 'Published',
          milestones: [],
          createdBy: actor.name,
          createdAt: new Date().toISOString(),
        } as unknown as (typeof db.schoolEvents)[number]);
      }

      appendAuditLog({
        schoolId,
        actor,
        action: 'FEE_COMMITMENT_RECORDED',
        entityType: 'FeeReminderCalendarEvent',
        entityId: record.id,
        detail: `Recorded expected fee ₹${expectedAmountInr} for ${student.name} (${student.classSection}) due ${dueDate}${addToCalendar ? ' (synced to calendar)' : ''}.`,
      });
      saveDb();

      res.status(201).json({ commitment: record, addedToCalendar: addToCalendar });
    },
  );

  // 3. Update status (Paid / Reminded) or reschedule date & amount
  app.patch(
    '/api/fee-commitments/:id',
    requireAuth,
    requireRoles(ALLOWED_ROLES),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const db = getDb();
      const schoolId = req.activeSchoolId || actor.schoolId || db.schools[0]?.id || '';
      const id = String(req.params.id || '').trim();
      const item = (db.feeReminders || []).find((r) => r.id === id && r.schoolId === schoolId);
      if (!item) {
        res.status(404).json({ error: 'Fee commitment not found.' });
        return;
      }

      const body = (req.body || {}) as {
        status?: 'Scheduled' | 'Reminded' | 'Paid';
        dueDate?: string;
        expectedAmountInr?: number;
        notes?: string;
      };

      if (body.status && ['Scheduled', 'Reminded', 'Paid'].includes(body.status)) {
        item.status = body.status;
      }
      if (body.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
        item.dueDate = body.dueDate;
        const linkedEvt = (db.schoolEvents || []).find((e) => e.id === `evt-${item.id}`);
        if (linkedEvt) linkedEvt.eventDate = body.dueDate;
      }
      if (typeof body.expectedAmountInr === 'number' && body.expectedAmountInr > 0) {
        item.expectedAmountInr = Math.round(body.expectedAmountInr);
      }
      if (typeof body.notes === 'string') {
        item.notes = body.notes.trim().slice(0, 300) || undefined;
      }

      appendAuditLog({
        schoolId,
        actor,
        action: 'FEE_COMMITMENT_UPDATED',
        entityType: 'FeeReminderCalendarEvent',
        entityId: item.id,
        detail: `Updated fee commitment for ${item.payerLabel}: status=${item.status}, due=${item.dueDate}, amount=₹${item.expectedAmountInr}.`,
      });
      saveDb();

      res.json({ commitment: item });
    },
  );

  // 4. Delete a commitment (and linked calendar event)
  app.delete(
    '/api/fee-commitments/:id',
    requireAuth,
    requireRoles(ALLOWED_ROLES),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const db = getDb();
      const schoolId = req.activeSchoolId || actor.schoolId || db.schools[0]?.id || '';
      const id = String(req.params.id || '').trim();
      const before = (db.feeReminders || []).length;
      db.feeReminders = (db.feeReminders || []).filter(
        (r) => !(r.id === id && r.schoolId === schoolId),
      );
      if (db.feeReminders.length === before) {
        res.status(404).json({ error: 'Fee commitment not found.' });
        return;
      }
      if (db.schoolEvents) {
        db.schoolEvents = db.schoolEvents.filter((e) => e.id !== `evt-${id}`);
      }
      saveDb();
      res.json({ ok: true });
    },
  );
}
