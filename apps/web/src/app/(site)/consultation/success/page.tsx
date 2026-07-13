import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { ConsultationSuccessView } from '@gemstone/ui';

import { getCachedSiteSettings } from '../../../../lib/cached-services';
import { buildConsultationSuccessMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value?.trim() || undefined;
}

export async function generateMetadata(): Promise<Metadata> {
  return buildConsultationSuccessMetadata();
}

/** Luxury consultation success experience. */
export default async function ConsultationSuccessPage({
  searchParams,
}: PageProps): Promise<ReactElement> {
  const params = await searchParams;
  const settings = await getCachedSiteSettings();
  const referenceNumber = first(params.ref) ?? 'INQ-PENDING';

  return (
    <ConsultationSuccessView
      referenceNumber={referenceNumber}
      name={first(params.name)}
      whatsappNumber={settings?.contact?.whatsapp}
      whatsappContext={{
        name: first(params.name),
        gemstoneName: first(params.gemstone),
        referenceCode: first(params.code),
        budget: first(params.budget),
        purpose: first(params.purpose),
        referenceNumber,
      }}
    />
  );
}
