import type { ReactElement } from 'react';

import type { FooterDto, SiteSettingsDto } from '@gemstone/contracts';

export interface SiteFooterProps {
  footer: FooterDto | null;
  settings: SiteSettingsDto | null;
}

/** Public site footer — props from CMS DTOs only (no Payload types). */
export function SiteFooter({ footer, settings }: SiteFooterProps): ReactElement {
  const businessName = settings?.businessName ?? 'Luxury Gemstone Platform';
  const year = new Date().getFullYear();
  const copyright =
    footer?.copyrightText ?? `© ${year} ${businessName}. All rights reserved.`;

  return (
    <footer className="mt-auto border-t border-line bg-ink text-ivory">
      <div className="mx-auto max-w-7xl px-6 py-12">
        {footer?.aboutText ? (
          <p className="max-w-prose text-sm leading-relaxed text-ivory/80">{footer.aboutText}</p>
        ) : null}

        {footer?.columns && footer.columns.length > 0 ? (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {footer.columns.map((column) => (
              <div key={column.heading}>
                <h2 className="text-xs uppercase tracking-luxe text-gold">{column.heading}</h2>
                <ul className="mt-4 space-y-2">
                  {column.links.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <a
                        href={link.href}
                        target={link.openInNewTab ? '_blank' : undefined}
                        rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
                        className="text-sm text-ivory/75 transition-colors hover:text-ivory"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}

        {footer?.legalLinks && footer.legalLinks.length > 0 ? (
          <ul className="mt-10 flex flex-wrap gap-4">
            {footer.legalLinks.map((link) => (
              <li key={`${link.href}-${link.label}`}>
                <a
                  href={link.href}
                  className="text-xs uppercase tracking-luxe text-ivory/60 hover:text-ivory"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        <p className="mt-10 text-xs uppercase tracking-luxe text-ivory/50">{copyright}</p>
      </div>
    </footer>
  );
}
