import type { ReactElement, ReactNode } from 'react';

import type { FooterDto, ResolvedLinkDto, SiteSettingsDto } from '@gemstone/contracts';

type FooterColumn = NonNullable<FooterDto['columns']>[number];

export interface SiteFooterProps {
  footer: FooterDto | null;
  settings: SiteSettingsDto | null;
}

const headingClass = 'text-xs uppercase tracking-luxe text-gold';
const linkClass = 'text-sm leading-relaxed text-ivory/70 transition-colors hover:text-ivory';

const DEFAULT_NAV_COLUMNS: FooterColumn[] = [
  {
    heading: 'Explore',
    links: [
      { label: 'Home', href: '/', openInNewTab: false },
      { label: 'Gemstones', href: '/gemstones', openInNewTab: false },
      { label: 'Collections', href: '/collections', openInNewTab: false },
      { label: 'Journal', href: '/journal', openInNewTab: false },
      { label: 'About', href: '/about-us', openInNewTab: false },
      { label: 'Contact', href: '/contact', openInNewTab: false },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'Our Story', href: '/about-us', openInNewTab: false },
      { label: 'FAQs', href: '/faqs', openInNewTab: false },
      { label: 'Certification', href: '/certification', openInNewTab: false },
    ],
  },
  {
    heading: 'Services',
    links: [
      { label: 'Worldwide Shipping', href: '/shipping', openInNewTab: false },
      { label: 'Custom Sourcing', href: '/custom-sourcing', openInNewTab: false },
      { label: 'Investment Advisory', href: '/investment-advisory', openInNewTab: false },
    ],
  },
];

const DEFAULT_LEGAL_LINKS: ResolvedLinkDto[] = [
  { label: 'Privacy Policy', href: '/privacy-policy', openInNewTab: false },
  { label: 'Terms & Conditions', href: '/terms-and-conditions', openInNewTab: false },
  { label: 'Shipping Policy', href: '/shipping-policy', openInNewTab: false },
  { label: 'Return Policy', href: '/return-policy', openInNewTab: false },
];

function isContactColumnHeading(heading: string): boolean {
  return /^contact$/i.test(heading.trim());
}

function contactAddressLines(contact: SiteSettingsDto['contact']): string[] {
  if (!contact) return [];
  const lines: string[] = [];
  if (contact.addressLine1) lines.push(contact.addressLine1);
  if (contact.addressLine2) lines.push(contact.addressLine2);
  const cityState = [contact.city, contact.state].filter(Boolean).join(', ');
  const cityStatePostal = [cityState, contact.postalCode]
    .filter(Boolean)
    .join(cityState ? ' ' : '');
  if (cityStatePostal) lines.push(cityStatePostal);
  if (contact.country) lines.push(contact.country);
  return lines;
}

function hasContactDetails(contact: SiteSettingsDto['contact'] | undefined): boolean {
  if (!contact) return false;
  return Boolean(
    contact.email ||
      contact.phone ||
      contact.whatsapp ||
      contactAddressLines(contact).length > 0 ||
      contact.businessHours,
  );
}

/** Prefer CMS columns; drop redundant Contact column when settings contact is shown. */
function resolveNavColumns(
  columns: FooterColumn[] | undefined,
  showSettingsContact: boolean,
): FooterColumn[] {
  const cmsColumns = (columns ?? []).filter(
    (column) => !(showSettingsContact && isContactColumnHeading(column.heading)),
  );

  if (cmsColumns.length >= 3) {
    const preferred = ['Explore', 'Company', 'Services'];
    const picked: FooterColumn[] = [];

    for (const name of preferred) {
      const match = cmsColumns.find((column) => column.heading.toLowerCase() === name.toLowerCase());
      if (match) picked.push(match);
    }

    if (picked.length >= 3) return picked.slice(0, 3);

    const remainder = cmsColumns.filter((column) => !picked.includes(column));
    return [...picked, ...remainder].slice(0, 3);
  }

  if (cmsColumns.length > 0) {
    const merged = DEFAULT_NAV_COLUMNS.map((defaults) => {
      const match = cmsColumns.find(
        (column) => column.heading.toLowerCase() === defaults.heading.toLowerCase(),
      );
      return match ?? defaults;
    });
    return merged;
  }

  return DEFAULT_NAV_COLUMNS;
}

function whatsappHref(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : value;
}

function IconMail(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gold/80" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 7h16v10H4z" strokeLinejoin="round" />
      <path d="M4 7l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPhone(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gold/80" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6.5 4h2l1.2 4.8a1.5 1.5 0 0 1-.4 1.4l-1.6 1.6a11 11 0 0 0 5.7 5.7l1.6-1.6a1.5 1.5 0 0 1 1.4-.4L19 17.5v2a1.5 1.5 0 0 1-1.5 1.5C9.8 21 3 14.2 3 5.5A1.5 1.5 0 0 1 4.5 4z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconWhatsApp(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gold/80" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.881 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

function IconLocation(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gold/80" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="11" r="2.5" />
    </svg>
  );
}

function IconClock(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gold/80" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 8v4l2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FooterColumn({
  heading,
  links,
}: {
  heading: string;
  links: ResolvedLinkDto[];
}): ReactElement {
  return (
    <div className="min-w-0">
      <h2 className={headingClass}>{heading}</h2>
      <ul className="mt-6 space-y-3">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <a
              href={link.href}
              target={link.openInNewTab ? '_blank' : undefined}
              rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
              className={linkClass}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ContactRow({ icon, children }: { icon: ReactElement; children: ReactNode }): ReactElement {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5">{icon}</span>
      <span className="min-w-0 text-sm leading-relaxed text-ivory/70">{children}</span>
    </li>
  );
}

/** Public site footer — luxury five-column layout driven by CMS DTOs. */
export function SiteFooter({ footer, settings }: SiteFooterProps): ReactElement {
  const businessName = settings?.businessName ?? 'Luxury Gemstone Platform';
  const year = new Date().getFullYear();
  const copyright =
    footer?.copyrightText ?? `© ${year} ${businessName}. All rights reserved.`;

  const social = settings?.social ?? [];
  const showSocial = footer?.showSocial !== false && social.length > 0;
  const contact = settings?.contact;
  const addressLines = contactAddressLines(contact);
  const showContact = hasContactDetails(contact);
  const navColumns = resolveNavColumns(footer?.columns, showContact);
  const legalLinks =
    footer?.legalLinks && footer.legalLinks.length > 0 ? footer.legalLinks : DEFAULT_LEGAL_LINKS;

  return (
    <footer className="mt-auto border-t border-line bg-ink text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-y-12 gap-x-8 sm:grid-cols-2 lg:grid-cols-[30fr_17fr_17fr_17fr_19fr] lg:gap-x-10">
          {/* Brand — ~30% */}
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-serif text-2xl font-light tracking-wide text-ivory">{businessName}</p>
            {settings?.tagline ? (
              <p className="mt-4 text-xs uppercase tracking-luxe text-ivory/50">{settings.tagline}</p>
            ) : null}
            {footer?.aboutText ? (
              <p className="mt-5 max-w-[17rem] text-sm leading-relaxed text-ivory/70">
                {footer.aboutText}
              </p>
            ) : settings?.description ? (
              <p className="mt-5 max-w-[17rem] text-sm leading-relaxed text-ivory/70">
                {settings.description}
              </p>
            ) : null}

            {showSocial ? (
              <ul className="mt-8 flex flex-wrap gap-3">
                {social.map((item) => (
                  <li key={`${item.platform}-${item.url}`}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.platform}
                      title={item.platform}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 text-xs uppercase tracking-wide text-ivory/60 transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                    >
                      <span aria-hidden="true">{item.platform.charAt(0).toUpperCase()}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* Explore / Company / Services — ~17% each */}
          {navColumns.map((column) => (
            <FooterColumn key={column.heading} heading={column.heading} links={column.links} />
          ))}

          {/* Contact — ~19%, sole contact block */}
          {showContact ? (
            <div className="min-w-0 sm:col-span-2 lg:col-span-1">
              <h2 className={headingClass}>Contact</h2>
              <ul className="mt-6 space-y-4">
                {contact?.email ? (
                  <ContactRow icon={<IconMail />}>
                    <a href={`mailto:${contact.email}`} className="transition-colors hover:text-ivory">
                      {contact.email}
                    </a>
                  </ContactRow>
                ) : null}
                {contact?.phone ? (
                  <ContactRow icon={<IconPhone />}>
                    <a href={`tel:${contact.phone}`} className="transition-colors hover:text-ivory">
                      {contact.phone}
                    </a>
                  </ContactRow>
                ) : null}
                {contact?.whatsapp ? (
                  <ContactRow icon={<IconWhatsApp />}>
                    <a
                      href={whatsappHref(contact.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-ivory"
                    >
                      {contact.whatsapp}
                    </a>
                  </ContactRow>
                ) : null}
                {addressLines.length > 0 ? (
                  <ContactRow icon={<IconLocation />}>
                    <address className="not-italic">
                      {addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </ContactRow>
                ) : null}
                {contact?.businessHours ? (
                  <ContactRow icon={<IconClock />}>
                    <span className="text-ivory/60">{contact.businessHours}</span>
                  </ContactRow>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>

        {footer?.newsletterEnabled ? (
          <div className="mt-16 border-t border-ivory/10 pt-12">
            <h2 className={headingClass}>Newsletter</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/70">
              Receive private viewings and new acquisitions.
            </p>
            <form className="mt-5 flex max-w-sm gap-2" aria-label="Newsletter signup (coming soon)">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                disabled
                placeholder="Email address"
                className="min-h-[2.75rem] w-full border border-ivory/20 bg-transparent px-4 py-2 text-sm text-ivory placeholder:text-ivory/40 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                disabled
                className="min-h-[2.75rem] shrink-0 border border-gold px-4 text-xs uppercase tracking-luxe text-ivory transition-colors hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Subscribe
              </button>
            </form>
          </div>
        ) : null}

        {/* Bottom bar — single baseline */}
        <div className="mt-16 border-t border-ivory/10 pt-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-baseline lg:justify-between lg:gap-8">
            <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              {legalLinks.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <a
                    href={link.href}
                    className="text-xs uppercase tracking-luxe text-ivory/60 transition-colors hover:text-ivory"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="shrink-0 text-xs uppercase tracking-luxe text-ivory/50">{copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
