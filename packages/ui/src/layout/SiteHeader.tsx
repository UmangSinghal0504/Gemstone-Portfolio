import type { ReactElement } from 'react';

import type { NavigationDto, SiteSettingsDto } from '@gemstone/contracts';

import { cn } from '../utils/cn';

export interface SiteHeaderProps {
  navigation: NavigationDto | null;
  settings: SiteSettingsDto | null;
}

/** Public site header — props from CMS DTOs only (no Payload types). */
export function SiteHeader({ navigation, settings }: SiteHeaderProps): ReactElement {
  const businessName = settings?.businessName ?? 'Luxury Gemstone Platform';
  const menuItems = navigation?.menuItems ?? [];
  const cta = navigation?.ctaButton;

  return (
    <header className="border-b border-line bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-5">
        <a href="/" className="font-serif text-xl font-light tracking-wide text-ink">
          {businessName}
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {menuItems.map((item) => (
            <a
              key={`${item.href}-${item.label}`}
              href={item.href}
              target={item.openInNewTab ? '_blank' : undefined}
              rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
              className="text-sm uppercase tracking-luxe text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {cta?.enabled && cta.label && cta.href ? (
          <a
            href={cta.href}
            className={cn(
              'hidden shrink-0 border border-gold px-4 py-2 text-xs uppercase tracking-luxe',
              'text-ink transition-colors hover:bg-gold/10 md:inline-block',
            )}
          >
            {cta.label}
          </a>
        ) : null}
      </div>
    </header>
  );
}
