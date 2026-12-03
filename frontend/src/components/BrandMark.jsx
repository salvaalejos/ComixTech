import React from 'react';

/**
 * Emblemas oficiales de ComixTech con soporte automático claro / oscuro:
 * - Claro: /logo horizontal comix.png y /logo.png (con mix-blend-multiply sobre papel cálido)
 * - Oscuro: /logo blanco horizontal comix.png y /logo comix blanco.png (PNG transparentes sin multiply)
 *
 * Ambos <img> se renderizan en el DOM y alternan mediante .if-light / .if-dark
 * para funcionar sin parpadeo ni dependencia exclusiva de JS (guía dark-mode-toggle).
 */
export default function BrandMark({ size = 'navbar', className = '' }) {
  if (size === 'editorial') {
    return (
      <>
        <img
          src="/logo.png"
          alt="ComixTech Software Development"
          width={128}
          height={128}
          decoding="async"
          className={`if-light block h-28 w-28 shrink-0 object-contain mix-blend-multiply sm:h-32 sm:w-32 ${className}`}
        />
        <img
          src="/logo%20comix%20blanco.png"
          alt="ComixTech Software Development"
          width={128}
          height={128}
          decoding="async"
          className={`if-dark block h-28 w-28 shrink-0 object-contain sm:h-32 sm:w-32 ${className}`}
        />
      </>
    );
  }

  const horizontalSizes = {
    navbar: { width: 224, height: 68, cls: 'h-12 w-auto sm:h-14' },
    footer: { width: 196, height: 60, cls: 'h-11 w-auto sm:h-12' },
  };

  const spec = horizontalSizes[size] || horizontalSizes.navbar;

  return (
    <>
      <img
        src="/logo%20horizontal%20comix.png"
        alt="ComixTech"
        width={spec.width}
        height={spec.height}
        decoding="async"
        className={`if-light block shrink-0 object-contain mix-blend-multiply ${spec.cls} ${className}`}
      />
      <img
        src="/logo%20blanco%20horizontal%20comix.png"
        alt="ComixTech"
        width={spec.width}
        height={spec.height}
        decoding="async"
        className={`if-dark block shrink-0 object-contain ${spec.cls} ${className}`}
      />
    </>
  );
}
