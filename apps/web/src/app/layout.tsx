import type { Metadata, Viewport } from 'next';
import type { ReactElement, ReactNode } from 'react';

// Design tokens (CSS variables) load before app styles so utilities resolve.
import '@gemstone/ui/styles/tokens.css';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Luxury Gemstone Platform',
    template: '%s · Luxury Gemstone Platform',
  },
  description:
    'A curated house of rare and exceptional gemstones. Provenance, certification, and craftsmanship for the discerning collector.',
  openGraph: {
    type: 'website',
    title: 'Luxury Gemstone Platform',
    description: 'A curated house of rare and exceptional gemstones for the discerning collector.',
    url: siteUrl,
  },
  robots: {
    // Phase 0 foundation is not for indexing yet; opened up in a later phase.
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#121214',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }): ReactElement {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
