import type { Config } from 'tailwindcss';
import preset from '@gemstone/ui/tailwind-preset';

/**
 * App Tailwind config. The design system lives in @gemstone/ui (preset + tokens);
 * this file only declares where to scan for class names.
 */
export default {
  presets: [preset],
  content: ['./src/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
} satisfies Config;
