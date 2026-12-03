import React, { useState } from 'react';
import { ArrowRight, ArrowDown, Play, Github, Linkedin, Instagram } from 'lucide-react';
import BrandMark from '../components/BrandMark';
import { ComixVideoModal } from '../components/comix/ComixVideoPlayer';
import {
  HERO_CODE_SNIPPET,
  CACOMIXTLE_TAXONOMY,
  VISION_PILLARS,
  TEAM_MEMBERS,
} from '../data/comixData';
import { ComixCodeBlock } from '../utils/comixHighlight';

export default function HomePage({ onGoToComix, onLoadInPlayground, headingRef }) {
  const [videoOpen, setVideoOpen] = useState(false);

  const scrollToOrigin = () => {
    document.getElementById('origen')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      {/* =================================================================
          HERO — Respiración generosa, asimetría limpia 7 / 5
          ================================================================= */}
      <section className="border-b border-grid">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-24 lg:px-12 lg:py-28">
          <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-16">
            {/* Columna izquierda */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ink/65">
                <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
                Michoacán, MX · Software &amp; IA
              </p>

              <h1
                ref={headingRef}
                tabIndex={-1}
                className="hero-display-title mt-6 font-display font-bold tracking-tight text-ink"
              >
                Software e IA con identidad propia.
              </h1>

              <p className="mt-8 max-w-xl text-base leading-[1.75] text-ink/75 sm:text-lg">
                En <strong className="font-semibold text-ink">ComixTech</strong> desarrollamos
                software ágil, sistemas inteligentes y{' '}
                <strong className="font-semibold text-ink">Comix (.cmx)</strong>, nuestro lenguaje
                de programación diseñado para Machine Learning.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onGoToComix('playground')}
                  className="inline-flex min-h-[48px] items-center gap-3 border border-ink bg-ink px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-stone hover:text-ink"
                >
                  <span>Explorar Comix</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  className="inline-flex min-h-[48px] items-center gap-2.5 border border-ink bg-stone px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Ver Comix en 60s</span>
                </button>

                <button
                  type="button"
                  onClick={scrollToOrigin}
                  className="inline-flex min-h-[48px] items-center gap-2.5 border border-grid bg-transparent px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-stone"
                >
                  <span>Nuestra Historia</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Columna derecha: placa de código Comix sin ruido alrededor */}
            <div className="min-w-0 lg:col-span-5 lg:pt-4">
              <ComixCodeBlock
                code={HERO_CODE_SNIPPET}
                filename="sensor_nocturno.cmx"
                spec="CMX-0.1"
                onTryInPlayground={
                  onLoadInPlayground
                    ? () =>
                        onLoadInPlayground({
                          code: HERO_CODE_SNIPPET,
                          filename: 'sensor_nocturno.cmx',
                          sourceLabel: 'Inicio · Hero',
                        })
                    : undefined
                }
              />
              <div className="mt-4 flex items-center justify-between font-mono text-xs text-ink/65">
                <span>Sintaxis nativa para tensores</span>
                <button
                  type="button"
                  onClick={() =>
                    onLoadInPlayground
                      ? onLoadInPlayground({
                          code: HERO_CODE_SNIPPET,
                          filename: 'sensor_nocturno.cmx',
                          sourceLabel: 'Inicio · Hero',
                        })
                      : onGoToComix('playground')
                  }
                  className="font-semibold text-ink underline decoration-crimson decoration-2 underline-offset-4 transition-colors hover:text-crimson"
                >
                  Probar este ejemplo en Playground →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          01 // ORIGEN — Quiénes somos & Bassariscus astutus
          ================================================================= */}
      <section id="origen" className="border-b border-grid">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28 lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/55">
            01 // ORIGEN
          </p>

          <div className="mt-8 grid items-start gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <h2 className="section-display-title font-display font-bold tracking-tight text-ink">
                El nombre viene del cacomixtle.
              </h2>

              <p className="mt-7 max-w-xl text-base leading-[1.8] text-ink/75">
                <strong className="font-semibold text-ink">ComixTech</strong> nace en Michoacán,
                México, como un juego de palabras inspirado en el{' '}
                <em className="font-medium text-ink">cacomixtle</em> (
                <span className="italic">Bassariscus astutus</span>), mamífero nocturno endémico de
                nuestra región conocido por su agilidad sensorial, precisión y adaptabilidad.
              </p>

              <p className="mt-5 max-w-xl text-base leading-[1.8] text-ink/75">
                Esa misma filosofía guía nuestro trabajo: construir software ligero, preciso e
                inteligente, capaz de responder con claridad a problemas complejos.
              </p>
            </div>

            <div className="border-t border-grid pt-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
              <div className="mb-8">
                <BrandMark size="editorial" />
              </div>

              <dl className="divide-y divide-grid border-y border-grid">
                {CACOMIXTLE_TAXONOMY.map((item) => (
                  <div key={item.key} className="py-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink/55">
                      {item.key}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-ink">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          02 // VISIÓN — 3 pilares con aire y alineación Subgrid
          ================================================================= */}
      <section className="section-deferred border-b border-grid bg-stone/45">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28 lg:px-12">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/55">
              02 // VISIÓN
            </p>
            <h2 className="section-display-title mt-5 font-display font-bold tracking-tight text-ink">
              Tres principios que guían lo que construimos.
            </h2>
          </div>

          <div className="swiss-subgrid-3 reveal-on-scroll mt-14 divide-y divide-grid border-t border-grid md:divide-x md:divide-y-0">
            {VISION_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="swiss-subgrid-cell py-10 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <span className="font-mono text-xs font-semibold text-ink/50">{pillar.index}</span>
                <h3 className="font-display text-2xl font-bold leading-snug text-ink">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-[1.8] text-ink/75">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          03 // EQUIPO — Conciso, equitativo y con enlaces de contacto directos
          ================================================================= */}
      <section id="equipo" className="section-deferred">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28 lg:px-12">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/55">
              03 // EQUIPO
            </p>
            <h2 className="section-display-title mt-5 font-display font-bold tracking-tight text-ink">
              Quiénes estamos detrás de ComixTech.
            </h2>
          </div>

          <div className="mt-14 grid divide-y divide-grid border-y border-grid md:grid-cols-2 md:divide-x md:divide-y-0">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.id}
                className="team-member-wrap py-10 md:px-10 md:py-12 md:first:pl-0 md:last:pr-0"
              >
                <div className="team-member-grid">
                  {/* Avatar geométrico limpio sin foto */}
                  <div className="flex h-[72px] w-[72px] items-end justify-between border border-ink bg-stone p-2.5">
                    <span className="font-mono text-xl font-bold leading-none text-ink">
                      {member.initials}
                    </span>
                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-crimson" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-display text-2xl font-bold text-ink">{member.name}</h3>
                    <p className="mt-1.5 font-mono text-xs text-ink/65">{member.role}</p>

                    {/* Enlaces de contacto directos de cada miembro */}
                    <div className="mt-7 flex flex-wrap gap-3">
                      <a
                        href={member.socials.github}
                        target={member.socials.github === '#' ? undefined : '_blank'}
                        rel={member.socials.github === '#' ? undefined : 'noreferrer'}
                        className="inline-flex min-h-[42px] items-center gap-2 border border-grid bg-paper px-3.5 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                      <a
                        href={member.socials.linkedin}
                        target={member.socials.linkedin === '#' ? undefined : '_blank'}
                        rel={member.socials.linkedin === '#' ? undefined : 'noreferrer'}
                        className="inline-flex min-h-[42px] items-center gap-2 border border-grid bg-paper px-3.5 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>LinkedIn</span>
                      </a>
                      <a
                        href={member.socials.instagram}
                        target={member.socials.instagram === '#' ? undefined : '_blank'}
                        rel={member.socials.instagram === '#' ? undefined : 'noreferrer'}
                        className="inline-flex min-h-[42px] items-center gap-2 border border-grid bg-paper px-3.5 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Instagram</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ComixVideoModal isOpen={videoOpen} onClose={() => setVideoOpen(false)} />
    </div>
  );
}
