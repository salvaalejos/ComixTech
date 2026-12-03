import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Trash2,
  Loader2,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Upload,
  Download,
  ShieldCheck,
  FileCode2,
} from 'lucide-react';
import {
  PLAYGROUND_DEFAULT_CODE,
  PLAYGROUND_EXAMPLES,
  QUICK_INSERT_TOKENS,
} from '../../data/comixData';
import { highlightComixDocument } from '../../utils/comixHighlight';
import { validateComixCode, simulateComixProgram } from '../../utils/comixValidator';
import { readComixFile, exportComixFile, normalizeLineEndings } from '../../utils/comixFileIO';
import {
  checkCompilerHealth,
  compileComixRemote,
  validateComixRemote,
} from '../../services/comixApi';

const CONSOLE_VIEWS = [
  { id: 'output', label: 'Salida' },
  { id: 'trace', label: 'Traza' },
  { id: 'memory', label: 'Memoria' },
  { id: 'ast', label: 'Árbol / Tokens' },
];

const EXAMPLE_GROUPS = ['Oficiales', 'Tutorial (Misiones 01–06)', 'Pruebas de Errores'];

export default function ComixPlayground({ incomingExample, onOpenTutorial }) {
  const [code, setCode] = useState(PLAYGROUND_DEFAULT_CODE);
  const [activeFilename, setActiveFilename] = useState('clasificador_cacomixtle.cmx');
  const [selectedExampleId, setSelectedExampleId] = useState('clasificador-cacomixtle');
  const [sourceBadge, setSourceBadge] = useState('Oficial');
  const [isDirty, setIsDirty] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [result, setResult] = useState(null);
  const [consoleView, setConsoleView] = useState('output');
  const [notice, setNotice] = useState(null); // { tone: 'info' | 'success' | 'error' | 'warning', text: string }
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    configured: false,
    online: false,
    engine: '',
  });

  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const fileInputRef = useRef(null);
  const toolbarRef = useRef(null);
  const lastNonceRef = useRef(null);

  const highlightedLines = useMemo(() => highlightComixDocument(code), [code]);

  const errorLines = useMemo(() => {
    const set = new Set();
    if (result?.errors?.length) {
      for (const err of result.errors) {
        if (typeof err.line === 'number' && err.line > 0) {
          set.add(err.line);
        }
      }
    }
    return set;
  }, [result]);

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

  // Roving-tabindex fallback para role="toolbar" únicamente cuando el navegador no soporta focusgroup nativo
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar || 'focusGroup' in HTMLElement.prototype) return;

    const getItems = () => Array.from(bar.querySelectorAll('button'));
    const items = getItems();
    if (items.length === 0) return;

    items.forEach((btn, idx) => {
      btn.tabIndex = idx === 0 ? 0 : -1;
    });

    const onFocusIn = (event) => {
      const currentItems = getItems();
      if (!currentItems.includes(event.target)) return;
      currentItems.forEach((btn) => {
        btn.tabIndex = btn === event.target ? 0 : -1;
      });
    };

    const onKeyDown = (event) => {
      const currentItems = getItems();
      const idx = currentItems.indexOf(document.activeElement);
      if (idx === -1) return;

      const rtl = getComputedStyle(bar).direction === 'rtl';
      let nextIdx = null;
      if (event.key === 'ArrowRight') {
        nextIdx = (idx + (rtl ? -1 : 1) + currentItems.length) % currentItems.length;
      } else if (event.key === 'ArrowLeft') {
        nextIdx = (idx + (rtl ? 1 : -1) + currentItems.length) % currentItems.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = currentItems.length - 1;
      }

      if (nextIdx !== null) {
        event.preventDefault();
        currentItems.forEach((btn, i) => {
          btn.tabIndex = i === nextIdx ? 0 : -1;
        });
        currentItems[nextIdx]?.focus();
      }
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);
    return () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Recibe código cargado desde Tutorial, Documentación o Inicio (Hero)
  useEffect(() => {
    if (!incomingExample?.code || incomingExample.nonce === lastNonceRef.current) return;
    lastNonceRef.current = incomingExample.nonce;

    const normalized = normalizeLineEndings(incomingExample.code);
    const nextFile = incomingExample.filename || 'ejemplo_comix.cmx';
    setCode(normalized);
    setActiveFilename(nextFile);
    setSelectedExampleId(incomingExample.exampleId || 'custom');
    setSourceBadge(incomingExample.sourceLabel || 'Ejemplo cargado');
    setIsDirty(false);
    setResult(null);
    setConsoleView('output');
    setNotice({
      tone: 'info',
      text: `Cargado en el editor: ${nextFile}${incomingExample.sourceLabel ? ` (${incomingExample.sourceLabel})` : ''}.`,
    });

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.scrollTop = 0;
        textareaRef.current.scrollLeft = 0;
        syncScroll();
      }
    });
  }, [incomingExample]);

  const syncScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const scrollToLine = (lineNumber) => {
    const el = textareaRef.current;
    if (!el || !lineNumber || lineNumber < 1) return;

    const lines = code.split('\n');
    const targetIdx = Math.min(Math.max(lineNumber - 1, 0), lines.length - 1);
    let offset = 0;
    for (let i = 0; i < targetIdx; i += 1) {
      offset += lines[i].length + 1;
    }
    const lineEnd = offset + lines[targetIdx].length;

    el.focus();
    el.setSelectionRange(offset, lineEnd);

    const lineHeight = 24;
    const targetTop = Math.max(0, targetIdx * lineHeight - el.clientHeight / 3);
    el.scrollTop = targetTop;
    syncScroll();
  };

  const insertTokenAtCursor = (token) => {
    const el = textareaRef.current;
    if (!el) {
      setCode((prev) => prev + token);
      setIsDirty(true);
      return;
    }
    const start = el.selectionStart ?? code.length;
    const end = el.selectionEnd ?? code.length;
    const next = code.slice(0, start) + token + code.slice(end);
    setCode(next);
    setIsDirty(true);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + token.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleCodeChange = (nextVal) => {
    setCode(nextVal);
    setIsDirty(true);
  };

  const handleSelectExample = (exampleId) => {
    const chosen = PLAYGROUND_EXAMPLES.find((ex) => ex.id === exampleId);
    if (!chosen) return;
    setCode(normalizeLineEndings(chosen.code));
    setActiveFilename(chosen.filename);
    setSelectedExampleId(chosen.id);
    setSourceBadge(chosen.group);
    setIsDirty(false);
    setResult(null);
    setConsoleView('output');
    setNotice({
      tone: 'info',
      text: `Ejemplo cargado: ${chosen.label} (${chosen.filename}).`,
    });
  };

  const processImportedFile = async (file) => {
    const imported = await readComixFile(file);
    if (!imported.ok) {
      setNotice({ tone: 'error', text: imported.error });
      return;
    }

    setCode(imported.code);
    setActiveFilename(imported.filename);
    setSelectedExampleId('custom');
    setSourceBadge('Archivo importado');
    setIsDirty(false);
    setResult(null);
    setConsoleView('output');
    setNotice({
      tone: imported.warning ? 'warning' : 'success',
      text: imported.warning
        ? `Archivo "${imported.filename}" importado. ${imported.warning}`
        : `Archivo "${imported.filename}" importado correctamente (${imported.code.split('\n').length} líneas).`,
    });

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.scrollTop = 0;
        syncScroll();
      }
    });
  };

  const handleFileInputChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await processImportedFile(file);
  };

  const handleDropFile = async (event) => {
    event.preventDefault();
    setIsDraggingFile(false);
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    await processImportedFile(file);
  };

  const handleExport = () => {
    if (!code.trim()) {
      setNotice({ tone: 'error', text: 'No hay código para exportar.' });
      return;
    }
    const savedName = exportComixFile(code, activeFilename);
    setActiveFilename(savedName);
    setIsDirty(false);
    setNotice({
      tone: 'success',
      text: `Archivo exportado en UTF-8: ${savedName}.`,
    });
  };

  const handleValidateOnly = async () => {
    if (isRunning || isValidating) return;
    setIsValidating(true);

    try {
      const remote = await validateComixRemote(code);
      setBackendStatus((prev) => ({ ...prev, checked: true, configured: true, online: true }));
      setResult({ ...remote, mode: 'backend', validationOnly: true });
      setConsoleView('output');
      setNotice({
        tone: remote.success ? 'success' : 'error',
        text: remote.success
          ? `Validación ANTLR4 aprobada (${remote.tokenCount || 0} tokens, 0 errores).`
          : `Validación ANTLR4 detectó ${remote.errors?.length || 0} error(es).`,
      });
    } catch (err) {
      const isUnconfigured = err?.code === 'REMOTE_NOT_CONFIGURED';
      setBackendStatus({
        checked: true,
        configured: !isUnconfigured,
        online: false,
        engine: '',
      });
      const localCheck = validateComixCode(code);
      setResult({
        success: localCheck.valid,
        executionTimeMs: 12,
        errors: localCheck.errors,
        warnings: [],
        prints: [],
        trace: localCheck.valid
          ? ['=== VALIDACIÓN LOCAL (Comix.g4) ===', '-> 0 errores léxicos o sintácticos detectados.']
          : [],
        variables: {},
        parseTree: null,
        tokens: [],
        tokenCount: code.trim().split(/\s+/).filter(Boolean).length,
        mode: 'local',
        validationOnly: true,
      });
      setConsoleView('output');
      setNotice({
        tone: localCheck.valid ? 'success' : 'error',
        text: localCheck.valid
          ? 'Validación local aprobada (0 errores).'
          : `Validación local detectó ${localCheck.errors.length} error(es).`,
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleRun = async () => {
    if (isRunning || isValidating) return;
    setIsRunning(true);

    try {
      const remote = await compileComixRemote(code, {
        includeTokens: true,
        includeParseTree: true,
      });
      setBackendStatus((prev) => ({ ...prev, checked: true, configured: true, online: true }));
      setResult({ ...remote, mode: 'backend', validationOnly: false });
      setConsoleView('output');
      if (remote.success) {
        setNotice({
          tone: remote.warnings?.length ? 'warning' : 'success',
          text: remote.warnings?.length
            ? `Ejecutado con ANTLR4 en ${remote.executionTimeMs}ms (${remote.warnings.length} advertencia(s)).`
            : `Ejecutado con ANTLR4 en ${remote.executionTimeMs}ms.`,
        });
      } else {
        setNotice({
          tone: 'error',
          text: `Compilación fallida: ${remote.errors?.length || 0} error(es) reportados por ANTLR4.`,
        });
      }
    } catch (err) {
      // Fallback limpio a modo local únicamente si no hay backend configurado o está apagado/inaccesible
      const isUnconfigured = err?.code === 'REMOTE_NOT_CONFIGURED';
      setBackendStatus({
        checked: true,
        configured: !isUnconfigured,
        online: false,
        engine: '',
      });
      await new Promise((r) => setTimeout(r, 250));
      const localRes = simulateComixProgram(code);
      setResult({ ...localRes, validationOnly: false });
      setConsoleView('output');
      setNotice({
        tone: localRes.success ? 'info' : 'error',
        text: localRes.success
          ? 'Ejecutado en Modo Demo Local (servidor Spring Boot no detectado).'
          : `Modo Demo Local detectó ${localRes.errors?.length || 0} error(es).`,
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setCode(PLAYGROUND_DEFAULT_CODE);
    setActiveFilename('clasificador_cacomixtle.cmx');
    setSelectedExampleId('clasificador-cacomixtle');
    setSourceBadge('Oficial');
    setIsDirty(false);
    setResult(null);
    setConsoleView('output');
    setNotice({
      tone: 'info',
      text: 'Editor restaurado al ejemplo oficial clasificador_cacomixtle.cmx.',
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setNotice({ tone: 'success', text: `Código de ${activeFilename} copiado al portapapeles.` });
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice({ tone: 'error', text: 'No se pudo acceder al portapapeles en este navegador.' });
    }
  };

  const variableEntries = result?.variables ? Object.entries(result.variables) : [];
  const isBusy = isRunning || isValidating;

  return (
    <div className="space-y-4">
      {/* Input oculto para importación de archivos .cmx */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".cmx,.txt,text/plain"
        onChange={handleFileInputChange}
        className="visually-hidden"
        aria-label="Importar archivo Comix (.cmx)"
      />

      <div className="editor-surface border bg-editor text-slate-100">
        {/* Barra superior: archivo activo + estado del compilador + barra de herramientas accesible */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
            <span className="inline-flex items-center gap-2 font-semibold text-slate-100">
              <FileCode2 className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
              <span>{activeFilename}</span>
              {isDirty && (
                <span
                  className="text-[10px] font-normal uppercase tracking-wider text-amber"
                  title="Cambios locales sin exportar"
                >
                  · modificado
                </span>
              )}
            </span>

            <span className="border border-slate-700 px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-300">
              {sourceBadge}
            </span>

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
                  aria-label="Reintentar conexión con el compilador Spring Boot"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            )}
          </div>

          {/* Toolbar semántico (guía modern-web-guidance: toolbar) */}
          <div
            ref={toolbarRef}
            role="toolbar"
            aria-label="Acciones del editor Comix"
            aria-controls="comix-playground-textarea"
            {...{ focusgroup: 'toolbar wrap' }}
            className="flex flex-wrap items-center gap-2"
          >
            <div role="group" aria-label="Archivos .cmx" className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Importar archivo .cmx desde tu equipo"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-700 bg-transparent px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-200 transition-colors hover:border-amber hover:text-amber"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Importar</span>
              </button>

              <button
                type="button"
                onClick={handleExport}
                title="Descargar el código actual como archivo .cmx"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-700 bg-transparent px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-200 transition-colors hover:border-amber hover:text-amber"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exportar</span>
              </button>
            </div>

            <span
              role="separator"
              aria-orientation="vertical"
              className="comix-toolbar-sep hidden sm:inline-block"
            />

            <div role="group" aria-label="Edición" className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                title="Copiar código al portapapeles"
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
                title="Restaurar ejemplo oficial"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-700 bg-transparent px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-300 transition-colors hover:border-slate-400 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restaurar
              </button>
            </div>

            <span
              role="separator"
              aria-orientation="vertical"
              className="comix-toolbar-sep hidden sm:inline-block"
            />

            <div role="group" aria-label="Compilación" className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!isBusy) handleValidateOnly();
                }}
                aria-disabled={isBusy}
                title="Validar sintaxis sin ejecutar el intérprete"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-slate-600 bg-transparent px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200 transition-colors hover:border-emerald-400 hover:text-emerald-300 aria-disabled:cursor-wait aria-disabled:opacity-60"
              >
                {isValidating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Validando...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Validar
                  </>
                )}
              </button>

              {/* Acento quirúrgico ámbar #F5A623 reservado para el botón Ejecutar */}
              <button
                type="button"
                onClick={() => {
                  if (!isBusy) handleRun();
                }}
                aria-disabled={isBusy}
                title="Compilar y ejecutar (Ctrl + Enter)"
                className="inline-flex min-h-[38px] items-center gap-2 border border-amber bg-amber px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0F1A30] transition-colors hover:bg-[#F6F5F0] aria-disabled:cursor-wait aria-disabled:opacity-75"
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
        </div>

        {/* Barra secundaria: Selector de ejemplos + Inserción rápida de símbolos y emojis */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#080E1B] px-4 py-2 font-mono text-[11px] sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="comix-example-select"
              className="uppercase tracking-wider text-slate-400"
            >
              Ejemplo:
            </label>
            <select
              id="comix-example-select"
              value={selectedExampleId}
              onChange={(e) => handleSelectExample(e.target.value)}
              className="min-h-[32px] max-w-[270px] border border-slate-700 bg-editor px-2.5 py-1 font-mono text-[11px] text-slate-100 outline-none focus:border-amber"
            >
              {selectedExampleId === 'custom' && (
                <option value="custom">Personalizado ({activeFilename})</option>
              )}
              {EXAMPLE_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {PLAYGROUND_EXAMPLES.filter((ex) => ex.group === group).map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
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
        </div>

        {/* Región viva de estado fuera del toolbar para anuncios de acciones (import/export/copy/validación) */}
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-1.5 font-mono text-[11px] sm:px-6 ${
            notice
              ? notice.tone === 'error'
                ? 'bg-crimson/15 text-rose-300'
                : notice.tone === 'warning'
                ? 'bg-amber/10 text-amber'
                : notice.tone === 'success'
                ? 'bg-emerald-500/10 text-emerald-300'
                : 'bg-[#080E1B] text-slate-300'
              : 'sr-only'
          }`}
        >
          <span>{notice?.text || ''}</span>
          {notice && (
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="shrink-0 text-[10px] uppercase tracking-wider text-slate-400 hover:text-white"
              aria-label="Cerrar notificación"
            >
              Cerrar
            </button>
          )}
        </div>

        {/* Interfaz dividida: Editor izquierda (7) / Consola derecha (5) */}
        <div className="grid divide-y divide-slate-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Editor de código con Drag & Drop */}
          <div
            className="flex min-w-0 flex-col lg:col-span-7"
            onDragOver={(e) => {
              e.preventDefault();
              if (!isDraggingFile) setIsDraggingFile(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setIsDraggingFile(false);
              }
            }}
            onDrop={handleDropFile}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#080E1B] px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              <span>EDITOR .CMX (ANTLR 4.13.1 · CTRL+ENTER)</span>
              <span>
                {highlightedLines.length} LÍNEAS · Arrastra un .cmx aquí
              </span>
            </div>

            <div className="relative h-[480px] w-full overflow-hidden bg-editor sm:h-[540px]">
              <pre
                ref={preRef}
                aria-hidden="true"
                className="comix-editor-scroll pointer-events-none absolute inset-0 overflow-auto p-4 font-mono text-xs leading-6 sm:text-[13px]"
              >
                {highlightedLines.map((lineNodes, idx) => {
                  const lineNo = idx + 1;
                  const hasError = errorLines.has(lineNo);
                  return (
                    <div
                      key={idx}
                      className={`flex min-h-[1.5rem] ${hasError ? 'comix-error-line' : ''}`}
                    >
                      <span
                        className={`mr-3 inline-block w-10 shrink-0 select-none text-right ${
                          hasError ? 'font-bold text-rose-400' : 'text-slate-500'
                        }`}
                      >
                        {lineNo}
                      </span>
                      <span className="whitespace-pre">{lineNodes}</span>
                    </div>
                  );
                })}
              </pre>

              <textarea
                id="comix-playground-textarea"
                ref={textareaRef}
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                onScroll={syncScroll}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    if (!isBusy) handleRun();
                  }
                }}
                wrap="off"
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Editor de código Comix (.cmx)"
                className="comix-editor-scroll absolute inset-0 z-10 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent py-4 pl-[4.25rem] pr-4 font-mono text-xs leading-6 text-transparent caret-amber outline-none selection:bg-amber/30 selection:text-transparent sm:text-[13px]"
              />

              {isDraggingFile && (
                <div className="comix-dropzone-active pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 p-6 text-center font-mono">
                  <Upload className="h-7 w-7 text-amber" aria-hidden="true" />
                  <p className="text-sm font-bold uppercase tracking-wider text-amber">
                    Suelta tu archivo .cmx aquí
                  </p>
                  <p className="text-xs text-slate-300">
                    Codificación UTF-8 · Límite 50 KB · Compatible con 🐒 🐵 🍌
                  </p>
                </div>
              )}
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
              role="region"
              aria-label="Consola de salida del compilador Comix"
              className="comix-editor-scroll flex-1 overflow-y-auto p-4 font-mono text-xs leading-6 sm:h-[540px]"
            >
              {isBusy ? (
                <div className="space-y-2 pt-2 text-slate-300">
                  <p className="text-amber">[ANTLR4] Ejecutando ComixLexer + ComixParser...</p>
                  <p className="text-slate-400">
                    {isValidating
                      ? '[Validador] Verificando gramática Comix.g4...'
                      : '[Visitor] Evaluando arquitectura en Spring Boot...'}
                  </p>
                </div>
              ) : !result ? (
                <div className="space-y-3 border border-slate-800 bg-editor p-4 text-left">
                  <p className="font-semibold uppercase tracking-wider text-slate-200">
                    COMPILADOR LISTO
                  </p>
                  <p className="font-sans text-xs leading-relaxed text-slate-400">
                    Pulsa <strong className="text-amber">EJECUTAR</strong> (o{' '}
                    <kbd className="border border-slate-700 px-1.5 py-0.5 font-mono text-[10px] text-slate-200">
                      Ctrl+Enter
                    </kbd>
                    ) para compilar y correr tu <code className="font-mono text-slate-200">.cmx</code>,
                    o usa <strong className="text-emerald-300">VALIDAR</strong> para comprobar la
                    gramática sin ejecutar el intérprete. También puedes importar archivos locales o
                    elegir ejemplos arriba.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Resumen rápido */}
                  <div className="grid grid-cols-3 divide-x divide-slate-800 border border-slate-800 bg-editor">
                    <div className="p-2.5">
                      <span className="block text-[10px] uppercase text-slate-400">ESTADO</span>
                      <span
                        className={`font-semibold ${
                          result.success ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {result.success
                          ? result.mode === 'backend'
                            ? 'ANTLR4 OK'
                            : 'LOCAL OK'
                          : 'ERROR'}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <span className="block text-[10px] uppercase text-slate-400">TOKENS</span>
                      <span className="font-semibold text-sky-300">
                        {result.tokenCount ?? '—'}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <span className="block text-[10px] uppercase text-slate-400">TIEMPO</span>
                      <span className="font-semibold text-amber">
                        {result.executionTimeMs ?? 0}ms
                      </span>
                    </div>
                  </div>

                  {/* Advertencias de ejecución (ej. división entre cero, variable no declarada, límite de bucle) */}
                  {result.warnings && result.warnings.length > 0 && (
                    <div className="space-y-1.5">
                      {result.warnings.map((w, i) => (
                        <p
                          key={i}
                          className="flex items-start gap-2 border-l-2 border-amber bg-editor px-3 py-2 text-amber"
                        >
                          <AlertTriangle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{w}</span>
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Vista 1: Salida (errores clicables + prints o confirmación de validación) */}
                  {consoleView === 'output' && (
                    <div className="space-y-3">
                      {!result.success && (
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2 font-semibold uppercase tracking-wider text-rose-400">
                            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>
                              Errores detectados ({result.errors?.length || 0}) ·{' '}
                              {result.mode === 'backend' ? 'ANTLR4 Real' : 'Modo Local'}
                            </span>
                          </div>
                          <ul className="space-y-2 list-none p-0">
                            {(result.errors || []).map((err, idx) => {
                              const hasLine = typeof err.line === 'number' && err.line > 0;
                              return (
                                <li
                                  key={idx}
                                  className="border-l-2 border-crimson bg-editor px-3 py-2 text-slate-200"
                                >
                                  {hasLine ? (
                                    <button
                                      type="button"
                                      onClick={() => scrollToLine(err.line)}
                                      className="mr-1.5 font-bold text-rose-400 underline decoration-rose-400/50 underline-offset-2 hover:text-amber"
                                      title={`Ir a la línea ${err.line} en el editor`}
                                    >
                                      [{err.phase || 'ERROR'}] Línea {err.line}:{err.column ?? 0}
                                    </button>
                                  ) : (
                                    <span className="mr-1.5 font-bold text-rose-400">
                                      [{err.phase || 'ERROR'}]
                                    </span>
                                  )}
                                  <span>{err.message}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}

                      {result.success && result.validationOnly ? (
                        <div className="border-l-2 border-emerald-400 bg-editor px-3 py-2.5 text-emerald-300">
                          Validación léxica y sintáctica aprobada según{' '}
                          <code className="font-semibold text-white">Comix.g4</code> (0 errores).
                          Pulsa <strong className="text-amber">EJECUTAR</strong> para correr el
                          intérprete Visitor.
                        </div>
                      ) : result.prints && result.prints.length > 0 ? (
                        result.prints.map((line, i) => (
                          <div
                            key={i}
                            className="border-l-2 border-amber bg-editor px-3 py-2 text-slate-100"
                          >
                            <span className="mr-2 text-amber">&gt;&gt;</span>
                            <span>{line}</span>
                          </div>
                        ))
                      ) : result.success ? (
                        <p className="text-slate-400">
                          Ejecución completada sin sentencias proyectar.
                        </p>
                      ) : null}
                    </div>
                  )}

                  {/* Vista 2: Traza completa del Visitor */}
                  {consoleView === 'trace' && (
                    <div className="space-y-1 text-[11px] text-slate-300">
                      {result.trace && result.trace.length > 0 ? (
                        result.trace.map((t, i) => (
                          <p key={i} className="break-words">
                            {t}
                          </p>
                        ))
                      ) : (
                        <p className="text-slate-400">
                          {result.validationOnly
                            ? 'Sin traza en modo solo validación. Pulsa Ejecutar para ver el recorrido del Visitor.'
                            : 'Sin traza de ejecución disponible para este resultado.'}
                        </p>
                      )}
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

                  {/* Vista 4: Árbol sintáctico LISP y tokens */}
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
                          {result.mode === 'backend'
                            ? 'El árbol sintáctico solo se genera al ejecutar un programa sin errores de sintaxis.'
                            : 'Inicia el backend Spring Boot (:8080) para inspeccionar el árbol LISP y tokens reales de ANTLR4.'}
                        </p>
                      )}

                      {result.tokens && result.tokens.length > 0 && (
                        <div>
                          <p className="mb-1.5 uppercase tracking-wider text-slate-400">
                            Tokens ({result.tokens.length})
                          </p>
                          <div className="max-h-56 divide-y divide-slate-800 overflow-auto border border-slate-800 bg-editor">
                            {result.tokens.slice(0, 120).map((tk, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between gap-2 px-3 py-1.5"
                              >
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
            paso a paso en 6 misiones interactivas o envía cualquier misión directo a este editor.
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
