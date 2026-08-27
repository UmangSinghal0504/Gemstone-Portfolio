'use client';

import { useEffect, useId, useState, type ReactElement } from 'react';

import type { NavigationDto, NavigationMenuItemDto } from '@gemstone/contracts';

import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';

export interface MobileMenuProps {
  menuItems: NavigationMenuItemDto[];
  cta?: NavigationDto['ctaButton'];
  activePath?: string;
}

function isActive(href: string, activePath?: string): boolean {
  if (!activePath) return false;
  if (href === '/') return activePath === '/';
  return activePath === href || activePath.startsWith(`${href}/`);
}

/** Accessible, animated mobile navigation (state-driven, framework-neutral). */
export function MobileMenu({ menuItems, cta, activePath }: MobileMenuProps): ReactElement {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 w-11 items-center justify-center border border-line text-ink transition-colors hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <>
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </>
          )}
        </svg>
      </button>

      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={cn(
          'fixed inset-0 z-40 bg-ink/20 transition-opacity duration-300',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <nav
        id={panelId}
        aria-label="Mobile navigation"
        className={cn(
          'absolute left-0 right-0 top-full z-50 border-b border-line bg-ivory shadow-lg transition duration-300 ease-out',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0',
        )}
      >
        <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
          {menuItems.map((item) => {
            const active = isActive(item.href, activePath);
            return (
              <li key={`mobile-${item.href}-${item.label}`}>
                <a
                  href={item.href}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'block py-3 text-sm uppercase tracking-luxe transition-colors',
                    active ? 'text-gold' : 'text-muted hover:text-ink',
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
          {cta?.enabled && cta.label && cta.href ? (
            <li className="pt-3">
              <ButtonLink
                href={cta.href}
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                {cta.label}
              </ButtonLink>
            </li>
          ) : null}
          <li className="pt-2">
            <a
              href="/account"
              onClick={() => setOpen(false)}
              className="block py-3 text-sm uppercase tracking-luxe text-muted hover:text-ink"
            >
              Account
            </a>
          </li>
        </ul>
      </nav>
    </div>
  );
}
