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
      },
      letterSpacing: {
        luxe: '0.2em',
      },
      maxWidth: {
        prose: '68ch',
      },
    },
  },
  plugins: [],
} satisfies Omit<Config, 'content'> & { content: Config['content'] };

export default preset;
