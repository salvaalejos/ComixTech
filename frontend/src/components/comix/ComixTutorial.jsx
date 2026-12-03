import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  RotateCcw,
  Check,
  AlertCircle,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Lightbulb,
  Loader2,
  Gamepad2,
  BookOpen,
  Code2,
  Film,
  Download,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { TUTORIAL_LESSONS, QUICK_INSERT_TOKENS } from '../../data/comixData';
import { MISSION_WARMUPS } from '../../data/comixTutorialGames';
import { highlightComixDocument } from '../../utils/comixHighlight';
import { validateComixCode, simulateComixProgram } from '../../utils/comixValidator';
import { exportComixFile } from '../../utils/comixFileIO';
import { checkCompilerHealth, compileComixRemote } from '../../services/comixApi';
import ComixSyntaxWarmup from './ComixSyntaxWarmup';
import ComixSyntaxArcade from './ComixSyntaxArcade';
import { ComixVideoModal } from './ComixVideoPlayer';

const STORAGE_KEY = 'comixtech_tutorial_completed_v2';
const WARMUP_STORAGE_KEY = 'comixtech_tutorial_warmups_v1';

function loadIdArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ComixTutorial({ onOpenPlayground, onOpenInPlayground }) {
  const [tutorialMode, setTutorialMode] = useState('guided'); // 'guided' | 'arcade'
  const [missionStep, setMissionStep] = useState('warmup');   // 'warmup' | 'editor'
  const [activeIndex, setActiveIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState(() => loadIdArray(STORAGE_KEY));
  const [completedWarmups, setCompletedWarmups] = useState(() => loadIdArray(WARMUP_STORAGE_KEY));
  const [codeByLesson, setCodeByLesson] = useState(() =>
    Object.fromEntries(TUTORIAL_LESSONS.map((l) => [l.id, l.starterCode]))
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);

  const textareaRef = useRef(null);
  const preRef = useRef(null);

  const lesson = TUTORIAL_LESSONS[activeIndex];
  const warmup = MISSION_WARMUPS[lesson.id];
  const currentCode = codeByLesson[lesson.id] ?? lesson.starterCode;
  const highlightedLines = highlightComixDocument(currentCode);

  useEffect(() => {
    let active = true;
    checkCompilerHealth().then((status) => {
      if (active) setBackendOnline(Boolean(status.online));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Sin almacenamiento local disponible
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(WARMUP_STORAGE_KEY, JSON.stringify(completedWarmups));
    } catch {
      // Sin almacenamiento local disponible
    }
  }, [completedWarmups]);

  const syncScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const insertTokenAtCursor = (token) => {
    const el = textareaRef.current;
    if (!el) {
      handleCodeChange(currentCode + token);
      return;
    }
    const start = el.selectionStart ?? currentCode.length;
    const end = el.selectionEnd ?? currentCode.length;
    const next = currentCode.slice(0, start) + token + currentCode.slice(end);
    handleCodeChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + token.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleSelectLesson = (idx) => {
    const targetLesson = TUTORIAL_LESSONS[idx];
    setActiveIndex(idx);
    setFeedback(null);
    // Si ya completó el calentamiento de esa misión, abrir directo el editor; si no, empezar en el minijuego
    setMissionStep(completedWarmups.includes(targetLesson.id) ? 'editor' : 'warmup');
  };

  const handleWarmupCompleted = (lessonId) => {
    setCompletedWarmups((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  };

  const handleCodeChange = (nextVal) => {
    setCodeByLesson((prev) => ({ ...prev, [lesson.id]: nextVal }));
  };

  const handleResetLesson = () => {
    setCodeByLesson((prev) => ({ ...prev, [lesson.id]: lesson.starterCode }));
    setFeedback(null);
  };

  const handleLoadSolution = () => {
    setCodeByLesson((prev) => ({ ...prev, [lesson.id]: lesson.solutionCode }));
    setFeedback(null);
    setStatusMessage(`Solución cargada para la misión ${lesson.number}. Pulsa Verificar y ejecutar.`);
  };

  const handleResetAllProgress = () => {
    setCompletedIds([]);
    setCompletedWarmups([]);
    setCodeByLesson(Object.fromEntries(TUTORIAL_LESSONS.map((l) => [l.id, l.starterCode])));
    setActiveIndex(0);
    setMissionStep('warmup');
    setFeedback(null);
    setStatusMessage('Progreso del tutorial reiniciado.');
  };

  const handleSendToPlayground = (useSolution = false) => {
    const codeToSend = useSolution ? lesson.solutionCode : currentCode;
    const filename = `mision_${lesson.number}.cmx`;
    if (onOpenInPlayground) {
      onOpenInPlayground({
        code: codeToSend,
        filename,
        exampleId: useSolution ? `tutorial-${lesson.id}` : undefined,
        sourceLabel: `Tutorial · Misión ${lesson.number}`,
      });
    } else if (onOpenPlayground) {
      onOpenPlayground();
    }
  };

  const handleExportMission = () => {
    const saved = exportComixFile(currentCode, `mision_${lesson.number}.cmx`);
    setStatusMessage(`Archivo exportado: ${saved}.`);
  };

  const handleVerifyAndRun = async () => {
    if (isVerifying) return;
    setIsVerifying(true);

    const objectiveResults = lesson.objectives.map((obj) => ({
      ...obj,
      passed: obj.test(currentCode),
    }));
    const allObjectivesPassed = objectiveResults.every((o) => o.passed);

    let compileRes;
    try {
      const remote = await compileComixRemote(currentCode, {
        includeTokens: false,
        includeParseTree: false,
      });
      setBackendOnline(true);
      compileRes = { ...remote, mode: 'backend' };
    } catch {
      setBackendOnline(false);
      const localCheck = validateComixCode(currentCode);
      compileRes = localCheck.valid
        ? simulateComixProgram(currentCode)
        : {
            success: false,
            errors: localCheck.errors,
            warnings: [],
            prints: [],
            mode: 'local',
          };
    }

    setIsVerifying(false);

    if (!compileRes.success) {
      setFeedback({
        passed: false,
        mode: compileRes.mode,
        syntaxErrors: compileRes.errors || [],
        warnings: compileRes.warnings || [],
        objectiveResults,
        prints: [],
      });
      setStatusMessage(
        `Se encontraron ${(compileRes.errors || []).length} errores de sintaxis en la misión ${lesson.number}.`
      );
      return;
    }

    if (!allObjectivesPassed) {
      setFeedback({
        passed: false,
        mode: compileRes.mode,
        syntaxErrors: [],
        warnings: compileRes.warnings || [],
        objectiveResults,
        prints: compileRes.prints || [],
      });
      setStatusMessage(
        `Tu código compila en Comix.g4, pero aún faltan objetivos en la misión ${lesson.number}.`
      );
      return;
    }

    setFeedback({
      passed: true,
      mode: compileRes.mode,
      syntaxErrors: [],
      warnings: compileRes.warnings || [],
      objectiveResults,
      prints: compileRes.prints || [],
    });

    if (!completedIds.includes(lesson.id)) {
      const nextCompleted = [...completedIds, lesson.id];
      setCompletedIds(nextCompleted);
      setStatusMessage(
        `Misión ${lesson.number} completada. Progreso: ${nextCompleted.length} de ${TUTORIAL_LESSONS.length}.`
      );
    } else {
      setStatusMessage(`Misión ${lesson.number} verificada correctamente.`);
    }
  };

  const liveObjectiveResults = lesson.objectives.map((obj) => ({
    ...obj,
    passed: obj.test(currentCode),
  }));

  const isCurrentCompleted = completedIds.includes(lesson.id);
  const isCurrentWarmupDone = completedWarmups.includes(lesson.id);
  const allCompleted = completedIds.length === TUTORIAL_LESSONS.length;
  const hasNextLesson = activeIndex < TUTORIAL_LESSONS.length - 1;

  return (
    <div className="space-y-8">
      {/* Banner superior: Video explicativo 60s con Caco + Selector de modalidad (Ruta Guiada / Arcade) */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-grid bg-stone/60 px-5 py-4 lg:col-span-7">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/65">
              <Film className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
              Intro animada · 60 segundos con Caco
            </p>
            <p className="mt-1 text-sm text-ink/85">
              ¿Primera vez con <strong className="font-semibold text-ink">.cmx</strong>? Mira la
              explicación rápida con voz antes de empezar a jugar y programar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-paper hover:text-ink"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Ver video (60s)</span>
          </button>
        </div>

        <div className="grid grid-cols-2 border border-grid bg-paper lg:col-span-5">
          <button
            type="button"
            onClick={() => setTutorialMode('guided')}
            aria-pressed={tutorialMode === 'guided'}
            className={`flex min-h-[58px] items-center justify-center gap-2 border-r border-grid px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
              tutorialMode === 'guided'
                ? 'bg-ink text-paper'
                : 'text-ink/75 hover:bg-stone hover:text-ink'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ruta Guiada (6)</span>
          </button>
          <button
            type="button"
            onClick={() => setTutorialMode('arcade')}
            aria-pressed={tutorialMode === 'arcade'}
            className={`flex min-h-[58px] items-center justify-center gap-2 px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
              tutorialMode === 'arcade'
                ? 'bg-ink text-paper'
                : 'text-ink/75 hover:bg-stone hover:text-ink'
            }`}
          >
            <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Desafío Relámpago</span>
          </button>
        </div>
      </div>

      {tutorialMode === 'arcade' ? (
        <ComixSyntaxArcade
          onBackToMissions={() => setTutorialMode('guided')}
          onOpenPlayground={onOpenPlayground}
        />
      ) : (
        <div className="space-y-8">
          {/* Cabecera de progreso con elemento nativo <progress> */}
          <div className="grid gap-6 border border-grid bg-stone/55 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="comix-tutorial-progress"
                  className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink"
                >
                  Progreso del curso interactivo (.cmx)
                </label>
                <span className="font-mono text-xs font-bold text-ink">
                  {completedIds.length} / {TUTORIAL_LESSONS.length} misiones ·{' '}
                  <span className="font-normal text-ink/70">
                    {completedWarmups.length}/{TUTORIAL_LESSONS.length} juegos
                  </span>
                </span>
              </div>

              <progress
                id="comix-tutorial-progress"
                className="comix-progress mt-3"
                value={completedIds.length}
                max={TUTORIAL_LESSONS.length}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-5 lg:justify-end">
              {allCompleted ? (
                <button
                  type="button"
                  onClick={onOpenPlayground}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  <span>Curso completado · Ir al Playground</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <p className="text-xs text-ink/75">
                  Aprende jugando en el Paso 1 y valida en{' '}
                  <code className="font-mono font-semibold text-ink">Comix.g4</code> en el Paso 2.
                </p>
              )}

              {(completedIds.length > 0 || completedWarmups.length > 0) && (
                <button
                  type="button"
                  onClick={handleResetAllProgress}
                  className="font-mono text-[11px] uppercase tracking-wider text-ink/60 underline underline-offset-4 transition-colors hover:text-ink"
                >
                  Reiniciar
                </button>
              )}
            </div>
          </div>

          <div role="status" aria-live="polite" className="visually-hidden">
            {statusMessage}
          </div>

          {/* Selector horizontal de las 6 misiones */}
          <nav
            aria-label="Misiones del tutorial Comix"
            className="grid grid-cols-2 border border-grid sm:grid-cols-3 lg:grid-cols-6"
          >
            {TUTORIAL_LESSONS.map((item, idx) => {
              const done = completedIds.includes(item.id);
              const warmupDone = completedWarmups.includes(item.id);
              const current = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLesson(idx)}
                  aria-current={current ? 'step' : undefined}
                  className={`flex min-h-[58px] flex-col justify-between border-b border-r border-grid p-3.5 text-left transition-colors ${
                    current
                      ? 'bg-ink text-paper'
                      : done
                      ? 'bg-stone/80 text-ink hover:bg-stone'
                      : 'bg-paper text-ink/75 hover:bg-stone/50 hover:text-ink'
                  }`}
                >
                  <div className="flex w-full items-center justify-between font-mono text-[11px]">
                    <span className={current ? 'font-bold text-amber' : 'text-ink/55'}>
                      {item.number}
                    </span>
                    {done ? (
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          current ? 'text-emerald-300' : 'text-ink'
                        }`}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        OK
                      </span>
                    ) : warmupDone ? (
                      <span
                        className={`font-mono text-[10px] font-semibold ${
                          current ? 'text-amber' : 'text-ink/60'
                        }`}
                      >
                        1/2
                      </span>
                    ) : current ? (
                      <span aria-hidden="true" className="h-1.5 w-1.5 bg-crimson" />
                    ) : null}
                  </div>
                  <span className="mt-2 line-clamp-1 font-mono text-[11px] font-semibold">
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Selector didáctico de 2 pasos dentro de la misión activa */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grid pb-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-ink/60">
                MISIÓN {lesson.number} DE 06 · {lesson.badge}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
                {lesson.title}
              </h2>
            </div>

            <div className="inline-grid grid-cols-2 border border-grid bg-paper">
              <button
                type="button"
                onClick={() => setMissionStep('warmup')}
                aria-pressed={missionStep === 'warmup'}
                className={`inline-flex min-h-[44px] items-center gap-2 border-r border-grid px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                  missionStep === 'warmup'
                    ? 'bg-ink text-paper'
                    : 'text-ink/75 hover:bg-stone hover:text-ink'
                }`}
              >
                <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Paso 1 · Minijuego</span>
                {isCurrentWarmupDone && (
                  <Check
                    className={`h-3.5 w-3.5 ${
                      missionStep === 'warmup' ? 'text-emerald-300' : 'text-emerald-500'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMissionStep('editor')}
                aria-pressed={missionStep === 'editor'}
                className={`inline-flex min-h-[44px] items-center gap-2 px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                  missionStep === 'editor'
                    ? 'bg-ink text-paper'
                    : 'text-ink/75 hover:bg-stone hover:text-ink'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Paso 2 · Editor .cmx</span>
                {isCurrentCompleted && (
                  <Check
                    className={`h-3.5 w-3.5 ${
                      missionStep === 'editor' ? 'text-emerald-300' : 'text-emerald-500'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          </div>

          {/* PASO 1: MINIJUEGO INTERACTIVO DE SINTAXIS */}
          {missionStep === 'warmup' ? (
            <div className="space-y-6">
              <p className="max-w-3xl text-sm leading-[1.8] text-ink/80">{lesson.summary}</p>
              <ComixSyntaxWarmup
                warmup={warmup}
                missionNumber={lesson.number}
                isCompleted={isCurrentWarmupDone}
                onComplete={() => handleWarmupCompleted(lesson.id)}
                onGoToEditor={() => setMissionStep('editor')}
              />
            </div>
          ) : (
            /* PASO 2: ESPACIO DE TRABAJO CON EDITOR REAL ANTLR4 */
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-5">
                <p className="text-sm leading-[1.8] text-ink/80">{lesson.summary}</p>

                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/60">
                    Guía rápida
                  </p>
                  <pre className="editor-surface comix-editor-scroll mt-2 overflow-x-auto border bg-editor p-4 font-mono text-xs leading-6 text-slate-200">
                    <code>{lesson.syntaxTip}</code>
                  </pre>
                </div>

                <div className="border-y border-grid py-6">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/60">
                    Objetivos de la misión
                  </p>
                  <ul className="mt-4 space-y-3 list-none p-0">
                    {liveObjectiveResults.map((obj) => (
                      <li key={obj.id} className="flex items-start gap-3 text-sm">
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border font-mono text-[11px] font-bold ${
                            obj.passed
                              ? 'border-ink bg-ink text-paper'
                              : 'border-grid bg-paper text-ink/40'
                          }`}
                        >
                          {obj.passed ? '✓' : '·'}
                        </span>
                        <span className={obj.passed ? 'font-medium text-ink' : 'text-ink/75'}>
                          {obj.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <details className="group border border-grid bg-stone/50">
                    <summary className="flex min-h-[46px] cursor-pointer list-none items-center justify-between px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                      <span className="inline-flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-ink/70" aria-hidden="true" />
                        Ver pista de esta misión
                      </span>
                      <ChevronDown
                        className="h-4 w-4 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="border-t border-grid px-4 py-4 text-xs leading-[1.75] text-ink/80">
                      {lesson.hint}
                    </div>
                  </details>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={handleLoadSolution}
                      className="font-mono text-xs font-semibold uppercase tracking-wider text-ink/75 underline decoration-grid underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                    >
                      Cargar solución de ejemplo
                    </button>
                    {onOpenInPlayground && (
                      <button
                        type="button"
                        onClick={() => handleSendToPlayground(true)}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink underline decoration-crimson decoration-2 underline-offset-4 transition-colors hover:text-crimson"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Probar ejemplo en Playground
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleResetLesson}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-ink/60 transition-colors hover:text-ink"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Restablecer misión
                    </button>
                  </div>
                </div>
              </div>

              {/* Columna derecha: Editor interactivo oscuro + barra de inserción rápida */}
              <div className="editor-surface min-w-0 border bg-editor text-slate-100 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                    <span className="font-semibold text-slate-100">
                      mision_{lesson.number}.cmx
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                        backendOnline
                          ? 'border-emerald-500/50 text-emerald-300'
                          : 'border-slate-700 text-slate-300'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-block h-1.5 w-1.5 ${
                          backendOnline ? 'bg-emerald-400' : 'bg-amber'
                        }`}
                      />
                      {backendOnline ? 'ANTLR4' : 'Local'}
                    </span>
                    {isCurrentCompleted && (
                      <span className="inline-flex items-center gap-1.5 border border-emerald-500/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Superada
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportMission}
                      className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-700 px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-300 transition-colors hover:border-slate-400 hover:text-white"
                      title="Exportar código de la misión como archivo .cmx"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Exportar</span>
                    </button>

                    {onOpenInPlayground && (
                      <button
                        type="button"
                        onClick={() => handleSendToPlayground(false)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-700 px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-300 transition-colors hover:border-amber hover:text-amber"
                        title="Abrir tu código actual en el editor principal del Playground"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Playground</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleVerifyAndRun}
                      disabled={isVerifying}
                      className="inline-flex min-h-[40px] items-center gap-2 border border-amber bg-amber px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0F1A30] transition-colors hover:bg-[#F6F5F0] disabled:cursor-wait disabled:opacity-75"
                    >
                      {isVerifying ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          Verificando...
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>Verificar y ejecutar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-[#080E1B] px-4 py-2 font-mono text-[11px]">
                  <span className="uppercase tracking-wider text-slate-500">Insertar:</span>
                  {QUICK_INSERT_TOKENS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => insertTokenAtCursor(item.token)}
                      className="border border-slate-800 bg-editor px-2 py-0.5 text-slate-200 transition-colors hover:border-amber hover:text-amber"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="relative h-[360px] w-full overflow-hidden bg-editor sm:h-[400px]">
                  <pre
                    ref={preRef}
                    aria-hidden="true"
                    className="comix-editor-scroll pointer-events-none absolute inset-0 overflow-auto p-4 font-mono text-xs leading-6 sm:text-[13px]"
                  >
                    {highlightedLines.map((lineNodes, idx) => (
                      <div key={idx} className="flex min-h-[1.5rem]">
                        <span className="mr-3 inline-block w-10 shrink-0 select-none text-right text-slate-500">
                          {idx + 1}
                        </span>
                        <span className="whitespace-pre">{lineNodes}</span>
                      </div>
                    ))}
                  </pre>

                  <textarea
                    ref={textareaRef}
                    value={currentCode}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    onScroll={syncScroll}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        e.preventDefault();
                        handleVerifyAndRun();
                      }
                    }}
                    wrap="off"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoComplete="off"
                    autoCorrect="off"
                    aria-label={`Editor de la misión ${lesson.number}: ${lesson.title}`}
                    className="comix-editor-scroll absolute inset-0 z-10 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent py-4 pl-[4.25rem] pr-4 font-mono text-xs leading-6 text-transparent caret-amber outline-none selection:bg-amber/30 selection:text-transparent sm:text-[13px]"
                  />
                </div>

                <div className="border-t border-slate-800 bg-[#080E1B] p-4 font-mono text-xs sm:p-5">
                  {!feedback ? (
                    <p className="text-slate-400">
                      Edita el código arriba y pulsa{' '}
                      <strong className="text-amber">VERIFICAR Y EJECUTAR</strong> para validar tu
                      sintaxis contra <code className="text-slate-200">Comix.g4</code>.
                    </p>
                  ) : feedback.syntaxErrors.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-semibold uppercase tracking-wider text-rose-400">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          Diagnóstico {feedback.mode === 'backend' ? 'ANTLR4' : 'Comix.g4'} (
                          {feedback.syntaxErrors.length}{' '}
                          {feedback.syntaxErrors.length === 1 ? 'error' : 'errores'})
                        </span>
                      </div>
                      <ul className="space-y-2 list-none p-0">
                        {feedback.syntaxErrors.map((err, idx) => (
                          <li
                            key={idx}
                            className="border-l-2 border-crimson bg-editor px-3 py-2 text-slate-200"
                          >
                            <span className="font-bold text-rose-400">
                              [{err.phase || 'ERROR'}]
                              {err.line > 0 ? ` Línea ${err.line}:${err.column ?? 0}` : ''}
                            </span>{' '}
                            {err.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : !feedback.passed ? (
                    <div className="space-y-3">
                      <p className="font-semibold text-amber">
                        Sintaxis válida en Comix.g4, pero falta completar un objetivo de esta
                        misión:
                      </p>
                      <ul className="space-y-1.5 list-none p-0 text-slate-300">
                        {feedback.objectiveResults
                          .filter((o) => !o.passed)
                          .map((o) => (
                            <li key={o.id} className="border-l-2 border-amber pl-2.5">
                              Pendiente: {o.label}
                            </li>
                          ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {feedback.warnings && feedback.warnings.length > 0 && (
                        <div className="space-y-1.5">
                          {feedback.warnings.map((w, i) => (
                            <p
                              key={i}
                              className="flex items-start gap-2 border-l-2 border-amber bg-editor px-3 py-2 text-amber"
                            >
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{w}</span>
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-l-2 border-emerald-400 bg-editor p-3.5">
                        <div>
                          <p className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-emerald-400">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            ¡Misión {lesson.number} superada! (
                            {feedback.mode === 'backend' ? 'ANTLR4 Real' : 'Local'})
                          </p>
                          {feedback.prints.length > 0 && (
                            <p className="mt-1 text-slate-200">
                              &gt;&gt; {feedback.prints[feedback.prints.length - 1]}
                            </p>
                          )}
                        </div>

                        {hasNextLesson ? (
                          <button
                            type="button"
                            onClick={() => handleSelectLesson(activeIndex + 1)}
                            className="inline-flex min-h-[40px] items-center gap-2 border border-emerald-400 bg-emerald-400 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0F1A30] transition-colors hover:bg-[#F6F5F0]"
                          >
                            <span>Siguiente misión</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={onOpenPlayground}
                            className="inline-flex min-h-[40px] items-center gap-2 border border-amber bg-amber px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0F1A30] transition-colors hover:bg-[#F6F5F0]"
                          >
                            <span>Abrir Playground</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <ComixVideoModal isOpen={videoModalOpen} onClose={() => setVideoModalOpen(false)} />
    </div>
  );
}
