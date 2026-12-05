import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Fingerprint,
  Layers,
  Lock,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  DMIT_PATTERNS,
  FINGER_META,
  type DmitAssessmentInput,
  type DmitPatternCode,
  type FingerKey,
} from '../../utils/dmitEngine';
import {
  SCANNER_ADAPTERS,
  type ScannerModelId,
} from '../../utils/futronicScannerAdapters';
import {
  CAPTURE_POSITIONS,
  decodeImageToGrayscale,
  evaluateGrayscaleQuality,
  registerAndStitchThreePositions,
  THREE_POS_ALGORITHM_VERSION,
  type CapturePosition,
  type CompositeValidationStatus,
  type PositionCaptureSlot,
  type ThreePositionBiometricSession,
  type ThreePositionFingerRecord,
} from '../../utils/threePositionFingerprintEngine';
import { apiRequest } from '../../utils/api';
import { pushToast } from '../ToastProvider';

interface ThreePositionCapturePanelProps {
  token: string;
  activeScannerId: ScannerModelId;
  input: DmitAssessmentInput;
  onChangeInput: React.Dispatch<React.SetStateAction<DmitAssessmentInput>>;
  threePosFingers: Partial<Record<FingerKey, ThreePositionFingerRecord>>;
  onChangeThreePosFingers: React.Dispatch<
    React.SetStateAction<Partial<Record<FingerKey, ThreePositionFingerRecord>>>
  >;
  actorName: string;
}

const POSITION_GUIDE: Record<
  CapturePosition,
  { step: string; title: string; instruction: string; tiltDeg: number }
> = {
  LEFT: {
    step: 'STEP 1',
    title: 'Left-Side Position',
    instruction: 'Rest the left lateral edge of the finger pad gently on the platen without dragging.',
    tiltDeg: -26,
  },
  CENTRE: {
    step: 'STEP 2',
    title: 'Centre Position',
    instruction: 'Roll smoothly around the longitudinal axis to expose the central core area.',
    tiltDeg: 0,
  },
  RIGHT: {
    step: 'STEP 3',
    title: 'Right-Side Position',
    instruction: 'Continue controlled rolling to expose the right lateral delta area with overlap.',
    tiltDeg: 26,
  },
};

function statusBadgeStyle(status?: CompositeValidationStatus): string {
  switch (status) {
    case 'COMPOSITE ACCEPTED':
      return 'bg-[#ECFDF5] text-[#1E5C3E] border-[#2F7A57]/40';
    case 'COMPOSITE NEEDS REVIEW':
      return 'bg-amber-50 text-amber-900 border-amber-300';
    case 'RECAPTURE REQUIRED':
    case 'STITCHING FAILED':
      return 'bg-rose-50 text-rose-800 border-rose-300';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}

export const ThreePositionCapturePanel: React.FC<ThreePositionCapturePanelProps> = ({
  token,
  activeScannerId,
  input,
  onChangeInput,
  threePosFingers,
  onChangeThreePosFingers,
  actorName,
}) => {
  const [selectedFinger, setSelectedFinger] = useState<FingerKey>('R1');
  const [activePosition, setActivePosition] = useState<CapturePosition>('LEFT');
  const [stitching, setStitching] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const [showSideBySide, setShowSideBySide] = useState(true);
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const uploadPosRef = useRef<CapturePosition>('LEFT');

  const sessionKey = useMemo(
    () =>
      (input.profile.studentId || input.profile.fullName || 'active-session')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-'),
    [input.profile.studentId, input.profile.fullName],
  );

  // Resume incomplete 30-image session if saved on backend
  const loadSavedSession = useCallback(async () => {
    if (!sessionKey || sessionKey === 'active-session') return;
    try {
      const res = await apiRequest<{ session: ThreePositionBiometricSession | null }>(
        `/api/dmit/biometric-sessions/${encodeURIComponent(sessionKey)}`,
        {},
        token,
      );
      if (res.session?.fingers) {
        onChangeThreePosFingers(res.session.fingers);
      }
    } catch {
      // Non-fatal
    }
  }, [sessionKey, token, onChangeThreePosFingers]);

  useEffect(() => {
    void loadSavedSession();
  }, [loadSavedSession]);

  const totalCapturedSlots = useMemo(() => {
    let count = 0;
    for (const fm of FINGER_META) {
      const rec = threePosFingers[fm.key];
      if (!rec) continue;
      for (const pos of CAPTURE_POSITIONS) {
        if (rec.slots[pos]?.originalImageDataUrl) count++;
      }
    }
    return count;
  }, [threePosFingers]);

  const activeFingerMeta = FINGER_META.find((f) => f.key === selectedFinger) || FINGER_META[0];
  const activeRecord: ThreePositionFingerRecord = threePosFingers[selectedFinger] || {
    fingerKey: selectedFinger,
    slots: {},
    expertVerified: false,
  };

  const processCapturedSlot = async (
    fingerKey: FingerKey,
    position: CapturePosition,
    dataUrl: string,
    scannerModel: ScannerModelId | 'manual_upload',
  ) => {
    const buf = await decodeImageToGrayscale(dataUrl);
    const quality = evaluateGrayscaleQuality(buf);
    const slot: PositionCaptureSlot = {
      fingerKey,
      position,
      originalImageDataUrl: dataUrl,
      width: buf.width,
      height: buf.height,
      scannerModel,
      capturedAt: new Date().toISOString(),
      quality,
      processingStatus: quality.passed ? 'Captured & Valid' : 'Retake Required',
    };

    onChangeThreePosFingers((prev) => {
      const cur = prev[fingerKey] || { fingerKey, slots: {}, expertVerified: false };
      return {
        ...prev,
        [fingerKey]: {
          ...cur,
          slots: { ...cur.slots, [position]: slot },
          // Invalidate old composite when any source image is retaken
          compositeImageDataUrl: undefined,
          validation: undefined,
        },
      };
    });

    if (quality.passed) {
      pushToast(
        `${fingerKey} (${position}) captured — Quality ${quality.overallScorePct}% (Passed).`,
        'success',
      );
      if (position === 'LEFT') setActivePosition('CENTRE');
      else if (position === 'CENTRE') setActivePosition('RIGHT');
    } else {
      pushToast(
        `${fingerKey} (${position}) Quality ${quality.overallScorePct}% — Retake Required: ${quality.issues[0] || 'Low quality'}`,
        'error',
      );
    }
  };

  const handleCaptureFromScanner = async (pos: CapturePosition) => {
    setActivePosition(pos);
    const adapter = SCANNER_ADAPTERS.find((a) => a.id === activeScannerId);
    if (!adapter || adapter.id === 'external_palm_scanner') {
      pushToast('Select Futronic FS80 (Primary) or FS80H (Secondary) for finger capture.', 'error');
      return;
    }
    const frame = await adapter.captureRawFrame();
    if (!frame) {
      pushToast(
        `${adapter.getStaticSpec().model} not connected on local SDK bridge (:18491). Connect physical scanner or use Upload Grayscale Scan.`,
        'error',
      );
      return;
    }
    await processCapturedSlot(selectedFinger, pos, frame.imageDataUrl, adapter.id);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const pos = uploadPosRef.current;
    const reader = new FileReader();
    reader.onload = async () => {
      const url = String(reader.result || '');
      if (url) await processCapturedSlot(selectedFinger, pos, url, 'manual_upload');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleReconstructAndAnalyze = async () => {
    setStitching(true);
    try {
      const result = await registerAndStitchThreePositions(selectedFinger, activeRecord.slots);
      onChangeThreePosFingers((prev) => {
        const cur = prev[selectedFinger] || {
          fingerKey: selectedFinger,
          slots: {},
          expertVerified: false,
        };
        return {
          ...prev,
          [selectedFinger]: {
            ...cur,
            compositeImageDataUrl: result.compositeImageDataUrl,
            transforms: result.transforms,
            validation: result.validation,
            analysis: result.analysis,
          },
        };
      });

      if (result.validation.status === 'COMPOSITE ACCEPTED' && result.analysis) {
        onChangeInput((prev) => ({
          ...prev,
          fingers: {
            ...prev.fingers,
            [selectedFinger]: {
              pattern: result.analysis!.dmitPatternCode,
              ridgeCount: result.analysis!.autoRidgeCount,
            },
          },
        }));
        pushToast(
          `${selectedFinger}: ${result.validation.status} (${result.validation.confidencePct}%) · Auto RC ${result.analysis.autoRidgeCount}`,
          'success',
        );
      } else {
        pushToast(
          `${selectedFinger}: ${result.validation.status} — ${result.validation.notes[0]}`,
          result.validation.status === 'COMPOSITE NEEDS REVIEW' ? 'info' : 'error',
        );
      }
    } finally {
      setStitching(false);
    }
  };

  const handleSaveSession = async () => {
    setSavingSession(true);
    try {
      const payload: ThreePositionBiometricSession = {
        sessionId: sessionKey,
        studentId: input.profile.studentId,
        studentName: input.profile.fullName || 'Student',
        assessmentId: `asmt-${input.profile.reportDate}`,
        algorithmVersion: THREE_POS_ALGORITHM_VERSION,
        fingers: threePosFingers,
        updatedBy: actorName,
        updatedAt: new Date().toISOString(),
      };
      await apiRequest(
        `/api/dmit/biometric-sessions/${encodeURIComponent(sessionKey)}`,
        { method: 'POST', body: JSON.stringify(payload) },
        token,
      );
      pushToast(`Saved 3-position biometric session (${totalCapturedSlots}/30 images preserved).`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not save session.', 'error');
    } finally {
      setSavingSession(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#E6DAC3] bg-white p-4 space-y-4">
      {/* Header & 30-Image Session Progress */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC3] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#8A6820]" />
            <h3 className="font-display text-sm font-extrabold text-[#142B46]">
              Three-Position Guided Fingerprint Capture (30 Impressions: Left · Centre · Right)
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Capture in any order, resume incomplete sessions, validate rigid NCC overlap registration, and count ridges visually without overwriting originals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[#FAF5EC] border border-[#E6DAC3] px-2.5 py-1 font-mono text-xs font-extrabold text-[#142B46]">
            {totalCapturedSlots} / 30 Captured
          </span>
          <button
            type="button"
            disabled={savingSession}
            onClick={() => void handleSaveSession()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-[11px] font-bold text-[#D6B66D] hover:bg-[#1E3A5F] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {savingSession ? 'Saving...' : 'Save Session Progress'}
          </button>
        </div>
      </div>

      {/* 10-Finger Progress Selector Strip */}
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
        {FINGER_META.map((fm) => {
          const rec = threePosFingers[fm.key];
          const isSel = selectedFinger === fm.key;
          return (
            <button
              key={fm.key}
              type="button"
              onClick={() => setSelectedFinger(fm.key)}
              className={`rounded-xl border p-2 text-center transition cursor-pointer ${
                isSel
                  ? 'border-[#142B46] bg-[#142B46] text-white'
                  : 'border-[#E6DAC3] bg-[#FAF8F4] text-[#142B46] hover:bg-white'
              }`}
            >
              <div className="font-mono text-xs font-extrabold">{fm.key}</div>
              <div className="flex items-center justify-center gap-1 mt-1">
                {CAPTURE_POSITIONS.map((p) => {
                  const slot = rec?.slots[p];
                  return (
                    <span
                      key={p}
                      title={`${p}: ${slot ? `${slot.quality.overallScorePct}%` : 'Pending'}`}
                      className={`h-2 w-2 rounded-full ${
                        slot?.quality.passed
                          ? 'bg-emerald-400'
                          : slot
                            ? 'bg-rose-400'
                            : isSel
                              ? 'bg-white/25'
                              : 'bg-slate-300'
                      }`}
                    />
                  );
                })}
              </div>
              {rec?.expertVerified && (
                <div className="text-[9px] font-bold text-[#D6B66D] mt-0.5">Verified</div>
              )}
            </button>
          );
        })}
      </div>

      {/* Visual Guided Finger-Rolling Process Coach */}
      <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF8F4] p-3 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 110 70" className="h-16 w-24 shrink-0" role="img" aria-label="Guided finger rolling axis">
            <rect x="8" y="54" width="94" height="8" rx="4" fill="#142B46" />
            <g transform={`rotate(${POSITION_GUIDE[activePosition].tiltDeg} 55 48)`}>
              <rect x="40" y="12" width="30" height="42" rx="14" fill="#D6B66D" stroke="#142B46" strokeWidth="2" />
              <line x1="55" y1="18" x2="55" y2="48" stroke="#142B46" strokeWidth="1.5" strokeDasharray="2 2" />
            </g>
            <path d="M 24 22 Q 55 4 86 22" fill="none" stroke="#2F7A57" strokeWidth="2" strokeDasharray="3 2" />
          </svg>
          <div className="text-xs space-y-0.5">
            <div className="font-extrabold text-[#142B46]">
              {activeFingerMeta.fingerName} ({selectedFinger}) · {POSITION_GUIDE[activePosition].step}:{' '}
              <span className="text-[#8A6820]">{POSITION_GUIDE[activePosition].title}</span>
            </div>
            <p className="text-[11px] text-slate-700">{POSITION_GUIDE[activePosition].instruction}</p>
            <p className="text-[10px] font-semibold text-rose-700">
              Rotate smoothly around the finger&apos;s longitudinal axis — do NOT drag sideways or press hard.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {CAPTURE_POSITIONS.map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => setActivePosition(pos)}
              className={`rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                activePosition === pos
                  ? 'bg-[#142B46] text-[#D6B66D]'
                  : 'border border-[#E6DAC3] bg-white text-[#142B46]'
              }`}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Individual Capture Slots: LEFT | CENTRE | RIGHT */}
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        onChange={handleUploadFile}
        className="hidden"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {CAPTURE_POSITIONS.map((pos) => {
          const slot = activeRecord.slots[pos];
          const guide = POSITION_GUIDE[pos];
          return (
            <div
              key={pos}
              className={`rounded-xl border p-3 space-y-2 ${
                activePosition === pos
                  ? 'border-[#142B46] bg-[#FAF8F4]'
                  : 'border-[#E6DAC3] bg-white'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-[#142B46]">
                  {activeFingerMeta.fingerName} — {pos}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    slot?.quality.passed
                      ? 'bg-emerald-100 text-emerald-800'
                      : slot
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {slot ? `${slot.quality.overallScorePct}% · ${slot.processingStatus}` : 'Pending'}
                </span>
              </div>

              <div className="h-28 rounded-lg bg-slate-900 border border-slate-200 overflow-hidden flex items-center justify-center relative">
                {slot?.originalImageDataUrl ? (
                  <img
                    src={slot.originalImageDataUrl}
                    alt={`${selectedFinger} ${pos}`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="text-center text-[10px] text-slate-400 px-3">
                    <Fingerprint className="h-8 w-8 mx-auto text-slate-600 mb-1" />
                    {guide.step}: {guide.title}
                  </div>
                )}
              </div>

              {slot && (
                <div className="grid grid-cols-3 gap-1 text-[9.5px] font-mono text-slate-600 bg-white rounded border border-[#E6DAC3] p-1.5">
                  <div>Clarity: {slot.quality.metrics.ridgeClarityPct}%</div>
                  <div>Blur: {slot.quality.metrics.blurScorePct}%</div>
                  <div>Contrast: {slot.quality.metrics.contrastPct}%</div>
                  <div>Pressure: {slot.quality.metrics.pressureDistortionPct}%</div>
                  <div>Overlap: {slot.quality.metrics.overlapSuitabilityPct}%</div>
                  <div>Angle: {slot.quality.metrics.orientationDeg}°</div>
                </div>
              )}

              {slot && slot.quality.issues.length > 0 && (
                <div className="text-[10px] text-rose-700 font-semibold">
                  {slot.quality.issues[0]}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => void handleCaptureFromScanner(pos)}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#142B46] px-2 py-1.5 text-[10px] font-bold text-[#D6B66D] hover:bg-[#1E3A5F] cursor-pointer"
                >
                  <Camera className="h-3 w-3" />
                  {slot ? 'Retake Live' : 'Capture Live'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    uploadPosRef.current = pos;
                    setActivePosition(pos);
                    uploadRef.current?.click();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6DAC3] bg-white px-2 py-1.5 text-[10px] font-bold text-[#142B46] hover:bg-[#FAF5EC] cursor-pointer"
                >
                  <Upload className="h-3 w-3" />
                  Upload
                </button>
              </div>
              {slot && (
                <div className="text-[9px] font-mono text-slate-400">
                  {slot.capturedAt.slice(0, 19).replace('T', ' ')} · {slot.scannerModel}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Automatic Rigid NCC Registration, Reconstructed Validation & Visual Ridge Counting */}
      <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF8F4] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-sm font-extrabold text-[#142B46]">
                Rigid Overlap Registration, Composite Validation &amp; Automatic Ridge Counting
              </h4>
              {activeRecord.validation && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${statusBadgeStyle(
                    activeRecord.validation.status,
                  )}`}
                >
                  {activeRecord.validation.status} ({activeRecord.validation.confidencePct}%)
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              Uses rigid Normalized Cross-Correlation (NCC) without warping. Original 3 impressions are never overwritten.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSideBySide((v) => !v)}
              className="rounded-lg border border-[#E6DAC3] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#142B46] cursor-pointer"
            >
              {showSideBySide ? 'Hide Side-by-Side' : 'Inspect Side-by-Side'}
            </button>
            <button
              type="button"
              disabled={stitching}
              onClick={() => void handleReconstructAndAnalyze()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2F7A57] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1E5C3E] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {stitching ? 'Registering & Counting...' : `Reconstruct & Count ${selectedFinger}`}
            </button>
          </div>
        </div>

        {activeRecord.validation && (
          <div className="space-y-2 text-xs">
            {activeRecord.validation.notes.map((n, i) => (
              <div
                key={i}
                className={`rounded-lg px-3 py-1.5 font-semibold ${
                  activeRecord.validation!.status === 'COMPOSITE ACCEPTED'
                    ? 'bg-[#ECFDF5] text-[#1E5C3E]'
                    : 'bg-amber-50 text-amber-950'
                }`}
              >
                {n}
              </div>
            ))}

            {showSideBySide && activeRecord.compositeImageDataUrl && activeRecord.analysis && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
                {/* Reconstructed Composite with Core, Delta & Counted Ridge Dots */}
                <div className="lg:col-span-7 rounded-xl border border-[#142B46]/30 bg-white p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#142B46]">
                    <span>Validated Composite + Visual Counted Ridge Markers</span>
                    <span className="font-mono text-[#8A6820]">
                      {activeRecord.analysis.detailedPattern} ({activeRecord.analysis.dmitPatternCode}) · Auto RC:{' '}
                      {activeRecord.analysis.autoRidgeCount}
                    </span>
                  </div>
                  <div className="relative h-44 w-full rounded-lg bg-slate-900 overflow-hidden flex items-center justify-center">
                    <img
                      src={activeRecord.compositeImageDataUrl}
                      alt={`${selectedFinger} reconstructed composite`}
                      className="h-full w-full object-contain"
                    />
                    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full pointer-events-none">
                      {activeRecord.analysis.deltaPoints.map((dp, i) => (
                        <g key={i}>
                          <line
                            x1={activeRecord.analysis!.corePoint.xPct}
                            y1={activeRecord.analysis!.corePoint.yPct}
                            x2={dp.xPct}
                            y2={dp.yPct}
                            stroke="#D6B66D"
                            strokeWidth="1.2"
                            strokeDasharray="2 1.5"
                          />
                          <polygon
                            points={`${dp.xPct},${dp.yPct - 3.5} ${dp.xPct - 3.5},${dp.yPct + 3} ${dp.xPct + 3.5},${dp.yPct + 3}`}
                            fill="#F59E0B"
                          />
                        </g>
                      ))}
                      <circle
                        cx={activeRecord.analysis.corePoint.xPct}
                        cy={activeRecord.analysis.corePoint.yPct}
                        r="3.5"
                        fill="none"
                        stroke="#D6B66D"
                        strokeWidth="2"
                      />
                      {activeRecord.analysis.countedRidgeMarkers.map((pt, idx) => (
                        <circle key={idx} cx={pt.xPct} cy={pt.yPct} r="1.4" fill="#4ADE80" />
                      ))}
                    </svg>
                  </div>
                </div>

                {/* Expert Manual Correction & Verification Panel */}
                <div className="lg:col-span-5 rounded-xl border border-[#E6DAC3] bg-white p-3 space-y-2 text-xs">
                  <div className="font-extrabold text-[#142B46]">
                    Expert Review &amp; Manual Correction (Preserves Original Auto Result)
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded bg-[#FAF8F4] p-2">
                      <div className="text-slate-500">Original Auto Count</div>
                      <div className="font-mono font-extrabold text-[#142B46]">
                        {activeRecord.analysis.autoRidgeCount} (Sec: {activeRecord.analysis.secondaryAutoRidgeCount})
                      </div>
                    </div>
                    <div className="rounded bg-[#FAF8F4] p-2">
                      <div className="text-slate-500">Stitching Risks</div>
                      <div className="font-semibold text-[#142B46]">
                        Dup: {activeRecord.validation.duplicateRidgeRisk} · Dist: {activeRecord.validation.distortionRisk}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold text-slate-500">Corrected Pattern</span>
                      <select
                        value={input.fingers[selectedFinger].pattern}
                        onChange={(e) => {
                          const pat = e.target.value as DmitPatternCode;
                          onChangeInput((prev) => ({
                            ...prev,
                            fingers: {
                              ...prev.fingers,
                              [selectedFinger]: { ...prev.fingers[selectedFinger], pattern: pat },
                            },
                          }));
                        }}
                        className="rounded border border-slate-300 px-2 py-1 font-mono font-bold"
                      >
                        {DMIT_PATTERNS.map((p) => (
                          <option key={p.code} value={p.code}>
                            {p.code}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold text-slate-500">Corrected Ridge Count</span>
                      <input
                        type="number"
                        min={0}
                        max={45}
                        value={input.fingers[selectedFinger].ridgeCount}
                        onChange={(e) => {
                          const rc = Math.max(0, Math.min(45, Number(e.target.value) || 0));
                          onChangeInput((prev) => ({
                            ...prev,
                            fingers: {
                              ...prev.fingers,
                              [selectedFinger]: { ...prev.fingers[selectedFinger], ridgeCount: rc },
                            },
                          }));
                        }}
                        className="rounded border border-slate-300 px-2 py-1 font-mono font-bold"
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeThreePosFingers((prev) => ({
                        ...prev,
                        [selectedFinger]: {
                          ...activeRecord,
                          expertVerified: !activeRecord.expertVerified,
                          reviewerId: actorName,
                          verifiedAt: new Date().toISOString(),
                        },
                      }));
                    }}
                    className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold cursor-pointer ${
                      activeRecord.expertVerified
                        ? 'bg-[#2F7A57] text-white'
                        : 'bg-[#142B46] text-[#D6B66D]'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    {activeRecord.expertVerified
                      ? 'Expert Verified & Locked ✓'
                      : 'Approve & Verify Finger Measurement'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
