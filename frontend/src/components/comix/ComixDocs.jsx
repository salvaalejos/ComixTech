import React, { useState } from 'react';
import {
  COMIX_TYPES,
  COMIX_OPERATORS,
  COMIX_PRECEDENCE_LEVELS,
  COMIX_CONTROL_SNIPPETS,
  COMIX_DOCS_RUNNABLE_SNIPPETS,
  COMIX_INVALID_EXAMPLES,
} from '../../data/comixData';
import { ComixCodeBlock } from '../../utils/comixHighlight';

const DOC_TOPICS = [
  { id: 'tipos', code: '01', label: 'Tipos nativos (5)' },
  { id: 'operadores', code: '02', label: 'Operadores & Precedencia' },
  { id: 'control', code: '03', label: 'Control & Comentarios' },
  { id: 'errores', code: '04', label: 'Errores comunes' },
];

export default function ComixDocs({ onOpenInPlayground }) {
  const [topic, setTopic] = useState('tipos');

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      {/* Menú lateral limpio */}
      <aside className="lg:col-span-3">
        <div className="lg:sticky lg:top-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55">
            Especificación Comix.g4
          </p>

          <nav
            aria-label="Temas de documentación Comix"
            className="mt-4 flex gap-2 overflow-x-auto border-y border-grid py-2 lg:flex-col lg:gap-0 lg:divide-y lg:divide-grid lg:py-0"
          >
            {DOC_TOPICS.map((item) => {
              const active = topic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTopic(item.id)}
                  aria-current={active ? 'true' : undefined}
                  className={`flex min-h-[46px] shrink-0 items-center justify-between gap-3 px-4 py-3 text-left font-mono text-xs transition-colors ${
                    active
                      ? 'bg-ink font-semibold text-paper'
                      : 'text-ink/75 hover:bg-stone hover:text-ink'
                  }`}
                >
                  <span>
                    <span className={`mr-2 ${active ? 'text-amber' : 'text-ink/45'}`}>
                      {item.code}
                    </span>
                    {item.label}
                  </span>
                  {active && (
                    <span aria-hidden="true" className="hidden h-1.5 w-1.5 bg-crimson lg:inline-block" />
                  )}
                </button>
              );
            })}
          </nav>

          <p className="mt-6 hidden text-xs leading-[1.75] text-ink/65 lg:block">
            Regla de bloques: <code className="font-mono font-bold text-ink">:</code> abre y{' '}
            <code className="font-mono font-bold text-ink">;</code> cierra. Las instrucciones
            simples nunca llevan <code className="font-mono font-bold text-ink">;</code>.
          </p>
        </div>
      </aside>

      {/* Contenido de documentación con amplitud */}
      <div className="min-w-0 lg:col-span-9">
        {topic === 'tipos' && (
          <div className="space-y-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Los 5 tipos nativos de Comix
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-ink/75">
                Toda variable es una <code className="font-mono font-semibold text-ink">sinapsis</code>{' '}
                tipada e inicializada con <code className="font-mono font-semibold text-ink">&lt;-</code>.
                Para recalibrar su valor después se usa{' '}
                <code className="font-mono font-semibold text-ink">ajustar</code>.
              </p>
            </div>

            <div className="divide-y divide-grid border-y border-grid">
              {COMIX_TYPES.map((t) => (
                <div key={t.name} className="grid gap-5 py-6 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-3">
                    <code className="font-mono text-base font-bold text-ink">{t.name}</code>
                    <span className="mt-1 block font-mono text-[11px] text-ink/55">{t.kind}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-ink/75 lg:col-span-5">
                    {t.description}
                  </p>
                  <div className="overflow-x-auto border border-grid bg-editor px-3.5 py-2.5 font-mono text-xs text-slate-200 lg:col-span-4">
                    <code>{t.example}</code>
                  </div>
                </div>
              ))}
            </div>

            <p className="border-l-2 border-crimson pl-4 text-xs leading-relaxed text-ink/80">
              <strong className="font-mono uppercase text-ink">Nota sobre pulso y peso:</strong>{' '}
              <code className="font-mono font-bold">pulso</code> solo admite{' '}
              <code className="font-mono font-bold">activo</code> o{' '}
              <code className="font-mono font-bold">inactivo</code>;{' '}
              <code className="font-mono font-bold">peso</code> exige al menos un dígito antes y
              después del punto (<code className="font-mono">0.05</code>, no{' '}
              <code className="font-mono">.05</code>).
            </p>
          </div>
        )}

        {topic === 'operadores' && (
          <div className="space-y-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Operadores de ML y precedencia (12 niveles)
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-ink/75">
                Cuatro operadores específicos de dominio más la cascada completa de precedencia
                definida en <code className="font-mono font-semibold text-ink">Comix.g4</code>.
              </p>
            </div>

            <div className="divide-y divide-grid border-y border-grid">
              {COMIX_OPERATORS.map((op) => (
                <div key={op.symbol} className="grid gap-6 py-7 sm:grid-cols-12 sm:items-start">
                  <div className="flex h-12 w-16 items-center justify-center border border-grid bg-editor font-mono text-lg font-bold text-amber sm:col-span-2">
                    {op.symbol}
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-lg font-bold text-ink">{op.name}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/75">
                      {op.description}
                    </p>
                    <div className="mt-4 inline-block max-w-full overflow-x-auto border border-grid bg-editor px-3.5 py-2 font-mono text-xs text-slate-200">
                      <code>{op.example}</code>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-ink">
                Tabla de precedencia (mayor a menor)
              </h3>
              <div className="mt-4 overflow-x-auto border border-grid">
                <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-grid bg-stone font-mono uppercase tracking-wider text-ink">
                      <th className="px-4 py-3">Nivel</th>
                      <th className="px-4 py-3">Operadores</th>
                      <th className="px-4 py-3">Categoría</th>
                      <th className="px-4 py-3">Asociatividad</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-grid">
                    {COMIX_PRECEDENCE_LEVELS.map((row) => (
                      <tr key={row.level}>
                        <td className="px-4 py-2.5 font-mono font-semibold text-ink">
                          {row.level}
                        </td>
                        <td className="px-4 py-2.5">
                          <code className="border border-grid bg-editor px-2 py-0.5 font-mono text-amber">
                            {row.ops}
                          </code>
                        </td>
                        <td className="px-4 py-2.5 text-ink/80">{row.category}</td>
                        <td className="px-4 py-2.5 font-mono text-ink/65">{row.assoc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {topic === 'control' && (
          <div className="space-y-14">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Control de flujo y comentarios Unicode
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-ink/75">
                Bloques siempre abiertos con <code className="font-mono font-bold">:</code> y
                cerrados con <code className="font-mono font-bold">;</code>, más comentarios
                lúdicos con emojis Unicode.
              </p>
            </div>

            {/* Condicional obligatorio de 3 caminos */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display text-xl font-bold text-ink">
                  1. Condicional obligatorio `evaluar`
                </h3>
                <span className="border border-crimson px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-crimson">
                  3 caminos requeridos
                </span>
              </div>

              <div className="grid gap-6 border-y border-grid py-6 sm:grid-cols-3">
                <div>
                  <code className="font-mono text-xs font-bold uppercase text-ink">activar :</code>
                  <p className="mt-2 text-xs leading-relaxed text-ink/75">
                    Confianza alta: consolida pesos y emite predicción válida.
                  </p>
                </div>
                <div>
                  <code className="font-mono text-xs font-bold uppercase text-ink">
                    recalibrar &lt;cond&gt; :
                  </code>
                  <p className="mt-2 text-xs leading-relaxed text-ink/75">
                    Zona intermedia: reduce tasa de aprendizaje o solicita más épocas.
                  </p>
                </div>
                <div>
                  <code className="font-mono text-xs font-bold uppercase text-crimson">
                    descartar :
                  </code>
                  <p className="mt-2 text-xs leading-relaxed text-ink/75">
                    Subajuste o anomalía: rechaza la hipótesis y registra error.
                  </p>
                </div>
              </div>

              <ComixCodeBlock
                code={COMIX_CONTROL_SNIPPETS.evaluar}
                filename="decision_evaluar.cmx"
                spec="decisionEvaluar"
                onTryInPlayground={
                  onOpenInPlayground
                    ? () =>
                        onOpenInPlayground({
                          code: COMIX_DOCS_RUNNABLE_SNIPPETS.evaluar,
                          filename: 'decision_evaluar.cmx',
                          sourceLabel: 'Docs · decisionEvaluar',
                        })
                    : undefined
                }
              />
            </div>

            {/* Ciclo entrenar converger */}
            <div className="space-y-5 border-t border-grid pt-10">
              <h3 className="font-display text-xl font-bold text-ink">
                2. Ciclo `entrenar converger`
              </h3>
              <p className="max-w-2xl text-sm leading-[1.8] text-ink/75">
                Evalúa su condición antes de cada época; mientras produzca{' '}
                <code className="font-mono font-semibold text-ink">activo</code> ejecuta el bloque
                entre <code className="font-mono font-bold">:</code> y{' '}
                <code className="font-mono font-bold">;</code>.
              </p>

              <ComixCodeBlock
                code={COMIX_CONTROL_SNIPPETS.entrenar}
                filename="ciclo_entrenar.cmx"
                spec="cicloEntrenar"
                onTryInPlayground={
                  onOpenInPlayground
                    ? () =>
                        onOpenInPlayground({
                          code: COMIX_DOCS_RUNNABLE_SNIPPETS.entrenar,
                          filename: 'ciclo_entrenar.cmx',
                          sourceLabel: 'Docs · cicloEntrenar',
                        })
                    : undefined
                }
              />
            </div>

            {/* Comentarios y agrupación con emojis Unicode */}
            <div className="space-y-5 border-t border-grid pt-10">
              <h3 className="font-display text-xl font-bold text-ink">
                3. Comentarios (🍌) y agrupación de expresiones (🐒 ... 🐵)
              </h3>
              <p className="max-w-2xl text-sm leading-[1.8] text-ink/75">
                En el lexer real <code className="font-mono font-semibold text-ink">Comix.g4</code>{' '}
                los comentarios de una línea inician con <strong>🍌</strong> seguido de texto, y los
                comentarios de bloque multilínea abren con <strong>🍌</strong> seguido de salto de
                línea hasta otra <strong>🍌</strong>. Para agrupar expresiones (paréntesis) se
                utilizan <strong>🐒</strong> (abrir) y <strong>🐵</strong> (cerrar).
              </p>

              <ComixCodeBlock
                code={COMIX_CONTROL_SNIPPETS.comentarios}
                filename="comentarios_y_grupos.cmx"
                spec="LEXER"
                onTryInPlayground={
                  onOpenInPlayground
                    ? () =>
                        onOpenInPlayground({
                          code: COMIX_DOCS_RUNNABLE_SNIPPETS.comentarios,
                          filename: 'comentarios_y_grupos.cmx',
                          sourceLabel: 'Docs · Comentarios y Grupos',
                        })
                    : undefined
                }
              />
            </div>
          </div>
        )}

        {topic === 'errores' && (
          <div className="space-y-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Errores frecuentes rechazados por Comix.g4
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-ink/75">
                Casos reales tomados de la sección 8.4 de la especificación técnica. Puedes probar
                repararlos directamente en la Misión 06 del Tutorial Interactivo.
              </p>
            </div>

            <div className="space-y-10">
              {COMIX_INVALID_EXAMPLES.map((ex, idx) => (
                <div key={ex.title} className="space-y-4">
                  <h3 className="font-display text-lg font-bold text-ink">{ex.title}</h3>
                  <ComixCodeBlock
                    code={ex.code}
                    filename={`caso_rechazado_${idx + 1}.cmx`}
                    spec="INVÁLIDO"
                    copyable={false}
                    tryLabel="Probar error en editor"
                    onTryInPlayground={
                      onOpenInPlayground
                        ? () =>
                            onOpenInPlayground({
                              code: ex.code,
                              filename: `caso_rechazado_${idx + 1}.cmx`,
                              sourceLabel: `Docs · ${ex.title}`,
                            })
                        : undefined
                    }
                  />
                  <p className="border-l-2 border-crimson pl-4 text-xs leading-[1.75] text-ink/80">
                    {ex.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
