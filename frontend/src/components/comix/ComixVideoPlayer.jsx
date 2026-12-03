import React, { useEffect, useRef, useState } from 'react';
import { Play, X, Volume2, ArrowRight, Film } from 'lucide-react';
import videoComixHtml from '../../videos/video_comix.html?raw';
import { getEffectiveColorScheme, subscribeColorScheme } from '../../utils/theme';

export const VIDEO_CHAPTERS = [
  {
    index: '01',
    time: 0,
    range: 'Escena 01',
    title: 'Menos caos, más neuronas',
    detail: 'Por qué Comix sustituye 40+ líneas repetitivas por flujos directos entre capas.',
  },
  {
    index: '02',
    time: 12,
    range: 'Escena 02',
    title: 'Flujo y conexiones',
    detail: 'Declaración con sinapsis, recalibración con ajustar, enlace <- y bloques : ... ;.',
  },
  {
    index: '03',
    time: 23,
    range: 'Escena 03',
    title: '5 tipos nativos para ML',
    detail: 'indice, peso, tensor, corpus y pulso (activo / inactivo) sin importar librerías.',
  },
  {
    index: '04',
    time: 38,
    range: 'Escena 04',
    title: 'Emojis y operadores con propósito',
    detail: 'Comentarios 🍌, agrupación 🐒 ... 🐵, producto matricial @ y tubería ~>.',
  },
  {
    index: '05',
    time: 50,
    range: 'Escena 05',
    title: 'Entrenar y evaluar en 3 caminos',
    detail: 'Ciclo entrenar converger y decisión obligatoria: activar, recalibrar o descartar.',
  },
  {
    index: '06',
    time: 61,
    range: 'Escena 06',
    title: 'Compilador Java + ANTLR4',
    detail: 'Validación léxica, árbol sintáctico automático y repositorio oficial ComixTech.',
  },
];

/**
 * Reproductor embebido para video_comix.html (formato vertical 9:16 narrado por Caco).
 * Sincroniza el tema claro/oscuro explícitamente por postMessage (solucionando Safari en iframes)
 * y pausa automáticamente la voz al ocultar o desmontar el componente.
 */
export function ComixVideoPlayer({
  isActive = true,
  seekSignal = null,
  onChapterChange,
  className = '',
}) {
  const iframeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  const postToVideo = (payload) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(payload, '*');
    } catch {
      // Ignorar si el iframe aún no está montado
    }
  };

  // Sincronización de tema al cargar y cuando cambia el esquema global
  useEffect(() => {
    if (!loaded) return;
    postToVideo({ type: 'comix-theme', theme: getEffectiveColorScheme() });
    return subscribeColorScheme((effective) => {
      postToVideo({ type: 'comix-theme', theme: effective });
    });
  }, [loaded]);

  // Escucha el capítulo activo reportado por el video
  useEffect(() => {
    if (!onChapterChange) return;
    const handleMessage = (event) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === 'comix-chapter' && typeof event.data.chapter === 'number') {
        onChapterChange(event.data.chapter);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onChapterChange]);

  // Pausa automática cuando se oculta la pestaña/modal o al desmontar
  useEffect(() => {
    if (!isActive) {
      postToVideo({ type: 'comix-pause' });
    }
  }, [isActive]);

  useEffect(() => {
    return () => {
      postToVideo({ type: 'comix-pause' });
    };
  }, []);

  // Salto a capítulo solicitado desde el exterior
  useEffect(() => {
    if (!loaded || !seekSignal) return;
    postToVideo({
      type: 'comix-seek',
      chapter: seekSignal.chapter,
      time: seekSignal.time,
      autoplay: true,
    });
  }, [loaded, seekSignal]);

  return (
    <div
      className={`mx-auto w-full max-w-[350px] border border-grid bg-stone ${className}`}
    >
      <div className="flex items-center justify-between border-b border-grid px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-ink/70">
        <span className="inline-flex items-center gap-2 font-semibold text-ink">
          <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
          video_comix.html
        </span>
        <span className="inline-flex items-center gap-1 text-ink/60">
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          6 escenas · 9:16
        </span>
      </div>

      <div className="relative aspect-[9/17] w-full bg-stone">
        <iframe
          ref={iframeRef}
          srcDoc={videoComixHtml}
          title="Explicación interactiva de Comix (.cmx) en 60 segundos con Caco"
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
          allow="autoplay"
        />
      </div>
    </div>
  );
}

/**
 * Bloque editorial de 12 columnas para la pestaña Origen de Comix:
 * Reproductor 9:16 + índice interactivo de los 6 capítulos para saltar al instante.
 */
export function ComixVideoShowcase({ isActive = true, onOpenTutorial, onOpenPlayground }) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [seekSignal, setSeekSignal] = useState(null);

  const handleJump = (chapterIdx, time) => {
    setActiveChapter(chapterIdx);
    setSeekSignal({ chapter: chapterIdx, time, nonce: Date.now() });
  };

  return (
    <section
      aria-labelledby="comix-video-showcase-title"
      className="border border-grid bg-stone/45 p-6 sm:p-10"
    >
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ComixVideoPlayer
            isActive={isActive}
            seekSignal={seekSignal}
            onChapterChange={(ch) => {
              if (ch >= 0) setActiveChapter(ch);
            }}
          />
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink/60">
              <Film className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
              Video interactivo · 60 segundos con Caco
            </p>
            <h3
              id="comix-video-showcase-title"
              className="mt-3 font-display text-2xl font-bold leading-snug text-ink sm:text-3xl"
            >
              Entiende Comix (.cmx) en un minuto.
            </h3>
            <p className="mt-3 text-sm leading-[1.75] text-ink/75">
              Caco, nuestra mascota cacomixtle, recorre en 6 escenas animadas con narración en
              español cómo funciona la sintaxis de Comix y su compilador en Java + ANTLR4. Pulsa
              cualquier capítulo para saltar directo a esa parte.
            </p>
          </div>

          <ol className="divide-y divide-grid border-y border-grid list-none p-0 m-0">
            {VIDEO_CHAPTERS.map((ch, idx) => {
              const selected = activeChapter === idx;
              return (
                <li key={ch.index}>
                  <button
                    type="button"
                    onClick={() => handleJump(idx, ch.time)}
                    className={`flex w-full items-start justify-between gap-4 px-3.5 py-3 text-left transition-colors ${
                      selected
                        ? 'bg-ink text-paper'
                        : 'bg-transparent text-ink hover:bg-paper/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                        <span className={selected ? 'font-bold text-amber' : 'text-ink/50'}>
                          {ch.index}
                        </span>
                        <span className="font-semibold">{ch.title}</span>
                      </div>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          selected ? 'text-paper/80' : 'text-ink/70'
                        }`}
                      >
                        {ch.detail}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[11px] ${
                        selected ? 'text-amber' : 'text-ink/55'
                      }`}
                    >
                      {ch.range}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {(onOpenTutorial || onOpenPlayground) && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {onOpenTutorial && (
                <button
                  type="button"
                  onClick={onOpenTutorial}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-ink bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  <span>Practicar en el Tutorial</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              {onOpenPlayground && (
                <button
                  type="button"
                  onClick={onOpenPlayground}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-grid bg-paper px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-ink hover:bg-stone"
                >
                  <span>Ir al Playground</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Modal nativo <dialog closedby="any"> para reproducir el video desde Inicio o Tutorial.
 * Incluye fallback de light-dismiss por coordenadas de puntero (para Safari) y
 * detiene la síntesis de voz automáticamente al cerrar.
 */
export function ComixVideoModal({ isOpen, onClose, title = 'Comix en 60 segundos con Caco' }) {
  const dialogRef = useRef(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [seekSignal, setSeekSignal] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback obligatorio de closedby="any" para navegadores sin HTMLDialogElement.prototype.closedBy (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupLightDismiss = () => {};
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPointerDown = (e) => {
        pressedOutside = outside(e);
      };
      const onPointerUp = (e) => {
        if (pressedOutside && outside(e) && dialog.open) {
          dialog.close();
        }
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupLightDismiss = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupLightDismiss();
    };
  }, [onClose]);

  const handleJump = (idx, time) => {
    setActiveChapter(idx);
    setSeekSignal({ chapter: idx, time, nonce: Date.now() });
  };

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby: 'any' }}
      aria-labelledby="comix-video-modal-title"
      className="comix-dialog"
    >
      <div className="flex items-center justify-between gap-4 border-b border-grid bg-stone/70 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Play className="h-4 w-4 text-crimson" aria-hidden="true" />
          <h1
            id="comix-video-modal-title"
            className="font-display text-lg font-bold text-ink sm:text-xl"
          >
            {title}
          </h1>
        </div>

        <form method="dialog" className="m-0">
          <button
            type="submit"
            autoFocus
            className="inline-flex h-10 w-10 items-center justify-center border border-grid bg-paper text-ink transition-colors hover:border-ink hover:bg-stone"
            aria-label="Cerrar video explicativo"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-12 md:items-start">
        <div className="md:col-span-6">
          <ComixVideoPlayer
            isActive={isOpen}
            seekSignal={seekSignal}
            onChapterChange={(ch) => {
              if (ch >= 0) setActiveChapter(ch);
            }}
            className="max-w-[320px]"
          />
        </div>

        <div className="space-y-4 md:col-span-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/60">
            Capítulos interactivos (haz clic para saltar)
          </p>

          <ol className="divide-y divide-grid border-y border-grid list-none p-0 m-0">
            {VIDEO_CHAPTERS.map((ch, idx) => {
              const selected = activeChapter === idx;
              return (
                <li key={ch.index}>
                  <button
                    type="button"
                    onClick={() => handleJump(idx, ch.time)}
                    className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                      selected
                        ? 'bg-ink text-paper'
                        : 'bg-transparent text-ink/85 hover:bg-stone/70 hover:text-ink'
                    }`}
                  >
                    <span className="truncate">
                      <span className={`mr-2 ${selected ? 'font-bold text-amber' : 'text-ink/50'}`}>
                        {ch.index}
                      </span>
                      {ch.title}
                    </span>
                    <span className={`shrink-0 text-[10px] ${selected ? 'text-amber' : 'text-ink/55'}`}>
                      {ch.range}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <p className="text-xs leading-[1.7] text-ink/70">
            Consejo: activa el sonido para escuchar la narración de Caco en español, o alterna el
            botón <strong>Voz</strong> debajo del video si prefieres leer los subtítulos en silencio.
          </p>
        </div>
      </div>
    </dialog>
  );
}
