import React, { useEffect, useRef } from 'react';
import { Menu, ArrowUpRight, Moon, Sun } from 'lucide-react';
import BrandMark from './BrandMark';
import { toggleColorScheme } from '../utils/theme';

const NAV_LINKS = [
  { path: '/', label: 'Inicio' },
  { path: '/comix', label: 'Comix (.cmx)' },
  { path: '/proyectos', label: 'Proyectos' },
  { path: '/contacto', label: 'Contacto' },
];

export default function Navbar({ currentRoute, onNavigate, onTryComix }) {
  const headerRef = useRef(null);
  const innerRef = useRef(null);
  const menuRef = useRef(null);
  const progressRef = useRef(null);

  // Medición dinámica (guía navbar): un único <nav> cambia entre popover y fila inline con ResizeObserver
  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastHeaderWidth = 0;

    const syncLayout = (force = false) => {
      const currentWidth = header.clientWidth;
      const isCurrentlyWide = header.classList.contains('is-wide');

      if (!force && !isCurrentlyWide && currentWidth <= lastHeaderWidth) {
        return;
      }
      lastHeaderWidth = currentWidth;

      const wasOpen =
        menu.hasAttribute('popover') &&
        (menu.matches(':popover-open') || menu.classList.contains(':popover-open'));

      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');

      const fitsInline = inner.scrollWidth <= inner.clientWidth;

      if (!fitsInline) {
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
        if (wasOpen && typeof menu.showPopover === 'function') {
          try {
            menu.showPopover();
          } catch {
            // Ya abierto
          }
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    syncLayout(true);

    const observer = new ResizeObserver(() => syncLayout(false));
    observer.observe(header);
    observer.observe(menu);

    return () => observer.disconnect();
  }, []);

  // Fallback de barra de progreso si falta animation-timeline: scroll()
  useEffect(() => {
    const bar = progressRef.current;
    if (!bar || typeof CSS === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || CSS.supports('animation-timeline', 'scroll()')) return;

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [currentRoute]);

  const closePopoverIfOpen = () => {
    const menu = menuRef.current;
    if (menu && menu.hasAttribute('popover') && typeof menu.hidePopover === 'function') {
      try {
        if (menu.matches(':popover-open') || menu.classList.contains(':popover-open')) {
          menu.hidePopover();
        }
      } catch {
        // Ignorar
      }
    }
  };

  const handleLinkClick = (event, targetPath) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    closePopoverIfOpen();
    onNavigate(targetPath);
  };

  const handleCtaClick = () => {
    closePopoverIfOpen();
    onTryComix();
  };

  return (
    <header ref={headerRef} className="site-header">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
        <div ref={innerRef} className="header-inner py-3">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center py-0.5"
            aria-label="ComixTech — Inicio"
          >
            <BrandMark size="navbar" />
          </a>

          <nav className="site-nav" aria-label="Navegación principal">
            <button
              type="button"
              onClick={() => toggleColorScheme()}
              className="inline-flex h-10 w-10 items-center justify-center border border-grid bg-paper text-ink transition-colors hover:border-ink hover:bg-stone"
              title="Cambiar tema claro / oscuro"
            >
              <span className="if-light inline-flex items-center justify-center">
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span className="visually-hidden">Cambiar a modo oscuro</span>
              </span>
              <span className="if-dark inline-flex items-center justify-center">
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span className="visually-hidden">Cambiar a modo claro</span>
              </span>
            </button>

            <button
              type="button"
              className="menu-button inline-flex items-center gap-2 border border-ink bg-paper px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:bg-stone"
              {...{
                popovertarget: 'site-menu',
                popovertargetaction: 'toggle',
              }}
              aria-controls="site-menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menú</span>
            </button>

            <ul
              id="site-menu"
              ref={menuRef}
              className="site-menu list-none"
              {...{ popover: 'auto' }}
            >
              {NAV_LINKS.map((link) => {
                const isCurrent = currentRoute === link.path;
                return (
                  <li
                    key={link.path}
                    className="border-b border-grid last:border-b-0 [.site-header.is-wide_&]:border-b-0"
                  >
                    <a
                      href={link.path}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      className="site-nav-link flex items-center gap-2 px-4 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink/70 transition-colors hover:bg-stone hover:text-ink [.site-header.is-wide_&]:px-3.5 [.site-header.is-wide_&]:py-2.5 [.site-header.is-wide_&]:hover:bg-transparent"
                    >
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="inline-block h-1.5 w-1.5 bg-crimson"
                        />
                      )}
                      <span>{link.label}</span>
                    </a>
                  </li>
                );
              })}

              <li className="p-3 [.site-header.is-wide_&]:ml-4 [.site-header.is-wide_&]:p-0">
                <button
                  type="button"
                  onClick={handleCtaClick}
                  className="inline-flex w-full items-center justify-center gap-2 border border-ink bg-ink px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-paper hover:text-ink [.site-header.is-wide_&]:w-auto"
                >
                  <span>Probar Comix</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div ref={progressRef} className="scroll-progress-bar" />
    </header>
  );
}
