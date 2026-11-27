import React from 'react';
import BrandMark from './BrandMark';

const FOOTER_LINKS = [
  { path: '/', label: 'Inicio' },
  { path: '/comix', label: 'Comix (.cmx)' },
  { path: '/proyectos', label: 'Proyectos' },
  { path: '/contacto', label: 'Contacto' },
];

export default function Footer({ onNavigate }) {
  const year = new Date().getFullYear();

  const handleLink = (e, path) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-grid bg-paper">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10 lg:px-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <BrandMark size="footer" />
            <div className="border-l border-grid pl-4">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-ink">
                ComixTech
              </p>
              <p className="mt-1 font-mono text-[11px] text-ink/60">
                Michoacán, México · © {year}
              </p>
            </div>
          </div>

          <nav
            aria-label="Navegación de pie de página"
            className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-[0.1em] text-ink/70"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => handleLink(e, link.path)}
                className="py-1 transition-colors hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
