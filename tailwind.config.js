/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#050a14',
          900: '#070d1a',
          850: '#0a1222',
          800: '#0e182b',
          700: '#152238',
          600: '#1d2d47',
          500: '#2a3d5c',
        },
        accent: {
          blue: '#4d8dff',
          cyan: '#38bdf8',
          green: '#34d399',
          amber: '#fbbf24',
          red: '#f87171',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 rgba(255,255,255,0.03) inset, 0 12px 30px rgba(0,0,0,0.25)',
      },
      keyframes: {
        fade: { '0%': { opacity: '0', transform: 'translateY(4px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: { fade: 'fade 180ms ease-out' },
    },
  },
  plugins: [],
};
