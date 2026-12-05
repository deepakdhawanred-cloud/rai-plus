import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import { getDb, saveDb } from './store.ts';

export type TreasuryTxKind = 'income' | 'expense' | 'cash_to_bank' | 'bank_to_cash';
export type TreasuryChannel = 'Cash' | 'Bank';

export interface TreasuryTransactionRecord {
  id: string;
  date: string;
  kind: TreasuryTxKind;
  channel: TreasuryChannel;
  category: string;
  description: string;
  amountInr: number;
  referenceNo?: string;
  recordedBy: string;
  recordedAt: string;
}

export interface TreasuryLedgerStore {
  openingCashInr: number;
  openingBankInr: number;
  openingUpdatedBy?: string;
  openingUpdatedAt?: string;
  transactions: TreasuryTransactionRecord[];
}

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

function isCashMode(mode?: string): boolean {
  return (mode || '').trim().toLowerCase() === 'cash';
}

function ensureSchoolTreasury(schoolId: string): TreasuryLedgerStore {
  const db = getDb();
  if (!db.schoolTreasuryBySchool) db.schoolTreasuryBySchool = {};
  if (!db.schoolTreasuryBySchool[schoolId]) {
    db.schoolTreasuryBySchool[schoolId] = {
      openingCashInr: 45000,
      openingBankInr: 325000,
      transactions: [],
    };
  }
  return db.schoolTreasuryBySchool[schoolId];
}

function ensureRaiPlusFinance(): TreasuryLedgerStore {
  const db = getDb();
  if (!db.raiPlusPlatformFinance) {
    const today = new Date().toISOString().slice(0, 10);
    db.raiPlusPlatformFinance = {
      openingCashInr: 65000,
      openingBankInr: 480000,
      transactions: [
        {
          id: 'rp-tx-seed-1',
          date: today,
          kind: 'income',
          channel: 'Bank',
          category: 'DMIT & Career Counselling Revenue',
          description: 'Institutional DMIT & Career Intelligence pack settlements',
          amountInr: 72000,
          referenceNo: 'RP-INC-001',
          recordedBy: 'System Seed',
          recordedAt: new Date().toISOString(),
        },
        {
          id: 'rp-tx-seed-2',
          date: today,
          kind: 'expense',
          channel: 'Bank',
          category: 'Cloud, AI API & Hosting',
          description: 'Monthly cloud infrastructure, database & Gemini AI API usage',
          amountInr: 28500,
          referenceNo: 'RP-EXP-001',
          recordedBy: 'System Seed',
          recordedAt: new Date().toISOString(),
        },
      ],
    };
  }
  return db.raiPlusPlatformFinance;
}

function computeSchoolTreasurySnapshot(schoolId: string) {
  const db = getDb();
  const store = ensureSchoolTreasury(schoolId);
  const today = new Date().toISOString().slice(0, 10);

  let cashIn = 0;
  let cashOut = 0;
  let bankIn = 0;
  let bankOut = 0;
  let todayCashIn = 0;
  let todayBankIn = 0;
  let todayOut = 0;

  // 1. Live Student Fee Receipts (db.feeReceipts)
  const receipts = (db.feeReceipts || []).filter((r) => r.schoolId === schoolId);
  for (const r of receipts) {
    const amt = Number(r.amountInr) || 0;
    if (amt <= 0) continue;
    const rDate = (r.paidDate || '').slice(0, 10);
    if (isCashMode(r.paymentMode)) {
      cashIn += amt;
      if (rDate === today) todayCashIn += amt;
    } else {
      bankIn += amt;
      if (rDate === today) todayBankIn += amt;
    }
  }

  // 2. Live Accounting Ledger Entries (db.accountingEntries)
  const accEntries = (db.accountingEntries || []).filter((e) => e.schoolId === schoolId);
  for (const e of accEntries) {
    const amt = Number(e.amountInr) || 0;
    if (amt <= 0) continue;
    const cash = isCashMode(e.paymentMode);
    if (e.direction === 'Income') {
      if (cash) cashIn += amt;
      else bankIn += amt;
    } else {
      if (cash) cashOut += amt;
      else bankOut += amt;
      if (e.date === today) todayOut += amt;
    }
  }

  // 3. Direct Treasury Vouchers & Cash <-> Bank Contra Transfers
  for (const tx of store.transactions) {
    const amt = Number(tx.amountInr) || 0;
    if (amt <= 0) continue;
    if (tx.kind === 'income') {
      if (tx.channel === 'Cash') {
        cashIn += amt;
        if (tx.date === today) todayCashIn += amt;
      } else {
        bankIn += amt;
        if (tx.date === today) todayBankIn += amt;
      }
    } else if (tx.kind === 'expense') {
      if (tx.channel === 'Cash') cashOut += amt;
      else bankOut += amt;
      if (tx.date === today) todayOut += amt;
    } else if (tx.kind === 'cash_to_bank') {
      cashOut += amt;
      bankIn += amt;
    } else if (tx.kind === 'bank_to_cash') {
      bankOut += amt;
      cashIn += amt;
    }
  }

  const cashInHandInr = Math.round(store.openingCashInr + cashIn - cashOut);
  const bankAccountBalanceInr = Math.round(store.openingBankInr + bankIn - bankOut);
  const totalAmountInHandInr = cashInHandInr + bankAccountBalanceInr;

  return {
    scope: 'school',
    schoolId,
    openingCashInr: store.openingCashInr,
    openingBankInr: store.openingBankInr,
    cashInflowInr: Math.round(cashIn),
    cashOutflowInr: Math.round(cashOut),
    bankInflowInr: Math.round(bankIn),
    bankOutflowInr: Math.round(bankOut),
    cashInHandInr,
    bankAccountBalanceInr,
    totalAmountInHandInr,
    todayCashInInr: Math.round(todayCashIn),
    todayBankInInr: Math.round(todayBankIn),
    todayOutflowInr: Math.round(todayOut),
    feeReceiptsCount: receipts.length,
    accountingEntriesCount: accEntries.length,
    transactions: store.transactions,
    syncedAt: new Date().toISOString(),
  };
}

function computeRaiPlusPlatformSnapshot() {
  const db = getDb();
  const store = ensureRaiPlusFinance();
  const today = new Date().toISOString().slice(0, 10);

  // Live SaaS subscription payments collected from onboarded schools (bank inflow)
  const schoolSubscriptionsInr = db.schools.reduce(
    (sum, s) => sum + (s.paymentStatus === 'Paid' ? Number(s.paidAmountInr) || 0 : 0),
    0,
  );
  const pendingSubscriptionsInr = db.schools.reduce(
    (sum, s) => sum + (s.paymentStatus !== 'Paid' ? Number(s.paidAmountInr) || 0 : 0),
    0,
  );

  let cashIn = 0;
  let cashOut = 0;
  let bankIn = schoolSubscriptionsInr;
  let bankOut = 0;
  let totalIncome = schoolSubscriptionsInr;
  let totalExpense = 0;
  let todayCashIn = 0;
  let todayBankIn = 0;
  let todayOut = 0;

  for (const tx of store.transactions) {
    const amt = Number(tx.amountInr) || 0;
    if (amt <= 0) continue;
    if (tx.kind === 'income') {
      totalIncome += amt;
      if (tx.channel === 'Cash') {
        cashIn += amt;
        if (tx.date === today) todayCashIn += amt;
      } else {
        bankIn += amt;
        if (tx.date === today) todayBankIn += amt;
      }
    } else if (tx.kind === 'expense') {
      totalExpense += amt;
      if (tx.channel === 'Cash') cashOut += amt;
      else bankOut += amt;
      if (tx.date === today) todayOut += amt;
    } else if (tx.kind === 'cash_to_bank') {
      cashOut += amt;
      bankIn += amt;
    } else if (tx.kind === 'bank_to_cash') {
      bankOut += amt;
      cashIn += amt;
    }
  }

  const cashInHandInr = Math.round(store.openingCashInr + cashIn - cashOut);
  const bankAccountBalanceInr = Math.round(store.openingBankInr + bankIn - bankOut);
  const totalAmountInHandInr = cashInHandInr + bankAccountBalanceInr;

  return {
    scope: 'raiplus_platform',
    openingCashInr: store.openingCashInr,
    openingBankInr: store.openingBankInr,
    schoolSubscriptionsInr: Math.round(schoolSubscriptionsInr),
    pendingSubscriptionsInr: Math.round(pendingSubscriptionsInr),
    totalIncomeInr: Math.round(totalIncome),
    totalExpenseInr: Math.round(totalExpense),
    netSurplusInr: Math.round(totalIncome - totalExpense),
    cashInHandInr,
    bankAccountBalanceInr,
    totalAmountInHandInr,
    todayCashInInr: Math.round(todayCashIn),
    todayBankInInr: Math.round(todayBankIn),
    todayOutflowInr: Math.round(todayOut),
    transactions: store.transactions,
    syncedAt: new Date().toISOString(),
  };
}

export function registerTreasuryAndPlatformFinanceRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;
  const SCHOOL_FINANCE_ROLES: UserRole[] = ['super_admin', 'school_admin', 'principal', 'accountant'];

  // 1. Per-School Real-Time Treasury (Cash in Hand + Bank Account Balance)
  app.get(
    '/api/finance/treasury',
    requireAuth,
    requireRoles(SCHOOL_FINANCE_ROLES),
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId!;
      res.json(computeSchoolTreasurySnapshot(schoolId));
    },
  );

  app.post(
    '/api/finance/treasury/opening',
    requireAuth,
    requireRoles(SCHOOL_FINANCE_ROLES),
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId!;
      const { openingCashInr, openingBankInr } = req.body as {
        openingCashInr?: number;
        openingBankInr?: number;
      };
      const cash = Number(openingCashInr);
      const bank = Number(openingBankInr);
      if (!Number.isFinite(cash) || !Number.isFinite(bank) || cash < 0 || bank < 0) {
        res.status(400).json({ error: 'Opening cash and bank balances must be non-negative numbers.' });
        return;
      }
      const store = ensureSchoolTreasury(schoolId);
      store.openingCashInr = Math.round(cash);
      store.openingBankInr = Math.round(bank);
      store.openingUpdatedBy = req.user!.name;
      store.openingUpdatedAt = new Date().toISOString();
      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: 'UPDATED_SCHOOL_OPENING_TREASURY',
        entityType: 'SchoolTreasury',
        entityId: schoolId,
        detail: `Set opening Cash ₹${store.openingCashInr} and Bank ₹${store.openingBankInr}.`,
      });
      saveDb();
      res.json(computeSchoolTreasurySnapshot(schoolId));
    },
  );

  app.post(
    '/api/finance/treasury/transaction',
    requireAuth,
    requireRoles(SCHOOL_FINANCE_ROLES),
    (req: AuthedRequest, res: Response) => {
      const schoolId = req.activeSchoolId!;
      const body = req.body as Partial<TreasuryTransactionRecord>;
      const kind = body.kind as TreasuryTxKind;
      const amount = Number(body.amountInr);
      if (!['income', 'expense', 'cash_to_bank', 'bank_to_cash'].includes(kind)) {
        res.status(400).json({ error: 'Valid transaction kind is required.' });
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: 'Amount must be greater than 0.' });
        return;
      }
      const channel: TreasuryChannel = body.channel === 'Cash' ? 'Cash' : 'Bank';
      const store = ensureSchoolTreasury(schoolId);
      const tx: TreasuryTransactionRecord = {
        id: `trs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        date:
          typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
            ? body.date
            : new Date().toISOString().slice(0, 10),
        kind,
        channel,
        category: String(body.category || (kind.includes('to_') ? 'Contra Transfer' : 'General')).trim().slice(0, 80),
        description: String(body.description || '').trim().slice(0, 240) || `${kind} entry`,
        amountInr: Math.round(amount),
        referenceNo: body.referenceNo ? String(body.referenceNo).trim().slice(0, 40) : undefined,
        recordedBy: req.user!.name,
        recordedAt: new Date().toISOString(),
      };
      store.transactions.unshift(tx);
      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: 'RECORDED_SCHOOL_TREASURY_TX',
        entityType: 'TreasuryTransaction',
        entityId: tx.id,
        detail: `${tx.kind} (${tx.channel}) ₹${tx.amountInr} — ${tx.category}: ${tx.description}`,
      });
      saveDb();
      res.status(201).json(computeSchoolTreasurySnapshot(schoolId));
    },
  );

  // 2. Rai Plus Platform Company Finance (Super Admin Only — Isolated from Individual Schools)
  app.get(
    '/api/finance/raiplus-platform',
    requireAuth,
    requireRoles(['super_admin']),
    (_req: AuthedRequest, res: Response) => {
      res.json(computeRaiPlusPlatformSnapshot());
    },
  );

  app.post(
    '/api/finance/raiplus-platform/opening',
    requireAuth,
    requireRoles(['super_admin']),
    (req: AuthedRequest, res: Response) => {
      const { openingCashInr, openingBankInr } = req.body as {
        openingCashInr?: number;
        openingBankInr?: number;
      };
      const cash = Number(openingCashInr);
      const bank = Number(openingBankInr);
      if (!Number.isFinite(cash) || !Number.isFinite(bank) || cash < 0 || bank < 0) {
        res.status(400).json({ error: 'Opening cash and bank balances must be non-negative numbers.' });
        return;
      }
      const store = ensureRaiPlusFinance();
      store.openingCashInr = Math.round(cash);
      store.openingBankInr = Math.round(bank);
      store.openingUpdatedBy = req.user!.name;
      store.openingUpdatedAt = new Date().toISOString();
      appendAuditLog({
        schoolId: null,
        actor: req.user!,
        action: 'UPDATED_RAIPLUS_OPENING_TREASURY',
        entityType: 'RaiPlusPlatformFinance',
        entityId: 'raiplus-platform',
        detail: `Set Rai Plus opening Cash ₹${store.openingCashInr} and Bank ₹${store.openingBankInr}.`,
      });
      saveDb();
      res.json(computeRaiPlusPlatformSnapshot());
    },
  );

  app.post(
    '/api/finance/raiplus-platform/transaction',
    requireAuth,
    requireRoles(['super_admin']),
    (req: AuthedRequest, res: Response) => {
      const body = req.body as Partial<TreasuryTransactionRecord>;
      const kind = body.kind as TreasuryTxKind;
      const amount = Number(body.amountInr);
      if (!['income', 'expense', 'cash_to_bank', 'bank_to_cash'].includes(kind)) {
        res.status(400).json({ error: 'Valid transaction kind is required.' });
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        res.status(400).json({ error: 'Amount must be greater than 0.' });
        return;
      }
      const channel: TreasuryChannel = body.channel === 'Cash' ? 'Cash' : 'Bank';
      const store = ensureRaiPlusFinance();
      const tx: TreasuryTransactionRecord = {
        id: `rp-tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        date:
          typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
            ? body.date
            : new Date().toISOString().slice(0, 10),
        kind,
        channel,
        category: String(body.category || (kind.includes('to_') ? 'Contra Transfer' : 'Platform Operations')).trim().slice(0, 80),
        description: String(body.description || '').trim().slice(0, 240) || `${kind} entry`,
        amountInr: Math.round(amount),
        referenceNo: body.referenceNo ? String(body.referenceNo).trim().slice(0, 40) : undefined,
        recordedBy: req.user!.name,
        recordedAt: new Date().toISOString(),
      };
      store.transactions.unshift(tx);
      appendAuditLog({
        schoolId: null,
        actor: req.user!,
        action: 'RECORDED_RAIPLUS_PLATFORM_TX',
        entityType: 'RaiPlusPlatformFinance',
        entityId: tx.id,
        detail: `Rai Plus ${tx.kind} (${tx.channel}) ₹${tx.amountInr} — ${tx.category}: ${tx.description}`,
      });
      saveDb();
      res.status(201).json(computeRaiPlusPlatformSnapshot());
    },
  );
}
