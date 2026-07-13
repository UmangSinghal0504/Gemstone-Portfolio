import type { ReactElement } from 'react';

import type { SiteSettingsDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';

export interface ContactLocationProps {
  contact?: SiteSettingsDto['contact'];
  title?: string;
  subtitle?: string;
}

function formatCityLine(contact: SiteSettingsDto['contact']): string | undefined {
  if (!contact) return undefined;
  const parts = [contact.city, contact.state, contact.country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : undefined;
}

/** Map placeholder — layout only, no external map API. */
export function ContactLocation({ contact, title, subtitle }: ContactLocationProps): ReactElement {
  const cityLine = formatCityLine(contact);
  const sectionTitle = title ?? 'Location';
  const mapSubtitle = subtitle ?? 'Interactive map — coming soon';

  return (
    <section aria-labelledby="contact-location-heading" className="border-y border-line bg-cream">
      <Container as="div" className="py-16 lg:py-20">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs uppercase tracking-luxe text-gold">Our Atelier</p>
          <h2
            id="contact-location-heading"
            className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.25rem)] font-light leading-[1.15] text-ink"
          >
            {sectionTitle}
          </h2>
        </header>

        <div className="mx-auto mt-12 max-w-5xl overflow-hidden border border-line bg-ivory shadow-sm lg:mt-14">
          <div
            className="flex aspect-[21/9] min-h-[12rem] flex-col items-center justify-center bg-gradient-to-br from-cream via-ivory to-cream px-6 text-center"
            role="img"
            aria-label={cityLine ? `Map placeholder showing ${cityLine}` : 'Map placeholder'}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="mb-4 h-10 w-10 text-gold/60"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <path d="M12 21s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" strokeLinejoin="round" />
              <circle cx="12" cy="11" r="2.5" />
            </svg>
            <p className="font-serif text-lg font-light text-ink">
              {cityLine ?? 'Jaipur, India'}
            </p>
            <p className="mt-2 max-w-sm text-xs uppercase tracking-luxe text-muted">{mapSubtitle}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
