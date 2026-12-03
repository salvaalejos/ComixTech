import React, { useState, useEffect } from 'react';
import {
  Zap,
  Flame,
  Trophy,
  Check,
  AlertCircle,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { ARCADE_ROUNDS } from '../../data/comixTutorialGames';

const BEST_SCORE_KEY = 'comixtech_arcade_best_v1';

function loadBestScore() {
  try {
    const raw = Number(localStorage.getItem(BEST_SCORE_KEY));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  } catch {
    return 0;
  }
}

function getRank(correct, total) {
  const ratio = total > 0 ? correct / total : 0;
  if (ratio >= 0.9) return { title: 'Maestro Cacomixtle', detail: 'Dominas Comix.g4 con precisión quirúrgica.' };
  if (ratio >= 0.65) return { title: 'Arquitecto .cmx', detail: 'Buen dominio de tipos, operadores y bloques.' };
  return { title: 'Sinapsis en Calibración', detail: 'Repasa las misiones guiadas y vuelve a intentarlo.' };
}

/**
 * Modo "Desafío Relámpago": minijuego rápido de 8 rondas sobre sintaxis real de Comix.g4
 * con racha, puntuación, mejor récord persistente y explicación inmediata por cada pregunta.
 */
export default function ComixSyntaxArcade({ onBackToMissions, onOpenPlayground }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [bestScore, setBestScore] = useState(loadBestScore);
  const [finished, setFinished] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const round = ARCADE_ROUNDS[roundIdx];
  const answered = selectedOpt !== null;
  const isCorrect = answered && selectedOpt === round.answerIndex;

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(score));
      } catch {
        // Sin almacenamiento local disponible
      }
    }
  }, [score, bestScore]);

  const handleChoose = (optIndex) => {
    if (answered) return;
    setSelectedOpt(optIndex);

    if (optIndex === round.answerIndex) {
      const nextStreak = streak + 1;
      const gained = 100 + (nextStreak - 1) * 25;
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + gained);
      setStatusMessage(`¡Correcto! Ganaste ${gained} puntos. ${round.explanation}`);
    } else {
      setStreak(0);
      setStatusMessage(`Incorrecto. ${round.explanation}`);
    }
  };

  const handleNext = () => {
    if (roundIdx + 1 < ARCADE_ROUNDS.length) {
      setRoundIdx((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setRoundIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setFinished(false);
    setStatusMessage('Nueva partida del Desafío Relámpago iniciada.');
  };

  if (finished) {
    const accuracy = Math.round((correctCount / ARCADE_ROUNDS.length) * 100);
    const rank = getRank(correctCount, ARCADE_ROUNDS.length);

    return (
      <div className="space-y-8 border border-grid bg-stone/45 p-6 sm:p-10">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink/65">
            <Trophy className="h-4 w-4 text-amber" aria-hidden="true" />
            Desafío Relámpago finalizado
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
            {rank.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">{rank.detail}</p>
        </div>

        <div className="grid divide-y divide-grid border border-grid bg-paper sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink/55">Puntaje</p>
            <p className="mt-1 font-display text-3xl font-bold text-ink">{score}</p>
          </div>
          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink/55">Precisión</p>
            <p className="mt-1 font-display text-3xl font-bold text-ink">
              {accuracy}%{' '}
              <span className="font-mono text-xs font-normal text-ink/60">
                ({correctCount}/{ARCADE_ROUNDS.length})
              </span>
            </p>
          </div>
          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink/55">Mejor racha</p>
            <p className="mt-1 font-display text-3xl font-bold text-ink">{maxStreak}x</p>
          </div>
          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink/55">Récord</p>
            <p className="mt-1 font-display text-3xl font-bold text-ink">{bestScore}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex min-h-[46px] items-center gap-2 border border-ink bg-ink px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-paper hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Jugar otra vez</span>
          </button>

          <button
            type="button"
            onClick={onBackToMissions}
            className="inline-flex min-h-[46px] items-center gap-2 border border-grid bg-paper px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-ink hover:bg-stone"
          >
            <span>Volver a las 6 misiones</span>
          </button>

          {onOpenPlayground && (
            <button
              type="button"
              onClick={onOpenPlayground}
              className="inline-flex min-h-[46px] items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink underline decoration-crimson decoration-2 underline-offset-4 hover:text-crimson"
            >
              <span>Abrir Playground</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div role="status" aria-live="polite" className="visually-hidden">
        {statusMessage}
      </div>

      {/* HUD del minijuego */}
      <div className="grid grid-cols-2 divide-y divide-grid border border-grid bg-stone/50 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-ink/55">
            Ronda
          </span>
          <span className="mt-1 block font-mono text-base font-bold text-ink">
            {roundIdx + 1} / {ARCADE_ROUNDS.length}
          </span>
        </div>
        <div className="p-4">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-ink/55">
            Puntaje
          </span>
          <span className="mt-1 block font-mono text-base font-bold text-ink">{score} pts</span>
        </div>
        <div className="p-4">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-ink/55">
            Racha
          </span>
          <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-base font-bold text-ink">
            <Flame
              className={`h-4 w-4 ${streak > 0 ? 'text-amber' : 'text-ink/35'}`}
              aria-hidden="true"
            />
            {streak}x
          </span>
        </div>
        <div className="p-4">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-ink/55">
            Mejor récord
          </span>
          <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-base font-bold text-ink">
            <Trophy className="h-4 w-4 text-ink/55" aria-hidden="true" />
            {bestScore}
          </span>
        </div>
      </div>

      {/* Tarjeta de reto */}
      <div className="border border-grid bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-crimson">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            {round.kind}
          </span>
          <button
            type="button"
            onClick={handleRestart}
            className="font-mono text-[11px] uppercase tracking-wider text-ink/60 underline underline-offset-4 hover:text-ink"
          >
            Reiniciar partida
          </button>
        </div>

        <h3 className="mt-4 font-display text-xl font-bold text-ink sm:text-2xl">
          {round.prompt}
        </h3>

        {round.code && (
          <pre className="editor-surface comix-editor-scroll mt-5 overflow-x-auto border bg-editor p-4 font-mono text-xs leading-7 text-slate-100 sm:text-sm">
            <code>{round.code}</code>
          </pre>
        )}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {round.options.map((option, idx) => {
            const isPicked = selectedOpt === idx;
            const isRightOption = idx === round.answerIndex;

            let optionCls =
              'border-grid bg-stone/40 text-ink hover:border-ink hover:bg-stone';
            if (answered) {
              if (isRightOption) {
                optionCls = 'border-emerald-500 bg-emerald-500/15 text-ink';
              } else if (isPicked) {
                optionCls = 'border-crimson bg-crimson/15 text-ink';
              } else {
                optionCls = 'border-grid bg-paper text-ink/45';
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={answered}
                onClick={() => handleChoose(idx)}
                className={`flex min-h-[54px] items-center justify-between gap-3 border px-4 py-3 text-left font-mono text-xs font-semibold transition-colors disabled:cursor-default ${optionCls}`}
              >
                <span className="break-words">{option}</span>
                {answered && isRightOption && (
                  <Check className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                )}
                {answered && isPicked && !isRightOption && (
                  <AlertCircle className="h-4 w-4 shrink-0 text-crimson" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`mt-6 flex flex-wrap items-center justify-between gap-4 border-l-2 bg-stone/50 p-4 ${
              isCorrect ? 'border-emerald-500' : 'border-crimson'
            }`}
          >
            <div className="max-w-2xl text-xs leading-relaxed text-ink">
              <p className="font-mono font-bold uppercase tracking-wider">
                {isCorrect
                  ? `✓ ¡Correcto! Racha ${streak}x`
                  : '✗ Casi — Regla oficial Comix.g4:'}
              </p>
              <p className="mt-1 text-ink/85">{round.explanation}</p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[42px] items-center gap-2 border border-ink bg-ink px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              <span>
                {roundIdx + 1 < ARCADE_ROUNDS.length ? 'Siguiente reto' : 'Ver resultados'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
