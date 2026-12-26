/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: 'rgb(var(--rgb-surface-card) / <alpha-value>)',
          100: 'rgb(var(--rgb-bg-cream) / <alpha-value>)',
          200: 'rgb(var(--rgb-bg-parchment) / <alpha-value>)',
          300: 'rgb(var(--rgb-bg-warm) / <alpha-value>)',
        },
        forest: {
          950: 'rgb(var(--rgb-forest-deep) / <alpha-value>)',
          900: 'rgb(var(--rgb-forest) / <alpha-value>)',
          800: 'rgb(var(--rgb-forest-mid) / <alpha-value>)',
          700: 'rgb(var(--rgb-forest-light) / <alpha-value>)',
        },
        ink: {
          primary: 'rgb(var(--rgb-ink-primary) / <alpha-value>)',
          muted: 'rgb(var(--rgb-ink-muted) / <alpha-value>)',
        },
        gold: {
          200: 'rgb(var(--rgb-gold-pale) / <alpha-value>)',
          300: 'rgb(var(--rgb-gold-light) / <alpha-value>)',
          400: 'rgb(var(--rgb-gold-bright) / <alpha-value>)',
          500: 'rgb(var(--rgb-gold) / <alpha-value>)',
          600: 'rgb(var(--rgb-gold-deep) / <alpha-value>)',
          700: 'rgb(var(--rgb-gold-ink) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Cinzel"', '"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        royal: 'var(--shadow-royal)',
        'royal-hover': 'var(--shadow-royal-hover)',
        'royal-search': 'var(--shadow-royal-search)',
        'cta-forest': 'var(--shadow-cta-forest)',
        modal: 'var(--shadow-modal)',
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
      },
      transitionTimingFunction: {
        'ui-out': 'var(--ease-out)',
        'ui-in-out': 'var(--ease-in-out)',
      },
    },
  },
  plugins: [],
};
