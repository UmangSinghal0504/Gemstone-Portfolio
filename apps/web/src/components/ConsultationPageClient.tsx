'use client';

import { useRouter } from 'next/navigation';
import { useCallback, type ReactElement } from 'react';

import type { SiteSettingsDto } from '@gemstone/contracts';
import {
  ConsultationPageView,
  type ConsultationContext,
  type ConsultationPageContent,
} from '@gemstone/ui';

export interface ConsultationPageClientProps {
  content: ConsultationPageContent;
  context: ConsultationContext;
  contact?: SiteSettingsDto['contact'];
}

/** Next.js bridge for success navigation after consultation submit. */
export function ConsultationPageClient({
  content,
  context,
  contact,
}: ConsultationPageClientProps): ReactElement {
  const router = useRouter();

  const onFormSuccess = useCallback(
    (payload: {
      referenceNumber: string;
      form: {
        name: string;
        preferredGemstone: string;
        referenceCode: string;
        budget: string;
        consultationPurpose: string;
        whatsappPreferred: boolean;
      };
    }) => {
      const params = new URLSearchParams({
        ref: payload.referenceNumber,
        name: payload.form.name,
      });
      if (payload.form.preferredGemstone) params.set('gemstone', payload.form.preferredGemstone);
      if (payload.form.referenceCode) params.set('code', payload.form.referenceCode);
      if (payload.form.budget) params.set('budget', payload.form.budget);
      if (payload.form.consultationPurpose) params.set('purpose', payload.form.consultationPurpose);
      if (payload.form.whatsappPreferred) params.set('wa', '1');
      router.push(`/consultation/success?${params.toString()}`);
    },
    [router],
  );

  return (
    <ConsultationPageView
      content={content}
      context={context}
      contact={contact}
      onFormSuccess={onFormSuccess}
    />
  );
}
