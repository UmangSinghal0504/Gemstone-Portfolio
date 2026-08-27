import type { ReactElement } from 'react';

import type { NavigationDto, SiteSettingsDto } from '@gemstone/contracts';

import { ButtonLink } from '../primitives/Button';
import { CmsImage } from '../media/CmsImage';
import { WishlistBadge } from '../wishlist/WishlistBadge';
import { AccountBadge } from '../auth/AccountBadge';
import { MobileMenu } from './MobileMenu';
import { cn } from '../utils/cn';

export interface SiteHeaderProps {
  navigation: NavigationDto | null;
  settings: SiteSettingsDto | null;
  /** Current pathname for active-link highlighting (supplied by the app shell). */
  activePath?: string;
}

function isActive(href: string, activePath?: string): boolean {
  if (!activePath) return false;
  if (href === '/') return activePath === '/';
  return activePath === href || activePath.startsWith(`${href}/`);
}

/** Public site header — props from CMS DTOs only (no Payload types). */
export function SiteHeader({ navigation, settings, activePath }: SiteHeaderProps): ReactElement {
  const businessName = settings?.businessName ?? 'Luxury Gemstone Platform';
  const logo = settings?.brand?.logo;
  const menuItems = navigation?.menuItems ?? [];
  const cta = navigation?.ctaButton;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ivory/85 backdrop-blur-md">
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
        <a
          href="/"
          aria-label={businessName}
          className="shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
        >
          {logo ? (
            <CmsImage
              asset={{ ...logo, alt: logo.alt || businessName }}
              priority
              sizes="(max-width: 768px) 40vw, 12rem"
              className="h-9 w-auto max-w-[11rem] object-contain md:h-11 md:max-w-[13rem]"
            />
          ) : (
            <span className="font-serif text-xl font-light tracking-wide text-ink sm:text-2xl">
              {businessName}
            </span>
          )}
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
          {menuItems.map((item) => {
            const active = isActive(item.href, activePath);
            return (
              <a
                key={`${item.href}-${item.label}`}
                href={item.href}
                target={item.openInNewTab ? '_blank' : undefined}
                rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative py-1 text-xs uppercase tracking-luxe transition-colors',
                  'after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-gold after:transition-all after:duration-300',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
                  active
                    ? 'text-ink after:w-full'
                    : 'text-muted hover:text-ink after:w-0 hover:after:w-full',
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <WishlistBadge />
          <AccountBadge />

          <button
            type="button"
            aria-label="Search (coming soon)"
            title="Search — coming soon"
            disabled
            className="hidden h-11 w-11 items-center justify-center text-muted transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 md:inline-flex"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
          </button>

          {cta?.enabled && cta.label && cta.href ? (
            <ButtonLink
              href={cta.href}
              variant="outline"
              size="sm"
              className="hidden md:inline-flex"
            >
              {cta.label}
            </ButtonLink>
          ) : null}

          <MobileMenu menuItems={menuItems} cta={cta} activePath={activePath} />
        </div>
      </div>
    </header>
  );
}
