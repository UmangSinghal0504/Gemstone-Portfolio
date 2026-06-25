// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

/**
 * Root ESLint flat config.
 *
 * The most important rules here are the ARCHITECTURE BOUNDARY rules
 * (`no-restricted-imports`). They mechanically enforce Hexagonal Architecture
 * so the build fails if someone leaks an outer-layer dependency inward, or
 * leaks Payload outside its adapter. See PROJECT_RULES.md §1–§2.
 */

// Payload may ONLY be imported inside packages/cms and packages/adapters/payload.
const payloadRestriction = {
  group: ['payload', 'payload/*', '@payloadcms/*'],
  message:
    'Payload may only be imported inside packages/cms and packages/adapters/payload (Hexagonal boundary). See PROJECT_RULES.md §2.',
};

// The composition root (@gemstone/runtime) and CMS/adapters are wiring layers.
const adapterRestriction = {
  group: ['@gemstone/adapter-*', '@gemstone/cms'],
  message:
    'Do not import adapters or the CMS layer directly. Depend on @gemstone/core (services) + @gemstone/contracts, wired via @gemstone/runtime. See PROJECT_RULES.md §1, §4.',
};

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/.turbo/**',
      '**/out/**',
      '**/build/**',
      '**/*.config.{js,mjs,cjs,ts}',
      '**/next-env.d.ts',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  // Frontend: no Payload, no direct adapter/CMS imports.
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [payloadRestriction, adapterRestriction] }],
    },
  },

  // Core domain: innermost layer. May not depend on any outer layer.
  {
    files: ['packages/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            payloadRestriction,
            {
              group: ['@gemstone/adapter-*', '@gemstone/cms', '@gemstone/runtime', '@gemstone/ui'],
              message:
                'packages/core is the innermost layer and must not depend on adapters, CMS, runtime, or UI. See PROJECT_RULES.md §3.',
            },
          ],
        },
      ],
    },
  },

  // Contracts, UI, and the composition root must not import Payload directly.
  {
    files: [
      'packages/contracts/**/*.{ts,tsx}',
      'packages/ui/**/*.{ts,tsx}',
      'packages/runtime/**/*.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: [payloadRestriction] }],
    },
  },
);
