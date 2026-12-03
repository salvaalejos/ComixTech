import React, { useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { safeViewTransition } from '../utils/modernEnhancements';
import ComixPlayground from '../components/comix/ComixPlayground';
import ComixTutorial from '../components/comix/ComixTutorial';
import ComixDocs from '../components/comix/ComixDocs';
import ComixOrigin from '../components/comix/ComixOrigin';

const TABS = [
  { id: 'playground', code: '01', label: 'Playground' },
  { id: 'tutorial', code: '02', label: 'Tutorial Interactivo' },
  { id: 'docs', code: '03', label: 'Documentación' },
  { id: 'origen', code: '04', label: 'Origen de Comix' },
];

export default function ComixPage({
  activeTab,
  onTabChange,
  incomingExample,
  onLoadInPlayground,
  headingRef,
}) {
  const tabRefs = useRef({});
  const panelRefs = useRef({});

  // Aplica hidden="until-found" únicamente en paneles inactivos y escucha beforematch (Ctrl+F)
  useLayoutEffect(() => {
    const cleanups = [];

    TABS.forEach(({ id }) => {
      const panel = panelRefs.current[id];
      if (!panel) return;

      if (activeTab === id) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', 'until-found');
      }

      const handleBeforeMatch = () => {
        onTabChange(id);
      };

      panel.addEventListener('beforematch', handleBeforeMatch);
      cleanups.push(() => panel.removeEventListener('beforematch', handleBeforeMatch));
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [activeTab, onTabChange]);

  const selectTab = (nextId) => {
    if (nextId === activeTab) return;

    safeViewTransition(() => {
      flushSync(() => {
        onTabChange(nextId);
      });
    });

    const tabEl = tabRefs.current[nextId];
    if (tabEl && typeof tabEl.scrollIntoView === 'function') {
      try {
        tabEl.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
          container: 'nearest',
        });
      } catch {
        tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  };

  const handleKeyDown = (event, index) => {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = TABS.length - 1;

    const nextTab = TABS[nextIndex];
    selectTab(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  const handleOpenInPlayground = (payload) => {
    if (onLoadInPlayground && payload?.code) {
      onLoadInPlayground(payload);
    }
    selectTab('playground');
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
      {/* Encabezado limpio y respirado de la página Comix */}
      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink/60">
          <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
          Lenguaje de Programación · .cmx · ANTLR4
        </p>

        <h1
          ref={headingRef}
          tabIndex={-1}
          className="page-display-title mt-5 font-display font-bold tracking-tight text-ink"
        >
          Comix (.cmx)
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-[1.75] text-ink/75">
          Lenguaje de dominio específico para Machine Learning. Experimenta en el Playground,
          aprende paso a paso en el Tutorial Interactivo o consulta la especificación oficial de{' '}
          <code className="font-mono text-sm font-semibold text-ink">Comix.g4</code>.
        </p>
      </div>

      {/* Barra de 4 pestañas en una sola fila (focusgroup + anchor underline) */}
      <div className="mt-12 border-y border-grid">
        <div
          role="tablist"
          aria-label="Secciones de Comix (.cmx)"
          className="comix-tablist"
          {...{ focusgroup: 'tablist nomemory' }}
        >
          {TABS.map((tab, idx) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={`comix-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                {...(isSelected ? { focusgroupstart: '' } : {})}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className="comix-tab inline-flex min-h-[52px] items-center gap-2.5 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.12em] text-ink/65 transition-colors hover:bg-stone/60 hover:text-ink"
              >
                <span className="text-[10px] text-ink/45">{tab.code}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Paneles apilados en la misma celda grid; hidden controlado reactivamente por activeTab */}
      <div className="comix-panels-stack">
        <div
          ref={(el) => {
            panelRefs.current.playground = el;
          }}
          role="tabpanel"
          aria-labelledby="comix-tab-playground"
          tabIndex={activeTab === 'playground' ? 0 : undefined}
          hidden={activeTab !== 'playground'}
          className="comix-tabpanel"
        >
          <div className="pt-10">
            <ComixPlayground
              incomingExample={incomingExample}
              onOpenTutorial={() => selectTab('tutorial')}
            />
          </div>
        </div>

        <div
          ref={(el) => {
            panelRefs.current.tutorial = el;
          }}
          role="tabpanel"
          aria-labelledby="comix-tab-tutorial"
          tabIndex={activeTab === 'tutorial' ? 0 : undefined}
          hidden={activeTab !== 'tutorial'}
          className="comix-tabpanel"
        >
          <div className="pt-10">
            <ComixTutorial
              onOpenPlayground={() => selectTab('playground')}
              onOpenInPlayground={handleOpenInPlayground}
            />
          </div>
        </div>

        <div
          ref={(el) => {
            panelRefs.current.docs = el;
          }}
          role="tabpanel"
          aria-labelledby="comix-tab-docs"
          tabIndex={activeTab === 'docs' ? 0 : undefined}
          hidden={activeTab !== 'docs'}
          className="comix-tabpanel"
        >
          <div className="pt-10">
            <ComixDocs onOpenInPlayground={handleOpenInPlayground} />
          </div>
        </div>

        <div
          ref={(el) => {
            panelRefs.current.origen = el;
          }}
          role="tabpanel"
          aria-labelledby="comix-tab-origen"
          tabIndex={activeTab === 'origen' ? 0 : undefined}
          hidden={activeTab !== 'origen'}
          className="comix-tabpanel"
        >
          <div className="pt-10">
            <ComixOrigin
              isActive={activeTab === 'origen'}
              onOpenTutorial={() => selectTab('tutorial')}
              onOpenPlayground={() => selectTab('playground')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
