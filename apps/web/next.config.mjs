/**
 * Next.js configuration.
 *
 * - `transpilePackages`: workspace packages are consumed as TypeScript source,
 *   so Next compiles them directly (no separate build step per package).
 * - `headers()`: baseline security headers (see SECURITY.md §4). The CSP is
 *   delivered in Report-Only mode first; it will be tuned and then enforced.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: [
    '@gemstone/ui',
    '@gemstone/core',
    '@gemstone/contracts',
    '@gemstone/runtime',
    '@gemstone/adapter-payload',
    '@gemstone/cms',
  ],
  // We run ESLint via Turbo in CI, not during `next build`.
  eslint: { ignoreDuringBuilds: true },
  async headers() {
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "img-src 'self' data: blob:",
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
