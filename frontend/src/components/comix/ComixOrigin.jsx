import React from 'react';
import { NERVOUS_SYSTEM_MAP, SYNTAX_COMPARISON } from '../../data/comixData';
import { ComixVideoShowcase } from './ComixVideoPlayer';

export default function ComixOrigin({ isActive = true, onOpenTutorial, onOpenPlayground }) {
  return (
    <div className="space-y-20">
      {/* Video interactivo de explicación de Comix en 60 segundos */}
      <ComixVideoShowcase
        isActive={isActive}
        onOpenTutorial={onOpenTutorial}
        onOpenPlayground={onOpenPlayground}
      />

      {/* Manifiesto amplio y legible */}
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">
            Acercar la matemática del Machine Learning al código eliminando la sintaxis genérica.
          </h2>
          <p className="mt-6 max-w-2xl text-base leading-[1.8] text-ink/75">
            Programar redes neuronales con <code className="font-mono text-ink">if</code>,{' '}
            <code className="font-mono text-ink">while</code> e{' '}
            <code className="font-mono text-ink">int</code> añade capas de ruido a conceptos que en
            realidad son flujos de tensores, ajustes de pesos y convergencia.
          </p>
          <p className="mt-4 max-w-2xl text-base leading-[1.8] text-ink/75">
            <strong className="font-semibold text-ink">Comix (.cmx)</strong> propone una analogía
            directa entre una red neuronal y el sistema nervioso del{' '}
            <em className="font-medium text-ink">cacomixtle</em>: percibir señales, propagarlas por
            sinapsis, corregir desviaciones y decidir con precisión.
          </p>
        </div>

        <div className="border-t border-grid pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/55">
            Principio
          </p>
          <p className="mt-3 text-sm leading-[1.8] text-ink/80">
            Cada palabra reservada corresponde a una operación real del ciclo de aprendizaje
            automático.
          </p>
        </div>
      </div>

      {/* Mapeo biológico <-> Red neuronal */}
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/55">
          Sistema nervioso del cacomixtle → Red neuronal Comix
        </p>

        <div className="mt-6 grid divide-y divide-grid border-y border-grid sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {NERVOUS_SYSTEM_MAP.map((item) => (
            <div key={item.step} className="py-8 lg:px-6 lg:first:pl-0 lg:last:pr-0">
              <span className="font-mono text-xs font-bold text-crimson">{item.step}</span>
              <h3 className="mt-3 font-display text-lg font-bold text-ink">{item.biology}</h3>
              <p className="mt-1 font-mono text-xs font-semibold text-ink/80">{item.comix}</p>
              <p className="mt-4 text-xs leading-[1.75] text-ink/75">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla comparativa responsiva (guía responsive-table) */}
      <div>
        <h3 id="comix-comparison-caption" className="font-display text-xl font-bold text-ink">
          Sintaxis tradicional vs. Comix (.cmx)
        </h3>
        <p className="mt-2 text-sm text-ink/70">
          Comparativa directa entre instrucciones imperativas genéricas y primitivas nativas de
          Comix.
        </p>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="comix-comparison-caption"
          className="comix-table-wrapper mt-6 border border-grid"
        >
          <table className="comix-table text-left text-sm">
            <caption className="visually-hidden">
              Comparativa entre sintaxis tradicional y Comix (.cmx)
            </caption>
            <thead>
              <tr className="font-mono text-[11px] uppercase tracking-wider text-ink">
                <th scope="col" className="border-b border-grid px-5 py-3.5 font-semibold">
                  Concepto
                </th>
                <th scope="col" className="border-b border-grid px-5 py-3.5 font-semibold">
                  Sintaxis tradicional
                </th>
                <th scope="col" className="border-b border-grid px-5 py-3.5 font-semibold">
                  Comix (.cmx)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-grid">
              {SYNTAX_COMPARISON.map((row) => (
                <tr key={row.concept}>
                  <th
                    scope="row"
                    className="border-b border-grid px-5 py-4 font-sans text-sm font-semibold text-ink"
                  >
                    {row.concept}
                  </th>
                  <td className="border-b border-grid px-5 py-4 font-mono text-xs text-ink/70">
                    {row.traditional}
                  </td>
                  <td className="border-b border-grid px-5 py-4">
                    <code className="inline-block border border-grid bg-editor px-2.5 py-1 font-mono text-xs text-amber">
                      {row.comix}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
