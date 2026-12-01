import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bus,
  Clapperboard,
  ExternalLink,
  Eye,
  FlaskConical,
  LayoutDashboard,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react';

export type PublicLang = 'en' | 'hi';

interface PublicInteractivePreviewProps {
  lang: PublicLang;
  onOpenLogin: () => void;
  onStartTrial?: () => void;
}

type PreviewTab = 'perception' | 'lab' | 'storyboards' | 'control_room';

// ---------------- 1. PERCEPTION GAMES DATA ----------------
interface StroopRound {
  word: string;
  inkColorName: 'Red' | 'Blue' | 'Green' | 'Amber';
  inkHex: string;
}

const STROOP_ROUNDS: StroopRound[] = [
  { word: 'BLUE', inkColorName: 'Red', inkHex: '#DC2626' },
  { word: 'GREEN', inkColorName: 'Blue', inkHex: '#2563EB' },
  { word: 'RED', inkColorName: 'Green', inkHex: '#16A34A' },
  { word: 'AMBER', inkColorName: 'Blue', inkHex: '#2563EB' },
  { word: 'BLUE', inkColorName: 'Amber', inkHex: '#D97706' },
];

const STROOP_CHOICES: Array<{ name: StroopRound['inkColorName']; bg: string }> = [
  { name: 'Red', bg: 'bg-red-600 hover:bg-red-700' },
  { name: 'Blue', bg: 'bg-blue-600 hover:bg-blue-700' },
  { name: 'Green', bg: 'bg-emerald-600 hover:bg-emerald-700' },
  { name: 'Amber', bg: 'bg-amber-500 hover:bg-amber-600' },
];

interface MatrixPuzzle {
  title: string;
  hint: string;
  gridSize: number;
  oddIndex: number;
  baseSymbol: string;
  oddSymbol: string;
}

const MATRIX_PUZZLES: MatrixPuzzle[] = [
  {
    title: 'Level 1 · Orientation Discrimination',
    hint: 'Spot the single arrow pointing in a different direction.',
    gridSize: 9,
    oddIndex: 5,
    baseSymbol: '↗',
    oddSymbol: '↘',
  },
  {
    title: 'Level 2 · Geometric Form Perception',
    hint: 'Spot the single shape that breaks the visual matrix.',
    gridSize: 12,
    oddIndex: 9,
    baseSymbol: '◈',
    oddSymbol: '◇',
  },
  {
    title: 'Level 3 · High-Speed Symbol Scan',
    hint: 'Find the one inverted symbol in the 4×4 grid.',
    gridSize: 16,
    oddIndex: 11,
    baseSymbol: '◩',
    oddSymbol: '◪',
  },
];

// ---------------- 3. LIVE STORYBOARD PREVIEWS ----------------
const FEATURED_STORYBOARDS = [
  {
    id: 'phy-01',
    subject: 'Class 11 Physics',
    chapter: 'Ch 1 · Units & Measurement',
    url: '/storyboards/physics/ch-01.html',
    accent: '#142B46',
  },
  {
    id: 'phy-11',
    subject: 'Class 11 Physics',
    chapter: 'Ch 11 · Thermodynamics',
    url: '/storyboards/physics/ch-11.html',
    accent: '#0369A1',
  },
  {
    id: 'eng-01',
    subject: 'Class 11–12 English',
    chapter: 'Ch 1 · The Portrait of a Lady',
    url: '/storyboards/english/ch-01.html',
    accent: '#9F1239',
  },
  {
    id: 'hin-01',
    subject: 'कक्षा 11–12 हिंदी',
    chapter: 'Ch 1 · नमक का दारोगा',
    url: '/storyboards/hindi/ch-01.html',
    accent: '#B45309',
  },
];

export const PublicInteractivePreview: React.FC<PublicInteractivePreviewProps> = ({
  onOpenLogin,
  onStartTrial,
}) => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('lab');

  // Perception Game 1: Stroop Focus
  const [perceptionGame, setPerceptionGame] = useState<'stroop' | 'matrix'>('stroop');
  const [stroopIndex, setStroopIndex] = useState(0);
  const [stroopCorrect, setStroopCorrect] = useState(0);
  const [stroopStartMs, setStroopStartMs] = useState<number>(() => Date.now());
  const [stroopReactionList, setStroopReactionList] = useState<number[]>([]);
  const [stroopDone, setStroopDone] = useState(false);

  // Perception Game 2: Visual Matrix
  const [matrixLevel, setMatrixLevel] = useState(0);
  const [matrixStatus, setMatrixStatus] = useState<'playing' | 'wrong' | 'cleared'>('playing');

  // Lab Simulation State (Ohm's Law + Soroban visible side-by-side on desktop)
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(6);
  const [sorobanRods, setSorobanRods] = useState<Array<{ heaven: boolean; earth: number }>>([
    { heaven: false, earth: 0 }, // Thousands
    { heaven: false, earth: 2 }, // Hundreds
    { heaven: true, earth: 1 }, // Tens (60)
    { heaven: false, earth: 4 }, // Units (4) -> 264
  ]);

  // Storyboard Preview State
  const [selectedStoryboard, setSelectedStoryboard] = useState(FEATURED_STORYBOARDS[0]);

  const currentAmps = useMemo(() => +(voltage / resistance).toFixed(2), [voltage, resistance]);
  const powerWatts = useMemo(() => +(voltage * currentAmps).toFixed(1), [voltage, currentAmps]);
  const bulbGlow = Math.min(1, powerWatts / 48);

  const sorobanValue = useMemo(() => {
    const multipliers = [1000, 100, 10, 1];
    return sorobanRods.reduce(
      (sum, rod, idx) => sum + ((rod.heaven ? 5 : 0) + rod.earth) * multipliers[idx],
      0,
    );
  }, [sorobanRods]);

  function handleStroopPick(choice: StroopRound['inkColorName']) {
    if (stroopDone) return;
    const round = STROOP_ROUNDS[stroopIndex];
    const elapsed = Math.max(150, Math.min(5000, Date.now() - stroopStartMs));
    const nextReactions = [...stroopReactionList, elapsed];
    setStroopReactionList(nextReactions);
    if (choice === round.inkColorName) {
      setStroopCorrect((c) => c + 1);
    }
    if (stroopIndex + 1 >= STROOP_ROUNDS.length) {
      setStroopDone(true);
    } else {
      setStroopIndex((i) => i + 1);
      setStroopStartMs(Date.now());
    }
  }

  function resetStroop() {
    setStroopIndex(0);
    setStroopCorrect(0);
    setStroopReactionList([]);
    setStroopDone(false);
    setStroopStartMs(Date.now());
  }

  function handleMatrixClick(idx: number) {
    const puzzle = MATRIX_PUZZLES[matrixLevel];
    if (idx === puzzle.oddIndex) {
      if (matrixLevel + 1 >= MATRIX_PUZZLES.length) {
        setMatrixStatus('cleared');
      } else {
        setMatrixLevel((l) => l + 1);
        setMatrixStatus('playing');
      }
    } else {
      setMatrixStatus('wrong');
    }
  }

  function resetMatrix() {
    setMatrixLevel(0);
    setMatrixStatus('playing');
  }

  function toggleHeaven(rodIdx: number) {
    setSorobanRods((prev) =>
      prev.map((r, i) => (i === rodIdx ? { ...r, heaven: !r.heaven } : r)),
    );
  }

  function setEarthCount(rodIdx: number, count: number) {
    setSorobanRods((prev) =>
      prev.map((r, i) => (i === rodIdx ? { ...r, earth: r.earth === count ? count - 1 : count } : r)),
    );
  }

  const avgReactionMs =
    stroopReactionList.length > 0
      ? Math.round(stroopReactionList.reduce((a, b) => a + b, 0) / stroopReactionList.length)
      : 0;

  return (
    <div
      className="rounded-3xl border border-[#DFD2B8] bg-white shadow-2xl shadow-[#142B46]/10 overflow-hidden"
      data-testid="public-interactive-showcase"
    >
      {/* macOS-Style Live Product Playground Chrome */}
      <div className="border-b border-[#E6DAC3] bg-[#FAF5EC] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="ml-2 font-mono text-[11px] font-semibold text-slate-500">
            thecounsellorai.com · Live Product Playground
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6B66D]/60 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#142B46]">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Interactive Inside-Portal Demo
        </span>
      </div>

      {/* 4-Tab Playground Navigation Bar */}
      <div className="border-b border-slate-200 bg-white px-4 sm:px-6 py-3.5">
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-2"
          role="tablist"
          aria-label="Live Product Playground"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'perception'}
            data-testid="showcase-tab-perception"
            onClick={() => setActiveTab('perception')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all min-h-[44px] ${
              activeTab === 'perception'
                ? 'border-[#142B46] bg-[#142B46] text-white shadow-sm'
                : 'border-slate-200 bg-[#FAF5EC]/70 text-slate-700 hover:border-[#D6B66D] hover:bg-white'
            }`}
          >
            <Eye className={`h-4 w-4 ${activeTab === 'perception' ? 'text-[#D6B66D]' : 'text-[#142B46]'}`} />
            Perception Games
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lab'}
            data-testid="showcase-tab-lab"
            onClick={() => setActiveTab('lab')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all min-h-[44px] ${
              activeTab === 'lab'
                ? 'border-[#142B46] bg-[#142B46] text-white shadow-sm'
                : 'border-slate-200 bg-[#FAF5EC]/70 text-slate-700 hover:border-[#D6B66D] hover:bg-white'
            }`}
          >
            <FlaskConical className={`h-4 w-4 ${activeTab === 'lab' ? 'text-[#D6B66D]' : 'text-[#142B46]'}`} />
            Interactive Lab Sims
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'storyboards'}
            data-testid="showcase-tab-storyboards"
            onClick={() => setActiveTab('storyboards')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all min-h-[44px] ${
              activeTab === 'storyboards'
                ? 'border-[#142B46] bg-[#142B46] text-white shadow-sm'
                : 'border-slate-200 bg-[#FAF5EC]/70 text-slate-700 hover:border-[#D6B66D] hover:bg-white'
            }`}
          >
            <Clapperboard className={`h-4 w-4 ${activeTab === 'storyboards' ? 'text-[#D6B66D]' : 'text-[#142B46]'}`} />
            48 Live Storyboards
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'control_room'}
            data-testid="showcase-tab-control-room"
            onClick={() => setActiveTab('control_room')}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all min-h-[44px] ${
              activeTab === 'control_room'
                ? 'border-[#142B46] bg-[#142B46] text-white shadow-sm'
                : 'border-slate-200 bg-[#FAF5EC]/70 text-slate-700 hover:border-[#D6B66D] hover:bg-white'
            }`}
          >
            <LayoutDashboard className={`h-4 w-4 ${activeTab === 'control_room' ? 'text-[#D6B66D]' : 'text-[#142B46]'}`} />
            Principal Control Room
          </button>
        </div>
      </div>

      {/* TAB 1: PERCEPTION & COGNITIVE GAMES */}
      {activeTab === 'perception' && (
        <div className="p-5 sm:p-8 space-y-6" data-testid="showcase-panel-perception">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-[#FAF5EC] p-1 border border-[#E6DAC3]">
              <button
                type="button"
                onClick={() => setPerceptionGame('stroop')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  perceptionGame === 'stroop'
                    ? 'bg-[#142B46] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. Stroop Perceptual Focus
              </button>
              <button
                type="button"
                onClick={() => setPerceptionGame('matrix')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  perceptionGame === 'matrix'
                    ? 'bg-[#142B46] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. Visual Matrix Perception
              </button>
            </div>
            <span className="text-xs font-medium text-slate-500">
              From inside Rai Plus VCIP Cognitive &amp; Perception Suite (6 Domains)
            </span>
          </div>

          {perceptionGame === 'stroop' ? (
            <div className="rounded-2xl border border-[#E6DAC3] bg-[#FAF5EC]/55 p-6 sm:p-8 text-center space-y-6">
              {!stroopDone ? (
                <>
                  <div className="space-y-1">
                    <span className="inline-block rounded-full bg-[#142B46] px-3 py-0.5 text-[11px] font-bold text-[#F3D892]">
                      Round {stroopIndex + 1} of {STROOP_ROUNDS.length}
                    </span>
                    <p className="text-sm font-semibold text-slate-700">
                      Tap the <strong>INK COLOR</strong> of the word below — ignore what the word spells!
                    </p>
                  </div>

                  <div className="py-4">
                    <span
                      className="font-display text-5xl sm:text-6xl font-black tracking-wider select-none"
                      style={{ color: STROOP_ROUNDS[stroopIndex].inkHex }}
                    >
                      {STROOP_ROUNDS[stroopIndex].word}
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3">
                    {STROOP_CHOICES.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => handleStroopPick(c.name)}
                        className={`rounded-xl px-6 py-3 text-sm font-bold text-white shadow-xs transition-transform active:scale-95 min-w-[100px] min-h-[44px] ${c.bg}`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4 py-2">
                  <Sparkles className="h-8 w-8 text-[#B88D38] mx-auto" />
                  <h4 className="text-xl font-bold text-[#142B46]">
                    Perceptual Focus Score: {stroopCorrect} / {STROOP_ROUNDS.length}
                  </h4>
                  <p className="text-sm text-slate-600">
                    Average perceptual response time:{' '}
                    <strong className="text-[#142B46]">{avgReactionMs} ms</strong>. Inside Rai Plus, students build selective attention &amp; visual processing speed over 3 tracked cycles.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetStroop}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Play Again
                    </button>
                    {onStartTrial && (
                      <button
                        type="button"
                        onClick={onStartTrial}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
                      >
                        Unlock Full Cognitive Suite (7-Day Trial)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E6DAC3] bg-[#FAF5EC]/55 p-6 sm:p-8 text-center space-y-5">
              {matrixStatus === 'cleared' ? (
                <div className="space-y-4 py-2">
                  <Sparkles className="h-8 w-8 text-emerald-600 mx-auto" />
                  <h4 className="text-xl font-bold text-[#142B46]">
                    All 3 Visual Perception Levels Cleared!
                  </h4>
                  <p className="text-sm text-slate-600">
                    Visual discrimination and spatial scanning are core pillars of our VCIP Cognitive &amp; SSB PPDT training.
                  </p>
                  <button
                    type="button"
                    onClick={resetMatrix}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Replay Visual Matrix
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <span className="inline-block rounded-full bg-[#142B46] px-3 py-0.5 text-[11px] font-bold text-[#F3D892]">
                      {MATRIX_PUZZLES[matrixLevel].title}
                    </span>
                    <p className="text-sm font-medium text-slate-700">
                      {MATRIX_PUZZLES[matrixLevel].hint}
                    </p>
                    {matrixStatus === 'wrong' && (
                      <p className="text-xs font-semibold text-rose-600">
                        Not that tile — scan carefully and tap the odd one out!
                      </p>
                    )}
                  </div>
                  <div
                    className={`mx-auto grid gap-2.5 max-w-xs ${
                      MATRIX_PUZZLES[matrixLevel].gridSize === 9 ? 'grid-cols-3' : 'grid-cols-4'
                    }`}
                  >
                    {Array.from({ length: MATRIX_PUZZLES[matrixLevel].gridSize }).map((_, idx) => {
                      const isOdd = idx === MATRIX_PUZZLES[matrixLevel].oddIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleMatrixClick(idx)}
                          className="flex h-14 items-center justify-center rounded-xl border border-slate-300 bg-white text-2xl font-bold text-[#142B46] hover:border-[#D6B66D] hover:bg-[#FAF5EC] transition-colors"
                        >
                          {isOdd
                            ? MATRIX_PUZZLES[matrixLevel].oddSymbol
                            : MATRIX_PUZZLES[matrixLevel].baseSymbol}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE LAB SIMULATIONS (SPLIT OHM'S LAW CIRCUIT + VIRTUAL SOROBAN ABACUS) */}
      {activeTab === 'lab' && (
        <div className="p-5 sm:p-7" data-testid="showcase-panel-lab">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left 7 Cols: Dark-Navy Glowing Physics Ohm's Law Circuit Lab */}
            <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#0B192B] via-[#142B46] to-[#1A3657] p-5 sm:p-6 text-white flex flex-col justify-between gap-5 border border-[#244369]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F3D892]">
                    <Zap className="h-3.5 w-3.5" />
                    Physics Interactive Lab · V = I × R
                  </span>
                  <h4 className="text-base sm:text-lg font-bold mt-0.5">
                    Ohm’s Law Circuit Simulator
                  </h4>
                </div>
                <span className="rounded-lg bg-white/10 border border-white/15 px-3 py-1 font-mono text-xs font-extrabold text-[#F3D892]">
                  {voltage}V = {currentAmps}A × {resistance}Ω
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-7">
                  <svg
                    viewBox="0 0 320 200"
                    className="w-full rounded-xl border border-white/10 bg-[#081322] p-2.5"
                  >
                    <rect
                      x="44"
                      y="42"
                      width="232"
                      height="116"
                      rx="16"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="3.5"
                    />
                    <rect
                      x="26"
                      y="74"
                      width="36"
                      height="52"
                      rx="6"
                      fill="#1E293B"
                      stroke="#D6B66D"
                      strokeWidth="2"
                    />
                    <text
                      x="44"
                      y="104"
                      textAnchor="middle"
                      fill="#FDE047"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {voltage}V
                    </text>
                    <rect
                      x="115"
                      y="144"
                      width="90"
                      height="28"
                      rx="6"
                      fill="#065F46"
                      stroke="#34D399"
                      strokeWidth="2"
                    />
                    <text
                      x="160"
                      y="162"
                      textAnchor="middle"
                      fill="#ECFDF5"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      R = {resistance}Ω
                    </text>
                    <circle
                      cx="160"
                      cy="42"
                      r={22 + bulbGlow * 16}
                      fill="#FACC15"
                      opacity={0.18 + bulbGlow * 0.48}
                    />
                    <circle
                      cx="160"
                      cy="42"
                      r="18"
                      fill="#FEF08A"
                      stroke="#CA8A04"
                      strokeWidth="2.5"
                    />
                    <text
                      x="160"
                      y="46"
                      textAnchor="middle"
                      fill="#713F12"
                      fontSize="11"
                      fontWeight="bold"
                    >
                      {powerWatts}W
                    </text>
                    <circle
                      cx="276"
                      cy="100"
                      r="22"
                      fill="#1E293B"
                      stroke="#60A5FA"
                      strokeWidth="2.5"
                    />
                    <text
                      x="276"
                      y="104"
                      textAnchor="middle"
                      fill="#E0F2FE"
                      fontSize="11"
                      fontWeight="bold"
                    >
                      {currentAmps}A
                    </text>
                  </svg>
                </div>

                <div className="sm:col-span-5 space-y-4">
                  <label className="block space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-200">Voltage (V)</span>
                      <span className="font-mono text-[#F3D892]">{voltage} V</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={24}
                      step={2}
                      value={voltage}
                      onChange={(e) => setVoltage(Number(e.target.value))}
                      aria-label="Battery Voltage"
                      className="w-full accent-[#D6B66D] cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-200">Resistance (Ω)</span>
                      <span className="font-mono text-emerald-300">{resistance} Ω</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={20}
                      step={2}
                      value={resistance}
                      onChange={(e) => setResistance(Number(e.target.value))}
                      aria-label="Load Resistance"
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </label>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-xl bg-white/10 border border-white/10 p-2.5 text-center">
                      <p className="text-[10px] text-slate-300">Current</p>
                      <p className="font-mono text-sm font-extrabold text-sky-300">{currentAmps}A</p>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/10 p-2.5 text-center">
                      <p className="text-[10px] text-slate-300">Power</p>
                      <p className="font-mono text-sm font-extrabold text-[#F3D892]">{powerWatts}W</p>
                    </div>
                    <div className="rounded-xl bg-white/10 border border-white/10 p-2.5 text-center">
                      <p className="text-[10px] text-slate-300">Glow</p>
                      <p className="font-mono text-sm font-extrabold text-emerald-300">
                        {Math.round(bulbGlow * 100)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Maths Virtual Soroban Abacus */}
            <div className="lg:col-span-5 rounded-2xl border border-[#E6DAC3] bg-[#FAF5EC]/70 p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#937024]">
                    Maths Mental Speed Lab
                  </span>
                  <h4 className="text-base font-bold text-[#142B46] mt-0.5">
                    Virtual Soroban Abacus
                  </h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Tap Heaven (5) &amp; Earth (1) beads to calculate live.
                  </p>
                </div>
                <div className="rounded-xl bg-[#142B46] px-3.5 py-2 text-[#F3D892] font-mono text-lg font-extrabold shrink-0">
                  {sorobanValue.toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {['1000s', '100s', '10s', '1s'].map((label, rodIdx) => {
                  const rod = sorobanRods[rodIdx];
                  return (
                    <div
                      key={label}
                      className="rounded-xl border border-[#D6B66D]/60 bg-white p-2.5 flex flex-col items-center gap-1.5"
                    >
                      <span className="text-[10px] font-bold text-[#937024]">{label}</span>
                      <button
                        type="button"
                        onClick={() => toggleHeaven(rodIdx)}
                        className={`h-6 w-11 rounded-full border-2 text-[10px] font-bold transition-all ${
                          rod.heaven
                            ? 'bg-[#D6B66D] border-[#937024] text-[#142B46] translate-y-1'
                            : 'bg-[#FAF5EC] border-[#D6B66D] text-[#937024]'
                        }`}
                      >
                        5
                      </button>
                      <div className="h-1 w-full rounded bg-[#142B46]/70 my-0.5" />
                      <div className="space-y-1">
                        {[1, 2, 3, 4].map((beadNum) => {
                          const active = rod.earth >= beadNum;
                          return (
                            <button
                              key={beadNum}
                              type="button"
                              onClick={() => setEarthCount(rodIdx, beadNum)}
                              className={`block h-5 w-11 rounded-full border-2 text-[10px] font-bold transition-all ${
                                active
                                  ? 'bg-[#142B46] border-[#0B192B] text-white -translate-y-0.5'
                                  : 'bg-white border-slate-300 text-slate-500'
                              }`}
                            >
                              1
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-[11px] text-slate-600 text-center">
                11 interactive Physics, Chemistry &amp; Maths labs included inside Class Learning Hub.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE ANIMATED CHAPTER STORYBOARDS PREVIEW */}
      {activeTab === 'storyboards' && (
        <div className="p-5 sm:p-6 space-y-4" data-testid="showcase-panel-storyboards">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {FEATURED_STORYBOARDS.map((sb) => {
                const active = selectedStoryboard.id === sb.id;
                return (
                  <button
                    key={sb.id}
                    type="button"
                    onClick={() => setSelectedStoryboard(sb)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'text-white shadow-xs'
                        : 'bg-[#FAF5EC] text-slate-700 border border-[#E6DAC3] hover:bg-slate-100'
                    }`}
                    style={active ? { backgroundColor: sb.accent } : undefined}
                  >
                    {sb.subject} · {sb.chapter}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <a
                href={selectedStoryboard.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Fullscreen
              </a>
              {onStartTrial && (
                <button
                  type="button"
                  onClick={onStartTrial}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C]"
                >
                  Unlock All 48 Storyboards
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6DAC3] overflow-hidden bg-[#faf9f5] h-[460px]">
            <iframe
              key={selectedStoryboard.id}
              src={selectedStoryboard.url}
              title={selectedStoryboard.chapter}
              className="w-full h-full border-0 block"
              loading="lazy"
            />
          </div>
        </div>
      )}

      {/* TAB 4: PRINCIPAL CONTROL ROOM LIVE PREVIEW */}
      {activeTab === 'control_room' && (
        <div className="p-5 sm:p-7 bg-gradient-to-br from-[#0B192B] via-[#142B46] to-[#1A3555] text-white space-y-5" data-testid="showcase-panel-control-room">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3D892]">
                Executive Multi-Campus Command Desk
              </p>
              <h4 className="text-lg font-bold mt-0.5">
                Principal &amp; Director Live Control Room Preview
              </h4>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] px-4 py-2 text-xs font-extrabold text-[#142B46] hover:bg-[#E7C97F]"
            >
              Open Live Principal Portal
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold">Live Campus Attendance</span>
                <Activity className="h-4 w-4 text-sky-300" />
              </div>
              <p className="font-mono text-2xl font-extrabold text-white">One-Go Batch Sync</p>
              <svg viewBox="0 0 220 64" className="w-full h-14">
                <defs>
                  <linearGradient id="crSpark" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#D6B66D" />
                  </linearGradient>
                </defs>
                <path
                  d="M4 52 C 30 48, 42 22, 68 30 S 110 14, 140 24 S 182 8, 216 14"
                  fill="none"
                  stroke="url(#crSpark)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
              <p className="text-[11px] text-slate-300">
                Class attendance, absentee streaks &amp; parent SMS alerts updated in 30 seconds.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold">Finance 360° &amp; Fee Recovery</span>
                <Wallet className="h-4 w-4 text-emerald-300" />
              </div>
              <p className="font-mono text-2xl font-extrabold text-emerald-300">+25–40% Faster</p>
              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Monthly Ledger &amp; Sibling Billing</span>
                  <span className="text-[#F3D892] font-bold">Automated</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#D6B66D] to-emerald-400" />
                </div>
              </div>
              <p className="text-[11px] text-slate-300">
                Zero receipt leakage with automated defaulter reminders &amp; staff payroll audit trails.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold">Gate Safety &amp; Bus GPS</span>
                <Bus className="h-4 w-4 text-[#F3D892]" />
              </div>
              <p className="font-mono text-2xl font-extrabold text-[#F3D892]">100% Live Logs</p>
              <ul className="space-y-1.5 text-[11px] text-slate-200">
                <li className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  Digital Visitor Register &amp; Photo Gate Pass
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  Morning/Evening Bus Boarding + Parent SMS
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Clean Footer Strip */}
      <div className="border-t border-[#E6DAC3] bg-[#FAF5EC]/70 px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
        <span>
          All Perception Games, Science/Maths Labs, 48 Storyboards &amp; Control Room are included inside Rai Plus.
        </span>
        <button
          type="button"
          onClick={onOpenLogin}
          className="font-bold text-[#142B46] hover:underline"
        >
          Sign in to Full Portal →
        </button>
      </div>
    </div>
  );
};
