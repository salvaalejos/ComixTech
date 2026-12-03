import React, { useState, useEffect, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ComixPage from './pages/ComixPage';
import ProjectsPage from './pages/ProjectsPage';
import ContactPage from './pages/ContactPage';
import { loadModernPolyfills, safeViewTransition } from './utils/modernEnhancements';
import { subscribeColorScheme, syncColorSchemeMeta } from './utils/theme';

const VALID_ROUTES = {
  '/': 'ComixTech — Software e Inteligencia Artificial · Michoacán, MX',
  '/comix': 'Comix (.cmx) — ComixTech',
  '/proyectos': 'Proyectos — ComixTech',
  '/contacto': 'Contacto — ComixTech',
};

function normalizePath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return Object.hasOwn(VALID_ROUTES, clean) ? clean : '/';
}

export default function App() {
  const [route, setRoute] = useState(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [comixTab, setComixTab] = useState('playground');
  const [playgroundPayload, setPlaygroundPayload] = useState(null);
  const pageHeadingRef = useRef(null);

  useEffect(() => {
    loadModernPolyfills();
    syncColorSchemeMeta();
    return subscribeColorScheme(() => {});
  }, []);

  // Sincroniza título del documento por página
  useEffect(() => {
    document.title = VALID_ROUTES[route] || VALID_ROUTES['/'];
  }, [route]);

  // Soporta botones Atrás / Adelante del navegador
  useEffect(() => {
    const onPopState = () => {
      const next = normalizePath(window.location.pathname);
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (targetPath, options = {}) => {
      const normalized = normalizePath(targetPath);

      const finishNavigation = () => {
        if (options.hash) {
          requestAnimationFrame(() => {
            document
              .getElementById(options.hash)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
          // Enrutamiento de foco accesible tras View Transition (same-document-transitions)
          requestAnimationFrame(() => {
            pageHeadingRef.current?.focus({ preventScroll: true });
          });
        }
      };

      if (normalized === route) {
        finishNavigation();
        return;
      }

      window.history.pushState({}, '', normalized);

      safeViewTransition(() => {
        flushSync(() => {
          setRoute(normalized);
        });
      }, finishNavigation);
    },
    [route]
  );

  const handleOpenComix = useCallback(
    (tab = 'playground') => {
      setComixTab(tab);
      navigate('/comix');
    },
    [navigate]
  );

  const handleLoadInPlayground = useCallback(
    (payload) => {
      if (!payload?.code) return;
      setPlaygroundPayload({
        ...payload,
        nonce: Date.now() + Math.random(),
      });
      setComixTab('playground');
      navigate('/comix');
    },
    [navigate]
  );

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        onTryComix={() => handleOpenComix('playground')}
      />

      <main className="flex-1">
        {route === '/' && (
          <HomePage
            onGoToComix={handleOpenComix}
            onLoadInPlayground={handleLoadInPlayground}
            headingRef={pageHeadingRef}
          />
        )}
        {route === '/comix' && (
          <ComixPage
            activeTab={comixTab}
            onTabChange={setComixTab}
            incomingExample={playgroundPayload}
            onLoadInPlayground={handleLoadInPlayground}
            headingRef={pageHeadingRef}
          />
        )}
        {route === '/proyectos' && (
          <ProjectsPage
            onOpenPlayground={() => handleOpenComix('playground')}
            headingRef={pageHeadingRef}
          />
        )}
        {route === '/contacto' && (
          <ContactPage
            onGoHomeTeam={() => navigate('/', { hash: 'equipo' })}
            headingRef={pageHeadingRef}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
