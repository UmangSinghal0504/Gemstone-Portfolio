import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { withPayload } from '@payloadcms/next/withPayload';

/**
 * Next.js configuration for the dedicated Payload CMS host (ADR-0006).
 *
 * Monorepo root settings follow official Next.js documentation:
 * - turbopack.root: https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack#root-directory
 * - outputFileTracingRoot: https://nextjs.org/docs/app/api-reference/config/next-config-js/output
 *
 * Payload bootstrap settings match the official blank template @ v3.85.1:
 * https://github.com/payloadcms/payload/tree/v3.85.1/templates/blank/next.config.ts
 */

const dirname = path.dirname(fileURLToPath(import.meta.url));
// apps/cms → repo root (pnpm workspace + transpilePackages: @gemstone/cms)
const monorepoRoot = path.resolve(dirname, '../..');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // --- Project-specific (monorepo / ADR-0006) ---
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@gemstone/cms'],

  // --- Official Payload blank template @ v3.85.1 ---
  // Allows next/image to load locally served media from the Payload REST API.
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  // Helps webpack resolve TypeScript/ESM variants during production builds.
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    };

    return webpackConfig;
  },
  // Resolve workspace-linked packages (pnpm workspace:*) and pnpm store paths.
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack#root-directory
  turbopack: {
    root: monorepoRoot,
  },
  // Include files from packages/ outside apps/cms in production traces.
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/output
  outputFileTracingRoot: monorepoRoot,
};

// Second argument matches official template: do not bundle server packages in dev.
export default withPayload(nextConfig, { devBundleServerPackages: false });
