import type { Metadata, Viewport } from 'next';
import type { ReactElement, ReactNode } from 'react';

// Design tokens (CSS variables) load before app styles so utilities resolve.
import '@gemstone/ui/styles/tokens.css';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Luxury Gemstone Platform',
    template: '%s · Luxury Gemstone Platform',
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
