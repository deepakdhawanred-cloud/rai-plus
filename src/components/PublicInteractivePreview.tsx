import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clapperboard,
  ExternalLink,
  Eye,
  FlaskConical,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';

export type PublicLang = 'en' | 'hi';

interface PublicInteractivePreviewProps {
  lang: PublicLang;
  onOpenLogin: () => void;
  onStartTrial?: () => void;
}

type PreviewTab = 'perception' | 'lab' | 'storyboards';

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
    accent: '#0284C7',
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
    accent: '#E11D48',
  },
  {
    id: 'hin-01',
    subject: 'कक्षा 11–12 हिंदी',
    chapter: 'Ch 1 · नमक का दारोगा',
    url: '/storyboards/hindi/ch-01.html',
    accent: '#D97706',
  },
];

export const PublicInteractivePreview: React.FC<PublicInteractivePreviewProps> = ({
  onOpenLogin,
  onStartTrial,
}) => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('perception');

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

  // Lab Simulation State
  const [labMode, setLabMode] = useState<'circuit' | 'soroban'>('circuit');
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
      className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      data-testid="public-interactive-showcase"
    >
      {/* Clean 3-Tab Top Bar */}
      <div className="border-b border-slate-200 bg-[#142B46] px-4 sm:px-6 py-4 text-white flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Live Inside-Portal Experience
          </p>
          <h3 className="text-base sm:text-lg font-bold mt-0.5">
            Try Perception Games, Interactive Lab Simulations &amp; Animated Storyboards
          </h3>
        </div>

        <div
          className="flex flex-wrap gap-1.5 rounded-xl bg-white/10 p-1 border border-white/15"
          role="tablist"
          aria-label="Interactive product showcase"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'perception'}
            data-testid="showcase-tab-perception"
            onClick={() => setActiveTab('perception')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              activeTab === 'perception'
                ? 'bg-amber-400 text-slate-950 shadow-xs'
                : 'text-slate-200 hover:text-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Perception Games
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lab'}
            data-testid="showcase-tab-lab"
            onClick={() => setActiveTab('lab')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              activeTab === 'lab'
                ? 'bg-emerald-400 text-slate-950 shadow-xs'
                : 'text-slate-200 hover:text-white'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Interactive Lab Sims
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'storyboards'}
            data-testid="showcase-tab-storyboards"
            onClick={() => setActiveTab('storyboards')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              activeTab === 'storyboards'
                ? 'bg-violet-400 text-slate-950 shadow-xs'
                : 'text-slate-200 hover:text-white'
            }`}
          >
            <Clapperboard className="h-3.5 w-3.5" />
            Live Storyboards
          </button>
        </div>
      </div>

      {/* TAB 1: PERCEPTION & COGNITIVE GAMES */}
      {activeTab === 'perception' && (
        <div className="p-5 sm:p-8 space-y-6" data-testid="showcase-panel-perception">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setPerceptionGame('stroop')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  perceptionGame === 'stroop'
                    ? 'bg-[#142B46] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. Stroop Perceptual Focus
              </button>
              <button
                type="button"
                onClick={() => setPerceptionGame('matrix')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  perceptionGame === 'matrix'
                    ? 'bg-[#142B46] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. Visual Matrix Perception
              </button>
            </div>
            <span className="text-xs text-slate-500">
              From inside Rai Plus VCIP Cognitive &amp; Perception Suite (6 Domains)
            </span>
          </div>

          {perceptionGame === 'stroop' ? (
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 text-center space-y-6">
              {!stroopDone ? (
                <>
                  <div className="space-y-1">
                    <span className="inline-block rounded-full bg-blue-100 px-3 py-0.5 text-[11px] font-bold text-blue-900">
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
                  <Sparkles className="h-8 w-8 text-amber-500 mx-auto" />
                  <h4 className="text-xl font-bold text-slate-900">
                    Perceptual Focus Score: {stroopCorrect} / {STROOP_ROUNDS.length}
                  </h4>
                  <p className="text-sm text-slate-600">
                    Average perceptual response time: <strong className="text-slate-900">{avgReactionMs} ms</strong>. Inside Rai Plus, students build selective attention &amp; visual processing speed over 3 tracked cycles.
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
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 text-center space-y-5">
              {matrixStatus === 'cleared' ? (
                <div className="space-y-4 py-2">
                  <Sparkles className="h-8 w-8 text-emerald-600 mx-auto" />
                  <h4 className="text-xl font-bold text-slate-900">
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
                    <span className="inline-block rounded-full bg-violet-100 px-3 py-0.5 text-[11px] font-bold text-violet-900">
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
                      MATRIX_PUZZLES[matrixLevel].gridSize === 9
                        ? 'grid-cols-3'
                        : 'grid-cols-4'
                    }`}
                  >
                    {Array.from({ length: MATRIX_PUZZLES[matrixLevel].gridSize }).map((_, idx) => {
                      const isOdd = idx === MATRIX_PUZZLES[matrixLevel].oddIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleMatrixClick(idx)}
                          className="flex h-14 items-center justify-center rounded-xl border border-slate-300 bg-white text-2xl font-bold text-[#142B46] hover:border-[#142B46] hover:bg-blue-50 transition-colors"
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

      {/* TAB 2: INTERACTIVE LAB SIMULATIONS (OHM'S LAW CIRCUIT + VIRTUAL SOROBAN ABACUS) */}
      {activeTab === 'lab' && (
        <div className="p-5 sm:p-8 space-y-6" data-testid="showcase-panel-lab">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setLabMode('circuit')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  labMode === 'circuit'
                    ? 'bg-[#142B46] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. Physics · Ohm’s Law Circuit Lab
              </button>
              <button
                type="button"
                onClick={() => setLabMode('soroban')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                  labMode === 'soroban'
                    ? 'bg-[#142B46] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. Maths · Virtual Soroban Abacus
              </button>
            </div>
            <span className="text-xs text-slate-500">
              11 Interactive Science &amp; Maths Simulation Labs inside Class Learning Hub
            </span>
          </div>

          {labMode === 'circuit' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-500" />
                    Interactive Ohm’s Law Simulator (V = I × R)
                  </h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Slide Voltage and Resistance to observe real-time current (Amperes) and bulb power brightness (Watts).
                  </p>
                </div>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-700">Battery Voltage (V)</span>
                    <span className="font-mono text-blue-900">{voltage} V</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={24}
                    step={2}
                    value={voltage}
                    onChange={(e) => setVoltage(Number(e.target.value))}
                    className="w-full accent-[#142B46] cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-700">Load Resistance (R)</span>
                    <span className="font-mono text-emerald-800">{resistance} Ω</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={20}
                    step={2}
                    value={resistance}
                    onChange={(e) => setResistance(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-[10px] font-semibold text-slate-500">Current (I = V/R)</p>
                    <p className="font-mono text-lg font-extrabold text-blue-900">{currentAmps} A</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-[10px] font-semibold text-slate-500">Power (P = V·I)</p>
                    <p className="font-mono text-lg font-extrabold text-amber-600">{powerWatts} W</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                    <p className="text-[10px] font-semibold text-slate-500">Bulb Output</p>
                    <p className="font-mono text-lg font-extrabold text-emerald-700">
                      {Math.round(bulbGlow * 100)}%
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex items-center justify-center">
                <svg viewBox="0 0 320 200" className="w-full max-w-sm rounded-xl border border-slate-200 bg-[#0F172A] p-3">
                  {/* Circuit wire loop */}
                  <rect x="44" y="42" width="232" height="116" rx="16" fill="none" stroke="#38BDF8" strokeWidth="4" />
                  {/* Battery on left */}
                  <rect x="26" y="74" width="36" height="52" rx="6" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
                  <text x="44" y="104" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="bold">
                    {voltage}V
                  </text>
                  {/* Resistor on bottom */}
                  <rect x="115" y="144" width="90" height="28" rx="6" fill="#065F46" stroke="#34D399" strokeWidth="2" />
                  <text x="160" y="162" textAnchor="middle" fill="#ECFDF5" fontSize="12" fontWeight="bold">
                    R = {resistance}Ω
                  </text>
                  {/* Glowing Bulb on top */}
                  <circle
                    cx="160"
                    cy="42"
                    r={22 + bulbGlow * 14}
                    fill="#FACC15"
                    opacity={0.15 + bulbGlow * 0.45}
                  />
                  <circle cx="160" cy="42" r="18" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
                  <text x="160" y="46" textAnchor="middle" fill="#713F12" fontSize="11" fontWeight="bold">
                    {powerWatts}W
                  </text>
                  {/* Ammeter on right */}
                  <circle cx="276" cy="100" r="22" fill="#1E293B" stroke="#60A5FA" strokeWidth="2.5" />
                  <text x="276" y="104" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="bold">
                    {currentAmps}A
                  </text>
                </svg>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Virtual Soroban Abacus (Tap Heaven = 5 &amp; Earth = 1 Beads)
                  </h4>
                  <p className="text-xs text-slate-600">
                    Used inside our Interactive Learning Lab to build mental calculation speed.
                  </p>
                </div>
                <div className="rounded-xl bg-[#142B46] px-4 py-2 text-white font-mono text-xl font-extrabold">
                  Value: {sorobanValue.toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
                {['1000s', '100s', '10s', '1s'].map((label, rodIdx) => {
                  const rod = sorobanRods[rodIdx];
                  return (
                    <div
                      key={label}
                      className="rounded-xl border border-amber-300 bg-amber-50/70 p-3 flex flex-col items-center gap-2"
                    >
                      <span className="text-[10px] font-bold text-amber-900">{label}</span>
                      <button
                        type="button"
                        onClick={() => toggleHeaven(rodIdx)}
                        className={`h-7 w-12 rounded-full border-2 text-[10px] font-bold transition-all ${
                          rod.heaven
                            ? 'bg-amber-600 border-amber-800 text-white translate-y-1.5'
                            : 'bg-white border-amber-400 text-amber-900'
                        }`}
                      >
                        5
                      </button>
                      <div className="h-1 w-full rounded bg-amber-900/70 my-0.5" />
                      <div className="space-y-1.5">
                        {[1, 2, 3, 4].map((beadNum) => {
                          const active = rod.earth >= beadNum;
                          return (
                            <button
                              key={beadNum}
                              type="button"
                              onClick={() => setEarthCount(rodIdx, beadNum)}
                              className={`block h-6 w-12 rounded-full border-2 text-[10px] font-bold transition-all ${
                                active
                                  ? 'bg-[#142B46] border-[#0F172A] text-white -translate-y-0.5'
                                  : 'bg-white border-slate-300 text-slate-600'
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
            </div>
          )}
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
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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

          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-[#faf9f5] h-[460px]">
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

      {/* Clean Footer Strip */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          All games, simulations &amp; 48 animated storyboards are included inside Rai Plus School ERP &amp; Student Hub.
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
