import React from 'react';

/**
 * Emblemas oficiales de ComixTech:
 * - navbar / footer: logo horizontal (/logo horizontal comix.png)
 * - editorial: emblema completo cuadrado (/logo.png)
 * Usa mix-blend-multiply para fundir el fondo blanco con el papel técnico (#F6F5F0),
 * reservando dimensiones explícitas para evitar Cumulative Layout Shift (CLS).
 */
export default function BrandMark({ size = 'navbar', className = '' }) {
  if (size === 'editorial') {
    return (
      <img
        src="/logo.png"
        alt="ComixTech Software Development"
        width={128}
        height={128}
        decoding="async"
        className={`block h-28 w-28 shrink-0 object-contain mix-blend-multiply sm:h-32 sm:w-32 ${className}`}
      />
    );
  }

  const horizontalSizes = {
    navbar: { width: 224, height: 68, cls: 'h-12 w-auto sm:h-14' },
    footer: { width: 196, height: 60, cls: 'h-11 w-auto sm:h-12' },
  };

  const spec = horizontalSizes[size] || horizontalSizes.navbar;

  return (
    <img
      src="/logo%20horizontal%20comix.png"
      alt="ComixTech"
      width={spec.width}
      height={spec.height}
      decoding="async"
      className={`block shrink-0 object-contain mix-blend-multiply ${spec.cls} ${className}`}
    />
  );
}
