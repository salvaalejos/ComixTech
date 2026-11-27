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
} from 'lucide-react';
import { TUTORIAL_LESSONS, QUICK_INSERT_TOKENS } from '../../data/comixData';
import { highlightComixDocument } from '../../utils/comixHighlight';
import { validateComixCode, simulateComixProgram } from '../../utils/comixValidator';
import { compileComixRemote } from '../../services/comixApi';

const STORAGE_KEY = 'comixtech_tutorial_completed_v2';

function loadCompletedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ComixTutorial({ onOpenPlayground }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState(loadCompletedIds);
  const [codeByLesson, setCodeByLesson] = useState(() =>
    Object.fromEntries(TUTORIAL_LESSONS.map((l) => [l.id, l.starterCode]))
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const textareaRef = useRef(null);
  const preRef = useRef(null);

  const lesson = TUTORIAL_LESSONS[activeIndex];
  const currentCode = codeByLesson[lesson.id] ?? lesson.starterCode;
  const highlightedLines = highlightComixDocument(currentCode);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Sin almacenamiento local disponible
    }
  }, [completedIds]);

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
    setActiveIndex(idx);
    setFeedback(null);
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
    setCodeByLesson(Object.fromEntries(TUTORIAL_LESSONS.map((l) => [l.id, l.starterCode])));
    setActiveIndex(0);
    setFeedback(null);
    setStatusMessage('Progreso del tutorial reiniciado.');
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
      compileRes = { ...remote, mode: 'backend' };
    } catch {
      const localCheck = validateComixCode(currentCode);
      compileRes = localCheck.valid
        ? simulateComixProgram(currentCode)
        : {
            success: false,
            errors: localCheck.errors,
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
  const allCompleted = completedIds.length === TUTORIAL_LESSONS.length;
  const hasNextLesson = activeIndex < TUTORIAL_LESSONS.length - 1;

  return (
    <div className="space-y-10">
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
              {completedIds.length} / {TUTORIAL_LESSONS.length} misiones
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
              Validación directa contra <code className="font-mono font-semibold text-ink">Comix.g4</code> (ANTLR4).
            </p>
          )}

          {completedIds.length > 0 && (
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

      {/* Espacio de trabajo dividido: Guía izquierda (5) / Editor y validación derecha (7) */}
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.12em] text-ink/60">
              <span>MISIÓN {lesson.number} DE 06</span>
              <span>·</span>
              <span>{lesson.badge}</span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
              {lesson.title}
            </h2>
            <p className="mt-4 text-sm leading-[1.8] text-ink/80">{lesson.summary}</p>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/60">
              Guía rápida
            </p>
            <pre className="comix-editor-scroll mt-2 overflow-x-auto border border-ink bg-editor p-4 font-mono text-xs leading-6 text-slate-200">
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

        {/* Columna derecha: Editor interactivo #0B1221 + barra de inserción rápida */}
        <div className="editor-surface min-w-0 border border-ink bg-editor text-slate-100 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="font-semibold text-slate-100">mision_{lesson.number}.cmx</span>
              {isCurrentCompleted && (
                <span className="inline-flex items-center gap-1.5 border border-emerald-500/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Superada
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleVerifyAndRun}
              disabled={isVerifying}
              className="inline-flex min-h-[40px] items-center gap-2 border border-amber bg-amber px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-75"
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
                  <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-slate-500">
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
              wrap="off"
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              aria-label={`Editor de la misión ${lesson.number}: ${lesson.title}`}
              className="comix-editor-scroll absolute inset-0 z-10 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent py-4 pl-[3.5rem] pr-4 font-mono text-xs leading-6 text-transparent caret-amber outline-none selection:bg-amber/30 selection:text-transparent sm:text-[13px]"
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
                        [{err.phase || 'ERROR'}] Línea {err.line}:{err.column ?? 0}
                      </span>{' '}
                      {err.message}
                    </li>
                  ))}
                </ul>
              </div>
            ) : !feedback.passed ? (
              <div className="space-y-3">
                <p className="font-semibold text-amber">
                  Sintaxis válida en Comix.g4, pero falta completar un objetivo de esta misión:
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
                <div className="flex flex-wrap items-center justify-between gap-3 border-l-2 border-emerald-400 bg-editor p-3.5">
                  <div>
                    <p className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-emerald-400">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      ¡Misión {lesson.number} superada! ({feedback.mode === 'backend' ? 'ANTLR4 Real' : 'Local'})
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
                      className="inline-flex min-h-[40px] items-center gap-2 border border-emerald-400 bg-emerald-400 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-paper"
                    >
                      <span>Siguiente misión</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenPlayground}
                      className="inline-flex min-h-[40px] items-center gap-2 border border-amber bg-amber px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-paper"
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
    </div>
  );
}
