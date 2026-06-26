import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { withPayload } from '@payloadcms/next/withPayload';

/**
 * Next.js configuration for the dedicated Payload CMS host (ADR-0006).
 *
 * Payload bootstrap settings match the official blank template @ v3.85.1:
 * https://github.com/payloadcms/payload/tree/v3.85.1/templates/blank/next.config.ts
 *
 * Project-specific settings (monorepo, ADR-0006) are preserved alongside them.
 */

const dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // --- Project-specific (monorepo / ADR-0006) ---
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@gemstone/cms'],
  eslint: { ignoreDuringBuilds: true },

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
  // Sets the Turbopack workspace root to this app directory (official template default).
  turbopack: {
    root: path.resolve(dirname),
  },
};

// Second argument matches official template: do not bundle server packages in dev.
export default withPayload(nextConfig, { devBundleServerPackages: false });
