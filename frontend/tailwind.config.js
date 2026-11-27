/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F6F5F0',      // Fondo base (papel técnico cálido)
        stone: '#ECEAE2',      // Superficie secundaria plana
        ink: '#0F1A30',        // Tinta principal, bordes fuertes, botones primarios
        crimson: '#E61E2A',    // Acento quirúrgico: estado, errores, acentos mínimos
        amber: '#F5A623',      // Acento quirúrgico: botón Ejecutar y sintaxis .cmx
        editor: '#0B1221',     // Fondo oscuro plano y afilado para código
      },
      borderColor: {
        grid: 'rgba(15, 26, 48, 0.15)',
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
