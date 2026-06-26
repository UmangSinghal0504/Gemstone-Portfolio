import type { ReactElement } from 'react';

/** Shown when a CMS page slug has no published document. */
export default function NotFound(): ReactElement {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-xs uppercase tracking-luxe text-gold">404</p>
      <h1 className="mt-6 font-serif text-3xl font-light text-ink">Page not found</h1>
      <p className="mt-4 max-w-md text-muted">
        The page you requested is unavailable or has not been published yet.
      </p>
      <a
        href="/"
        className="mt-10 border border-gold px-5 py-2 text-xs uppercase tracking-luxe text-ink hover:bg-gold/10"
      >
        Return home
      </a>
    </section>
  );
}
