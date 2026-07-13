import type { ReactElement } from 'react';

import type { SiteSettingsDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';

export interface ContactBusinessHoursProps {
  contact?: SiteSettingsDto['contact'];
  heading?: string;
  body?: string;
}

/** Business hours card from site settings. */
export function ContactBusinessHours({ contact, heading, body }: ContactBusinessHoursProps): ReactElement {
  const title = heading ?? 'Business Hours';
  const hoursText =
    body ??
    contact?.businessHours ??
    'By private appointment only. Please contact us to arrange a consultation at a time that suits you.';

  return (
    <section aria-labelledby="contact-hours-heading" className="bg-ivory">
      <Container as="div" className="py-16 lg:py-20">
        <div className="mx-auto max-w-xl border border-line bg-cream/50 p-8 text-center shadow-sm lg:p-10">
          <p className="text-xs uppercase tracking-luxe text-gold">Visiting Hours</p>
          <h2 id="contact-hours-heading" className="mt-4 font-serif text-2xl font-light text-ink">
            {title}
          </h2>
          <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">{hoursText}</p>
        </div>
      </Container>
    </section>
  );
}
