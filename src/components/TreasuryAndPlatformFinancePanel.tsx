import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  Landmark,
  PlusCircle,
  RefreshCw,
  Save,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { pushToast } from './ToastProvider';

type TreasuryTxKind = 'income' | 'expense' | 'cash_to_bank' | 'bank_to_cash';

interface TreasuryTx {
  id: string;
  date: string;
  kind: TreasuryTxKind;
  channel: 'Cash' | 'Bank';
  category: string;
  description: string;
  amountInr: number;
  referenceNo?: string;
  recordedBy: string;
  recordedAt: string;
}

export interface TreasurySnapshot {
  scope: 'school' | 'raiplus_platform';
  openingCashInr: number;
  openingBankInr: number;
  cashInHandInr: number;
  bankAccountBalanceInr: number;
  totalAmountInHandInr: number;
  todayCashInInr: number;
  todayBankInInr: number;
  todayOutflowInr: number;
  cashInflowInr?: number;
  cashOutflowInr?: number;
  bankInflowInr?: number;
  bankOutflowInr?: number;
  feeReceiptsCount?: number;
  accountingEntriesCount?: number;
  schoolSubscriptionsInr?: number;
  pendingSubscriptionsInr?: number;
  totalIncomeInr?: number;
  totalExpenseInr?: number;
  netSurplusInr?: number;
  transactions: TreasuryTx[];
  syncedAt: string;
}

const INR = new Intl.NumberFormat('en-IN');
const fmtInr = (n: number) => `₹${INR.format(Math.round(n || 0))}`;

const SCHOOL_CATEGORIES = [
  'Miscellaneous Fee / Fine',
  'Campus Maintenance & Repairs',
  'Transport Fuel & Maintenance',
  'Stationery & Lab Supplies',
  'Staff Advance / Imprest',
  'Utility & Electricity Bills',
  'Cash to Bank Deposit',
  'Bank to Cash Withdrawal',
];

const RAIPLUS_CATEGORIES = [
  'School SaaS Subscription',
  'DMIT & Career Counselling Revenue',
  'Study IQ / Student Hub B2C',
  'School Onboarding & Training',
  'Cloud, Server & Gemini AI API',
  'Engineering & Team Salaries',
  'Sales, Marketing & Field Travel',
  'Office, Legal & GST Compliance',
  'Cash to Bank Deposit',
  'Bank to Cash Withdrawal',
];

/** Always-visible Real-Time Total Amount in Hand (Cash + Bank) Strip for School Finance */
export const LiveAmountInHandStrip: React.FC<{
  token: string;
  schoolName: string;
  refreshTrigger: number;
  isSuperAdmin: boolean;
  onOpenTreasury: () => void;
  onOpenRaiPlusFinance: () => void;
}> = ({
  token,
  schoolName,
  refreshTrigger,
  isSuperAdmin,
  onOpenTreasury,
  onOpenRaiPlusFinance,
}) => {
  const [snap, setSnap] = useState<TreasurySnapshot | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiRequest<TreasurySnapshot>('/api/finance/treasury', {}, token);
      setSnap(res);
    } catch {
      // Ignore if role lacks access
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load, refreshTrigger]);

  if (!snap) return null;

  return (
    <div className="rounded-2xl border border-[#E6DAC3] bg-gradient-to-r from-[#0D1E33] via-[#142B46] to-[#1E3A5F] p-4 text-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#D6B66D]">
              {schoolName} · Real-Time Total Amount in Hand (Cash + Bank)
            </div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-white mt-0.5">
              {fmtInr(snap.totalAmountInHandInr)}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5">
              <div className="text-[10px] text-[#E6DAC3]/80 flex items-center gap-1">
                <Wallet className="h-3 w-3 text-[#D6B66D]" />
                Cash in Hand
              </div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-white">
                {fmtInr(snap.cashInHandInr)}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5">
              <div className="text-[10px] text-[#E6DAC3]/80 flex items-center gap-1">
                <Landmark className="h-3 w-3 text-[#4ADE80]" />
                Bank Account Balance
              </div>
              <div className="font-mono tabular-nums text-sm font-extrabold text-emerald-300">
                {fmtInr(snap.bankAccountBalanceInr)}
              </div>
            </div>
            <div className="hidden md:block rounded-xl bg-white/5 border border-white/10 px-3 py-1.5">
              <div className="text-[10px] text-[#E6DAC3]/80">Today&apos;s Flow</div>
              <div className="font-mono tabular-nums text-[11px] font-bold">
                <span className="text-emerald-300">
                  +{fmtInr(snap.todayCashInInr + snap.todayBankInInr)}
                </span>{' '}
                · <span className="text-rose-300">-{fmtInr(snap.todayOutflowInr)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenTreasury}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] px-3.5 py-2 text-xs font-extrabold text-[#0D1E33] hover:bg-[#C29E4F] cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Manage Cash &amp; Bank
          </button>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={onOpenRaiPlusFinance}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6B66D]/50 bg-white/10 px-3.5 py-2 text-xs font-bold text-[#D6B66D] hover:bg-white/20 cursor-pointer"
            >
              <Building2 className="h-3.5 w-3.5" />
              Rai Plus Income &amp; Expense
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/** Full Real-Time Treasury & Income/Expense Manager (Supports both School Treasury & Rai Plus Platform Finance) */
export const TreasuryAndPlatformFinancePanel: React.FC<{
  token: string;
  scope: 'school' | 'raiplus_platform';
  title: string;
  subtitle: string;
  onUpdated?: () => Promise<void> | void;
}> = ({ token, scope, title, subtitle, onUpdated }) => {
  const baseUrl = scope === 'school' ? '/api/finance/treasury' : '/api/finance/raiplus-platform';
  const categories = scope === 'school' ? SCHOOL_CATEGORIES : RAIPLUS_CATEGORIES;

  const [snap, setSnap] = useState<TreasurySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [openingCash, setOpeningCash] = useState(0);
  const [openingBank, setOpeningBank] = useState(0);
  const [savingOpening, setSavingOpening] = useState(false);

  const [txKind, setTxKind] = useState<TreasuryTxKind>('income');
  const [txChannel, setTxChannel] = useState<'Cash' | 'Bank'>('Bank');
  const [txCategory, setTxCategory] = useState(categories[0]);
  const [txAmount, setTxAmount] = useState('');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [txDesc, setTxDesc] = useState('');
  const [txRef, setTxRef] = useState('');
  const [savingTx, setSavingTx] = useState(false);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<TreasurySnapshot>(baseUrl, {}, token);
      setSnap(res);
      setOpeningCash(res.openingCashInr);
      setOpeningBank(res.openingBankInr);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load treasury data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [baseUrl, token]);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const handleSaveOpening = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOpening(true);
    try {
      const res = await apiRequest<TreasurySnapshot>(
        `${baseUrl}/opening`,
        {
          method: 'POST',
          body: JSON.stringify({ openingCashInr: openingCash, openingBankInr: openingBank }),
        },
        token,
      );
      setSnap(res);
      pushToast('Opening Cash & Bank balances updated in real time.', 'success');
      if (onUpdated) await onUpdated();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not update opening balances.', 'error');
    } finally {
      setSavingOpening(false);
    }
  };

  const handleRecordTx = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(txAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      pushToast('Enter a valid amount greater than ₹0.', 'error');
      return;
    }
    setSavingTx(true);
    try {
      const res = await apiRequest<TreasurySnapshot>(
        `${baseUrl}/transaction`,
        {
          method: 'POST',
          body: JSON.stringify({
            date: txDate,
            kind: txKind,
            channel: txKind === 'cash_to_bank' ? 'Cash' : txKind === 'bank_to_cash' ? 'Bank' : txChannel,
            category: txCategory,
            description: txDesc.trim() || txCategory,
            amountInr: amt,
            referenceNo: txRef.trim() || undefined,
          }),
        },
        token,
      );
      setSnap(res);
      setTxAmount('');
      setTxDesc('');
      setTxRef('');
      pushToast('Transaction recorded — Cash & Bank balances recalculated live.', 'success');
      if (onUpdated) await onUpdated();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to record transaction.', 'error');
    } finally {
      setSavingTx(false);
    }
  };

  if (loading || !snap) {
    return (
      <div className="rounded-2xl border border-[#E6DAC3] bg-white p-8 text-center text-xs text-slate-500">
        Loading Real-Time Treasury &amp; Balance Ledger...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Live Balance KPI Cards */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#142B46]">{title}</h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadSnapshot()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DAC3] bg-[#FAF5EC] px-3 py-1.5 text-xs font-bold text-[#142B46] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Live
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#142B46] p-4 text-white">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#D6B66D]">
              Total Amount in Hand (Cash + Bank)
            </div>
            <div className="font-display text-2xl font-extrabold font-mono tabular-nums mt-1">
              {fmtInr(snap.totalAmountInHandInr)}
            </div>
            <div className="text-[11px] text-[#E6DAC3]/80 mt-0.5">Real-time combined liquidity</div>
          </div>

          <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF8F4] p-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Wallet className="h-3.5 w-3.5 text-[#8A6820]" />
              Cash in Hand
            </div>
            <div className="font-display text-2xl font-extrabold font-mono tabular-nums text-[#142B46] mt-1">
              {fmtInr(snap.cashInHandInr)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Opening: {fmtInr(snap.openingCashInr)}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
              <Landmark className="h-3.5 w-3.5 text-[#2F7A57]" />
              Bank Account Balance
            </div>
            <div className="font-display text-2xl font-extrabold font-mono tabular-nums text-[#1E5C3E] mt-1">
              {fmtInr(snap.bankAccountBalanceInr)}
            </div>
            <div className="text-[11px] text-emerald-700 mt-0.5">
              Opening: {fmtInr(snap.openingBankInr)}
            </div>
          </div>

          {scope === 'raiplus_platform' ? (
            <div className="rounded-xl border border-[#E6DAC3] bg-white p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Rai Plus Net Surplus (Income − Expense)
              </div>
              <div className="font-display text-2xl font-extrabold font-mono tabular-nums text-[#142B46] mt-1">
                {fmtInr(snap.netSurplusInr || 0)}
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                In: <strong className="text-emerald-700">{fmtInr(snap.totalIncomeInr || 0)}</strong> ·
                Out: <strong className="text-rose-700">{fmtInr(snap.totalExpenseInr || 0)}</strong>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E6DAC3] bg-white p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Auto-Synced ERP Sources
              </div>
              <div className="font-display text-lg font-extrabold text-[#142B46] mt-1">
                {snap.feeReceiptsCount || 0} Fee Receipts
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                + {snap.accountingEntriesCount || 0} Accounting Ledger Entries
              </div>
            </div>
          )}
        </div>

        {/* Opening Balance Quick Config */}
        <form
          onSubmit={handleSaveOpening}
          className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E6DAC3] bg-[#FAF5EC] p-3 text-xs"
        >
          <label className="flex flex-col gap-1">
            <span className="font-bold text-[#142B46]">Opening Cash Balance (₹)</span>
            <input
              type="number"
              min={0}
              value={openingCash}
              onChange={(e) => setOpeningCash(Number(e.target.value) || 0)}
              className="w-40 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-[#142B46]">Opening Bank Balance (₹)</span>
            <input
              type="number"
              min={0}
              value={openingBank}
              onChange={(e) => setOpeningBank(Number(e.target.value) || 0)}
              className="w-40 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
            />
          </label>
          <button
            type="submit"
            disabled={savingOpening}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3.5 py-2 text-xs font-bold text-[#D6B66D] hover:bg-[#1E3A5F] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {savingOpening ? 'Saving...' : 'Update Opening Balances'}
          </button>
          {scope === 'raiplus_platform' && (
            <span className="text-[11px] font-semibold text-[#2F7A57] ml-auto">
              Live School SaaS Subscriptions Collected: <strong>{fmtInr(snap.schoolSubscriptionsInr || 0)}</strong>
            </span>
          )}
        </form>
      </div>

      {/* Record Income, Expense or Cash <-> Bank Contra Transfer */}
      <form
        onSubmit={handleRecordTx}
        className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3 text-xs"
      >
        <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
          <PlusCircle className="h-4 w-4 text-[#2F7A57]" />
          Record Real-Time Income, Expense or Cash ↔ Bank Transfer
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-bold text-slate-600">Transaction Type</span>
            <select
              value={txKind}
              onChange={(e) => setTxKind(e.target.value as TreasuryTxKind)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold text-[#142B46]"
            >
              <option value="income">+ Income</option>
              <option value="expense">− Expense</option>
              <option value="cash_to_bank">Cash → Bank Deposit</option>
              <option value="bank_to_cash">Bank → Cash Withdrawal</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-slate-600">Account / Mode</span>
            <select
              disabled={txKind === 'cash_to_bank' || txKind === 'bank_to_cash'}
              value={txChannel}
              onChange={(e) => setTxChannel(e.target.value as 'Cash' | 'Bank')}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold disabled:opacity-50"
            >
              <option value="Bank">Bank / UPI / Online</option>
              <option value="Cash">Cash in Hand</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-slate-600">Category</span>
            <select
              value={txCategory}
              onChange={(e) => setTxCategory(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-slate-600">Amount (₹)</span>
            <input
              type="number"
              min={1}
              required
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              placeholder="e.g. 25000"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono font-bold"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-slate-600">Date</span>
            <input
              type="date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-bold text-slate-600">Ref / Voucher No.</span>
            <input
              type="text"
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              placeholder="Optional"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={txDesc}
            onChange={(e) => setTxDesc(e.target.value)}
            placeholder="Description / narration (e.g. Daily cash fee collection deposited into HDFC school account)..."
            className="flex-1 min-w-[240px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={savingTx}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F7A57] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E5C3E] cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            {savingTx ? 'Posting...' : 'Post Live Entry'}
          </button>
        </div>
      </form>

      {/* Real-Time Treasury & Income/Expense Ledger */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-white p-5 space-y-3">
        <h3 className="font-display text-sm font-extrabold text-[#142B46]">
          Real-Time Treasury &amp; Voucher Ledger ({snap.transactions.length})
        </h3>
        {snap.transactions.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No manual treasury vouchers or cash-bank transfers posted yet. Live student fee receipts &amp; accounting entries are already reflected in the balances above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#FAF5EC] border-b border-[#E6DAC3] text-[#142B46]">
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-2 py-2 text-left">Type</th>
                  <th className="px-2 py-2 text-left">Channel</th>
                  <th className="px-2 py-2 text-left">Category &amp; Narration</th>
                  <th className="px-2 py-2 text-right">Amount</th>
                  <th className="px-2 py-2 text-left">Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {snap.transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-slate-100">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-500">{tx.date}</td>
                    <td className="px-2 py-2 font-bold">
                      {tx.kind === 'income' ? (
                        <span className="inline-flex items-center gap-1 text-[#2F7A57]">
                          <TrendingUp className="h-3 w-3" /> Income
                        </span>
                      ) : tx.kind === 'expense' ? (
                        <span className="inline-flex items-center gap-1 text-rose-700">
                          <TrendingDown className="h-3 w-3" /> Expense
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#8A6820]">
                          <ArrowLeftRight className="h-3 w-3" />{' '}
                          {tx.kind === 'cash_to_bank' ? 'Cash → Bank' : 'Bank → Cash'}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 font-semibold">{tx.channel}</td>
                    <td className="px-2 py-2">
                      <div className="font-bold text-[#142B46]">{tx.category}</div>
                      <div className="text-[11px] text-slate-500">
                        {tx.description}
                        {tx.referenceNo ? ` · Ref: ${tx.referenceNo}` : ''}
                      </div>
                    </td>
                    <td
                      className={`px-2 py-2 text-right font-mono font-extrabold ${
                        tx.kind === 'income'
                          ? 'text-[#2F7A57]'
                          : tx.kind === 'expense'
                            ? 'text-rose-700'
                            : 'text-[#142B46]'
                      }`}
                    >
                      {tx.kind === 'income' ? '+' : tx.kind === 'expense' ? '−' : ''}
                      {fmtInr(tx.amountInr)}
                    </td>
                    <td className="px-2 py-2 text-slate-600">{tx.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
