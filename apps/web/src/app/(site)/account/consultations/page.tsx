import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { AccountConsultationsView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata(
    'Consultations',
    'Your consultation and enquiry history.',
    '/account/consultations',
  );
}

export default function AccountConsultationsPage(): ReactElement {
  return <AccountConsultationsView />;
}
