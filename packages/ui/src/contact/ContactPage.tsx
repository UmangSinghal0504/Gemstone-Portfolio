import type { ReactElement } from 'react';

import type { SiteSettingsDto } from '@gemstone/contracts';

import type { ContactPageContentProps } from '../content/types';
import { ContactBusinessHours } from './ContactBusinessHours';
import { ContactConsultationCta } from './ContactConsultationCta';
import { ContactHero } from './ContactHero';
import { ContactInformation } from './ContactInformation';
import { ContactIntroduction } from './ContactIntroduction';
import { ContactLocation } from './ContactLocation';
import { Container } from '../layout/Container';
import { InquiryForm } from '../inquiry/InquiryForm';

export interface ContactPageProps extends ContactPageContentProps {
  contact?: SiteSettingsDto['contact'];
}

function whatsappHref(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : value;
}

/** Premium Contact page composition — React owns layout, CMS owns copy, Site Settings own contact details. */
export function ContactPage({ content, contact }: ContactPageProps): ReactElement {
  const ctaButtons =
    content.consultationCta.buttons.length > 0
      ? content.consultationCta.buttons
      : [
          contact?.whatsapp
            ? { label: 'WhatsApp Consultation', href: whatsappHref(contact.whatsapp), variant: 'secondary' as const }
            : undefined,
          contact?.email
            ? { label: 'Email Us', href: `mailto:${contact.email}`, variant: 'outline' as const }
            : undefined,
        ].filter((button): button is NonNullable<typeof button> => button != null);

  return (
    <article>
      <ContactHero hero={content.hero} />
      <ContactIntroduction content={content.introduction} />
      <ContactInformation contact={contact} />
      <section aria-label="Send an inquiry" className="bg-ivory">
        <Container as="div" className="py-16 lg:py-24">
          <InquiryForm
            defaultInquiryType="consultation"
            heading={content.inquiry.heading || 'Send an Inquiry'}
            description={content.inquiry.body}
            className="max-w-2xl"
          />
        </Container>
      </section>
      <ContactBusinessHours contact={contact} heading={content.businessHours.heading} body={content.businessHours.body} />
      <ContactLocation contact={contact} title={content.location.heading} subtitle={content.location.body} />
      <ContactConsultationCta
        contact={contact}
        heading={content.consultationCta.heading}
        body={content.consultationCta.body}
        buttons={ctaButtons}
      />
    </article>
  );
}
