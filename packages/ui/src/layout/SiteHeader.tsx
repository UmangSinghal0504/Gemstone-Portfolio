import type { ReactElement } from 'react';

import type { NavigationDto, SiteSettingsDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';

export interface SiteHeaderProps {
  navigation: NavigationDto | null;
  settings: SiteSettingsDto | null;
}

/** Public site header — props from CMS DTOs only (no Payload types). */
export function SiteHeader({ navigation, settings }: SiteHeaderProps): ReactElement {
  const businessName = settings?.businessName ?? 'Luxury Gemstone Platform';
  const logo = settings?.brand?.logo;
  const menuItems = navigation?.menuItems ?? [];
  const cta = navigation?.ctaButton;

  return (
    <header className="border-b border-line bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-5">
        <a
          href="/"
          aria-label={businessName}
          className="shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {logo ? (
            <CmsImage
              asset={{ ...logo, alt: logo.alt || businessName }}
              priority
              sizes="(max-width: 768px) 40vw, 12rem"
              className="h-10 w-auto max-w-[12rem] object-contain md:h-11"
            />
          ) : (
            <span className="font-serif text-xl font-light tracking-wide text-ink">
              {businessName}
            </span>
          )}
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {menuItems.map((item) => (
            <a
              key={`${item.href}-${item.label}`}
              href={item.href}
              target={item.openInNewTab ? '_blank' : undefined}
              rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
              className="text-sm uppercase tracking-luxe text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {cta?.enabled && cta.label && cta.href ? (
            <a
              href={cta.href}
              className={cn(
                'hidden shrink-0 border border-gold px-4 py-2 text-xs uppercase tracking-luxe',
                'text-ink transition-colors hover:bg-gold/10 md:inline-block',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
              )}
            >
              {cta.label}
            </a>
          ) : null}

          <details className="relative md:hidden">
            <summary className="cursor-pointer list-none border border-line px-3 py-2 text-xs uppercase tracking-luxe text-ink marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
              Menu
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 z-50 mt-2 min-w-[12rem] border border-line bg-ivory p-4 shadow-sm"
            >
              <ul className="space-y-3">
                {menuItems.map((item) => (
                  <li key={`mobile-${item.href}-${item.label}`}>
                    <a
                      href={item.href}
                      target={item.openInNewTab ? '_blank' : undefined}
                      rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                      className="block text-sm uppercase tracking-luxe text-muted hover:text-ink"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
