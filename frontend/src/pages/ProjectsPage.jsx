import React from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { ACTIVE_EXTERNAL_PROJECTS, UPCOMING_PROJECTS } from '../data/comixData';

export default function ProjectsPage({ onOpenPlayground, headingRef }) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
      {/* Encabezado limpio de la página Proyectos */}
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink/60">
          <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
          Portafolio &amp; Roadmap
        </p>

        <h1
          ref={headingRef}
          tabIndex={-1}
          className="page-display-title mt-5 font-display font-bold tracking-tight text-ink"
        >
          Proyectos
        </h1>

        <p className="mt-5 text-base leading-[1.75] text-ink/75">
          Lenguajes, modelos de visión artificial y sistemas que desarrollamos en ComixTech.
        </p>
      </div>

      {/* Proyectos activos */}
      <div className="mt-14 space-y-8">
        {/* 01 · Proyecto destacado: Comix (.cmx) */}
        <article className="border border-grid bg-stone/65 p-8 sm:p-12">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.12em]">
                <span className="inline-flex items-center gap-2 bg-ink px-2.5 py-1 font-semibold text-paper">
                  <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
                  01 · Destacado
                </span>
                <span className="text-ink/65">Lenguaje ML · ANTLR4 (Comix.g4)</span>
              </div>

              <h2 className="section-display-title mt-6 font-display font-bold tracking-tight text-ink">
                Comix (.cmx) — Lenguaje para Machine Learning
              </h2>

              <p className="mt-5 max-w-2xl text-base leading-[1.8] text-ink/80">
                Un lenguaje diseñado desde cero alrededor de 5 tipos nativos (
                <code className="font-mono text-sm text-ink">indice</code>,{' '}
                <code className="font-mono text-sm text-ink">peso</code>,{' '}
                <code className="font-mono text-sm text-ink">tensor</code>,{' '}
                <code className="font-mono text-sm text-ink">corpus</code>,{' '}
                <code className="font-mono text-sm text-ink">pulso</code>), operadores de flujo y
                gradientes, y evaluación obligatoria en 3 caminos.
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <button
                type="button"
                onClick={onOpenPlayground}
                className="inline-flex min-h-[48px] items-center gap-3 border border-ink bg-ink px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                <span>Ir al Playground</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>

        {/* 02 · Proyecto real: Modelo de detección de humedad y fisuras con drones */}
        {ACTIVE_EXTERNAL_PROJECTS.map((project) => (
          <article key={project.index} className="border border-grid bg-paper p-8 sm:p-12">
            <div className="grid items-end gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.12em]">
                  <span className="inline-flex items-center gap-2 border border-ink px-2.5 py-1 font-semibold text-ink">
                    <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
                    {project.index} · {project.category}
                  </span>
                  <span className="text-ink/65">{project.status}</span>
                </div>

                <h2 className="section-display-title mt-6 font-display font-bold tracking-tight text-ink">
                  {project.title}
                </h2>

                <p className="mt-5 max-w-2xl text-base leading-[1.8] text-ink/80">
                  {project.description}
                </p>

                <ul className="mt-6 flex flex-wrap gap-2.5 list-none p-0">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="border border-grid bg-stone/70 px-3 py-1 font-mono text-[11px] text-ink"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 lg:flex lg:justify-end">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-3 border border-ink bg-paper px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>Ver en GitHub</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* 3 proyectos Próximamente en CSS Subgrid con separación limpia */}
      <div className="mt-20">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/55">
          Siguientes iniciativas
        </p>

        <div className="swiss-subgrid-3 mt-6 divide-y divide-grid border-y border-grid md:divide-x md:divide-y-0">
          {UPCOMING_PROJECTS.map((project) => (
            <article
              key={project.index}
              className="swiss-subgrid-cell py-10 md:px-8 md:first:pl-0 md:last:pr-0"
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-semibold text-ink/50">{project.index}</span>
                <span className="inline-flex items-center gap-1.5 border border-grid bg-stone px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
                  <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
                  Próximamente
                </span>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink/55">
                  {project.category}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-ink">
                  {project.title}
                </h3>
              </div>

              <p className="text-sm leading-[1.8] text-ink/75">{project.description}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
