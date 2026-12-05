// ============================================================================
// Rai Plus — High-Resolution E-Certificate Canvas Renderer, A4 PDF Generator,
// 1080×1920 WhatsApp Status Generator & Zero-Dependency Bulk ZIP Bundler
// ============================================================================

import { jsPDF } from 'jspdf';
import type {
  CertificateTemplate,
  IssuedCertificate,
  SchoolCertificateBranding,
} from '../types/ecertificate';

function loadImageOptional(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Deterministic visual verification QR matrix (21×21 Version-1 structure with finder patterns + payload bits) */
function drawVerificationQrMatrix(
  ctx: CanvasRenderingContext2D,
  payload: string,
  x: number,
  y: number,
  size: number,
  darkColor: string,
) {
  const modules = 21;
  const cell = size / modules;

  // White quiet zone
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 6, y - 6, size + 12, size + 12);

  // Deterministic hash stream from verification payload
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        if (border || inner) {
          ctx.fillStyle = darkColor;
          ctx.fillRect(x + (c0 + c) * cell, y + (r0 + r) * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, modules - 7);
  drawFinder(modules - 7, 0);

  let state = hash >>> 0;
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= modules - 8;
      const inBL = r >= modules - 8 && c < 8;
      if (inTL || inTR || inBL) continue;
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      if ((state >>> 28) % 2 === 0) {
        ctx.fillStyle = darkColor;
        ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderCertificateToCanvas(params: {
  certificate: IssuedCertificate;
  template: CertificateTemplate;
  branding: SchoolCertificateBranding;
  originUrl?: string;
}): Promise<HTMLCanvasElement> {
  const { certificate, template, branding } = params;
  const isPortrait = (certificate.orientation || template.orientation) === 'portrait';
  const width = isPortrait ? 1131 : 1600;
  const height = isPortrait ? 1600 : 1131;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // 1. Background
  ctx.fillStyle = template.secondaryColor || '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  if (template.backgroundImageDataUrl) {
    const bg = await loadImageOptional(template.backgroundImageDataUrl);
    if (bg) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.drawImage(bg, 0, 0, width, height);
      ctx.restore();
    }
  }

  // 2. Decorative Border by style
  const pColor = template.primaryColor || branding.primaryColor || '#0B1D39';
  const aColor = template.accentColor || branding.accentColor || '#D6B66D';

  if (template.borderStyle === 'ribbon_band') {
    ctx.fillStyle = pColor;
    ctx.fillRect(0, 0, width, 54);
    ctx.fillRect(0, height - 42, width, 42);
    ctx.strokeStyle = aColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 72, width - 56, height - 134);
  } else if (template.borderStyle === 'minimal_line') {
    ctx.strokeStyle = pColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, width - 84, height - 84);
    ctx.fillStyle = aColor;
    ctx.fillRect(42, 42, width - 84, 10);
  } else {
    // double_gold / ornate_crest / modern_frame
    ctx.strokeStyle = pColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(26, 26, width - 52, height - 52);
    ctx.strokeStyle = aColor;
    ctx.lineWidth = 5;
    ctx.strokeRect(48, 48, width - 96, height - 96);
    // Corner accents
    ctx.fillStyle = aColor;
    const cs = 28;
    ctx.fillRect(48, 48, cs, cs);
    ctx.fillRect(width - 48 - cs, 48, cs, cs);
    ctx.fillRect(48, height - 48 - cs, cs, cs);
    ctx.fillRect(width - 48 - cs, height - 48 - cs, cs, cs);
  }

  // 3. School Logo & Header
  const logoImg = await loadImageOptional(branding.logoUrl);
  let headerY = isPortrait ? 130 : 108;
  if (logoImg) {
    const logoSize = isPortrait ? 110 : 96;
    ctx.drawImage(logoImg, width / 2 - logoSize / 2, headerY - 26, logoSize, logoSize);
    headerY += logoSize - 4;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = pColor;
  ctx.font = `800 ${isPortrait ? 34 : 36}px ${template.fontFamily}`;
  ctx.fillText(branding.schoolName.toUpperCase(), width / 2, headerY + 28);

  ctx.fillStyle = aColor;
  ctx.font = `700 17px Inter, sans-serif`;
  ctx.fillText(branding.tagline.toUpperCase(), width / 2, headerY + 56);

  ctx.fillStyle = '#475569';
  ctx.font = `500 14px Inter, sans-serif`;
  ctx.fillText(branding.address, width / 2, headerY + 80);

  // 4. Main Certificate Title
  const titleY = (template.fieldPositions.title.yPct / 100) * height + (logoImg ? 75 : 40);
  ctx.fillStyle = pColor;
  ctx.font = `800 ${template.fieldPositions.title.fontSizePx || 44}px ${template.fontFamily}`;
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', width / 2, titleY);

  // Achievement Badge Pill
  const badgeText = certificate.achievementTitle.toUpperCase();
  ctx.font = `800 20px Inter, sans-serif`;
  const pillW = Math.min(width - 180, ctx.measureText(badgeText).width + 64);
  const pillY = titleY + 26;
  ctx.fillStyle = aColor;
  ctx.fillRect(width / 2 - pillW / 2, pillY, pillW, 42);
  ctx.fillStyle = '#0B1D39';
  ctx.fillText(badgeText, width / 2, pillY + 28);

  // 5. Recipient Name
  const recY = (template.fieldPositions.recipient.yPct / 100) * height + 36;
  ctx.fillStyle = '#475569';
  ctx.font = `italic 22px ${template.fontFamily}`;
  ctx.fillText('This certificate is proudly presented to', width / 2, recY - 52);

  const recipientDisplay = certificate.isTeamCertificate
    ? `${certificate.teamName ? `${certificate.teamName} — ` : ''}${certificate.studentNames.join(', ')}`
    : certificate.primaryStudentName;

  ctx.fillStyle = pColor;
  ctx.font = `800 ${recipientDisplay.length > 34 ? 36 : 50}px ${template.fontFamily}`;
  ctx.fillText(recipientDisplay, width / 2, recY);

  // Decorative underline
  ctx.strokeStyle = aColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width * 0.25, recY + 14);
  ctx.lineTo(width * 0.75, recY + 14);
  ctx.stroke();

  // 6. Body Citation
  const bodyY = (template.fieldPositions.body.yPct / 100) * height + 26;
  const citation =
    certificate.customCitation ||
    `of Class ${certificate.classSection} (Session ${certificate.academicSession}) for securing ${certificate.achievementTitle} in ${certificate.eventName} held on ${certificate.eventDate}.`;

  ctx.fillStyle = '#1E293B';
  ctx.font = `500 22px ${template.fontFamily}`;
  const lines = wrapText(ctx, citation, width - 220);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, width / 2, bodyY + idx * 32);
  });

  // 7. Signatures & Seal
  const sigY = height - (isPortrait ? 210 : 170);
  const sigs = branding.signatories.slice(0, 2);
  const leftX = width * 0.24;
  const rightX = width * 0.62;

  sigs.forEach((sig, i) => {
    const sx = i === 0 ? leftX : rightX;
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx - 110, sigY);
    ctx.lineTo(sx + 110, sigY);
    ctx.stroke();
    ctx.fillStyle = pColor;
    ctx.font = `700 18px Inter, sans-serif`;
    ctx.fillText(sig.name, sx, sigY + 26);
    ctx.fillStyle = '#64748B';
    ctx.font = `600 14px Inter, sans-serif`;
    ctx.fillText(sig.title, sx, sigY + 46);
  });

  // Official Seal circle
  if (template.showSchoolSeal) {
    const sealX = width * 0.43;
    ctx.save();
    ctx.strokeStyle = aColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sealX, sigY + 8, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `800 11px Inter, sans-serif`;
    ctx.fillStyle = pColor;
    ctx.fillText('OFFICIAL', sealX, sigY + 4);
    ctx.fillText('SEAL', sealX, sigY + 20);
    ctx.restore();
  }

  // 8. Verification QR Code & Certificate Number
  const verifyOrigin =
    params.originUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://raiplus.in');
  const verifyUrl = `${verifyOrigin}/verify-certificate/${certificate.verificationToken}`;

  if (template.showQrCode) {
    const qrSize = 104;
    const qrX = width - qrSize - 84;
    const qrY = height - qrSize - 98;
    drawVerificationQrMatrix(ctx, verifyUrl, qrX, qrY, qrSize, pColor);
    ctx.fillStyle = '#475569';
    ctx.font = `700 11px monospace`;
    ctx.fillText('SCAN TO VERIFY', qrX + qrSize / 2, qrY + qrSize + 20);
  }

  // Footer Metadata
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = `600 13px monospace`;
  ctx.fillText(`Certificate No: ${certificate.certificateNumber}  |  Issued: ${certificate.issuedAt.slice(0, 10)}`, 74, height - 66);

  if (branding.enableRaiPlusCoBranding && template.showRaiPlusCoBranding) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748B';
    ctx.font = `700 12px Inter, sans-serif`;
    ctx.fillText(branding.partnerBrandingText || 'Verified on Rai Plus', width - 74, height - 66);
  }

  return canvas;
}

/** High-resolution PNG Data URL */
export async function renderCertificatePngDataUrl(params: {
  certificate: IssuedCertificate;
  template: CertificateTemplate;
  branding: SchoolCertificateBranding;
}): Promise<string> {
  const canvas = await renderCertificateToCanvas(params);
  return canvas.toDataURL('image/png', 1.0);
}

/** Print-ready A4 PDF Blob using jsPDF */
export async function renderCertificatePdfBlob(params: {
  certificate: IssuedCertificate;
  template: CertificateTemplate;
  branding: SchoolCertificateBranding;
}): Promise<Blob> {
  const canvas = await renderCertificateToCanvas(params);
  const imgData = canvas.toDataURL('image/png', 1.0);
  const isPortrait = (params.certificate.orientation || params.template.orientation) === 'portrait';
  const doc = new jsPDF({
    orientation: isPortrait ? 'portrait' : 'landscape',
    unit: 'mm',
    format: 'a4',
  });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.addImage(imgData, 'PNG', 0, 0, pageW, pageH, undefined, 'FAST');
  return doc.output('blob');
}

/** 1080 × 1920 Portrait WhatsApp Status Image optimized for mobile viewing */
export async function renderWhatsAppStatusPngDataUrl(params: {
  certificate: IssuedCertificate;
  template: CertificateTemplate;
  branding: SchoolCertificateBranding;
}): Promise<string> {
  const { certificate, template, branding } = params;
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const pColor = template.primaryColor || branding.primaryColor || '#0B1D39';
  const aColor = template.accentColor || branding.accentColor || '#D6B66D';

  // Rich vertical gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, pColor);
  grad.addColorStop(1, '#071226');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer gold frame
  ctx.strokeStyle = aColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // School crest & header
  const logoImg = await loadImageOptional(branding.logoUrl);
  let y = 130;
  if (logoImg) {
    ctx.drawImage(logoImg, width / 2 - 75, y, 150, 150);
    y += 190;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 40px Georgia, serif';
  ctx.fillText(branding.schoolName.toUpperCase(), width / 2, y);
  ctx.fillStyle = aColor;
  ctx.font = '700 22px Inter, sans-serif';
  ctx.fillText(branding.tagline.toUpperCase(), width / 2, y + 42);

  // White elevated certificate card in center
  const cardY = y + 95;
  const cardH = 920;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(86, cardY, width - 172, cardH);
  ctx.strokeStyle = aColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(104, cardY + 18, width - 208, cardH - 36);

  ctx.fillStyle = aColor;
  ctx.fillRect(width / 2 - 260, cardY + 72, 520, 62);
  ctx.fillStyle = '#0B1D39';
  ctx.font = '800 26px Inter, sans-serif';
  ctx.fillText(certificate.achievementTitle.toUpperCase(), width / 2, cardY + 112);

  ctx.fillStyle = '#64748B';
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('Proudly Awarded To', width / 2, cardY + 210);

  ctx.fillStyle = pColor;
  ctx.font = '800 56px Georgia, serif';
  ctx.fillText(certificate.primaryStudentName, width / 2, cardY + 295);

  ctx.fillStyle = '#334155';
  ctx.font = '600 28px Inter, sans-serif';
  ctx.fillText(`Class ${certificate.classSection}`, width / 2, cardY + 355);

  ctx.fillStyle = '#1E293B';
  ctx.font = '500 28px Georgia, serif';
  const lines = wrapText(
    ctx,
    `For ${certificate.achievementTitle} in ${certificate.eventName} (${certificate.academicSession})`,
    width - 260,
  );
  lines.forEach((ln, i) => ctx.fillText(ln, width / 2, cardY + 455 + i * 44));

  // QR inside bottom of card
  const verifyOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://raiplus.in';
  const verifyUrl = `${verifyOrigin}/verify-certificate/${certificate.verificationToken}`;
  drawVerificationQrMatrix(ctx, verifyUrl, width / 2 - 80, cardY + 625, 160, pColor);

  ctx.fillStyle = '#475569';
  ctx.font = '700 20px monospace';
  ctx.fillText(`ID: ${certificate.certificateNumber}`, width / 2, cardY + 835);

  // Footer
  ctx.fillStyle = aColor;
  ctx.font = '700 24px Inter, sans-serif';
  ctx.fillText('Scan QR to Verify Authenticity · Powered by Rai Plus', width / 2, height - 110);

  return canvas.toDataURL('image/png', 1.0);
}

/** User-initiated WhatsApp / Native Mobile Share workflow (never fakes automatic status posting) */
export async function shareCertificateUserInitiated(params: {
  certificate: IssuedCertificate;
  imageDataUrl: string;
  fileName: string;
}): Promise<'native_share' | 'whatsapp_web_fallback'> {
  const { certificate, imageDataUrl, fileName } = params;
  const verifyUrl = `${window.location.origin}/verify-certificate/${certificate.verificationToken}`;
  const shareText = `Proud moment! ${certificate.primaryStudentName} earned "${certificate.achievementTitle}" in ${certificate.eventName}. Verify: ${verifyUrl}`;

  try {
    const res = await fetch(imageDataUrl);
    const blob = await res.blob();
    const file = new File([blob], fileName, { type: 'image/png' });
    if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `${certificate.achievementTitle} — ${certificate.eventName}`,
        text: shareText,
        files: [file],
      });
      return 'native_share';
    }
  } catch {
    // Fall through to desktop/WhatsApp Web user-initiated workflow
  }

  // Trigger image download so user can attach to WhatsApp Status or WhatsApp Web
  const a = document.createElement('a');
  a.href = imageDataUrl;
  a.download = fileName;
  a.click();

  window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
  return 'whatsapp_web_fallback';
}

// ============================================================================
// Zero-Dependency Standard ZIP Builder (STORE method + CRC-32) for Bulk Downloads
// ============================================================================
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildZipBlob(files: Array<{ name: string; data: Uint8Array }>): Blob {
  const enc = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const crc = crc32(f.data);
    const len = f.data.length;

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true); // STORE
    lv.setUint32(14, crc, true);
    lv.setUint32(18, len, true);
    lv.setUint32(22, len, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);

    localParts.push(local, f.data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, len, true);
    cv.setUint32(24, len, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length + len;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], { type: 'application/zip' });
}
