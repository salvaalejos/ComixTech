/**
 * Gestión del esquema de color (modern-web-guidance: dark-mode + dark-mode-toggle).
 * Modelo de 3 estados en almacenamiento:
 *  - sin clave en localStorage -> sigue al sistema (<meta name="color-scheme" content="light dark">)
 *  - "light"                   -> forzado a modo claro
 *  - "dark"                    -> forzado a modo oscuro
 *
 * Control de 2 estados en UI:
 *  - Al alternar, calcula el opuesto del esquema actualmente renderizado.
 *  - Si coincide con la preferencia actual del SO, elimina la clave para volver a seguir al sistema.
 *  - Nunca limpia localStorage retroactivamente cuando cambia la preferencia del SO.
 */

const STORAGE_KEY = 'color-scheme';
const THEME_CHANGE_EVENT = 'comix-theme-change';

function getMetaEl() {
  if (typeof document === 'undefined') return null;
  return document.querySelector('meta[name="color-scheme"]');
}

export function getSystemColorScheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredColorScheme() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === 'light' || raw === 'dark' ? raw : null;
  } catch {
    return null;
  }
}

export function getEffectiveColorScheme() {
  return getStoredColorScheme() ?? getSystemColorScheme();
}

export function syncColorSchemeMeta(stored = getStoredColorScheme()) {
  const meta = getMetaEl();
  if (!meta) return;
  meta.content = stored ?? 'light dark';
}

export function toggleColorScheme() {
  const currentRendered = getEffectiveColorScheme();
  const target = currentRendered === 'dark' ? 'light' : 'dark';
  const system = getSystemColorScheme();

  let nextStored = target;
  if (target === system) {
    nextStored = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Sin almacenamiento local disponible; aun así aplicamos al <meta>
    }
  } else {
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Sin almacenamiento local disponible; aun así aplicamos al <meta>
    }
  }

  syncColorSchemeMeta(nextStored);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(THEME_CHANGE_EVENT, {
        detail: { effective: target, stored: nextStored },
      })
    );
  }

  return target;
}

export function subscribeColorScheme(listener) {
  if (typeof window === 'undefined') return () => {};

  const notify = () => {
    listener(getEffectiveColorScheme());
  };

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const onStorage = (event) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      syncColorSchemeMeta();
      notify();
    }
  };

  const onMediaChange = () => {
    // Nunca borramos localStorage si el usuario fijó un tema; solo notificamos el tema efectivo
    notify();
  };

  const onCustomChange = () => {
    notify();
  };

  window.addEventListener('storage', onStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onCustomChange);
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', onMediaChange);
  } else if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener(onMediaChange);
  }

  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onCustomChange);
    if (typeof mediaQuery.removeEventListener === 'function') {
      mediaQuery.removeEventListener('change', onMediaChange);
    } else if (typeof mediaQuery.removeListener === 'function') {
      mediaQuery.removeListener(onMediaChange);
    }
  };
}
