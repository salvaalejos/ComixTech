import React, { useState, useEffect } from 'react';
import {
  Check,
  AlertCircle,
  RotateCcw,
  ArrowRight,
  Sparkles,
  Lightbulb,
  Bug,
  Layers,
  Puzzle,
} from 'lucide-react';

/**
 * Paso 1 interactivo de cada misión del tutorial Comix (.cmx).
 * Soporta 4 mecánicas didácticas:
 * - fill-blanks: completar huecos tocando fichas del banco de tokens
 * - token-order: ensamblar una expresión respetando precedencia
 * - match-branches: emparejar escenarios con los 3 caminos obligatorios de evaluar
 * - spot-bug: cazar los tokens inválidos directamente dentro del código
 */
export default function ComixSyntaxWarmup({
  warmup,
  missionNumber,
  isCompleted,
  onComplete,
  onGoToEditor,
}) {
  const [statusMessage, setStatusMessage] = useState('');

  // Estado para fill-blanks
  const [filled, setFilled] = useState({});
  const [activeBlank, setActiveBlank] = useState(null);
  const [checkedBlanks, setCheckedBlanks] = useState(null);

  // Estado para token-order
  const [selectedOrder, setSelectedOrder] = useState([]);
  const [orderResult, setOrderResult] = useState(null);

  // Estado para match-branches
  const [branchPicks, setBranchPicks] = useState({});
  const [branchResult, setBranchResult] = useState(null);

  // Estado para spot-bug
  const [fixedBugs, setFixedBugs] = useState([]);
  const [lastBugNote, setLastBugNote] = useState(null);

  const [showHint, setShowHint] = useState(false);

  // Reiniciar estados internos al cambiar de misión
  useEffect(() => {
    setFilled({});
    setCheckedBlanks(null);
    setSelectedOrder([]);
    setOrderResult(null);
    setBranchPicks({});
    setBranchResult(null);
    setFixedBugs([]);
    setLastBugNote(null);
    setShowHint(false);
    setStatusMessage('');

    if (warmup?.type === 'fill-blanks') {
      const firstId = Object.keys(warmup.blanks)[0] || null;
      setActiveBlank(firstId);
    } else {
      setActiveBlank(null);
    }
  }, [warmup, missionNumber]);

  if (!warmup) return null;

  /* ---------------- MECÁNICA 1: FILL-BLANKS ---------------- */
  if (warmup.type === 'fill-blanks') {
    const blankIds = Object.keys(warmup.blanks);
    const allFilled = blankIds.every((id) => Boolean(filled[id]));
    const allCorrect = checkedBlanks?.allCorrect;

    const handlePickToken = (token) => {
      const targetId =
        activeBlank || blankIds.find((id) => !filled[id]) || blankIds[blankIds.length - 1];
      if (!targetId) return;

      const nextFilled = { ...filled, [targetId]: token };
      setFilled(nextFilled);
      setCheckedBlanks(null);

      // Avanzar automáticamente al siguiente hueco vacío
      const nextEmpty = blankIds.find((id) => id !== targetId && !nextFilled[id]);
      setActiveBlank(nextEmpty || null);
    };

    const handleClearBlank = (id) => {
      setFilled((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      setActiveBlank(id);
      setCheckedBlanks(null);
    };

    const handleCheckBlanks = () => {
      const details = blankIds.map((id) => {
        const spec = warmup.blanks[id];
        const ok = filled[id] === spec.answer;
        return { id, ok, hint: spec.hint, given: filled[id] };
      });
      const passed = details.every((d) => d.ok);
      setCheckedBlanks({ allCorrect: passed, details });

      if (passed) {
        onComplete();
        setStatusMessage(`Calentamiento de la misión ${missionNumber} completado.`);
      } else {
        const wrongCount = details.filter((d) => !d.ok).length;
        setStatusMessage(`Hay ${wrongCount} hueco(s) por corregir en la misión ${missionNumber}.`);
      }
    };

    const handleReset = () => {
      setFilled({});
      setActiveBlank(blankIds[0] || null);
      setCheckedBlanks(null);
    };

    return (
      <div className="space-y-6 border border-grid bg-stone/40 p-5 sm:p-8">
        <div role="status" aria-live="polite" className="visually-hidden">
          {statusMessage}
        </div>

        <WarmupHeader
          icon={Puzzle}
          tag={warmup.tag}
          title={warmup.title}
          instruction={warmup.instruction}
          isCompleted={isCompleted || Boolean(allCorrect)}
        />

        {/* Código interactivo con huecos seleccionables */}
        <div className="editor-surface border bg-editor p-4 font-mono text-xs leading-8 text-slate-100 sm:p-5 sm:text-sm">
          {warmup.lines.map((segments, lineIdx) => (
            <div key={lineIdx} className="flex flex-wrap items-center">
              <span className="mr-4 inline-block w-5 shrink-0 select-none text-right text-slate-500">
                {lineIdx + 1}
              </span>
              <div className="flex flex-wrap items-center gap-y-1 whitespace-pre-wrap">
                {segments.map((seg, segIdx) => {
                  if (!seg.blankId) {
                    return <span key={segIdx}>{seg.text}</span>;
                  }
                  const val = filled[seg.blankId];
                  const isFocused = activeBlank === seg.blankId;
                  const resultObj = checkedBlanks?.details?.find((d) => d.id === seg.blankId);
                  const stateCls = resultObj
                    ? resultObj.ok
                      ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                      : 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : isFocused
                    ? 'border-amber bg-amber/20 text-amber'
                    : val
                    ? 'border-sky-400/70 bg-sky-400/15 text-sky-200'
                    : 'border-dashed border-slate-500 bg-slate-800/70 text-slate-400';

                  return (
                    <button
                      key={seg.blankId}
                      type="button"
                      onClick={() => (val ? handleClearBlank(seg.blankId) : setActiveBlank(seg.blankId))}
                      className={`mx-1 inline-flex min-h-[30px] min-w-[74px] items-center justify-center border px-2.5 py-0.5 font-mono text-xs font-bold transition-colors ${stateCls}`}
                      title={val ? 'Clic para vaciar este hueco' : 'Seleccionar este hueco'}
                    >
                      {val || '___'}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Banco de fichas */}
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/60">
            Banco de fichas (haz clic para insertar en el hueco activo):
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {warmup.bank.map((token) => (
              <button
                key={token}
                type="button"
                onClick={() => handlePickToken(token)}
                className="min-h-[42px] border border-ink bg-paper px-3.5 py-2 font-mono text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                {token}
              </button>
            ))}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-grid pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCheckBlanks}
              disabled={!allFilled}
              className="inline-flex min-h-[44px] items-center gap-2 border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-stone hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Comprobar sintaxis</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-grid bg-paper px-4 py-2 font-mono text-xs text-ink/75 transition-colors hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpiar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink underline decoration-crimson decoration-2 underline-offset-4 transition-colors hover:text-crimson"
          >
            <span>Ir al Paso 2: Editor real .cmx</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Retroalimentación */}
        {checkedBlanks && (
          <div
            className={`border-l-2 p-4 text-xs leading-relaxed ${
              checkedBlanks.allCorrect
                ? 'border-emerald-500 bg-paper text-ink'
                : 'border-crimson bg-paper text-ink'
            }`}
          >
            {checkedBlanks.allCorrect ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="inline-flex items-start gap-2 font-medium">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                  <span>{warmup.successNote}</span>
                </p>
                <button
                  type="button"
                  onClick={onGoToEditor}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-stone hover:text-ink"
                >
                  <span>Pasar al Editor .cmx</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 font-mono font-bold uppercase tracking-wider text-crimson">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Revisa los huecos marcados en rojo (haz clic en un hueco para vaciarlo):
                </p>
                <ul className="space-y-1.5 list-none p-0 m-0">
                  {checkedBlanks.details
                    .filter((d) => !d.ok)
                    .map((d) => (
                      <li key={d.id} className="text-ink/85">
                        • Pusiste <code className="font-mono font-bold">{d.given}</code>: {d.hint}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  /* ---------------- MECÁNICA 2: TOKEN-ORDER ---------------- */
  if (warmup.type === 'token-order') {
    const usedIds = new Set(selectedOrder.map((t) => t.id));
    const isFull = selectedOrder.length === warmup.target.length;

    const handleAdd = (item) => {
      if (usedIds.has(item.id)) return;
      setSelectedOrder((prev) => [...prev, item]);
      setOrderResult(null);
    };

    const handleRemoveAt = (idx) => {
      setSelectedOrder((prev) => prev.filter((_, i) => i !== idx));
      setOrderResult(null);
    };

    const handleCheckOrder = () => {
      const built = selectedOrder.map((t) => t.label);
      const ok =
        built.length === warmup.target.length &&
        built.every((val, i) => val === warmup.target[i]);
      setOrderResult(ok ? 'passed' : 'failed');
      if (ok) {
        onComplete();
        setStatusMessage(`Expresión ensamblada correctamente en la misión ${missionNumber}.`);
      } else {
        setStatusMessage('El orden de los tokens aún no coincide con la precedencia de Comix.g4.');
      }
    };

    return (
      <div className="space-y-6 border border-grid bg-stone/40 p-5 sm:p-8">
        <div role="status" aria-live="polite" className="visually-hidden">
          {statusMessage}
        </div>

        <WarmupHeader
          icon={Layers}
          tag={warmup.tag}
          title={warmup.title}
          instruction={warmup.instruction}
          isCompleted={isCompleted || orderResult === 'passed'}
        />

        {/* Bandeja de ensamblado */}
        <div className="editor-surface min-h-[84px] border bg-editor p-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Tu instrucción ensamblada (clic en una ficha para quitarla):
          </p>
          {selectedOrder.length === 0 ? (
            <p className="font-mono text-xs text-slate-500">
              Selecciona las fichas de abajo en el orden correcto...
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {selectedOrder.map((item, idx) => {
                const matchAtPos = orderResult && item.label === warmup.target[idx];
                const cls =
                  orderResult === 'passed'
                    ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                    : orderResult === 'failed'
                    ? matchAtPos
                      ? 'border-emerald-400/70 bg-emerald-400/15 text-emerald-200'
                      : 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : 'border-amber/70 bg-amber/15 text-amber';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleRemoveAt(idx)}
                    className={`border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${cls}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Fichas disponibles */}
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/60">
            Fichas disponibles:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {warmup.initialBank.map((item) => {
              const used = usedIds.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={used}
                  onClick={() => handleAdd(item)}
                  className="min-h-[42px] border border-ink bg-paper px-3.5 py-2 font-mono text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:border-grid disabled:bg-stone disabled:text-ink/30"
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {showHint && (
          <p className="border-l-2 border-amber bg-paper px-4 py-3 text-xs leading-relaxed text-ink/85">
            <strong className="font-mono uppercase">Pista:</strong> {warmup.hint}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-grid pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCheckOrder}
              disabled={!isFull}
              className="inline-flex min-h-[44px] items-center gap-2 border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-stone hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Comprobar orden</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedOrder([]);
                setOrderResult(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-grid bg-paper px-4 py-2 font-mono text-xs text-ink/75 transition-colors hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-ink/75 underline underline-offset-4 hover:text-ink"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showHint ? 'Ocultar pista' : 'Ver pista'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink underline decoration-crimson decoration-2 underline-offset-4 transition-colors hover:text-crimson"
          >
            <span>Ir al Paso 2: Editor real .cmx</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {orderResult && (
          <div
            className={`border-l-2 p-4 text-xs leading-relaxed ${
              orderResult === 'passed'
                ? 'border-emerald-500 bg-paper text-ink'
                : 'border-crimson bg-paper text-ink'
            }`}
          >
            {orderResult === 'passed' ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="inline-flex items-start gap-2 font-medium">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                  <span>{warmup.successNote}</span>
                </p>
                <button
                  type="button"
                  onClick={onGoToEditor}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-stone hover:text-ink"
                >
                  <span>Pasar al Editor .cmx</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <p className="inline-flex items-center gap-2 font-medium text-crimson">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Las fichas en rojo están fuera de posición. Quítalas haciendo clic sobre ellas o
                  activa la pista para revisar el orden.
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  /* ---------------- MECÁNICA 3: MATCH-BRANCHES ---------------- */
  if (warmup.type === 'match-branches') {
    const allPicked = warmup.scenarios.every((sc) => Boolean(branchPicks[sc.id]));

    const handleCheckBranches = () => {
      const details = warmup.scenarios.map((sc) => ({
        id: sc.id,
        ok: branchPicks[sc.id] === sc.answer,
        explain: sc.explain,
      }));
      const allCorrect = details.every((d) => d.ok);
      setBranchResult({ allCorrect, details });
      if (allCorrect) {
        onComplete();
        setStatusMessage(`Los 3 caminos de evaluar fueron clasificados correctamente.`);
      } else {
        setStatusMessage('Revisa qué rama corresponde a cada umbral de confianza.');
      }
    };

    return (
      <div className="space-y-6 border border-grid bg-stone/40 p-5 sm:p-8">
        <div role="status" aria-live="polite" className="visually-hidden">
          {statusMessage}
        </div>

        <WarmupHeader
          icon={Layers}
          tag={warmup.tag}
          title={warmup.title}
          instruction={warmup.instruction}
          isCompleted={isCompleted || Boolean(branchResult?.allCorrect)}
        />

        <div className="grid gap-4 md:grid-cols-3">
          {warmup.scenarios.map((sc) => {
            const picked = branchPicks[sc.id];
            const res = branchResult?.details?.find((d) => d.id === sc.id);
            return (
              <div
                key={sc.id}
                className={`flex flex-col justify-between border bg-paper p-4 ${
                  res
                    ? res.ok
                      ? 'border-emerald-500'
                      : 'border-crimson'
                    : 'border-grid'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-bold text-ink">{sc.metric}</span>
                    <span className="text-ink/55">{sc.threshold}</span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink/80">{sc.description}</p>
                </div>

                <div className="mt-4 space-y-2 border-t border-grid pt-3">
                  {warmup.options.map((opt) => {
                    const active = picked === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setBranchPicks((prev) => ({ ...prev, [sc.id]: opt.id }));
                          setBranchResult(null);
                        }}
                        aria-pressed={active}
                        className={`block w-full border px-3 py-2 text-left font-mono text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-ink bg-ink text-paper'
                            : 'border-grid bg-stone/60 text-ink hover:border-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {res && (
                  <p
                    className={`mt-3 text-[11px] leading-relaxed ${
                      res.ok ? 'text-comix-success' : 'text-crimson'
                    }`}
                  >
                    {res.ok ? '✓ Correcto: ' : '✗ Revisa: '}
                    {res.explain}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-grid pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCheckBranches}
              disabled={!allPicked}
              className="inline-flex min-h-[44px] items-center gap-2 border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-stone hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Verificar caminos</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBranchPicks({});
                setBranchResult(null);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-grid bg-paper px-4 py-2 font-mono text-xs text-ink/75 transition-colors hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpiar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onGoToEditor}
            className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink underline decoration-crimson decoration-2 underline-offset-4 transition-colors hover:text-crimson"
          >
            <span>Ir al Paso 2: Editor real .cmx</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {branchResult?.allCorrect && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-l-2 border-emerald-500 bg-paper p-4 text-xs">
            <p className="inline-flex items-start gap-2 font-medium text-ink">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
              <span>{warmup.successNote}</span>
            </p>
            <button
              type="button"
              onClick={onGoToEditor}
              className="inline-flex min-h-[40px] items-center gap-2 border border-ink bg-ink px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-stone hover:text-ink"
            >
              <span>Pasar al Editor .cmx</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  }

  /* ---------------- MECÁNICA 4: SPOT-BUG ---------------- */
  if (warmup.type === 'spot-bug') {
    const allBugIds = warmup.lines
      .flat()
      .filter((seg) => seg.isBug)
      .map((seg) => seg.id);
    const allFixed = allBugIds.every((id) => fixedBugs.includes(id));

    const handleSpotBug = (seg) => {
      if (!seg.isBug) {
        setLastBugNote({
          ok: false,
          text: 'Esa parte del código ya cumple con la gramática Comix.g4. Sigue buscando tokens prohibidos o malformados.',
        });
        return;
      }
      if (fixedBugs.includes(seg.id)) return;
      const next = [...fixedBugs, seg.id];
      setFixedBugs(next);
      setLastBugNote({
        ok: true,
        text: `¡Bug reparado! ${seg.reason}`,
      });
      if (next.length === allBugIds.length) {
        onComplete();
        setStatusMessage('Todos los errores de sintaxis fueron cazados y reparados.');
      } else {
        setStatusMessage(
          `Error reparado (${next.length} de ${allBugIds.length}). ${seg.reason}`
        );
      }
    };

    return (
      <div className="space-y-6 border border-grid bg-stone/40 p-5 sm:p-8">
        <div role="status" aria-live="polite" className="visually-hidden">
          {statusMessage}
        </div>

        <WarmupHeader
          icon={Bug}
          tag={warmup.tag}
          title={warmup.title}
          instruction={warmup.instruction}
          isCompleted={isCompleted || allFixed}
          badgeRight={`${fixedBugs.length} / ${allBugIds.length} bugs reparados`}
        />

        <div className="editor-surface border bg-editor p-4 font-mono text-xs leading-8 text-slate-100 sm:p-5 sm:text-sm">
          {warmup.lines.map((segments, lineIdx) => (
            <div key={lineIdx} className="flex flex-wrap items-center">
              <span className="mr-4 inline-block w-5 shrink-0 select-none text-right text-slate-500">
                {lineIdx + 1}
              </span>
              <div className="flex flex-wrap items-center whitespace-pre-wrap">
                {segments.map((seg, segIdx) => {
                  if (!seg.isBug) {
                    return (
                      <span
                        key={segIdx}
                        onClick={() => handleSpotBug(seg)}
                        className="cursor-pointer hover:text-slate-300"
                      >
                        {seg.text}
                      </span>
                    );
                  }
                  const isFixed = fixedBugs.includes(seg.id);
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => handleSpotBug(seg)}
                      className={`mx-0.5 inline-flex items-center border px-1.5 py-0.5 font-mono text-xs font-bold transition-colors ${
                        isFixed
                          ? 'border-emerald-400/70 bg-emerald-400/20 text-emerald-300'
                          : 'border-dashed border-amber/70 bg-amber/15 text-amber hover:border-rose-400 hover:bg-rose-500/25 hover:text-rose-200'
                      }`}
                    >
                      {isFixed ? (seg.fixedText || '✓ eliminado') : seg.text}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {lastBugNote && (
          <div
            className={`border-l-2 p-4 text-xs leading-relaxed ${
              lastBugNote.ok
                ? 'border-emerald-500 bg-paper text-ink'
                : 'border-amber bg-paper text-ink/85'
            }`}
          >
            {lastBugNote.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-grid pt-5">
          <button
            type="button"
            onClick={() => {
              setFixedBugs([]);
              setLastBugNote(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-grid bg-paper px-4 py-2 font-mono text-xs text-ink/75 transition-colors hover:border-ink hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar caza</span>
          </button>

          <button
            type="button"
            onClick={onGoToEditor}
            className={`inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
              allFixed
                ? 'border border-ink bg-ink text-paper hover:bg-paper hover:text-ink'
                : 'text-ink underline decoration-crimson decoration-2 underline-offset-4 hover:text-crimson'
            }`}
          >
            <span>{allFixed ? 'Ir al reto completo en Editor .cmx' : 'Saltar al Paso 2: Editor .cmx'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {allFixed && (
          <p className="border-l-2 border-emerald-500 bg-paper p-4 text-xs font-medium text-ink">
            <Sparkles className="mr-2 inline h-4 w-4 text-emerald-500" aria-hidden="true" />
            {warmup.successNote}
          </p>
        )}
      </div>
    );
  }

  return null;
}

function WarmupHeader({ icon: Icon, tag, title, instruction, isCompleted, badgeRight }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/65">
          <Icon className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          <span>Paso 1 · {tag}</span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 border border-emerald-500/60 bg-paper px-2 py-0.5 text-[10px] font-bold text-comix-success">
              <Check className="h-3 w-3" aria-hidden="true" />
              Superado
            </span>
          )}
        </div>
        <h3 className="mt-2 font-display text-xl font-bold text-ink sm:text-2xl">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">{instruction}</p>
      </div>

      {badgeRight && (
        <span className="border border-grid bg-paper px-3 py-1.5 font-mono text-xs font-semibold text-ink">
          {badgeRight}
        </span>
      )}
    </div>
  );
}
