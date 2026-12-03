/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--comix-paper-rgb) / <alpha-value>)',      // Fondo base adaptativo
        stone: 'rgb(var(--comix-stone-rgb) / <alpha-value>)',      // Superficie secundaria plana
        ink: 'rgb(var(--comix-ink-rgb) / <alpha-value>)',          // Tinta principal, bordes fuertes
        crimson: 'rgb(var(--comix-crimson-rgb) / <alpha-value>)',  // Acento quirúrgico: estado, errores
        amber: 'rgb(var(--comix-amber-rgb) / <alpha-value>)',      // Acento quirúrgico: Ejecutar y sintaxis .cmx
        editor: 'rgb(var(--comix-editor-rgb) / <alpha-value>)',    // Fondo oscuro plano para código
      },
      borderColor: {
        grid: 'var(--comix-grid)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
