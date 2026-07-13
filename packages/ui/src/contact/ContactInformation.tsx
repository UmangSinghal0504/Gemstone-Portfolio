import type { ReactElement } from 'react';

import type { SiteSettingsDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';
import { cn } from '../utils/cn';

export interface ContactInformationProps {
  contact?: SiteSettingsDto['contact'];
}

function formatAddressLines(contact: SiteSettingsDto['contact']): string[] {
  if (!contact) return [];
  const lines: string[] = [];
  if (contact.addressLine1) lines.push(contact.addressLine1);
  if (contact.addressLine2) lines.push(contact.addressLine2);
  const cityState = [contact.city, contact.state].filter(Boolean).join(', ');
  const cityStatePostal = [cityState, contact.postalCode].filter(Boolean).join(cityState ? ' ' : '');
  if (cityStatePostal) lines.push(cityStatePostal);
  if (contact.country) lines.push(contact.country);
  return lines;
}

function whatsappHref(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : value;
}

function IconMail(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-gold" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M4 7h16v10H4z" strokeLinejoin="round" />
      <path d="M4 7l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPhone(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-gold" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M6.5 4h3l1.5 4-2 1.2a11 11 0 005.8 5.8L17 13l4 1.5v3A2 2 0 0119 20C10.2 20 4 13.8 4 5a2 2 0 012-1z" strokeLinejoin="round" />
    </svg>
  );
}

function IconWhatsApp(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-gold" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M12 3a8.5 8.5 0 00-7.3 12.8L4 21l5.3-1.4A8.5 8.5 0 1012 3z" strokeLinejoin="round" />
      <path d="M9.5 10.5c.3.8 1.2 2.1 2.8 2.8 1.2.5 2 .6 2.3.6" strokeLinecap="round" />
    </svg>
  );
}

function IconLocation(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-gold" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M12 21s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" strokeLinejoin="round" />
      <circle cx="12" cy="11" r="2.5" />
    </svg>
  );
}

type ContactItem = {
  key: string;
  icon: ReactElement;
  label: string;
  content: ReactElement;
};

/** Contact details from site settings. */
export function ContactInformation({ contact }: ContactInformationProps): ReactElement {
  const addressLines = formatAddressLines(contact);

  const items: ContactItem[] = [];

  if (contact?.email) {
    items.push({
      key: 'email',
      icon: <IconMail />,
      label: 'Email',
      content: (
        <a href={`mailto:${contact.email}`} className="text-sm text-ink transition-colors hover:text-gold">
          {contact.email}
        </a>
      ),
    });
  }

  if (contact?.phone) {
    items.push({
      key: 'phone',
      icon: <IconPhone />,
      label: 'Telephone',
      content: (
        <a href={`tel:${contact.phone}`} className="text-sm text-ink transition-colors hover:text-gold">
          {contact.phone}
        </a>
      ),
    });
  }

  if (contact?.whatsapp) {
    items.push({
      key: 'whatsapp',
      icon: <IconWhatsApp />,
      label: 'WhatsApp',
      content: (
        <a
          href={whatsappHref(contact.whatsapp)}
          className="text-sm text-ink transition-colors hover:text-gold"
          target="_blank"
          rel="noopener noreferrer"
        >
          {contact.whatsapp}
        </a>
      ),
    });
  }

  if (addressLines.length > 0) {
    items.push({
      key: 'address',
      icon: <IconLocation />,
      label: 'Address',
      content: (
        <address className="not-italic text-sm leading-relaxed text-ink">
          {addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
      ),
    });
  }

  return (
    <section aria-labelledby="contact-info-heading" className="border-y border-line bg-cream">
      <Container as="div" className="py-16 lg:py-20">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs uppercase tracking-luxe text-gold">Reach Us</p>
          <h2
            id="contact-info-heading"
            className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.25rem)] font-light leading-[1.15] text-ink"
          >
            Contact Information
          </h2>
        </header>

        {items.length > 0 ? (
          <ul className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-2">
            {items.map((item) => (
              <li
                key={item.key}
                className={cn(
                  'flex gap-4 border border-line/80 bg-ivory p-6 shadow-sm',
                  item.key === 'address' && 'sm:col-span-2',
                )}
              >
                <span aria-hidden className="mt-0.5 shrink-0">
                  {item.icon}
                </span>
                <div>
                  <p className="text-xs uppercase tracking-luxe text-muted">{item.label}</p>
                  <div className="mt-2">{item.content}</div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mx-auto mt-10 max-w-md text-center text-sm leading-relaxed text-muted">
            Contact details will appear here once configured in site settings.
          </p>
        )}
      </Container>
    </section>
  );
}
