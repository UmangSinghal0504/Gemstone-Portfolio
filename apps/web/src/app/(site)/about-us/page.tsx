import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactElement } from 'react';

import { AboutPage } from '@gemstone/ui';

import { getCachedPageBySlug } from '../../../lib/cached-services';
import { buildBreadcrumbJsonLd } from '../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../lib/json-ld/JsonLdScript';
import { mapAboutPageContent } from '../../../lib/page-content/about-page-content';
import { buildPageMetadataForSlug } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadataForSlug('about-us');
}

/** Premium About page — React composition with CMS content mapped at the route boundary. */
export default async function AboutUsPage(): Promise<ReactElement> {
  const page = await getCachedPageBySlug('about-us');

  if (!page) notFound();

  return (
    <>
      <JsonLdScript
        id="ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about-us' },
        ])}
      />
      <AboutPage content={mapAboutPageContent(page.layout)} />
    </>
  );
}
