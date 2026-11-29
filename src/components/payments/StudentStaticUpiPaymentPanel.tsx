import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Receipt,
  RefreshCw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import type {
  HubPaymentTransaction,
  ServiceCatalogItem,
} from '../../types/counsellingAndHub';
import type {
  PaymentOrderRecord,
  PublicCheckoutMerchantInfo,
} from '../../types/paymentConfig';
import type { IndividualAccessEvaluation } from '../../utils/trialAccessEngine';
import { calculateCheckoutPricing } from '../../utils/studentHubEngine';
import { apiRequest } from '../../utils/api';
import { RaiPlusPaymentCard } from './RaiPlusPaymentCard';

interface StudentStaticUpiPaymentPanelProps {
  token: string;
  accessState?: IndividualAccessEvaluation | null;
  merchant?: PublicCheckoutMerchantInfo | null;
  services: ServiceCatalogItem[];
  orders: PaymentOrderRecord[];
  receipts: HubPaymentTransaction[];
  defaultServiceId?: string;
  onSubmitted: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const StudentStaticUpiPaymentPanel: React.FC<StudentStaticUpiPaymentPanelProps> = ({
  token,
  accessState,
  merchant,
  services,
  orders,
  receipts,
  defaultServiceId,
  onSubmitted,
  onNotice,
  onError,
}) => {
  const paidServices = useMemo(
    () => services.filter((s) => s.priceInr > 0 && s.vertical !== 'Personal Counselling'),
    [services],
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    defaultServiceId && paidServices.some((s) => s.id === defaultServiceId)
      ? defaultServiceId
      : paidServices[0]?.id || '',
  );
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Annual'>('Monthly');
  const [durationDays, setDurationDays] = useState<number>(30);
  const [couponCode, setCouponCode] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotNote, setScreenshotNote] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string>('');
  const [screenshotFileName, setScreenshotFileName] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const selectedService =
    paidServices.find((s) => s.id === selectedServiceId) || paidServices[0] || null;

  const pricing = useMemo(() => {
    if (!selectedService) return null;
    return calculateCheckoutPricing({
      service: selectedService,
      billingCycle,
      couponCode,
      coupons: [
        {
          code: 'RAIPLUS20',
          discountPct: 20,
          maxDiscountInr: 400,
          applicableVerticals: ['Student Hub', 'Bundle', 'Personal Counselling'],
          validUntil: '2027-03-31',
          active: true,
        },
      ],
    });
  }, [selectedService, billingCycle, couponCode]);

  function handleScreenshotFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      onError('Payment screenshot must be under 1.5 MB (PNG, JPG, or WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScreenshotDataUrl(reader.result);
        setScreenshotFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmitUpi(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ order: PaymentOrderRecord; message: string }>(
        '/api/hub/payments/submit-upi',
        {
          method: 'POST',
          body: JSON.stringify({
            serviceId: selectedService.id,
            billingCycle,
            durationDays,
            couponCode: couponCode.trim() || undefined,
            utrNumber: utrNumber.trim().toUpperCase(),
            screenshotNote: screenshotNote.trim() || undefined,
            screenshotDataUrl: screenshotDataUrl || undefined,
          }),
        },
        token || undefined,
      );
      setUtrNumber('');
      setScreenshotNote('');
      setScreenshotDataUrl('');
      setScreenshotFileName('');
      onNotice(res.message || `Payment ${res.order.orderRef} submitted for COO verification.`);
      await onSubmitted();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to submit UPI payment.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestRefund(orderId: string) {
    const reason = window.prompt('Enter reason for refund request (reviewed by COO):');
    if (!reason || reason.trim().length < 3) return;
    setBusy(true);
    try {
      await apiRequest(
        `/api/hub/payments/${orderId}/request-refund`,
        { method: 'POST', body: JSON.stringify({ reason: reason.trim() }) },
        token || undefined,
      );
      onNotice('Refund request submitted for COO review.');
      await onSubmitted();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to request refund.');
    } finally {
      setBusy(false);
    }
  }

  const isSuspended = accessState ? !accessState.hasAccess : false;

  return (
    <div className="space-y-5">
      {/* Status Banner */}
      {accessState && (
        <div
          className={`rounded-2xl border-2 p-5 space-y-2 ${
            accessState.isPaidActive
              ? 'border-emerald-300 bg-emerald-50/70'
              : accessState.isTrialActive
                ? 'border-indigo-200 bg-indigo-50/60'
                : accessState.status === 'payment_rejected'
                  ? 'border-rose-300 bg-rose-50'
                  : 'border-amber-400 bg-amber-50'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-base font-extrabold text-[#142B46] flex items-center gap-2">
              {accessState.isPaidActive ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              ) : isSuspended ? (
                <ShieldAlert className="h-5 w-5 text-amber-700" />
              ) : (
                <Clock className="h-5 w-5 text-indigo-800" />
              )}
              {accessState.bannerTitle}
            </p>
            <span className="rounded-full bg-white border border-slate-200 px-3 py-0.5 text-[11px] font-extrabold uppercase text-[#142B46]">
              Status: {accessState.status.replace(/_/g, ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-700">{accessState.bannerDetail}</p>
          {isSuspended && (
            <p className="text-[11px] font-bold text-emerald-900">
              All your account details, scores, goals, study plans, and historical progress remain 100% preserved and unlock immediately after COO verification.
            </p>
          )}
        </div>
      )}

      {/* Official Static UPI QR Only Payment Card */}
      <RaiPlusPaymentCard
        upiId={merchant?.upiId}
        businessName={merchant?.merchantLegalName || 'The Counsellor'}
        productName={selectedService ? `Rai Plus — ${selectedService.name}` : 'Rai Plus'}
        underlyingPayeeName={merchant?.upiUnderlyingPayeeName}
        staticQrUrl={merchant?.staticQrImageDataUrl}
        verificationLines={merchant?.verificationNoticeLines}
        amountInr={pricing?.totalPayableInr}
      />

      {/* Plan Selection + UTR + Payment Screenshot Submission Form */}
      <form onSubmit={handleSubmitUpi} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display text-base font-extrabold text-[#142B46]">
              Submit Static UPI Payment for COO Verification
            </h3>
            <p className="text-xs text-slate-500">
              Current release accepts <strong>The Counsellor’s Static UPI QR only</strong>. Select your product &amp; validity, pay via any UPI app, then submit your UTR and payment screenshot.
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-extrabold text-amber-950">
            Static UPI QR Only · Manual COO Verification
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Selected Product / Plan</span>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {paidServices.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (₹{s.priceInr}/{s.billingCycle})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-bold text-slate-700">Plan Validity / Renewal</span>
            <select
              value={durationDays}
              onChange={(e) => {
                const d = Number(e.target.value);
                setDurationDays(d);
                setBillingCycle(d >= 365 ? 'Annual' : 'Monthly');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value={30}>30 Days (Monthly)</option>
              <option value={90}>90 Days (Quarterly)</option>
              <option value={365}>365 Days (Annual — Save 20%)</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-bold text-slate-700">Promo Coupon (Optional)</span>
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="e.g., RAIPLUS20"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
            />
          </label>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 flex flex-col justify-center">
            <span className="text-[10px] font-bold uppercase text-slate-500">Exact Amount Payable</span>
            <span className="font-mono text-lg font-extrabold text-[#142B46]">
              ₹{pricing?.totalPayableInr ?? 0}
            </span>
            {pricing && (
              <span className="text-[10px] text-slate-500">
                Base ₹{pricing.baseAmountInr}
                {pricing.discountInr > 0 ? ` − ₹${pricing.discountInr}` : ''} + GST ₹{pricing.gstAmountInr}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-slate-700">UPI UTR / Bank Reference Number *</span>
            <input
              type="text"
              required
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value.toUpperCase())}
              placeholder="Enter 12-digit UPI UTR (e.g., 433219847561)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
            />
          </label>

          <label className="space-y-1">
            <span className="font-bold text-slate-700">Payment Note (Optional)</span>
            <input
              type="text"
              value={screenshotNote}
              onChange={(e) => setScreenshotNote(e.target.value)}
              placeholder="e.g., Paid via GPay / PhonePe from parent account"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>

        {/* Payment Screenshot Upload */}
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <p className="font-bold text-[#142B46]">Upload UPI Payment Screenshot (PNG / JPG / WEBP, max 1.5 MB)</p>
            <p className="text-[11px] text-slate-500">
              {screenshotFileName
                ? `Attached: ${screenshotFileName}`
                : 'Screenshots help the COO cross-check your payment faster. Submitting a screenshot never auto-confirms access.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {screenshotDataUrl && (
              <img
                src={screenshotDataUrl}
                alt="Payment screenshot preview"
                className="h-12 w-12 rounded-lg border border-slate-300 object-cover bg-white"
              />
            )}
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 font-bold text-slate-800 cursor-pointer hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              {screenshotFileName ? 'Replace Screenshot' : 'Choose Screenshot'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleScreenshotFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <p className="text-[11px] text-amber-900 font-semibold flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Submitting UTR/screenshot creates a Pending record — access activates ONLY after COO approval.
          </p>
          <button
            type="submit"
            disabled={busy || !selectedService}
            className="rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
          >
            {busy ? 'Submitting to COO...' : 'Submit UTR & Screenshot for COO Verification'}
          </button>
        </div>
      </form>

      {/* Verification Status & Payment History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
            <Receipt className="h-4 w-4 text-emerald-700" /> Payment Verification Status &amp; Receipts
          </h3>
          <button
            type="button"
            onClick={() => void onSubmitted()}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-900 hover:underline"
          >
            <RefreshCw className="h-3 w-3" /> Check Verification Status
          </button>
        </div>

        {orders.length === 0 && receipts.length === 0 ? (
          <p className="text-xs text-slate-500">No UPI payments submitted yet.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="font-mono font-bold text-[#142B46]">
                    {o.orderRef} — {o.purposeTitle} (₹{o.amountInr})
                  </p>
                  <p className="text-[11px] text-slate-500">
                    UTR: <strong className="font-mono">{o.manualClaim?.utrNumber || '—'}</strong> · Submitted {o.createdAt.slice(0, 10)}
                    {o.receiptNo ? ` · Receipt: ${o.receiptNo}` : ''}
                  </p>
                  {o.rejectionReason && (
                    <p className="text-[11px] font-bold text-rose-800">COO Rejection Reason: {o.rejectionReason}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      o.status === 'Confirmed'
                        ? 'bg-emerald-100 text-emerald-900'
                        : o.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-900'
                          : 'bg-amber-100 text-amber-950'
                    }`}
                  >
                    {o.verificationSubStatus || o.status}
                  </span>
                  {o.status === 'Confirmed' && o.verificationSubStatus !== 'Refund Requested' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRequestRefund(o.id)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Request Refund
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
