import React, { useEffect, useMemo, useState } from 'react';
import { Award, Brain, CheckCircle2, Clock, Lock, Play, RotateCcw, ShieldCheck, Zap } from 'lucide-react';
import type { BrainGameAttempt, BrainGameId, BrainGameSpec } from '../../types/counsellingAndHub';
import { BRAIN_GAMES_ETHICAL_NOTICE, canUserAccessGame } from '../../utils/studentHubEngine';

interface BrainGamesArcadeProps {
  games: BrainGameSpec[];
  activeEntitlements: string[];
  attempts: BrainGameAttempt[];
  ageBand: 'Under 12' | '12–15' | '16–18' | '18+';
  onRecordAttempt: (payload: {
    gameId: BrainGameId;
    difficulty: 1 | 2 | 3;
    score: number;
    accuracyPct: number;
    durationSeconds: number;
  }) => Promise<void>;
  onRequestUpgrade?: () => void;
}

interface QuizQuestion {
  prompt: string;
  options: string[];
  answer: string;
  accentColor?: string;
}

function generateQuestionsForGame(gameId: BrainGameId, difficulty: 1 | 2 | 3): QuizQuestion[] {
  if (gameId === 'number_sequence') {
    const sets: Record<number, QuizQuestion[]> = {
      1: [
        { prompt: '4, 8, 12, 16, ?', options: ['18', '20', '22', '24'], answer: '20' },
        { prompt: '3, 6, 12, 24, ?', options: ['36', '42', '48', '50'], answer: '48' },
        { prompt: '50, 45, 40, 35, ?', options: ['25', '28', '30', '32'], answer: '30' },
        { prompt: '2, 5, 8, 11, ?', options: ['13', '14', '15', '16'], answer: '14' },
      ],
      2: [
        { prompt: '2, 6, 12, 20, 30, ?', options: ['38', '40', '42', '44'], answer: '42' },
        { prompt: '1, 1, 2, 3, 5, 8, ?', options: ['11', '12', '13', '15'], answer: '13' },
        { prompt: '81, 27, 9, 3, ?', options: ['0', '1', '2', '3'], answer: '1' },
        { prompt: '5, 11, 23, 47, ?', options: ['91', '95', '94', '89'], answer: '95' },
      ],
      3: [
        { prompt: '3, 10, 29, 66, 127, ?', options: ['216', '218', '220', '225'], answer: '218' },
        { prompt: '7, 14, 17, 34, 37, ?', options: ['71', '74', '77', '80'], answer: '74' },
        { prompt: '4, 9, 25, 49, 121, ?', options: ['144', '169', '196', '125'], answer: '169' },
        { prompt: '2, 9, 28, 65, ?', options: ['124', '126', '128', '130'], answer: '126' },
      ],
    };
    return sets[difficulty];
  }

  if (gameId === 'pattern_detective') {
    return [
      { prompt: '▲  ●  ■  ▲  ●  ?', options: ['▲', '●', '■', '◆'], answer: '■' },
      { prompt: 'A1, B2, C4, D8, ?', options: ['E12', 'E16', 'F16', 'E10'], answer: 'E16' },
      { prompt: '★ ☆ ☆ ★ ☆ ☆ ★ ?', options: ['★', '☆', '◆', '●'], answer: '☆' },
      { prompt: 'Z, X, V, T, ?', options: ['S', 'R', 'Q', 'P'], answer: 'R' },
    ];
  }

  if (gameId === 'focus_challenge') {
    return [
      { prompt: 'Pick the INK COLOUR of the word: RED', options: ['Blue', 'Red', 'Green', 'Amber'], answer: 'Blue', accentColor: '#1D4ED8' },
      { prompt: 'Pick the INK COLOUR of the word: GREEN', options: ['Green', 'Red', 'Purple', 'Blue'], answer: 'Red', accentColor: '#DC2626' },
      { prompt: 'Pick the INK COLOUR of the word: BLUE', options: ['Amber', 'Green', 'Blue', 'Red'], answer: 'Green', accentColor: '#15803D' },
      { prompt: 'Pick the INK COLOUR of the word: YELLOW', options: ['Purple', 'Amber', 'Blue', 'Red'], answer: 'Purple', accentColor: '#7E22CE' },
    ];
  }

  if (gameId === 'logic_master') {
    return [
      { prompt: 'All Scholars read daily. Meera is a Scholar. What MUST be true?', options: ['Meera reads daily', 'Only Scholars read', 'Meera writes books', 'None'], answer: 'Meera reads daily' },
      { prompt: 'If Riya is taller than Kabir, and Kabir is taller than Dev, who is shortest?', options: ['Riya', 'Kabir', 'Dev', 'Cannot determine'], answer: 'Dev' },
      { prompt: 'No squares are circles. All boxes here are squares. Therefore:', options: ['Some boxes are circles', 'No boxes here are circles', 'All circles are boxes', 'Cannot say'], answer: 'No boxes here are circles' },
      { prompt: 'If it rains, the ground is wet. The ground is dry. Therefore:', options: ['It rained', 'It did not rain', 'Clouds appeared', 'None'], answer: 'It did not rain' },
    ];
  }

  if (gameId === 'word_builder') {
    return [
      { prompt: 'Unscramble: N O C U S F  (Hint: Attention)', options: ['FOCUS', 'SCOUT', 'CONFUS', 'COUSIN'], answer: 'FOCUS' },
      { prompt: 'Unscramble: Y O M R E M  (Hint: Recall)', options: ['MEMORY', 'MYMORE', 'REFORM', 'MERRY'], answer: 'MEMORY' },
      { prompt: 'Unscramble: C L O G I  (Hint: Reasoning)', options: ['LOGIC', 'COILG', 'GLOSS', 'CLOGS'], answer: 'LOGIC' },
      { prompt: 'Unscramble: T H G R O W  (Hint: Improvement)', options: ['GROWTH', 'WORTHY', 'THROWN', 'BRIGHT'], answer: 'GROWTH' },
    ];
  }

  if (gameId === 'spatial_puzzle') {
    return [
      { prompt: 'Rotate arrow "↑" 90° clockwise twice. Which way does it point?', options: ['→', '↓', '←', '↑'], answer: '↓' },
      { prompt: 'A cube has 6 faces. If you paint the outside and cut it into 8 equal mini-cubes, how many painted faces does each mini-cube have?', options: ['2', '3', '4', '1'], answer: '3' },
      { prompt: 'Mirror image of letter "b" across a vertical mirror looks like:', options: ['p', 'q', 'd', 'b'], answer: 'd' },
      { prompt: 'Rotate "→" 90° counter-clockwise once. Where does it point?', options: ['↑', '↓', '←', '→'], answer: '↑' },
    ];
  }

  // mental_maths
  const mult = difficulty === 3 ? 13 : difficulty === 2 ? 8 : 4;
  return [
    { prompt: `${12 * difficulty} + ${9 * difficulty} = ?`, options: [String(21 * difficulty), String(20 * difficulty), String(23 * difficulty), String(19 * difficulty)], answer: String(21 * difficulty) },
    { prompt: `${mult} × 7 = ?`, options: [String(mult * 7 - 2), String(mult * 7), String(mult * 7 + 4), String(mult * 6)], answer: String(mult * 7) },
    { prompt: `${100 * difficulty} − ${37 * difficulty} = ?`, options: [String(63 * difficulty), String(67 * difficulty), String(53 * difficulty), String(73 * difficulty)], answer: String(63 * difficulty) },
    { prompt: `(${6 * difficulty} × 5) + 12 = ?`, options: [String(30 * difficulty + 12), String(30 * difficulty + 8), String(25 * difficulty + 12), String(32 * difficulty)], answer: String(30 * difficulty + 12) },
  ];
}

export const BrainGamesArcade: React.FC<BrainGamesArcadeProps> = ({
  games,
  activeEntitlements,
  attempts,
  ageBand,
  onRecordAttempt,
  onRequestUpgrade,
}) => {
  const [selectedGameId, setSelectedGameId] = useState<BrainGameId | null>(null);
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  const [playing, setPlaying] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [lastResult, setLastResult] = useState<{ score: number; accuracyPct: number; gameName: string } | null>(null);

  // Quiz-mode state (7 games)
  const [qIdx, setQIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);

  // Memory Matrix state
  const [matrixTarget, setMatrixTarget] = useState<number[]>([]);
  const [matrixShow, setMatrixShow] = useState(false);
  const [matrixPicked, setMatrixPicked] = useState<number[]>([]);

  // Reaction Test state
  const [reactPhase, setReactPhase] = useState<'wait' | 'go' | 'done'>('wait');
  const [reactGoTs, setReactGoTs] = useState(0);
  const [reactMsList, setReactMsList] = useState<number[]>([]);

  // Visual Recall state
  const [recallCards, setRecallCards] = useState<Array<{ id: number; sym: string; matched: boolean }>>([]);
  const [recallFlipped, setRecallFlipped] = useState<number[]>([]);
  const [recallMoves, setRecallMoves] = useState(0);

  const selectedGame = useMemo(
    () => games.find((g) => g.id === selectedGameId) || null,
    [games, selectedGameId],
  );

  async function finishGame(game: BrainGameSpec, score: number, accuracyPct: number) {
    setPlaying(false);
    const durationSeconds = Math.max(2, Math.round((Date.now() - startedAt) / 1000));
    setLastResult({ score, accuracyPct, gameName: game.name });
    await onRecordAttempt({
      gameId: game.id,
      difficulty,
      score,
      accuracyPct,
      durationSeconds,
    });
  }

  function startSelectedGame(game: BrainGameSpec) {
    if (!canUserAccessGame(game, activeEntitlements)) {
      onRequestUpgrade?.();
      return;
    }
    setSelectedGameId(game.id);
    setLastResult(null);
    setStartedAt(Date.now());
    setPlaying(true);

    if (game.id === 'memory_matrix') {
      const count = difficulty === 3 ? 6 : difficulty === 2 ? 5 : 4;
      const pool = Array.from({ length: 16 }, (_, i) => i).sort(() => Math.random() - 0.5);
      setMatrixTarget(pool.slice(0, count));
      setMatrixPicked([]);
      setMatrixShow(true);
      setTimeout(() => setMatrixShow(false), 2200);
      return;
    }

    if (game.id === 'reaction_test') {
      setReactMsList([]);
      setReactPhase('wait');
      setTimeout(() => {
        setReactGoTs(Date.now());
        setReactPhase('go');
      }, 1200 + Math.random() * 1400);
      return;
    }

    if (game.id === 'visual_recall') {
      const syms = ['★', '▲', '●', '◆', '☀', '⚑'].slice(0, difficulty === 1 ? 4 : 6);
      const deck = [...syms, ...syms]
        .sort(() => Math.random() - 0.5)
        .map((sym, idx) => ({ id: idx, sym, matched: false }));
      setRecallCards(deck);
      setRecallFlipped([]);
      setRecallMoves(0);
      return;
    }

    setQuestions(generateQuestionsForGame(game.id, difficulty));
    setQIdx(0);
    setCorrectCount(0);
  }

  function handleMatrixClick(cellIdx: number) {
    if (!selectedGame || matrixShow || matrixPicked.includes(cellIdx)) return;
    const next = [...matrixPicked, cellIdx];
    setMatrixPicked(next);
    if (next.length >= matrixTarget.length) {
      const hits = next.filter((c) => matrixTarget.includes(c)).length;
      const acc = Math.round((hits / matrixTarget.length) * 100);
      void finishGame(selectedGame, acc, acc);
    }
  }

  function handleReactionTap() {
    if (!selectedGame) return;
    if (reactPhase === 'wait') return; // ignore false start
    if (reactPhase === 'go') {
      const ms = Math.max(120, Date.now() - reactGoTs);
      const nextList = [...reactMsList, ms];
      setReactMsList(nextList);
      if (nextList.length >= 3) {
        const avgMs = nextList.reduce((a, b) => a + b, 0) / nextList.length;
        const score = Math.max(40, Math.min(100, Math.round(115 - avgMs / 8)));
        setReactPhase('done');
        void finishGame(selectedGame, score, Math.min(100, score + 5));
      } else {
        setReactPhase('wait');
        setTimeout(() => {
          setReactGoTs(Date.now());
          setReactPhase('go');
        }, 900 + Math.random() * 1200);
      }
    }
  }

  function handleRecallCard(cardId: number) {
    if (!selectedGame) return;
    const card = recallCards.find((c) => c.id === cardId);
    if (!card || card.matched || recallFlipped.includes(cardId) || recallFlipped.length === 2) return;
    const nextFlipped = [...recallFlipped, cardId];
    setRecallFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      const nextMoves = recallMoves + 1;
      setRecallMoves(nextMoves);
      const [a, b] = nextFlipped.map((id) => recallCards.find((c) => c.id === id)!);
      if (a.sym === b.sym) {
        const updated = recallCards.map((c) =>
          c.id === a.id || c.id === b.id ? { ...c, matched: true } : c,
        );
        setRecallCards(updated);
        setRecallFlipped([]);
        if (updated.every((c) => c.matched)) {
          const pairs = updated.length / 2;
          const acc = Math.min(100, Math.round((pairs / Math.max(pairs, nextMoves)) * 100));
          void finishGame(selectedGame, Math.max(60, acc), acc);
        }
      } else {
        setTimeout(() => setRecallFlipped([]), 650);
      }
    }
  }

  function handleQuizOption(option: string) {
    if (!selectedGame) return;
    const curr = questions[qIdx];
    const nextCorrect = correctCount + (option === curr.answer ? 1 : 0);
    setCorrectCount(nextCorrect);
    if (qIdx + 1 >= questions.length) {
      const acc = Math.round((nextCorrect / questions.length) * 100);
      void finishGame(selectedGame, acc, acc);
    } else {
      setQIdx(qIdx + 1);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-950 flex items-start gap-2">
        <ShieldCheck className="h-4 w-4 text-blue-800 shrink-0 mt-0.5" />
        <span>{BRAIN_GAMES_ETHICAL_NOTICE}</span>
      </div>

      {/* Active Game Arena */}
      {selectedGame && playing && (
        <div className="rounded-2xl border-2 border-[#142B46] bg-white p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800">
                {selectedGame.skillDeveloped} · Difficulty Level {difficulty}
              </span>
              <h3 className="font-display text-xl font-extrabold text-[#142B46]">{selectedGame.name}</h3>
            </div>
            <button
              type="button"
              onClick={() => setPlaying(false)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
            >
              Exit Game
            </button>
          </div>

          {selectedGame.id === 'memory_matrix' && (
            <div className="space-y-3 text-center">
              <p className="text-xs font-bold text-slate-700">
                {matrixShow
                  ? `Memorise the ${matrixTarget.length} highlighted tiles...`
                  : `Tap the ${matrixTarget.length} tiles you saw (${matrixPicked.length}/${matrixTarget.length})`}
              </p>
              <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
                {Array.from({ length: 16 }).map((_, idx) => {
                  const lit = matrixShow && matrixTarget.includes(idx);
                  const picked = !matrixShow && matrixPicked.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleMatrixClick(idx)}
                      className={`h-14 rounded-xl border-2 transition-all ${
                        lit
                          ? 'bg-[#D6B66D] border-[#142B46] scale-95'
                          : picked
                            ? 'bg-indigo-600 border-indigo-800'
                            : 'bg-slate-100 border-slate-200 hover:bg-slate-200'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {selectedGame.id === 'reaction_test' && (
            <div className="text-center space-y-3">
              <p className="text-xs text-slate-600">Round {Math.min(3, reactMsList.length + 1)} of 3 — tap immediately when the box turns GREEN!</p>
              <button
                type="button"
                onClick={handleReactionTap}
                className={`w-full max-w-md mx-auto h-36 rounded-2xl text-lg font-extrabold text-white transition-colors ${
                  reactPhase === 'go' ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                {reactPhase === 'go' ? 'TAP NOW!' : 'WAIT FOR GREEN...'}
              </button>
              {reactMsList.length > 0 && (
                <p className="font-mono text-xs text-slate-600">Recorded: {reactMsList.map((m) => `${m}ms`).join(' · ')}</p>
              )}
            </div>
          )}

          {selectedGame.id === 'visual_recall' && (
            <div className="space-y-3 text-center">
              <p className="text-xs text-slate-600">Match all pairs · Moves: {recallMoves}</p>
              <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
                {recallCards.map((c) => {
                  const open = c.matched || recallFlipped.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleRecallCard(c.id)}
                      className={`h-16 rounded-xl border-2 text-2xl font-bold transition-all ${
                        c.matched
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                          : open
                            ? 'bg-amber-100 border-amber-400 text-[#142B46]'
                            : 'bg-[#142B46] border-[#142B46] text-white'
                      }`}
                    >
                      {open ? c.sym : '?'}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!['memory_matrix', 'reaction_test', 'visual_recall'].includes(selectedGame.id) &&
            questions[qIdx] && (
              <div className="space-y-4 max-w-lg mx-auto text-center">
                <p className="text-xs font-bold text-slate-500">
                  Question {qIdx + 1} of {questions.length}
                </p>
                <p
                  className="font-display text-lg font-extrabold"
                  style={questions[qIdx].accentColor ? { color: questions[qIdx].accentColor } : undefined}
                >
                  {questions[qIdx].prompt}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {questions[qIdx].options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleQuizOption(opt)}
                      className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-[#142B46] hover:bg-[#142B46] hover:text-white transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
        </div>
      )}

      {lastResult && !playing && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <div>
              <p className="text-sm font-extrabold text-emerald-950">
                {lastResult.gameName} Completed — Score {lastResult.score}/100 · Accuracy {lastResult.accuracyPct}%
              </p>
              <p className="text-xs text-emerald-800">Progress &amp; points saved to your personal improvement log.</p>
            </div>
          </div>
          {selectedGame && (
            <button
              type="button"
              onClick={() => startSelectedGame(selectedGame)}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Play Again
            </button>
          )}
        </div>
      )}

      {/* Difficulty Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-bold text-slate-700">
          Age-Band Benchmark Active: <span className="text-[#142B46]">{ageBand}</span> · 10 Cognitive Games
        </p>
        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 text-xs font-bold">
          <span className="px-2 text-slate-500">Difficulty:</span>
          {([1, 2, 3] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficulty(lvl)}
              className={`rounded-md px-2.5 py-1 ${
                difficulty === lvl ? 'bg-[#142B46] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              L{lvl}
            </button>
          ))}
        </div>
      </div>

      {/* All 10 Cognitive Games Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {games.map((g) => {
          const unlocked = canUserAccessGame(g, activeEntitlements);
          const gameAttempts = attempts.filter((a) => a.gameId === g.id);
          const best = gameAttempts.reduce((m, a) => Math.max(m, a.score), 0);
          const bench = g.ageBenchmarks[ageBand];
          return (
            <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                    {g.skillDeveloped}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    g.freeTierAvailable ? 'bg-emerald-100 text-emerald-900' : unlocked ? 'bg-amber-100 text-amber-900' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {g.freeTierAvailable ? 'FREE' : unlocked ? 'PRO UNLOCKED' : 'PRO'}
                  </span>
                </div>
                <h4 className="font-display text-base font-extrabold text-[#142B46]">{g.name}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{g.description}</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{ageBand} Target: {bench.targetScore} pts</span>
                  <span className="font-mono font-bold text-[#142B46]">
                    {gameAttempts.length > 0 ? `Best: ${best} (${gameAttempts.length}×)` : 'Not played yet'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => startSelectedGame(g)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors ${
                    unlocked
                      ? 'bg-[#142B46] text-white hover:bg-[#1E3B5C]'
                      : 'bg-amber-100 text-amber-950 hover:bg-amber-200'
                  }`}
                >
                  {unlocked ? <Play className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {unlocked ? `Play ${g.name}` : 'Unlock with Brain Games Pro'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
