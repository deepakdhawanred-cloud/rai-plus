import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Lock,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import {
  PLATFORM_COO_VERIFICATION_NOTICES,
  PLATFORM_MERCHANT_NAME,
  PLATFORM_OFFICIAL_STATIC_QR_URL,
  PLATFORM_OFFICIAL_UPI_ID,
  PLATFORM_UNDERLYING_UPI_PAYEE,
} from '../../utils/paymentEngine';

interface RaiPlusPaymentCardProps {
  upiId?: string;
  businessName?: string;
  productName?: string;
  underlyingPayeeName?: string;
  staticQrUrl?: string;
  verificationLines?: string[];
  amountInr?: number;
  compact?: boolean;
}

export const RaiPlusPaymentCard: React.FC<RaiPlusPaymentCardProps> = ({
  upiId = PLATFORM_OFFICIAL_UPI_ID,
  businessName = PLATFORM_MERCHANT_NAME,
  productName = 'Rai Plus',
  underlyingPayeeName = PLATFORM_UNDERLYING_UPI_PAYEE,
  staticQrUrl = PLATFORM_OFFICIAL_STATIC_QR_URL,
  verificationLines = [...PLATFORM_COO_VERIFICATION_NOTICES],
  amountInr,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function handleCopyUpi() {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored in headless environments without clipboard permission
    }
  }

  /**
   * Composites the pixel-preserved original scannable QR PNG card on top
   * with the crisp "Important: Payment Verification" policy banner directly below,
   * then triggers an instant PNG download.
   */
  async function handleDownloadUpdatedCardPng() {
    setDownloading(true);
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('QR image load failed'));
        img.src = staticQrUrl;
      });

      const qrW = img.naturalWidth || 900;
      const qrH = img.naturalHeight || 1200;
      const noticeH = 310;
      const padX = Math.round(qrW * 0.06);

      const canvas = document.createElement('canvas');
      canvas.width = qrW;
      canvas.height = qrH + noticeH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      // Base background matching the official card
      ctx.fillStyle = '#F3F7FB';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw original QR card completely untouched & crisp
      ctx.drawImage(img, 0, 0, qrW, qrH);

      // Draw Important: Payment Verification card underneath
      const boxY = qrH + 14;
      const boxW = qrW - padX * 2;
      const boxH = noticeH - 38;
      const r = 22;

      ctx.beginPath();
      ctx.moveTo(padX + r, boxY);
      ctx.lineTo(padX + boxW - r, boxY);
      ctx.quadraticCurveTo(padX + boxW, boxY, padX + boxW, boxY + r);
      ctx.lineTo(padX + boxW, boxY + boxH - r);
      ctx.quadraticCurveTo(padX + boxW, boxY + boxH, padX + boxW - r, boxY + boxH);
      ctx.lineTo(padX + r, boxY + boxH);
      ctx.quadraticCurveTo(padX, boxY + boxH, padX, boxY + boxH - r);
      ctx.lineTo(padX, boxY + r);
      ctx.quadraticCurveTo(padX, boxY, padX + r, boxY);
      ctx.closePath();

      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#D97706';
      ctx.stroke();

      // Header bar accent
      ctx.fillStyle = '#92400E';
      ctx.font = `800 ${Math.round(qrW * 0.033)}px system-ui, -apple-system, Segoe UI, sans-serif`;
      ctx.fillText('IMPORTANT: PAYMENT VERIFICATION', padX + 28, boxY + 52);

      // 3 mandatory policy bullets
      ctx.fillStyle = '#1E293B';
      const bulletFontSize = Math.round(qrW * 0.0255);
      ctx.font = `600 ${bulletFontSize}px system-ui, -apple-system, Segoe UI, sans-serif`;
      let lineY = boxY + 98;
      for (const line of verificationLines) {
        ctx.fillText(`•  ${line}`, padX + 28, lineY);
        lineY += Math.round(bulletFontSize * 1.65);
      }

      // Footer transparency line
      ctx.fillStyle = '#475569';
      ctx.font = `500 ${Math.round(qrW * 0.019)}px system-ui, -apple-system, Segoe UI, sans-serif`;
      ctx.fillText(
        `Business: ${businessName}  •  Product: ${productName}  •  UPI: ${upiId}`,
        padX + 28,
        boxY + boxH - 24,
      );

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rai-plus-the-counsellor-payment-details.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      const a = document.createElement('a');
      a.href = staticQrUrl;
      a.download = 'rai-plus-the-counsellor-payment-details.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-[#F8FAFC] via-white to-indigo-50/40 overflow-hidden shadow-xs">
      {/* Navy Brand Header */}
      <div className="bg-[#142B46] px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-7 w-1 rounded-full bg-[#F5C542]" />
          <div>
            <p className="font-display text-sm font-extrabold tracking-wide leading-none">
              RAI <span className="text-[#F5C542]">PLUS</span> — PAYMENT DETAILS
            </p>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Payment account branding: <strong className="text-white">{businessName}</strong>
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={downloading}
          onClick={() => void handleDownloadUpdatedCardPng()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6B66D] px-3 py-1.5 text-[11px] font-extrabold text-[#142B46] hover:bg-[#E7CB82] disabled:opacity-60"
        >
          <Download className="h-3.5 w-3.5" />
          {downloading ? 'Preparing PNG...' : 'Download Payment Card (PNG)'}
        </button>
      </div>

      {/* Body: Official Scannable QR + Payment Details + Verification Notice */}
      <div className={`p-4 grid grid-cols-1 ${compact ? '' : 'md:grid-cols-12'} gap-4 items-start`}>
        {/* Preserved Original Scannable QR Card */}
        <div className={`${compact ? '' : 'md:col-span-5'} flex flex-col items-center`}>
          <img
            src={staticQrUrl}
            alt="Rai Plus Payment Details — Pay The Counsellor UPI QR"
            className={`w-full ${compact ? 'max-w-[210px]' : 'max-w-[240px]'} rounded-xl border border-slate-200 bg-white shadow-xs object-contain`}
          />
          <p className="mt-2 text-[10px] text-center text-slate-500 leading-snug max-w-[260px]">
            Original QR preserved &amp; verified scannable. Underlying UPI payee:{' '}
            <strong className="text-slate-700">{underlyingPayeeName}</strong>.
          </p>
        </div>

        {/* Details & Prominent COO Payment Verification Notice */}
        <div className={`${compact ? '' : 'md:col-span-7'} space-y-3`}>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 text-xs">
            <p className="font-extrabold text-[#142B46] flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-indigo-800" />
              Official Merchant of Record Details
            </p>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[11px]">
              <span className="text-slate-500">Business Branding:</span>
              <span className="font-bold text-slate-900">{businessName}</span>
              <span className="text-slate-500">Product:</span>
              <span className="font-bold text-slate-900">{productName}</span>
              <span className="text-slate-500">Payment Mode:</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1">
                <Smartphone className="h-3 w-3 text-emerald-700" /> Any UPI app
              </span>
              {typeof amountInr === 'number' && amountInr > 0 && (
                <>
                  <span className="text-slate-500">Amount Payable:</span>
                  <span className="font-mono font-extrabold text-[#142B46]">₹{amountInr}</span>
                </>
              )}
            </div>

            <div className="mt-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase text-indigo-700">Direct UPI ID</p>
                <p className="font-mono text-xs font-extrabold text-[#142B46] truncate">{upiId}</p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyUpi()}
                className="shrink-0 inline-flex items-center gap-1 rounded-md border border-indigo-300 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-900 hover:bg-indigo-100"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-700" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy UPI'}
              </button>
            </div>
          </div>

          {/* Prominent Important: Payment Verification Notice */}
          <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-3.5 space-y-2">
            <p className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
              Important: Payment Verification
            </p>
            <ul className="space-y-1.5 text-[11px] font-semibold text-amber-950">
              {verificationLines.map((line) => (
                <li key={line} className="flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-700 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
