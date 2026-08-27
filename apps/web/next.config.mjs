/**
 * Next.js configuration.
 *
 * - `transpilePackages`: workspace packages consumed as TypeScript source by Next.
 *   `@gemstone/adapter-payload` is transpiled for the lazy content path; Payload/sharp
 *   and CMS schema remain Node externals (see serverExternalPackages).
 * - `serverExternalPackages`: native/heavy CMS deps resolved at runtime, not bundled.
 * - `headers()`: baseline security headers (see SECURITY.md §4).
 *
 * Storefront env (AUTH_*, NEXT_PUBLIC_*, CMS_BASE_URL) lives in apps/web/.env.local —
 * Next.js loads that automatically. Do not import @next/env here (not a direct dependency).
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.resolve(dirname, '../..');

/** @type {import('next').NextConfig} */
const cmsBaseUrl = process.env.CMS_BASE_URL ?? 'http://localhost:3001';

function cmsRemotePatterns() {
  try {
    const { protocol, hostname } = new URL(cmsBaseUrl);
    return [
      {
        protocol: protocol.replace(':', ''),
        hostname,
        pathname: '/api/media/file/**',
      },
    ];
  } catch {
    return [];
  }
}

function cmsImgSrcCsp() {
  try {
    const { origin } = new URL(cmsBaseUrl);
    return `img-src 'self' data: blob: ${origin}`;
  } catch {
    return "img-src 'self' data: blob:";
  }
}

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: [
    'payload',
    '@payloadcms/db-postgres',
    '@payloadcms/drizzle',
    '@payloadcms/richtext-lexical',
    '@payloadcms/storage-s3',
    '@payloadcms/plugin-cloud-storage',
    'sharp',
    'graphql',
  ],
  transpilePackages: [
    '@gemstone/ui',
    '@gemstone/core',
    '@gemstone/contracts',
    '@gemstone/runtime',
    '@gemstone/adapter-payload',
  ],
  turbopack: {
    root: monorepoRoot,
  },
  outputFileTracingRoot: monorepoRoot,
  images: {
    remotePatterns: cmsRemotePatterns(),
  },
  // We run ESLint via Turbo in CI, not during `next build`.
  eslint: { ignoreDuringBuilds: true },
  async headers() {
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      cmsImgSrcCsp(),
      "font-src 'self' data:",
      // Next.js requires inline styles; scripts allow inline/eval in dev tooling.
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "object-src 'none'",
    ].join('; ');

    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'Content-Security-Policy-Report-Only', value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
