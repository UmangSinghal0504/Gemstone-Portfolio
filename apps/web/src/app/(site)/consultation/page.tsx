import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import type { GemstoneDto, InquirySource } from '@gemstone/contracts';
import type { ConsultationContext } from '@gemstone/ui';
import { parseCompareSlugs } from '@gemstone/ui';

import { ConsultationPageClient } from '../../../components/ConsultationPageClient';
import { getCachedPageBySlug, getCachedSiteSettings } from '../../../lib/cached-services';
import { getContentServices } from '../../../lib/cms-services';
import { buildConsultationPageJsonLd } from '../../../lib/json-ld/builders';
import { JsonLdScript } from '../../../lib/json-ld/JsonLdScript';
import { mapConsultationPageContent } from '../../../lib/page-content/consultation-page-content';
import { buildConsultationMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value?.trim() || undefined;
}

function asSource(value: string | undefined): InquirySource | undefined {
  const allowed: InquirySource[] = [
    'consultation_page',
    'contact_page',
    'gemstone_detail',
    'collection_detail',
    'compare',
    'search',
    'homepage',
    'other',
  ];
  return value && (allowed as string[]).includes(value) ? (value as InquirySource) : undefined;
}

export async function generateMetadata(): Promise<Metadata> {
  return buildConsultationMetadata();
}

/** Luxury consultation experience — multi-step enquiry via existing Inquiry architecture. */
export default async function ConsultationPage({ searchParams }: PageProps): Promise<ReactElement> {
  const params = await searchParams;
  const gemstoneSlug = first(params.gemstone);
  const collectionSlug = first(params.collection);
  const comparedSlugs = parseCompareSlugs(first(params.compare));
  const searchQuery = first(params.q);

  const [{ catalog }, page, settings] = await Promise.all([
    getContentServices(),
    getCachedPageBySlug('consultation'),
    getCachedSiteSettings(),
  ]);

  const [gemstone, collection, comparedResults] = await Promise.all([
    gemstoneSlug ? catalog.getGemstoneBySlug(gemstoneSlug) : Promise.resolve(null),
    collectionSlug ? catalog.getCollectionBySlug(collectionSlug) : Promise.resolve(null),
    comparedSlugs.length > 0
      ? Promise.all(comparedSlugs.map((slug) => catalog.getGemstoneBySlug(slug)))
      : Promise.resolve([] as Array<GemstoneDto | null>),
  ]);

  const compared = comparedResults.filter((item): item is GemstoneDto => item != null);

  const inferredSource =
    asSource(first(params.source)) ??
    (compared.length > 0
      ? 'compare'
      : gemstone
        ? 'gemstone_detail'
        : collection
          ? 'collection_detail'
          : searchQuery
            ? 'search'
            : 'consultation_page');

  const context: ConsultationContext = {
    inquirySource: inferredSource,
    sourcePath: '/consultation',
    sourceSearchQuery: searchQuery,
    sourceGemstoneSlug: gemstone?.slug ?? gemstoneSlug,
    sourceCollectionSlug: collection?.slug ?? collectionSlug,
    gemstoneId: gemstone?.id,
    collectionId: collection?.id,
    gemstoneName: gemstone?.name,
    collectionName: collection?.name,
    referenceCode: gemstone?.referenceCode ?? first(params.code),
    comparedGemstoneIds: compared.map((item) => item.id),
    comparedGemstoneSlugs: compared.map((item) => item.slug),
    comparedGemstoneNames: compared.map((item) => item.name),
    utmSource: first(params.utm_source),
    utmMedium: first(params.utm_medium),
    utmCampaign: first(params.utm_campaign),
  };

  const content = mapConsultationPageContent(page?.layout);
  const [consultationPageLd, consultationFaqLd] = buildConsultationPageJsonLd(content.faq.items);

  return (
    <>
      <JsonLdScript id="ld-consultation-page" data={consultationPageLd} />
      <JsonLdScript id="ld-consultation-faq" data={consultationFaqLd} />
      <ConsultationPageClient content={content} context={context} contact={settings?.contact} />
    </>
  );
}
