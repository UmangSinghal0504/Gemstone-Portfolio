/**
 * Phase 0 landing — a tasteful luxury placeholder.
 *
 * It is intentionally minimal: Phase 0 delivers the foundation, not the full
 * portfolio (that is Phase 1). The page demonstrates the design tokens and the
 * brand direction while the architecture is established beneath it.
 */
import type { ReactElement } from 'react';

export default function HomePage(): ReactElement {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ivory px-6 py-24 text-center">
      {/* Subtle decorative frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-6 border border-line sm:inset-10"
      />

      <div className="relative z-10 mx-auto flex max-w-prose flex-col items-center">
        <p className="text-xs uppercase tracking-luxe text-gold">Est. MMXXVI</p>

        <h1 className="mt-8 font-serif text-4xl font-light leading-tight text-ink sm:text-6xl">
          Rare Gemstones,
          <br />
          Curated for the Discerning
        </h1>

        <p className="mt-8 max-w-md text-base leading-relaxed text-muted sm:text-lg">
          A house devoted to provenance, certification, and craftsmanship. Our collection is being
          prepared with the care each exceptional stone deserves.
        </p>

        <div className="mt-12 h-px w-16 bg-gold/60" />

        <p className="mt-12 text-xs uppercase tracking-luxe text-muted">
          Foundation Established — Crafting Begins
        </p>
      </div>
    </main>
  );
}
