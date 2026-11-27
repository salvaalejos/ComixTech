/**
 * Mejoras progresivas y polyfills condicionales de modern-web-guidance:
 * - @oddbird/popover-polyfill (solo si falta 'popover' en HTMLElement.prototype)
 * - @microsoft/focusgroup-polyfill (solo si falta 'focusGroup' en HTMLElement.prototype)
 * - safeViewTransition() con soporte prefers-reduced-motion
 * - attachAccessibleFormValidation() sincronizando :user-invalid <-> aria-invalid + live region
 */

let polyfillsLoaded = false;

export function loadModernPolyfills() {
  if (typeof window === 'undefined' || polyfillsLoaded) return;
  polyfillsLoaded = true;

  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('@oddbird/popover-polyfill').catch(() => {});
  }

  if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
    import('@microsoft/focusgroup-polyfill')
      .then(({ polyfill }) => {
        if (typeof polyfill === 'function') polyfill();
      })
      .catch(() => {});
  }
}

export function safeViewTransition(updateDom, onFinished) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof document === 'undefined' || !document.startViewTransition || prefersReduced) {
    updateDom();
    if (onFinished) onFinished();
    return;
  }

  const transition = document.startViewTransition(() => {
    updateDom();
  });

  if (onFinished) {
    transition.finished.finally(() => onFinished());
  }
}

/**
 * Sincroniza el estado visual :user-invalid con aria-invalid, aria-describedby (vía data-error)
 * y una única región aria-live="polite" diferida 500ms, con fallback WeakMap para navegadores
 * sin soporte nativo de :user-invalid.
 */
export function attachAccessibleFormValidation(form) {
  if (!form || typeof document === 'undefined') return () => {};

  const supportsUserInvalid =
    typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.append(announcer);

  let announceTimer;
  let announcedField = null;
  const flagged = new WeakSet();
  const announced = new WeakSet();
  const dirtyState = new WeakMap();

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
      n.replaceWith(`${n.getAttribute('aria-label')}: `);
    });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;

    let invalid = false;
    if (supportsUserInvalid) {
      invalid = el.matches(':user-invalid');
    } else {
      const state = dirtyState.get(el);
      const interacted = Boolean(state?.hasInteracted && state?.hasBlurred);
      invalid = interacted && !el.validity.valid;
      el.classList.toggle('user-invalid-fallback', invalid);
      el.classList.toggle('user-valid-fallback', interacted && el.validity.valid);
    }

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  // Inicializar todos los campos con aria-invalid="false"
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
    linkError(el, false);
  });

  const onBlur = (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(el, state);
    }
    syncAria(el, true);
  };

  const onInput = (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
    }
    if (el.hasAttribute?.('aria-invalid')) syncAria(el, false);
  };

  const onChange = (e) => {
    syncAria(e.target, true);
  };

  const onInvalid = (e) => {
    const el = e.target;
    if (!supportsUserInvalid) {
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
    }
    announced.add(el);
    syncAria(el, false);
  };

  const onReset = () => {
    setTimeout(() => {
      form.querySelectorAll('input, select, textarea').forEach((el) => {
        dirtyState.delete(el);
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        flagged.delete(el);
        announced.delete(el);
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
      });
      clearTimeout(announceTimer);
      announcer.textContent = '';
    });
  };

  form.addEventListener('blur', onBlur, true);
  form.addEventListener('input', onInput);
  form.addEventListener('change', onChange, true);
  form.addEventListener('invalid', onInvalid, true);
  form.addEventListener('reset', onReset, true);

  return () => {
    form.removeEventListener('blur', onBlur, true);
    form.removeEventListener('input', onInput);
    form.removeEventListener('change', onChange, true);
    form.removeEventListener('invalid', onInvalid, true);
    form.removeEventListener('reset', onReset, true);
    clearTimeout(announceTimer);
    announcer.remove();
  };
}
