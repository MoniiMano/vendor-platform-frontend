/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4F1EA',
        ivory: '#FFFEFB',
        stoneLine: '#DDD7CB',
        stoneSoft: '#ECE7DC',
        ink: '#141413',
        graphite: '#5C5852',
        muted: '#857F76',
        signal: {
          DEFAULT: '#D94E28',
          hover: '#BE3F1E',
          soft: '#FBEAE4',
        },
        teal: {
          DEFAULT: '#0E5A50',
          hover: '#0A463E',
          soft: '#E3F1EE',
        },
        carbon: '#171716',
        carbonSoft: '#232321',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 rgba(20, 20, 19, 0.04), 0 12px 30px -18px rgba(20, 20, 19, 0.16)',
        offset: '4px 4px 0 rgba(20, 20, 19, 0.92)',
        offsetSm: '2px 2px 0 rgba(20, 20, 19, 0.9)',
        offsetSignal: '4px 4px 0 #D94E28',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.55', transform: 'scale(0.85)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        pulseDot: 'pulseDot 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
