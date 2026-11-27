import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Trash2,
  Loader2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { PLAYGROUND_DEFAULT_CODE, QUICK_INSERT_TOKENS } from '../../data/comixData';
import { highlightComixDocument } from '../../utils/comixHighlight';
import { simulateComixProgram } from '../../utils/comixValidator';
import { checkCompilerHealth, compileComixRemote } from '../../services/comixApi';

const CONSOLE_VIEWS = [
  { id: 'output', label: 'Salida' },
  { id: 'trace', label: 'Traza' },
  { id: 'memory', label: 'Memoria' },
  { id: 'ast', label: 'Árbol / Tokens' },
];

export default function ComixPlayground({ onOpenTutorial }) {
  const [code, setCode] = useState(PLAYGROUND_DEFAULT_CODE);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState(null);
  const [consoleView, setConsoleView] = useState('output');
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    configured: false,
    online: false,
    engine: '',
  });

  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const highlightedLines = highlightComixDocument(code);

  const probeBackend = async () => {
    const status = await checkCompilerHealth();
    setBackendStatus({
      checked: true,
      configured: Boolean(status.configured),
      online: status.online,
      engine: status.engine || '',
    });
  };

  useEffect(() => {
    probeBackend();
  }, []);

  const syncScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const insertTokenAtCursor = (token) => {
    const el = textareaRef.current;
    if (!el) {
      setCode((prev) => prev + token);
      return;
    }
    const start = el.selectionStart ?? code.length;
    const end = el.selectionEnd ?? code.length;
    const next = code.slice(0, start) + token + code.slice(end);
    setCode(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + token.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleRun = async () => {
    if (isRunning) return;
    setIsRunning(true);

    try {
      const remote = await compileComixRemote(code, {
        includeTokens: true,
        includeParseTree: true,
      });
      setBackendStatus((prev) => ({ ...prev, checked: true, online: true }));
      setResult({ ...remote, mode: 'backend' });
      setConsoleView('output');
    } catch (err) {
      // Fallback limpio a modo local si no hay backend configurado o está apagado
      const isUnconfigured = err?.message === 'REMOTE_NOT_CONFIGURED';
      setBackendStatus({
        checked: true,
        configured: !isUnconfigured,
        online: false,
        engine: '',
      });
      await new Promise((r) => setTimeout(r, 350));
      setResult(simulateComixProgram(code));
      setConsoleView('output');
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setCode(PLAYGROUND_DEFAULT_CODE);
    setResult(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard no disponible
    }
  };

  const variableEntries = result?.variables ? Object.entries(result.variables) : [];

  return (
    <div className="space-y-4">
      <div className="editor-surface border border-ink bg-editor text-slate-100">
        {/* Barra de comandos del compilador (SIN puntitos Mac) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="font-semibold text-slate-100">clasificador_cacomixtle.cmx</span>

            {backendStatus.online ? (
              <span className="inline-flex items-center gap-2 border border-emerald-500/50 px-2.5 py-1 text-[11px] text-emerald-300">
                <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-emerald-400" />
                Compilador ANTLR4 Conectado · Spring Boot
              </span>
            ) : !backendStatus.configured ? (
              <span className="inline-flex items-center gap-2 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300">
                <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-amber" />
                Modo Demo Frontend — Compilador en despliegue
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300">
                <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
                <span>Backend offline — Modo Demo Local</span>
                <button
                  type="button"
                  onClick={probeBackend}
                  className="ml-1 inline-flex items-center gap-1 text-amber hover:underline"
                  title="Reintentar conexión con el compilador Spring Boot"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-700 bg-transparent px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-300 transition-colors hover:border-slate-400 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copiar
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-700 bg-transparent px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-300 transition-colors hover:border-slate-400 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restaurar
            </button>

            {/* Acento quirúrgico ámbar #F5A623 reservado para el botón Ejecutar */}
            <button
              type="button"
              onClick={handleRun}
              disabled={isRunning}
              className="inline-flex min-h-[38px] items-center gap-2 border border-amber bg-amber px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-75"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Compilando...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Ejecutar
                </>
              )}
            </button>
          </div>
        </div>

        {/* Barra de inserción rápida de símbolos y emojis de Comix.g4 */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-[#080E1B] px-4 py-2 font-mono text-[11px] sm:px-6">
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

        {/* Interfaz dividida: Editor izquierda (7) / Consola derecha (5) */}
        <div className="grid divide-y divide-slate-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Editor de código */}
          <div className="flex min-w-0 flex-col lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#080E1B] px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              <span>EDITOR .CMX (ANTLR 4.13.1)</span>
              <span>{highlightedLines.length} LÍNEAS</span>
            </div>

            <div className="relative h-[480px] w-full overflow-hidden bg-editor sm:h-[540px]">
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
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onScroll={syncScroll}
                wrap="off"
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Editor de código Comix (.cmx)"
                className="comix-editor-scroll absolute inset-0 z-10 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent py-4 pl-[3.5rem] pr-4 font-mono text-xs leading-6 text-transparent caret-amber outline-none selection:bg-amber/30 selection:text-transparent sm:text-[13px]"
              />
            </div>
          </div>

          {/* Consola de salida con vistas (Salida / Traza / Memoria / Árbol) */}
          <div className="flex min-w-0 flex-col bg-[#080E1B] lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3 py-1.5 font-mono text-[11px]">
              <div className="flex items-center gap-1 overflow-x-auto">
                {CONSOLE_VIEWS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setConsoleView(v.id)}
                    className={`px-2.5 py-1 uppercase tracking-wider transition-colors ${
                      consoleView === v.id
                        ? 'bg-slate-800 font-semibold text-amber'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              {result && (
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] text-slate-400 transition-colors hover:text-white"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Limpiar
                </button>
              )}
            </div>

            <div
              role="status"
              aria-live="polite"
              className="comix-editor-scroll flex-1 overflow-y-auto p-4 font-mono text-xs leading-6 sm:h-[540px]"
            >
              {isRunning ? (
                <div className="space-y-2 pt-2 text-slate-300">
                  <p className="text-amber">[ANTLR4] Ejecutando ComixLexer + ComixParser...</p>
                  <p className="text-slate-400">[Visitor] Evaluando arquitectura en Spring Boot...</p>
                </div>
              ) : !result ? (
                <div className="space-y-3 border border-slate-800 bg-editor p-4 text-left">
                  <p className="font-semibold uppercase tracking-wider text-slate-200">
                    COMPILADOR LISTO
                  </p>
                  <p className="font-sans text-xs leading-relaxed text-slate-400">
                    Pulsa <strong className="text-amber">EJECUTAR</strong> para enviar tu archivo{' '}
                    <code className="font-mono text-slate-200">.cmx</code> al compilador real{' '}
                    <code className="font-mono text-slate-200">ANTLR4 + ComixCustomVisitor</code> en
                    Spring Boot y explorar la salida, traza, memoria final y árbol sintáctico.
                  </p>
                </div>
              ) : !result.success ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 font-semibold uppercase tracking-wider text-rose-400">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Errores detectados ({result.errors?.length || 0}) ·{' '}
                      {result.mode === 'backend' ? 'ANTLR4 Real' : 'Modo Local'}
                    </span>
                  </div>
                  <ul className="space-y-2 list-none p-0">
                    {(result.errors || []).map((err, idx) => (
                      <li
                        key={idx}
                        className="border-l-2 border-crimson bg-editor px-3 py-2 text-slate-200"
                      >
                        <span className="font-bold text-rose-400">
                          [{err.phase || 'ERROR'}] Línea {err.line}:{err.column}
                        </span>{' '}
                        {err.message}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Resumen rápido */}
                  <div className="grid grid-cols-3 divide-x divide-slate-800 border border-slate-800 bg-editor">
                    <div className="p-2.5">
                      <span className="block text-[10px] uppercase text-slate-400">MOTOR</span>
                      <span className="font-semibold text-emerald-400">
                        {result.mode === 'backend' ? 'ANTLR4' : 'LOCAL'}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <span className="block text-[10px] uppercase text-slate-400">TOKENS</span>
                      <span className="font-semibold text-sky-300">{result.tokenCount || '—'}</span>
                    </div>
                    <div className="p-2.5">
                      <span className="block text-[10px] uppercase text-slate-400">TIEMPO</span>
                      <span className="font-semibold text-amber">{result.executionTimeMs}ms</span>
                    </div>
                  </div>

                  {/* Advertencias de ejecución (ej. división entre cero o variable no declarada) */}
                  {result.warnings && result.warnings.length > 0 && (
                    <div className="space-y-1.5">
                      {result.warnings.map((w, i) => (
                        <p key={i} className="border-l-2 border-crimson bg-editor px-3 py-2 text-rose-300">
                          {w}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Vista 1: Salida proyectar */}
                  {consoleView === 'output' && (
                    <div className="space-y-2">
                      {result.prints && result.prints.length > 0 ? (
                        result.prints.map((line, i) => (
                          <div key={i} className="border-l-2 border-amber bg-editor px-3 py-2 text-slate-100">
                            <span className="mr-2 text-amber">&gt;&gt;</span>
                            <span>{line}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-400">
                          Ejecución completada sin sentencias proyectar.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Vista 2: Traza completa del Visitor */}
                  {consoleView === 'trace' && (
                    <div className="space-y-1 text-[11px] text-slate-300">
                      {(result.trace || []).map((t, i) => (
                        <p key={i} className="break-words">
                          {t}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Vista 3: Tabla de símbolos / Memoria final */}
                  {consoleView === 'memory' && (
                    <div className="divide-y divide-slate-800 border border-slate-800 bg-editor text-[11px]">
                      {variableEntries.length > 0 ? (
                        variableEntries.map(([k, v]) => (
                          <div key={k} className="flex items-start justify-between gap-3 px-3 py-2">
                            <span className="font-semibold text-amber">{k}</span>
                            <span className="break-all text-right text-slate-200">
                              {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="p-3 text-slate-400">Sin variables en memoria.</p>
                      )}
                    </div>
                  )}

                  {/* Vista 4: Árbol sintáctico LISP y primeros tokens */}
                  {consoleView === 'ast' && (
                    <div className="space-y-4 text-[11px]">
                      {result.parseTree ? (
                        <div>
                          <p className="mb-1.5 uppercase tracking-wider text-slate-400">
                            Árbol Sintáctico (LISP)
                          </p>
                          <div className="max-h-48 overflow-auto border border-slate-800 bg-editor p-3 break-all text-slate-200">
                            {result.parseTree}
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-400">
                          Inicia el backend Spring Boot (:8080) para inspeccionar el árbol LISP y
                          tokens reales de ANTLR4.
                        </p>
                      )}

                      {result.tokens && result.tokens.length > 0 && (
                        <div>
                          <p className="mb-1.5 uppercase tracking-wider text-slate-400">
                            Tokens ({result.tokens.length})
                          </p>
                          <div className="max-h-56 divide-y divide-slate-800 overflow-auto border border-slate-800 bg-editor">
                            {result.tokens.slice(0, 80).map((tk, i) => (
                              <div key={i} className="flex items-center justify-between gap-2 px-3 py-1.5">
                                <span className="text-amber">{tk.type}</span>
                                <span className="truncate text-slate-200">{tk.text}</span>
                                <span className="text-slate-500">
                                  {tk.line}:{tk.column}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Acceso rápido al Tutorial Interactivo */}
      {onOpenTutorial && (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-grid bg-stone/50 px-5 py-4 font-mono text-xs">
          <span className="text-ink/80">
            ¿Primera vez con <strong className="text-ink">.cmx</strong>? Aprende la gramática real
            paso a paso en 6 misiones interactivas.
          </span>
          <button
            type="button"
            onClick={onOpenTutorial}
            className="inline-flex items-center gap-2 font-semibold uppercase tracking-wider text-ink underline decoration-crimson decoration-2 underline-offset-4 transition-colors hover:text-crimson"
          >
            <span>Abrir Tutorial Interactivo</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
