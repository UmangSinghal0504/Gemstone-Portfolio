import type { ReactElement } from 'react';

import { ButtonLink } from '@gemstone/ui';

/** Enhanced 404 with quick navigation to primary catalog and editorial sections. */
export default function NotFound(): ReactElement {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs uppercase tracking-luxe text-gold">404</p>
      <h1 className="mt-6 font-serif text-3xl font-light text-ink sm:text-4xl">Page not found</h1>
      <p className="mt-4 max-w-md leading-relaxed text-muted">
        The page you requested is unavailable, has moved, or has not been published yet.
      </p>
      <nav aria-label="Helpful links" className="mt-10 flex flex-wrap justify-center gap-4">
        <ButtonLink href="/" variant="primary" size="md">
          Home
        </ButtonLink>
        <ButtonLink href="/gemstones" variant="outline" size="md">
          Gemstones
        </ButtonLink>
        <ButtonLink href="/collections" variant="outline" size="md">
          Collections
        </ButtonLink>
        <ButtonLink href="/journal" variant="outline" size="md">
          Journal
        </ButtonLink>
      </nav>
    </section>
  );
}
