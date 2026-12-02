import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0B0B0B', soft: '#171717', line: '#2A2A2A' },
        blood: { DEFAULT: '#D71920', dark: '#8F1017' },
        gold: '#C9A646',
        steel: '#A3A3A3',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Arial Narrow"', 'Impact', 'sans-serif'],
        sans: ['"Source Sans 3"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      spacing: {
        'safe-b': 'env(safe-area-inset-bottom)',
        nav: '4.5rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
