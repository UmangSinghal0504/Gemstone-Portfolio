import type { ReactElement } from 'react';

import type { FooterDto, SiteSettingsDto } from '@gemstone/contracts';

export interface SiteFooterProps {
  footer: FooterDto | null;
  settings: SiteSettingsDto | null;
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

const headingClass = 'text-xs uppercase tracking-luxe text-gold-light';
const linkClass = 'text-sm text-ivory/70 transition-colors hover:text-ivory';

/** Public site footer — luxury multi-column layout driven by CMS DTOs. */
export function SiteFooter({ footer, settings }: SiteFooterProps): ReactElement {
  const businessName = settings?.businessName ?? 'Luxury Gemstone Platform';
  const year = new Date().getFullYear();
  const copyright =
    footer?.copyrightText ?? `© ${year} ${businessName}. All rights reserved.`;

  const social = settings?.social ?? [];
  const showSocial = footer?.showSocial !== false && social.length > 0;
  const contact = settings?.contact;
  const addressLines = contactAddressLines(contact);
  const hasContact = Boolean(
    contact?.email || contact?.phone || addressLines.length > 0 || contact?.businessHours,
  );

  return (
    <footer className="mt-auto border-t border-line bg-ink text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <p className="font-serif text-2xl font-light tracking-wide text-ivory">
              {businessName}
            </p>
            {settings?.tagline ? (
              <p className="mt-3 text-sm uppercase tracking-wide text-ivory/50">
                {settings.tagline}
              </p>
            ) : null}
            {footer?.aboutText ? (
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/70">
                {footer.aboutText}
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
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/25 text-xs uppercase tracking-wide text-ivory/70 transition-colors hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                    >
                      <span aria-hidden="true">{item.platform.charAt(0).toUpperCase()}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* Link columns + contact + newsletter */}
          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
            {(footer?.columns ?? []).map((column) => (
              <div key={column.heading}>
                <h2 className={headingClass}>{column.heading}</h2>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => (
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
            ))}

            {hasContact ? (
              <div>
                <h2 className={headingClass}>Contact</h2>
                <ul className="mt-5 space-y-3 text-sm text-ivory/70">
                  {contact?.email ? (
                    <li>
                      <a href={`mailto:${contact.email}`} className={linkClass}>
                        {contact.email}
                      </a>
                    </li>
                  ) : null}
                  {contact?.phone ? (
                    <li>
                      <a href={`tel:${contact.phone}`} className={linkClass}>
                        {contact.phone}
                      </a>
                    </li>
                  ) : null}
                  {addressLines.length > 0 ? (
                    <li>
                      <address className="not-italic leading-relaxed">
                        {addressLines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </address>
                    </li>
                  ) : null}
                  {contact?.businessHours ? (
                    <li className="text-ivory/50">{contact.businessHours}</li>
                  ) : null}
                </ul>
              </div>
            ) : null}

            {footer?.newsletterEnabled ? (
              <div className="sm:col-span-2">
                <h2 className={headingClass}>Newsletter</h2>
                <p className="mt-5 text-sm text-ivory/70">
                  Receive private viewings and new acquisitions.
                </p>
                {/* Placeholder — subscription wiring is a future phase. */}
                <form className="mt-4 flex max-w-sm gap-2" aria-label="Newsletter signup (coming soon)">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    disabled
                    placeholder="Email address"
                    className="min-h-[2.75rem] w-full border border-ivory/25 bg-transparent px-4 py-2 text-sm text-ivory placeholder:text-ivory/40 disabled:cursor-not-allowed"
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
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ivory/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          {footer?.legalLinks && footer.legalLinks.length > 0 ? (
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {footer.legalLinks.map((link) => (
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
          ) : (
            <span />
          )}
          <p className="text-xs uppercase tracking-luxe text-ivory/50">{copyright}</p>
        </div>
      </div>
    </footer>
  );
}
