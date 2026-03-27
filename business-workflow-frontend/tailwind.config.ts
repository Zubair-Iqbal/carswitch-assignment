import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Anthropic brand palette
        pampas: '#faf9f5',
        sand: '#eeece2',
        'sand-dark': '#e8e6dc',
        clay: '#b0aea5',
        bark: '#3d3929',
        onyx: '#141413',
        // Accent
        terracotta: '#d97757',
        'terracotta-dark': '#bd5d3a',
        crail: '#c15f3c',
        // Stage colors
        'stage-new': '#b0aea5',
        'stage-approved': '#6a9bcc',
        'stage-declined': '#c15f3c',
        'stage-sales': '#788c5d',
        'stage-won': '#c9972c',
        'stage-lost': '#6b6b6b',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'ui-serif', 'serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(20,20,19,0.08), 0 1px 2px -1px rgba(20,20,19,0.06)',
        'card-hover': '0 4px 12px 0 rgba(20,20,19,0.12)',
        modal: '0 20px 60px -10px rgba(20,20,19,0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
