import type { Metadata } from 'next';
import type { ReactElement, ReactNode } from 'react';

import { getServices } from '@gemstone/runtime';
import { SiteFooter, SiteHeader } from '@gemstone/ui';

import { getPublicSiteUrl, toNextMetadata } from '../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { site, seo } = getServices();
  const settings = await site.getSiteSettings();
  const siteUrl = getPublicSiteUrl();
  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl));
}

/** Public site shell — header and footer from CMS globals via SiteService. */
export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}): Promise<ReactElement> {
  const { site } = getServices();
  const [navigation, footer, settings] = await Promise.all([
    site.getNavigation(),
    site.getFooter(),
    site.getSiteSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <SiteHeader navigation={navigation} settings={settings} />
      <div className="flex-1">{children}</div>
      <SiteFooter footer={footer} settings={settings} />
    </div>
  );
}
