import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { ContactPage } from '@gemstone/ui';

import { getCachedPageBySlug, getCachedSiteSettings } from '../../../lib/cached-services';
import { buildBreadcrumbJsonLd, buildContactPageJsonLd } from '../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../lib/json-ld/JsonLdScript';
import { mapContactPageContent } from '../../../lib/page-content/contact-page-content';
import { buildPageMetadataForSlug } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadataForSlug('contact');
}

/** Premium Contact page — React composition with CMS content mapped at the route boundary. */
export default async function ContactRoutePage(): Promise<ReactElement> {
  const [page, settings] = await Promise.all([getCachedPageBySlug('contact'), getCachedSiteSettings()]);

  if (!page) notFound();

  return (
    <>
      <JsonLdScript id="ld-contact" data={buildContactPageJsonLd(settings)} />
      <JsonLdScript
        id="ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ])}
      />
      <ContactPage content={mapContactPageContent(page.layout)} contact={settings?.contact} />
    </>
  );
}
