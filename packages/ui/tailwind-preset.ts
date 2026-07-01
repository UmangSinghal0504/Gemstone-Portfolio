import type { Config } from 'tailwindcss';

/**
 * Shared Tailwind preset — the design-system contract consumed by every app.
 *
 * Colors reference CSS variables defined in `src/styles/tokens.css`, enabling
 * a single source of truth for the palette and effortless theming.
 */
const preset = {
  content: [],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        charcoal: 'rgb(var(--color-charcoal) / <alpha-value>)',
        ivory: 'rgb(var(--color-ivory) / <alpha-value>)',
        cream: 'rgb(var(--color-cream) / <alpha-value>)',
        gold: {
          DEFAULT: 'rgb(var(--color-gold) / <alpha-value>)',
          light: 'rgb(var(--color-gold-light) / <alpha-value>)',
        },
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
      },
      fontFamily: {
        serif: 'var(--font-serif)',
        sans: 'var(--font-sans)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        sm: 'var(--radius-sm)',
        lg: 'var(--radius-lg)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        DEFAULT: 'var(--shadow-md)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
      },
      letterSpacing: {
        luxe: '0.2em',
        wide: '0.08em',
      },
      maxWidth: {
        prose: '68ch',
      },
      fontSize: {
        display: ['clamp(2.75rem, 5vw, 4.5rem)', { lineHeight: '1.05', letterSpacing: '-0.01em' }] as [
          string,
          { lineHeight: string; letterSpacing: string },
        ],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.6s ease-out both',
        'fade-up': 'fade-up 0.7s ease-out both',
      },
    },
  },
  plugins: [],
} satisfies Omit<Config, 'content'> & { content: Config['content'] };

export default preset;
