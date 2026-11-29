import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  KeyRound,
  Lock,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Upload,
  Webhook,
  X,
} from 'lucide-react';
import type {
  ClientSafeMerchantPaymentConfig,
  PaymentAuditLogEntry,
  PaymentGatewayProvider,
  PaymentMerchantScope,
  PaymentOrderRecord,
  PaymentRailMode,
  PaymentRefundRecord,
  PaymentWebhookEventRecord,
} from '../../types/paymentConfig';
import {
  SUPPORTED_GATEWAY_PROVIDERS,
  buildUpiPaymentUri,
  generateDeterministicQrSvgDataUrl,
} from '../../utils/paymentEngine';
import { apiRequest } from '../../utils/api';
import { RaiPlusPaymentCard } from '../payments/RaiPlusPaymentCard';

interface PaymentConfigModuleProps {
  token: string;
  userRole: string;
  activeSchoolId: string;
  activeSchoolName: string;
  onRefresh?: () => Promise<void>;
}

interface PaymentOverviewResponse {
  config: ClientSafeMerchantPaymentConfig;
  orders: PaymentOrderRecord[];
  webhookEvents: PaymentWebhookEventRecord[];
  refunds: PaymentRefundRecord[];
  auditLogs: PaymentAuditLogEntry[];
  allSchoolSummaries: Array<{
    schoolId: string | null;
    merchantDisplayName: string;
    upiId: string;
    gatewayProvider: PaymentGatewayProvider;
    active: boolean;
  }>;
  summary: {
    confirmedTotalInr: number;
    pendingManualCount: number;
    awaitingWebhookCount: number;
    refundedTotalInr: number;
  };
}

export const PaymentConfigModule: React.FC<PaymentConfigModuleProps> = ({
  token,
  userRole,
  activeSchoolId,
  activeSchoolName,
  onRefresh,
}) => {
  const isSuperAdmin = userRole === 'super_admin';
  const [scope, setScope] = useState<PaymentMerchantScope>(isSuperAdmin ? 'platform' : 'school');
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(activeSchoolId);

  const [data, setData] = useState<PaymentOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<'setup' | 'checkout' | 'reconcile' | 'audit'>('setup');

  // Config form state (write-only secret inputs always stay blank after save!)
  const [merchantLegalName, setMerchantLegalName] = useState('');
  const [merchantDisplayName, setMerchantDisplayName] = useState('');
  const [settlementLabel, setSettlementLabel] = useState('');
  const [gstin, setGstin] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [upiId, setUpiId] = useState('');
  const [upiPayeeName, setUpiPayeeName] = useState('');
  const [staticQrDataUrl, setStaticQrDataUrl] = useState<string>('');
  const [enabledRails, setEnabledRails] = useState({
    staticUpiQr: true,
    dynamicUpiQr: true,
    upiIntent: true,
    paymentGateway: false,
  });
  const [bankName, setBankName] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [newBankAccount, setNewBankAccount] = useState('');
  const [gatewayProvider, setGatewayProvider] = useState<PaymentGatewayProvider>('none');
  const [gatewayMode, setGatewayMode] = useState<'test' | 'live'>('test');
  const [gatewayMerchantId, setGatewayMerchantId] = useState('');
  const [gatewayKeyId, setGatewayKeyId] = useState('');
  const [newGatewayKeySecret, setNewGatewayKeySecret] = useState('');
  const [newWebhookSecret, setNewWebhookSecret] = useState('');
  const [manualFallbackEnabled, setManualFallbackEnabled] = useState(true);
  const [autoReceipt, setAutoReceipt] = useState(true);

  // Live Checkout / Order creation tester
  const [testAmount, setTestAmount] = useState(1500);
  const [testPurpose, setTestPurpose] = useState(
    scope === 'platform' ? 'Rai Plus StudyIQ Pro Plan' : 'Quarterly School Tuition Fee',
  );
  const [testRail, setTestRail] = useState<PaymentRailMode>('dynamic_upi_qr');
  const [testIdemKey, setTestIdemKey] = useState('');
  const [activeOrder, setActiveOrder] = useState<{
    order: PaymentOrderRecord;
    qrSvg?: string;
    duplicatePrevented?: boolean;
  } | null>(null);
  const [utrInput, setUtrInput] = useState('');
  const [utrNote, setUtrNote] = useState('');

  // Reconciliation & Refund inline states
  const [bankRefMap, setBankRefMap] = useState<Record<string, string>>({});
  const [rejectReasonMap, setRejectReasonMap] = useState<Record<string, string>>({});
  const [durationDaysMap, setDurationDaysMap] = useState<Record<string, number>>({});
  const [cooStatusFilter, setCooStatusFilter] = useState<
    'all' | 'pending' | 'verified' | 'mismatch' | 'duplicate' | 'refund'
  >('all');
  const [previewScreenshotUrl, setPreviewScreenshotUrl] = useState<string | null>(null);
  const [refundOrderId, setRefundOrderId] = useState<string | null>(null);
  const [refundAmount, setRefundAmount] = useState<number>(0);
  const [refundReason, setRefundReason] = useState('');

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs =
        scope === 'platform'
          ? 'scope=platform'
          : `scope=school&schoolId=${encodeURIComponent(selectedSchoolId || activeSchoolId)}`;
      const res = await apiRequest<PaymentOverviewResponse>(
        `/api/payments/config?${qs}`,
        {},
        token || undefined,
      );
      setData(res);
      const c = res.config;
      setMerchantLegalName(c.merchantLegalName);
      setMerchantDisplayName(c.merchantDisplayName);
      setSettlementLabel(c.settlementAccountLabel);
      setGstin(c.gstin || '');
      setSupportEmail(c.supportEmail);
      setSupportPhone(c.supportPhone);
      setUpiId(c.upiId);
      setUpiPayeeName(c.upiPayeeName);
      setStaticQrDataUrl(c.staticQrImageDataUrl || '');
      setEnabledRails(c.enabledRails);
      setBankName(c.bankName || '');
      setBankIfsc(c.bankIfsc || '');
      setGatewayProvider(c.gatewayProvider);
      setGatewayMode(c.gatewayMode);
      setGatewayMerchantId(c.gatewayMerchantId || '');
      setGatewayKeyId(c.gatewayKeyId || '');
      setManualFallbackEnabled(c.manualVerificationFallbackEnabled);
      setAutoReceipt(c.autoGenerateReceiptOnConfirm);
      setNewBankAccount('');
      setNewGatewayKeySecret('');
      setNewWebhookSecret('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load payment configuration.');
    } finally {
      setLoading(false);
    }
  }, [scope, selectedSchoolId, activeSchoolId, token]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  useEffect(() => {
    setTestPurpose(
      scope === 'platform' ? 'Rai Plus StudyIQ Pro Plan' : `${activeSchoolName} — Quarterly Fee`,
    );
    setActiveOrder(null);
  }, [scope, activeSchoolName]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((c) => (c === msg ? null : c)), 4500);
  };

  const previewStaticQr = useMemo(() => {
    if (staticQrDataUrl) return staticQrDataUrl;
    if (!upiId.includes('@')) return '';
    return generateDeterministicQrSvgDataUrl(
      buildUpiPaymentUri({ upiId, payeeName: upiPayeeName || merchantDisplayName || 'Merchant' }),
    );
  }, [staticQrDataUrl, upiId, upiPayeeName, merchantDisplayName]);

  function handleStaticQrUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setError('Static QR image must be under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStaticQrDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await apiRequest(
        '/api/payments/config',
        {
          method: 'PATCH',
          body: JSON.stringify({
            scope,
            schoolId: scope === 'school' ? selectedSchoolId || activeSchoolId : null,
            merchantLegalName,
            merchantDisplayName,
            settlementAccountLabel: settlementLabel,
            gstin,
            supportEmail,
            supportPhone,
            upiId,
            upiPayeeName,
            staticQrImageDataUrl: staticQrDataUrl,
            enabledRails,
            bankName,
            bankIfsc,
            bankAccountNumber: newBankAccount.trim() || undefined,
            gatewayProvider,
            gatewayMode,
            gatewayMerchantId,
            gatewayKeyId,
            gatewayKeySecret: newGatewayKeySecret.trim() || undefined,
            gatewayWebhookSecret: newWebhookSecret.trim() || undefined,
            manualVerificationFallbackEnabled: manualFallbackEnabled,
            autoGenerateReceiptOnConfirm: autoReceipt,
          }),
        },
        token || undefined,
      );
      flash('Payment configuration saved! Sensitive secrets encrypted via AES-256-GCM server-side.');
      await loadConfig();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save payment configuration.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreatePaymentOrder(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        order: PaymentOrderRecord;
        dynamicQrSvgDataUrl?: string;
        duplicatePrevented: boolean;
      }>(
        '/api/payments/orders',
        {
          method: 'POST',
          body: JSON.stringify({
            productDomain: scope === 'platform' ? 'study_iq_pro' : 'school_fee',
            schoolId: scope === 'school' ? selectedSchoolId || activeSchoolId : null,
            amountInr: testAmount,
            purposeTitle: testPurpose,
            selectedRail: testRail,
            idempotencyKey: testIdemKey.trim() || undefined,
          }),
        },
        token || undefined,
      );
      setActiveOrder({
        order: res.order,
        qrSvg: res.dynamicQrSvgDataUrl,
        duplicatePrevented: res.duplicatePrevented,
      });
      flash(
        res.duplicatePrevented
          ? `Duplicate prevented! Returned existing order ${res.order.orderRef}.`
          : `Created ${res.order.orderRef} settling directly to ${res.order.merchantLegalName}.`,
      );
      await loadConfig();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create payment order.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitManualUtr(e: React.FormEvent) {
    e.preventDefault();
    if (!activeOrder) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ order: PaymentOrderRecord; message: string }>(
        `/api/payments/orders/${activeOrder.order.id}/manual-utr`,
        {
          method: 'POST',
          body: JSON.stringify({ utrNumber: utrInput, screenshotNote: utrNote }),
        },
        token || undefined,
      );
      setActiveOrder({ ...activeOrder, order: res.order });
      setUtrInput('');
      setUtrNote('');
      flash(res.message);
      await loadConfig();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit manual UTR.');
    } finally {
      setBusy(false);
    }
  }

  async function handleManualReview(
    order: PaymentOrderRecord,
    action: 'Approved' | 'Rejected' | 'FlagDuplicateUtr',
  ) {
    const bankStatementRef = (bankRefMap[order.id] || '').trim();
    const rejectReason = (rejectReasonMap[order.id] || '').trim();
    const durationDays = durationDaysMap[order.id] || order.subscriptionDurationDays || 30;
    if (action === 'Approved' && bankStatementRef.length < 3) {
      setError('Enter the bank statement credit reference before approving.');
      return;
    }
    if (action === 'Rejected' && order.scope === 'platform' && rejectReason.length < 3) {
      setError('Enter a clear rejection reason (mismatch detail) before rejecting.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ order: PaymentOrderRecord }>(
        `/api/payments/orders/${order.id}/manual-review`,
        {
          method: 'POST',
          body: JSON.stringify({
            action,
            decision: action === 'Approved' ? 'Approved' : 'Rejected',
            bankStatementRef: bankStatementRef || (action === 'FlagDuplicateUtr' ? 'FLAGGED-DUP-UTR' : 'REJECTED-MISMATCH'),
            rejectionReason: rejectReason || undefined,
            remarks:
              action === 'Approved'
                ? 'Verified against merchant bank statement by COO'
                : action === 'FlagDuplicateUtr'
                  ? rejectReason || 'Flagged as Duplicate UTR for COO investigation'
                  : rejectReason || 'Credit mismatch in bank statement',
            durationDays,
          }),
        },
        token || undefined,
      );
      flash(
        action === 'Approved'
          ? `Approved & Activated ${res.order.orderRef} (${durationDays}d) — Receipt ${res.order.receiptNo} issued!`
          : action === 'FlagDuplicateUtr'
            ? `Flagged ${res.order.orderRef} as Duplicate UTR for investigation.`
            : `Rejected ${res.order.orderRef} with recorded reason & audit entry.`,
      );
      await loadConfig();
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to review payment.');
    } finally {
      setBusy(false);
    }
  }

  async function handleIssueRefund(e: React.FormEvent) {
    e.preventDefault();
    if (!refundOrderId) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ refund: PaymentRefundRecord }>(
        `/api/payments/orders/${refundOrderId}/refund`,
        {
          method: 'POST',
          body: JSON.stringify({ amountInr: refundAmount, reason: refundReason }),
        },
        token || undefined,
      );
      setRefundOrderId(null);
      setRefundReason('');
      flash(`Refund ${res.refund.refundRef} (₹${res.refund.amountInr}) issued & audited.`);
      await loadConfig();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Refund failed.');
    } finally {
      setBusy(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
        Loading Multi-Tenant Payment Configuration &amp; Settlement Console...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#142B46] via-[#1B3A5E] to-[#10243C] p-6 text-white shadow-md space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6B66D]/20 px-3 py-0.5 text-[11px] font-bold text-[#F3D892]">
              <Lock className="h-3.5 w-3.5" />
              {scope === 'platform'
                ? 'Platform Merchant of Record · The Counsellor (Rai Plus Direct)'
                : `Independent School Direct Settlement · ${data?.config.merchantLegalName || activeSchoolName}`}
            </span>
            <h2 className="font-display text-2xl font-extrabold">
              Multi-Tenant Payment Setup, UPI QR &amp; Reconciliation
            </h2>
            <p className="text-xs text-slate-200 max-w-2xl">
              {scope === 'platform'
                ? 'The Counsellor settles all Rai Plus subscriptions, StudyIQ, Personal Counselling, Student Hub & Brain Games directly — strictly isolated from school fee accounts.'
                : 'Self-service school payment vault. All school fee payments settle directly into your school’s UPI/bank/gateway account with AES-256-GCM secret encryption & audited verification.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isSuperAdmin && (
              <div className="inline-flex items-center rounded-xl bg-white/10 p-1 border border-white/15 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setScope('platform')}
                  className={`rounded-lg px-3 py-1.5 ${scope === 'platform' ? 'bg-[#D6B66D] text-[#142B46]' : 'text-white'}`}
                >
                  The Counsellor (Platform)
                </button>
                <button
                  type="button"
                  onClick={() => setScope('school')}
                  className={`rounded-lg px-3 py-1.5 ${scope === 'school' ? 'bg-[#D6B66D] text-[#142B46]' : 'text-white'}`}
                >
                  School Tenants
                </button>
              </div>
            )}
            {isSuperAdmin && scope === 'school' && data?.allSchoolSummaries && data.allSchoolSummaries.length > 0 && (
              <select
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                className="rounded-lg bg-white text-[#142B46] px-3 py-1.5 text-xs font-bold"
              >
                {data.allSchoolSummaries.map((sc) => (
                  <option key={sc.schoolId || sc.merchantDisplayName} value={sc.schoolId || ''}>
                    {sc.merchantDisplayName} ({sc.upiId})
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => void loadConfig()}
              className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        {data && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <p className="text-[10px] uppercase font-bold text-slate-300">Verified Net Settled</p>
              <p className="text-xl font-extrabold font-mono text-emerald-300">₹{data.summary.confirmedTotalInr}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <p className="text-[10px] uppercase font-bold text-slate-300">Pending Manual Verification</p>
              <p className="text-xl font-extrabold font-mono text-[#F3D892]">{data.summary.pendingManualCount}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <p className="text-[10px] uppercase font-bold text-slate-300">Awaiting Gateway Webhook</p>
              <p className="text-xl font-extrabold font-mono text-sky-200">{data.summary.awaitingWebhookCount}</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <p className="text-[10px] uppercase font-bold text-slate-300">Refunds Processed</p>
              <p className="text-xl font-extrabold font-mono text-rose-200">₹{data.summary.refundedTotalInr}</p>
            </div>
          </div>
        )}
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-700" /> {notice}</span>
          <button type="button" onClick={() => setNotice(null)}><X className="h-4 w-4" /></button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'setup', label: 'UPI, Static QR & Gateway Vault', icon: KeyRound },
          { id: 'checkout', label: 'Dynamic QR / UPI Intent Checkout', icon: QrCode },
          { id: 'reconcile', label: `Reconciliation & Refunds (${data?.orders.length ?? 0})`, icon: FileCheck2 },
          { id: 'audit', label: 'Webhook Logs & Audit Trail', icon: Webhook },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                subTab === t.id ? 'bg-[#142B46] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SELF-SERVICE UPI, STATIC QR & ENCRYPTED GATEWAY SETUP */}
      {subTab === 'setup' && data && (
        <form onSubmit={handleSaveConfig} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            {/* Merchant Identity & UPI */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="font-display text-base font-extrabold text-[#142B46] flex items-center gap-2">
                <Building2 className="h-4 w-4 text-blue-900" />
                Merchant Settlement Identity &amp; Direct UPI ID
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Merchant Legal Name</span>
                  <input
                    type="text"
                    required
                    disabled={scope === 'platform'}
                    value={merchantLegalName}
                    onChange={(e) => setMerchantLegalName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Checkout Display Name</span>
                  <input
                    type="text"
                    required
                    disabled={scope === 'platform'}
                    value={merchantDisplayName}
                    onChange={(e) => setMerchantDisplayName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Direct Settlement UPI ID (VPA) *</span>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g., viratintschool@sbi"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">UPI Payee Name (Shown in GPay/PhonePe)</span>
                  <input
                    type="text"
                    required
                    value={upiPayeeName}
                    onChange={(e) => setUpiPayeeName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Bank Name</span>
                  <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">IFSC Code</span>
                  <input type="text" value={bankIfsc} onChange={(e) => setBankIfsc(e.target.value.toUpperCase())} placeholder="SBIN0001539" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase" />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-bold text-slate-700">
                    Settlement Bank Account Number (Write-Only Encrypted · Stored: {data.config.bankAccountMasked || 'Not set'})
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newBankAccount}
                    onChange={(e) => setNewBankAccount(e.target.value)}
                    placeholder="Leave blank to keep existing encrypted account number"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
              </div>
            </div>

            {/* Enabled Payment Rails & Provider-Agnostic Gateway */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="font-display text-base font-extrabold text-[#142B46] flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-indigo-800" />
                Payment Rails &amp; Provider-Agnostic Gateway Credentials (AES-256-GCM Vault)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {(
                  [
                    { key: 'staticUpiQr', label: 'Static UPI QR' },
                    { key: 'dynamicUpiQr', label: 'Dynamic UPI QR' },
                    { key: 'upiIntent', label: 'UPI Intent App' },
                    { key: 'paymentGateway', label: 'Payment Gateway' },
                  ] as const
                ).map((r) => (
                  <label key={r.key} className="rounded-xl border border-slate-200 p-3 flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enabledRails[r.key]}
                      onChange={(e) => setEnabledRails((prev) => ({ ...prev, [r.key]: e.target.checked }))}
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Gateway Provider</span>
                  <select
                    value={gatewayProvider}
                    onChange={(e) => setGatewayProvider(e.target.value as PaymentGatewayProvider)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    {SUPPORTED_GATEWAY_PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Environment Mode</span>
                  <select
                    value={gatewayMode}
                    onChange={(e) => setGatewayMode(e.target.value as 'test' | 'live')}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    <option value="test">Sandbox / Test Mode</option>
                    <option value="live">Production Live Mode</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Gateway Public Key ID / App ID</span>
                  <input type="text" value={gatewayKeyId} onChange={(e) => setGatewayKeyId(e.target.value)} placeholder="e.g., rzp_live_xxxx" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Gateway Merchant ID</span>
                  <input type="text" value={gatewayMerchantId} onChange={(e) => setGatewayMerchantId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">
                    Gateway Key Secret (Write-Only · {data.config.hasGatewayKeySecret ? `Encrypted ${data.config.gatewayKeySecretMasked}` : 'Not configured'})
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newGatewayKeySecret}
                    onChange={(e) => setNewGatewayKeySecret(e.target.value)}
                    placeholder="Enter new secret to rotate (never displayed back)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">
                    Webhook Signing Secret (HMAC-SHA256 · {data.config.hasWebhookSecret ? `Encrypted ${data.config.webhookSecretMasked}` : 'Not configured'})
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newWebhookSecret}
                    onChange={(e) => setNewWebhookSecret(e.target.value)}
                    placeholder="Enter provider webhook signing secret"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                </label>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                <p className="font-bold text-slate-700">Configured Webhook Receiver Endpoint (Register in your PG Dashboard):</p>
                <code className="block font-mono text-[11px] text-indigo-900 break-all">{data.config.webhookEndpointUrl}</code>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={manualFallbackEnabled} onChange={(e) => setManualFallbackEnabled(e.target.checked)} />
                    Allow Manual UTR Fallback (Audited Approval)
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input type="checkbox" checked={autoReceipt} onChange={(e) => setAutoReceipt(e.target.checked)} />
                    Auto-Generate Receipt on Verification
                  </label>
                </div>
                <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1E3B5C] disabled:opacity-50">
                  <Save className="h-4 w-4" /> {busy ? 'Encrypting & Saving...' : 'Save Payment Configuration'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Official Payment Card / Static QR Upload & Live Preview */}
          <div className="lg:col-span-4 space-y-5">
            {scope === 'platform' ? (
              <RaiPlusPaymentCard
                compact
                upiId={upiId || data.config.upiId}
                businessName={merchantLegalName || data.config.merchantLegalName}
                productName="Rai Plus"
                underlyingPayeeName={data.config.upiUnderlyingPayeeName}
                staticQrUrl={staticQrDataUrl || data.config.staticQrImageDataUrl}
                verificationLines={data.config.verificationNoticeLines}
              />
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-center">
                <h3 className="font-display text-sm font-extrabold text-[#142B46]">Static UPI QR Preview</h3>
                {previewStaticQr ? (
                  <img src={previewStaticQr} alt="Merchant UPI QR" className="w-48 h-48 mx-auto rounded-xl border border-slate-200 object-contain bg-white p-2" />
                ) : (
                  <div className="h-48 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-500">Enter a valid UPI ID to preview QR</div>
                )}
                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-900">{upiPayeeName || merchantDisplayName}</p>
                  <p className="font-mono text-indigo-900">{upiId}</p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 text-center">
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" />
                Upload Official Bank Static QR
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleStaticQrUpload} className="hidden" />
              </label>
              {staticQrDataUrl && (
                <button type="button" onClick={() => setStaticQrDataUrl('')} className="block mx-auto text-[11px] font-semibold text-rose-700 underline">
                  Revert to Auto-Generated UPI QR
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 space-y-2">
              <p className="font-extrabold flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-700" /> Zero-Spoofing Security Policy</p>
              <p>• Gateway secrets are NEVER stored in frontend code or returned by APIs.</p>
              <p>• UTR numbers, screenshots, and browser callbacks NEVER confirm payment automatically.</p>
              <p>• {scope === 'platform' ? 'Platform payments are verified strictly by the COO before portal access or credentials are issued.' : 'Receipts issue strictly after HMAC-SHA256 webhook verification or audited finance approval.'}</p>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: LIVE DYNAMIC QR / UPI INTENT CHECKOUT & MANUAL UTR FALLBACK */}
      {subTab === 'checkout' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreatePaymentOrder} className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="font-display text-base font-extrabold text-[#142B46]">Create Direct-Settlement Payment Order</h3>
            <p className="text-xs text-slate-500">
              Merchant: <strong>{data.config.merchantLegalName}</strong> ({data.config.upiId})
            </p>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-bold text-slate-700">Payment Purpose</span>
                <input type="text" required value={testPurpose} onChange={(e) => setTestPurpose(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-slate-700">Amount (₹ INR)</span>
                <input type="number" required min={1} value={testAmount} onChange={(e) => setTestAmount(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-slate-700">Payment Rail</span>
                <select value={testRail} onChange={(e) => setTestRail(e.target.value as PaymentRailMode)} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                  <option value="dynamic_upi_qr">Dynamic UPI QR (Exact Amount + Order Ref)</option>
                  <option value="upi_intent">UPI Intent Deep Link (Mobile UPI App)</option>
                  <option value="static_upi_qr">Static UPI QR (Manual UTR Fallback)</option>
                  <option value="payment_gateway">Payment Gateway ({data.config.gatewayProvider})</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-bold text-slate-700">Idempotency Key (Optional — Prevents Duplicate Orders)</span>
                <input type="text" value={testIdemKey} onChange={(e) => setTestIdemKey(e.target.value)} placeholder="Auto-derived if blank" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono" />
              </label>
            </div>
            <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#142B46] py-2.5 text-xs font-extrabold text-white hover:bg-[#1E3B5C]">
              Generate Payment Order &amp; Dynamic UPI QR
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            {!activeOrder ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Create an order on the left to test Dynamic UPI QR, UPI Intent deep linking, Duplicate Prevention, and Manual UTR Verification Fallback.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <p className="font-mono text-sm font-extrabold text-[#142B46]">{activeOrder.order.orderRef}</p>
                    <p className="text-xs text-slate-600">
                      ₹{activeOrder.order.amountInr} · Settles to <strong>{activeOrder.order.merchantLegalName}</strong>
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    activeOrder.order.status === 'Confirmed'
                      ? 'bg-emerald-100 text-emerald-900'
                      : activeOrder.order.status === 'Pending Manual Verification'
                        ? 'bg-amber-100 text-amber-950'
                        : 'bg-blue-100 text-blue-900'
                  }`}>
                    {activeOrder.order.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  {activeOrder.qrSvg && (
                    <div className="text-center space-y-1.5">
                      <img src={activeOrder.qrSvg} alt="Dynamic UPI QR" className="w-44 h-44 mx-auto rounded-xl border border-slate-200 p-2 bg-white" />
                      <p className="text-[11px] font-semibold text-slate-600">Scan with GPay, PhonePe, Paytm or BHIM</p>
                    </div>
                  )}
                  <div className="space-y-3 text-xs">
                    {activeOrder.order.upiIntentUri && (
                      <a
                        href={activeOrder.order.upiIntentUri}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-900 px-4 py-2.5 font-bold text-white hover:bg-indigo-800"
                      >
                        <Smartphone className="h-4 w-4" /> Open UPI App (Intent Link)
                      </a>
                    )}
                    <form onSubmit={handleSubmitManualUtr} className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 space-y-2">
                      <p className="font-extrabold text-amber-950">Manual UTR Fallback (Never Auto-Confirms)</p>
                      <input
                        type="text"
                        required
                        value={utrInput}
                        onChange={(e) => setUtrInput(e.target.value)}
                        placeholder="Enter 12-digit Bank UTR / Ref"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                      />
                      <input
                        type="text"
                        value={utrNote}
                        onChange={(e) => setUtrNote(e.target.value)}
                        placeholder="Optional screenshot / bank note"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button type="submit" disabled={busy} className="w-full rounded-lg bg-amber-700 py-1.5 text-xs font-bold text-white hover:bg-amber-800">
                        Submit UTR for Finance Verification
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: COO VERIFICATION DASHBOARD, RECONCILIATION QUEUE & REFUNDS */}
      {subTab === 'reconcile' && data && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#142B46]">
                  {scope === 'platform'
                    ? 'COO Payment Verification Dashboard (The Counsellor — Static UPI QR)'
                    : 'School Fee Reconciliation Queue & Refunds'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Every approval records verifier User ID, timestamp, UTR, Bank Ref &amp; activated subscription validity.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {(
                  [
                    { id: 'all', label: `All (${data.orders.length})` },
                    {
                      id: 'pending',
                      label: `Pending Verification (${data.orders.filter((o) => o.status === 'Pending Manual Verification').length})`,
                    },
                    {
                      id: 'verified',
                      label: `Verified (${data.orders.filter((o) => o.status === 'Confirmed').length})`,
                    },
                    {
                      id: 'mismatch',
                      label: `Mismatch (${data.orders.filter((o) => o.verificationSubStatus === 'Mismatch' || (o.status === 'Rejected' && !o.flaggedForInvestigation)).length})`,
                    },
                    {
                      id: 'duplicate',
                      label: `Duplicate UTR (${data.orders.filter((o) => o.flaggedForInvestigation || o.verificationSubStatus === 'Duplicate UTR Flagged').length})`,
                    },
                    {
                      id: 'refund',
                      label: `Refund Requested (${data.orders.filter((o) => o.verificationSubStatus === 'Refund Requested' || o.status === 'Partially Refunded' || o.status === 'Refunded').length})`,
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCooStatusFilter(f.id)}
                    className={`rounded-lg px-2.5 py-1 font-bold ${
                      cooStatusFilter === f.id
                        ? 'bg-[#142B46] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {data.orders.length === 0 ? (
              <p className="text-xs text-slate-500">No payment orders recorded yet for this merchant tenant.</p>
            ) : (
              <div className="space-y-3">
                {data.orders
                  .filter((ord) => {
                    if (cooStatusFilter === 'pending') return ord.status === 'Pending Manual Verification';
                    if (cooStatusFilter === 'verified') return ord.status === 'Confirmed';
                    if (cooStatusFilter === 'mismatch')
                      return ord.verificationSubStatus === 'Mismatch' || (ord.status === 'Rejected' && !ord.flaggedForInvestigation);
                    if (cooStatusFilter === 'duplicate')
                      return Boolean(ord.flaggedForInvestigation || ord.verificationSubStatus === 'Duplicate UTR Flagged');
                    if (cooStatusFilter === 'refund')
                      return ord.verificationSubStatus === 'Refund Requested' || ord.status === 'Partially Refunded' || ord.status === 'Refunded';
                    return true;
                  })
                  .map((ord) => (
                  <div key={ord.id} className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-extrabold text-[#142B46]">{ord.orderRef}</span>
                        <span className="ml-2 font-bold text-slate-900">₹{ord.amountInr}</span>
                        <span className="ml-2 text-slate-500">· {ord.payerName} · {ord.purposeTitle}</span>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        ord.status === 'Confirmed'
                          ? 'bg-emerald-100 text-emerald-900'
                          : ord.status === 'Pending Manual Verification'
                            ? 'bg-amber-100 text-amber-950'
                            : ord.status === 'Rejected' || ord.status === 'Failed'
                              ? 'bg-rose-100 text-rose-900'
                              : 'bg-blue-100 text-blue-900'
                      }`}>
                        {ord.verificationSubStatus || ord.status} {ord.receiptNo ? `· ${ord.receiptNo}` : ''}
                      </span>
                    </div>

                    {ord.manualClaim && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 bg-slate-50 rounded-lg p-2.5">
                        <div className="space-y-0.5">
                          <p>
                            <strong>Manual UTR:</strong> <span className="font-mono font-bold text-slate-900">{ord.manualClaim.utrNumber}</span> · Submitted by {ord.manualClaim.submittedBy}
                            {ord.manualClaim.bankStatementRef ? ` · Bank Ref: ${ord.manualClaim.bankStatementRef}` : ''}
                          </p>
                          {ord.manualClaim.reviewerName && (
                            <p className="text-[10px] text-slate-500">
                              Verified by: <strong>{ord.manualClaim.reviewerName}</strong> ({ord.manualClaim.reviewerUserId}) at {ord.manualClaim.reviewedAt?.slice(0, 19).replace('T', ' ')}
                              {ord.activatedSubscriptionId ? ` · Activated Sub: ${ord.activatedSubscriptionId}` : ''}
                            </p>
                          )}
                          {ord.rejectionReason && (
                            <p className="text-rose-800 font-bold">Rejection / Flag Reason: {ord.rejectionReason}</p>
                          )}
                          {ord.refundRequestReason && (
                            <p className="text-indigo-900 font-bold">Refund Requested: {ord.refundRequestReason}</p>
                          )}
                        </div>
                        {ord.manualClaim.screenshotDataUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewScreenshotUrl(ord.manualClaim!.screenshotDataUrl!)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-900 hover:bg-indigo-50"
                          >
                            <img src={ord.manualClaim.screenshotDataUrl} alt="UTR Proof" className="h-6 w-6 rounded object-cover" />
                            View Payment Screenshot
                          </button>
                        )}
                      </div>
                    )}

                    {ord.status === 'Pending Manual Verification' && (
                      <div className="space-y-2 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={bankRefMap[ord.id] || ''}
                            onChange={(e) => setBankRefMap((prev) => ({ ...prev, [ord.id]: e.target.value }))}
                            placeholder="Bank Statement Credit Ref (to approve)"
                            className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
                          />
                          <input
                            type="text"
                            value={rejectReasonMap[ord.id] || ''}
                            onChange={(e) => setRejectReasonMap((prev) => ({ ...prev, [ord.id]: e.target.value }))}
                            placeholder="Mismatch / Rejection Reason (to reject)"
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                          {scope === 'platform' && (
                            <input
                              type="number"
                              min={7}
                              max={1825}
                              value={durationDaysMap[ord.id] ?? ord.subscriptionDurationDays ?? 30}
                              onChange={(e) => setDurationDaysMap((prev) => ({ ...prev, [ord.id]: Number(e.target.value) }))}
                              placeholder="Validity Days"
                              title="Subscription Validity Duration (Days)"
                              className="rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
                            />
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" disabled={busy} onClick={() => void handleManualReview(ord, 'Approved')} className="rounded-lg bg-emerald-700 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-800">
                            Approve &amp; Activate Subscription
                          </button>
                          <button type="button" disabled={busy} onClick={() => void handleManualReview(ord, 'Rejected')} className="rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-700">
                            Reject (Mismatch)
                          </button>
                          <button type="button" disabled={busy} onClick={() => void handleManualReview(ord, 'FlagDuplicateUtr')} className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-1.5 font-bold text-amber-950 hover:bg-amber-100">
                            Flag Duplicate UTR
                          </button>
                        </div>
                      </div>
                    )}

                    {(ord.status === 'Confirmed' || ord.status === 'Partially Refunded') && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                        <span className="text-[11px] text-slate-500">
                          Confirmed via: <strong>{ord.confirmationMethod}</strong> · Refunded: ₹{ord.refundedAmountInr} / ₹{ord.amountInr}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setRefundOrderId(ord.id);
                            setRefundAmount(Math.max(1, ord.amountInr - ord.refundedAmountInr));
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-900"
                        >
                          <RotateCcw className="h-3 w-3" /> {ord.verificationSubStatus === 'Refund Requested' ? 'Review Refund Request' : 'Issue Refund'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {previewScreenshotUrl && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
              <div className="max-w-lg w-full rounded-2xl bg-white p-4 space-y-3 shadow-2xl">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-extrabold text-[#142B46]">Submitted UPI Payment Screenshot</p>
                  <button type="button" onClick={() => setPreviewScreenshotUrl(null)}><X className="h-4 w-4 text-slate-600" /></button>
                </div>
                <img src={previewScreenshotUrl} alt="Student payment screenshot" className="max-h-[70vh] w-full object-contain rounded-xl border border-slate-200 bg-slate-50" />
              </div>
            </div>
          )}

          {refundOrderId && (
            <form onSubmit={handleIssueRefund} className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-extrabold text-rose-950">Process Audited Refund</h4>
                <button type="button" onClick={() => setRefundOrderId(null)}><X className="h-4 w-4 text-rose-700" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input type="number" required min={1} value={refundAmount} onChange={(e) => setRefundAmount(Number(e.target.value))} placeholder="Refund Amount ₹" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono" />
                <input type="text" required value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Refund Reason (mandatory)" className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5" />
              </div>
              <button type="submit" disabled={busy} className="rounded-lg bg-rose-700 px-4 py-2 font-bold text-white">Confirm Refund</button>
            </form>
          )}
        </div>
      )}

      {/* TAB 4: WEBHOOK VERIFICATION & AUDIT LOGS */}
      {subTab === 'audit' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#142B46]">HMAC-SHA256 Webhook Verification Logs</h3>
            {data.webhookEvents.length === 0 ? (
              <p className="text-xs text-slate-500">No gateway webhook events received yet.</p>
            ) : (
              <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
                {data.webhookEvents.map((w) => (
                  <div key={w.id} className="rounded-lg border border-slate-200 p-2.5 space-y-0.5">
                    <div className="flex justify-between font-bold">
                      <span>{w.provider} · {w.eventType}</span>
                      <span className={w.signatureValid ? 'text-emerald-700' : 'text-rose-700'}>{w.status}</span>
                    </div>
                    <p className="text-[11px] text-slate-600">{w.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#142B46]">Immutable Payment Audit Trail</h3>
            <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
              {data.auditLogs.map((a) => (
                <div key={a.id} className="rounded-lg border border-slate-200 p-2.5 space-y-0.5">
                  <div className="flex justify-between font-bold text-[#142B46]">
                    <span>{a.action}</span>
                    <span className="font-mono text-[10px] text-slate-500">{a.timestamp.slice(0, 19).replace('T', ' ')}</span>
                  </div>
                  <p className="text-[11px] text-slate-700">{a.detail}</p>
                  <p className="text-[10px] text-slate-500">Actor: {a.actorName} ({a.actorRole})</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
