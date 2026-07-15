import type { Metadata } from 'next';
import type { ReactElement, ReactNode } from 'react';

import { getServices } from '@gemstone/runtime';
import { SiteFooter } from '@gemstone/ui';

import { SiteHeaderClient } from '../../components/SiteHeaderClient';
import { ComparisonShell } from '../../components/ComparisonShell';
import {
  getCachedFooter,
  getCachedNavigation,
  getCachedSiteSettings,
} from '../../lib/cached-services';
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from '../../lib/json-ld/builders';
import { JsonLdScript } from '../../lib/json-ld/JsonLdScript';
import { getPublicSiteUrl, toNextMetadata } from '../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = getServices();
  const settings = await getCachedSiteSettings();
  const siteUrl = getPublicSiteUrl();
  return toNextMetadata(seo.buildDefaultSiteMetadata(settings, siteUrl), {
    siteName: settings?.businessName,
  });
}

/** Public site shell — header and footer from CMS globals via SiteService. */
export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}): Promise<ReactElement> {
  const [navigation, footer, settings] = await Promise.all([
    getCachedNavigation(),
    getCachedFooter(),
    getCachedSiteSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <JsonLdScript id="ld-organization" data={buildOrganizationJsonLd(settings)} />
      <JsonLdScript id="ld-website" data={buildWebSiteJsonLd(settings)} />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-gold focus:bg-ivory focus:px-4 focus:py-2 focus:text-sm focus:uppercase focus:tracking-luxe"
      >
        Skip to content
      </a>
      <ComparisonShell header={<SiteHeaderClient navigation={navigation} settings={settings} />}>
        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
      </ComparisonShell>
      <SiteFooter footer={footer} settings={settings} />
    </div>
  );
}
