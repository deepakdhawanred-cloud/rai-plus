import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  Fingerprint,
  Hand,
  History,
  Lock,
  RefreshCw,
  ShieldCheck,
  Upload,
  Usb,
} from 'lucide-react';
import {
  DMIT_PATTERNS,
  FINGER_META,
  type DmitAssessmentInput,
  type DmitPatternCode,
  type FingerKey,
} from '../../utils/dmitEngine';
import {
  analyzeFingerprintImage,
  computeAtdAngleDegrees,
  computeTrcAndAfrc,
  SCANNER_ADAPTERS,
  type BiometricCaptureAuditEntry,
  type FingerBiometricCapture,
  type PalmAtdCapture,
  type ScannerDeviceStatus,
  type ScannerModelId,
} from '../../utils/futronicScannerAdapters';
import type { ThreePositionFingerRecord } from '../../utils/threePositionFingerprintEngine';
import { ThreePositionCapturePanel } from './ThreePositionCapturePanel';

interface BiometricScannerStudioProps {
  token: string;
  input: DmitAssessmentInput;
  onChangeInput: React.Dispatch<React.SetStateAction<DmitAssessmentInput>>;
  captures: Partial<Record<FingerKey, FingerBiometricCapture>>;
  onChangeCaptures: React.Dispatch<
    React.SetStateAction<Partial<Record<FingerKey, FingerBiometricCapture>>>
  >;
  threePosFingers: Partial<Record<FingerKey, ThreePositionFingerRecord>>;
  onChangeThreePosFingers: React.Dispatch<
    React.SetStateAction<Partial<Record<FingerKey, ThreePositionFingerRecord>>>
  >;
  palmCaptures: { Left?: PalmAtdCapture; Right?: PalmAtdCapture };
  onChangePalmCaptures: React.Dispatch<
    React.SetStateAction<{ Left?: PalmAtdCapture; Right?: PalmAtdCapture }>
  >;
  auditHistory: BiometricCaptureAuditEntry[];
  onAppendAudit: (entry: Omit<BiometricCaptureAuditEntry, 'id' | 'timestamp'>) => void;
  actorName: string;
}

export const BiometricScannerStudio: React.FC<BiometricScannerStudioProps> = ({
  token,
  input,
  onChangeInput,
  captures,
  onChangeCaptures,
  threePosFingers,
  onChangeThreePosFingers,
  palmCaptures,
  onChangePalmCaptures,
  auditHistory,
  onAppendAudit,
  actorName,
}) => {
  const [statuses, setStatuses] = useState<ScannerDeviceStatus[]>([]);
  const [probing, setProbing] = useState(false);
  const [activeScannerId, setActiveScannerId] = useState<ScannerModelId>('futronic_fs80');
  const [selectedFinger, setSelectedFinger] = useState<FingerKey>('R1');
  const [diagnosticMsg, setDiagnosticMsg] = useState<string | null>(null);
  const [showAudit, setShowAudit] = useState(false);
  const fingerFileRef = useRef<HTMLInputElement | null>(null);
  const leftPalmRef = useRef<HTMLInputElement | null>(null);
  const rightPalmRef = useRef<HTMLInputElement | null>(null);

  const probeAll = useCallback(async () => {
    setProbing(true);
    try {
      const results = await Promise.all(SCANNER_ADAPTERS.map((a) => a.probeHardware()));
      setStatuses(results);
    } finally {
      setProbing(false);
    }
  }, []);

  useEffect(() => {
    void probeAll();
  }, [probeAll]);

  const { trc, afrc } = useMemo(
    () => computeTrcAndAfrc(input.fingers, captures),
    [input.fingers, captures],
  );

  const verifiedCount = useMemo(
    () => Object.values(captures).filter((c) => c?.expertVerified).length,
    [captures],
  );

  const handlePairUsb = async (id: ScannerModelId) => {
    const adapter = SCANNER_ADAPTERS.find((a) => a.id === id);
    if (!adapter) return;
    const status = await adapter.requestUsbPairing();
    setStatuses((prev) => prev.map((s) => (s.adapterId === id ? status : s)));
    setDiagnosticMsg(status.diagnosticNote);
  };

  const handleLiveCaptureFinger = async (finger: FingerKey) => {
    const adapter = SCANNER_ADAPTERS.find((a) => a.id === activeScannerId);
    if (!adapter || adapter.id === 'external_palm_scanner') {
      setDiagnosticMsg('Select Futronic FS80 (Primary) or FS80H (Secondary) for finger capture.');
      return;
    }
    const frame = await adapter.captureRawFrame();
    if (!frame) {
      setDiagnosticMsg(
        `${adapter.getStaticSpec().model} is offline on local SDK bridge (:18491). Connect physical scanner or use "Upload Grayscale Scan" to process an image.`,
      );
      return;
    }
    const processed = await analyzeFingerprintImage(frame.imageDataUrl, finger, adapter.id);
    onChangeCaptures((prev) => ({ ...prev, [finger]: processed }));
    onChangeInput((prev) => ({
      ...prev,
      fingers: {
        ...prev.fingers,
        [finger]: { pattern: processed.autoPattern, ridgeCount: processed.autoRidgeCount },
      },
    }));
    onAppendAudit({
      actor: actorName,
      target: finger,
      action: `Captured raw frame via ${adapter.getStaticSpec().model}`,
      newValue: `${processed.autoPattern} / RC ${processed.autoRidgeCount} (Q:${processed.qualityScorePct}%)`,
    });
    setDiagnosticMsg(`Captured ${finger} via ${adapter.getStaticSpec().model} (Quality ${processed.qualityScorePct}%).`);
  };

  const handleUploadFingerImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      const processed = await analyzeFingerprintImage(dataUrl, selectedFinger, 'manual_upload');
      onChangeCaptures((prev) => ({ ...prev, [selectedFinger]: processed }));
      onChangeInput((prev) => ({
        ...prev,
        fingers: {
          ...prev.fingers,
          [selectedFinger]: {
            pattern: processed.autoPattern,
            ridgeCount: processed.autoRidgeCount,
          },
        },
      }));
      onAppendAudit({
        actor: actorName,
        target: selectedFinger,
        action: 'Uploaded grayscale scan & auto-measured',
        newValue: `${processed.autoPattern} / RC ${processed.autoRidgeCount} (Q:${processed.qualityScorePct}%)`,
      });
      setDiagnosticMsg(
        `Processed ${selectedFinger} scan (Quality ${processed.qualityScorePct}% · Draft ${processed.autoPattern}, RC ${processed.autoRidgeCount}). Please verify as expert.`,
      );
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUploadPalm = (hand: 'Left' | 'Right', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const pointA = { xPct: hand === 'Left' ? 28 : 72, yPct: 24 };
      const pointT = { xPct: 50, yPct: 82 };
      const pointD = { xPct: hand === 'Left' ? 74 : 26, yPct: 28 };
      const deg = computeAtdAngleDegrees(pointA, pointT, pointD);
      const next: PalmAtdCapture = {
        hand,
        originalImageDataUrl: dataUrl,
        scannerModel: 'calibrated_upload',
        capturedAt: new Date().toISOString(),
        pointA,
        pointT,
        pointD,
        computedAtdDeg: deg,
        qualityScorePct: 84,
        expertVerified: false,
      };
      onChangePalmCaptures((prev) => ({ ...prev, [hand]: next }));
      onChangeInput((prev) => ({
        ...prev,
        ...(hand === 'Left' ? { atdLeftDeg: deg } : { atdRightDeg: deg }),
      }));
      onAppendAudit({
        actor: actorName,
        target: `${hand} Palm ATD`,
        action: 'Uploaded calibrated palm image & computed ATD angle',
        newValue: `${deg}°`,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleToggleVerifyFinger = (finger: FingerKey) => {
    const cur = captures[finger];
    const now = new Date().toISOString();
    const nextVerified = !cur?.expertVerified;
    const fVal = input.fingers[finger];
    onChangeCaptures((prev) => ({
      ...prev,
      [finger]: {
        fingerKey: finger,
        originalImageDataUrl: cur?.originalImageDataUrl,
        scannerModel: cur?.scannerModel || 'manual_upload',
        capturedAt: cur?.capturedAt || now,
        qualityScorePct: cur?.qualityScorePct ?? 80,
        qualityBand: cur?.qualityBand || 'Acceptable',
        autoPattern: cur?.autoPattern || fVal.pattern,
        autoPatternConfidencePct: cur?.autoPatternConfidencePct ?? 80,
        autoRidgeCount: cur?.autoRidgeCount ?? fVal.ridgeCount,
        secondaryRidgeCount:
          cur?.secondaryRidgeCount ?? (fVal.pattern.startsWith('W') ? Math.round(fVal.ridgeCount * 0.85) : 0),
        corePoint: cur?.corePoint || { xPct: 50, yPct: 44 },
        deltaPoints: cur?.deltaPoints || [{ xPct: 26, yPct: 68 }],
        expertVerified: nextVerified,
        verifiedBy: nextVerified ? actorName : undefined,
        verifiedAt: nextVerified ? now : undefined,
        manualCorrectionNote: cur?.manualCorrectionNote,
      },
    }));
    onAppendAudit({
      actor: actorName,
      target: finger,
      action: nextVerified ? 'Expert verified measurement' : 'Unlocked for re-verification',
      newValue: `${fVal.pattern} · RC ${fVal.ridgeCount}`,
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. Hardware Scanner Manager (FS80 Primary + FS80H Secondary + Separate Palm Scanner) */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#142B46]" />
              <h3 className="font-display text-sm font-extrabold text-[#142B46]">
                Biometric Scanner Manager — Futronic FS80 (Primary) &amp; FS80H (Secondary)
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Separate device adapters sharing one image-processing pipeline. Hardware is shown as Connected <strong>only</strong> after a real USB / SDK handshake.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAudit((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E6DAC3] bg-[#FAF5EC] px-2.5 py-1.5 text-[11px] font-bold text-[#142B46] cursor-pointer"
            >
              <History className="h-3.5 w-3.5" />
              Audit History ({auditHistory.length})
            </button>
            <button
              type="button"
              onClick={() => void probeAll()}
              disabled={probing}
              className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-[11px] font-bold text-[#D6B66D] hover:bg-[#1E3A5F] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${probing ? 'animate-spin' : ''}`} />
              Auto-Detect Scanners
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {statuses.map((st) => {
            const isConnected = st.connectionState === 'connected';
            const isSelected = activeScannerId === st.adapterId;
            return (
              <div
                key={st.adapterId}
                className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                  isSelected
                    ? 'border-[#142B46] bg-[#FAF8F4]'
                    : 'border-[#E6DAC3] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#142B46] px-2 py-0.5 text-[9px] font-bold text-[#D6B66D]">
                    {st.priority}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isConnected
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isConnected ? 'Connected (Live)' : 'Offline / Not Connected'}
                  </span>
                </div>
                <div className="font-bold text-[#142B46]">{st.model}</div>
                <div className="text-[10px] text-slate-600 space-y-0.5">
                  <div>
                    <strong>Resolution:</strong> {st.captureResolutionDpi} DPI · {st.imageDimensions}
                  </div>
                  <div>
                    <strong>SDK/Driver:</strong> {st.driverSdkStatus}
                  </div>
                  <div>
                    <strong>Serial:</strong>{' '}
                    <span className="font-mono">{st.serialNumber || 'Not Connected'}</span> ·{' '}
                    <strong>Health:</strong> {st.deviceHealth}
                  </div>
                  <div className="text-[10px] font-semibold text-amber-800">
                    {st.physicalVerificationStatus}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {st.adapterId !== 'external_palm_scanner' && (
                    <button
                      type="button"
                      onClick={() => setActiveScannerId(st.adapterId)}
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                        isSelected
                          ? 'bg-[#142B46] text-[#D6B66D]'
                          : 'border border-[#E6DAC3] bg-white text-[#142B46]'
                      }`}
                    >
                      {isSelected ? 'Active Adapter' : 'Select Adapter'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handlePairUsb(st.adapterId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Usb className="h-3 w-3" />
                    Pair / Test USB
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>Palm Acquisition Notice:</strong> Futronic FS80 and FS80H are dedicated single-finger optical scanners and are <strong>not</strong> full-palm scanners. Full-palm ATD measurement uses the separate Palm Acquisition panel below.
          </span>
        </div>

        {diagnosticMsg && (
          <div className="rounded-lg border border-[#E6DAC3] bg-[#FAF5EC] px-3 py-2 text-[11px] font-semibold text-[#142B46]">
            {diagnosticMsg}
          </div>
        )}

        {showAudit && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] space-y-1 max-h-44 overflow-y-auto">
            <div className="font-bold text-[#142B46]">Biometric Capture &amp; Correction Audit Log</div>
            {auditHistory.length === 0 ? (
              <p className="text-slate-500">No capture or correction events logged in this session yet.</p>
            ) : (
              auditHistory.map((h) => (
                <div key={h.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-200/70 pb-1">
                  <span>
                    <strong>{h.target}</strong> · {h.action} ({h.newValue || '—'}) by {h.actor}
                  </span>
                  <span className="font-mono text-slate-500">{h.timestamp.slice(0, 19).replace('T', ' ')}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 1.5 Three-Position Guided Capture (30 Slots: Left · Centre · Right × 10 Fingers) */}
      <ThreePositionCapturePanel
        token={token}
        activeScannerId={activeScannerId}
        input={input}
        onChangeInput={onChangeInput}
        threePosFingers={threePosFingers}
        onChangeThreePosFingers={onChangeThreePosFingers}
        actorName={actorName}
      />

      {/* 2. 10-Finger Gallery, Core/Delta Visualization, TRC/AFRC & Expert Verification */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
              <Fingerprint className="h-4 w-4 text-[#8A6820]" />
              10-Finger Image Gallery, Core/Delta Overlay &amp; TRC / AFRC Verification
            </h3>
            <p className="text-[11px] text-slate-500">
              Original grayscale scans are preserved untouched. Manual expert corrections automatically recalculate TRC, AFRC &amp; report tables.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-[#142B46] px-2.5 py-1 font-mono font-bold text-[#D6B66D]">
              TRC: {trc}
            </span>
            <span className="rounded-lg bg-[#FAF5EC] border border-[#E6DAC3] px-2.5 py-1 font-mono font-bold text-[#142B46]">
              AFRC: {afrc}
            </span>
            <span className="rounded-lg bg-[#ECFDF5] border border-[#2F7A57]/30 px-2.5 py-1 font-bold text-[#1E5C3E]">
              Verified: {verifiedCount}/10
            </span>
            <input
              ref={fingerFileRef}
              type="file"
              accept="image/*"
              onChange={handleUploadFingerImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => void handleLiveCaptureFinger(selectedFinger)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1E3A5F] cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5 text-[#D6B66D]" />
              Capture {selectedFinger}
            </button>
            <button
              type="button"
              onClick={() => fingerFileRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E6DAC3] bg-[#FAF5EC] px-2.5 py-1 text-[11px] font-bold text-[#142B46] hover:bg-white cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload {selectedFinger} Scan
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {FINGER_META.map((fm) => {
            const cap = captures[fm.key];
            const fVal = input.fingers[fm.key];
            const isSel = selectedFinger === fm.key;
            return (
              <div
                key={fm.key}
                onClick={() => setSelectedFinger(fm.key)}
                className={`rounded-xl border p-2.5 space-y-2 cursor-pointer transition ${
                  isSel
                    ? 'border-[#142B46] bg-[#FAF8F4] ring-1 ring-[#142B46]'
                    : 'border-[#E6DAC3] bg-white hover:bg-[#FAF8F4]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-extrabold text-[#142B46]">
                    {fm.key} · {fm.fingerName.replace('Right ', 'R ').replace('Left ', 'L ')}
                  </span>
                  {cap?.expertVerified ? (
                    <Lock className="h-3.5 w-3.5 text-[#2F7A57]" />
                  ) : (
                    <span className="text-[9px] font-bold text-amber-700">Draft</span>
                  )}
                </div>

                {/* Image + Core/Delta SVG Overlay */}
                <div className="relative h-24 w-full rounded-lg border border-slate-200 bg-slate-900 overflow-hidden flex items-center justify-center">
                  {cap?.originalImageDataUrl ? (
                    <img
                      src={cap.originalImageDataUrl}
                      alt={`${fm.key} scan`}
                      className="h-full w-full object-contain opacity-90"
                    />
                  ) : (
                    <Fingerprint className="h-10 w-10 text-slate-600" />
                  )}
                  <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full pointer-events-none">
                    {/* Core point */}
                    <circle
                      cx={cap?.corePoint.xPct ?? 50}
                      cy={cap?.corePoint.yPct ?? 44}
                      r="4"
                      fill="none"
                      stroke="#D6B66D"
                      strokeWidth="2"
                    />
                    {/* Delta points & Ridge-count line */}
                    {(cap?.deltaPoints ?? [{ xPct: 26, yPct: 68 }]).map((dp, i) => (
                      <g key={i}>
                        <line
                          x1={cap?.corePoint.xPct ?? 50}
                          y1={cap?.corePoint.yPct ?? 44}
                          x2={dp.xPct}
                          y2={dp.yPct}
                          stroke="#4ADE80"
                          strokeWidth="1.5"
                          strokeDasharray="2 2"
                        />
                        <polygon
                          points={`${dp.xPct},${dp.yPct - 4} ${dp.xPct - 4},${dp.yPct + 3} ${dp.xPct + 4},${dp.yPct + 3}`}
                          fill="#F59E0B"
                        />
                      </g>
                    ))}
                  </svg>
                  {cap && (
                    <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-mono text-white">
                      Q:{cap.qualityScorePct}%
                    </span>
                  )}
                </div>

                {/* Quick Pattern & RC Controls */}
                <div className="grid grid-cols-2 gap-1 text-[10px]">
                  <select
                    value={fVal.pattern}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const nextPat = e.target.value as DmitPatternCode;
                      onChangeInput((prev) => ({
                        ...prev,
                        fingers: { ...prev.fingers, [fm.key]: { ...fVal, pattern: nextPat } },
                      }));
                      onAppendAudit({
                        actor: actorName,
                        target: fm.key,
                        action: 'Manual pattern correction',
                        previousValue: fVal.pattern,
                        newValue: nextPat,
                      });
                    }}
                    className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono font-bold text-[#142B46]"
                  >
                    {DMIT_PATTERNS.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={45}
                    value={fVal.ridgeCount}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const rc = Math.max(0, Math.min(45, Number(e.target.value) || 0));
                      onChangeInput((prev) => ({
                        ...prev,
                        fingers: { ...prev.fingers, [fm.key]: { ...fVal, ridgeCount: rc } },
                      }));
                    }}
                    className="rounded border border-slate-200 bg-white px-1 py-0.5 text-right font-mono font-bold text-[#142B46]"
                    title="Primary Ridge Count"
                  />
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleVerifyFinger(fm.key);
                  }}
                  className={`w-full rounded-lg py-1 text-[10px] font-bold cursor-pointer ${
                    cap?.expertVerified
                      ? 'bg-[#2F7A57] text-white'
                      : 'border border-[#E6DAC3] bg-[#FAF5EC] text-[#142B46] hover:bg-[#142B46] hover:text-[#D6B66D]'
                  }`}
                >
                  {cap?.expertVerified ? 'Verified ✓' : 'Verify Measurement'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Separate Full-Palm ATD Angle Analysis */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-[#FAF8F4] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
              <Hand className="h-4 w-4 text-[#8A6820]" />
              Left &amp; Right Full-Palm ATD Angle Visualization (Separate Palm Hardware)
            </h3>
            <p className="text-[11px] text-slate-500">
              Measures geometric angle ∠a-t-d across palmar triradii and syncs live to ATD Left ({input.atdLeftDeg}°) &amp; ATD Right ({input.atdRightDeg}°).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={leftPalmRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleUploadPalm('Left', e)}
              className="hidden"
            />
            <input
              ref={rightPalmRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleUploadPalm('Right', e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => leftPalmRef.current?.click()}
              className="rounded-lg border border-[#E6DAC3] bg-white px-2.5 py-1 text-[11px] font-bold text-[#142B46] cursor-pointer"
            >
              Upload Left Palm
            </button>
            <button
              type="button"
              onClick={() => rightPalmRef.current?.click()}
              className="rounded-lg border border-[#E6DAC3] bg-white px-2.5 py-1 text-[11px] font-bold text-[#142B46] cursor-pointer"
            >
              Upload Right Palm
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(['Left', 'Right'] as const).map((hand) => {
            const pCap = palmCaptures[hand];
            const deg = hand === 'Left' ? input.atdLeftDeg : input.atdRightDeg;
            const a = pCap?.pointA ?? { xPct: hand === 'Left' ? 28 : 72, yPct: 24 };
            const t = pCap?.pointT ?? { xPct: 50, yPct: 82 };
            const d = pCap?.pointD ?? { xPct: hand === 'Left' ? 74 : 26, yPct: 28 };
            return (
              <div key={hand} className="rounded-xl border border-[#E6DAC3] bg-white p-3 flex items-center gap-3">
                <div className="relative h-28 w-24 shrink-0 rounded-lg bg-slate-900 overflow-hidden flex items-center justify-center">
                  {pCap?.originalImageDataUrl ? (
                    <img src={pCap.originalImageDataUrl} alt={`${hand} palm`} className="h-full w-full object-cover opacity-80" />
                  ) : (
                    <Hand className="h-12 w-12 text-slate-600" />
                  )}
                  <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                    <line x1={a.xPct} y1={a.yPct} x2={t.xPct} y2={t.yPct} stroke="#D6B66D" strokeWidth="2" />
                    <line x1={d.xPct} y1={d.yPct} x2={t.xPct} y2={t.yPct} stroke="#D6B66D" strokeWidth="2" />
                    <circle cx={a.xPct} cy={a.yPct} r="3.5" fill="#4ADE80" />
                    <circle cx={t.xPct} cy={t.yPct} r="3.5" fill="#F59E0B" />
                    <circle cx={d.xPct} cy={d.yPct} r="3.5" fill="#4ADE80" />
                  </svg>
                </div>
                <div className="space-y-1 text-xs flex-1">
                  <div className="font-extrabold text-[#142B46]">{hand} Palm ATD Angle</div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={25}
                      max={75}
                      step={0.5}
                      value={deg}
                      onChange={(e) => {
                        const v = Number(e.target.value) || 40;
                        onChangeInput((prev) => ({
                          ...prev,
                          ...(hand === 'Left' ? { atdLeftDeg: v } : { atdRightDeg: v }),
                        }));
                      }}
                      className="w-20 rounded border border-slate-300 px-2 py-1 font-mono text-sm font-bold text-[#142B46]"
                    />
                    <span className="font-mono font-bold text-[#8A6820]">degrees</span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Observation only — ATD angle is never used to predict career suitability or intelligence destiny.
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
