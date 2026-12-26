/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{js,ts,jsx,tsx}', './src/renderer/index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Engineering dark theme palette
        surface: {
          50:  '#f8f9fa',
          100: '#1a1d23',
          200: '#16181f',
          300: '#12141a',
          400: '#0e1016',
          500: '#0a0c11',
        },
        accent: {
          blue:   '#3b82f6',
          cyan:   '#06b6d4',
          orange: '#f97316',
          green:  '#22c55e',
          red:    '#ef4444',
          yellow: '#eab308',
        },
        border: {
          DEFAULT: '#2a2d35',
          light:   '#3a3d47',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        'panel': '0 2px 8px rgba(0,0,0,0.4)',
        'toolbar': '0 1px 4px rgba(0,0,0,0.6)',
      }
    },
  },
  plugins: [],
}
