import type { CSSProperties, ReactElement } from 'react';

import type { GemstoneDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';
import { CmsImage } from '../media/CmsImage';
import { InquiryForm } from '../inquiry/InquiryForm';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import { GemstoneGrid } from './GemstoneGrid';
import { GemstoneMediaGallery } from './GemstoneMediaGallery';

export interface GemstoneDetailPageProps {
  gemstone: GemstoneDto;
  className?: string;
}

const AVAILABILITY_LABELS: Record<NonNullable<GemstoneDto['availability']>, string> = {
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
  archived: 'Archived',
};

function formatShape(shape?: string): string | undefined {
  if (!shape) return undefined;
  return shape.charAt(0).toUpperCase() + shape.slice(1);
}

function formatDimensions(
  dimensions?: { length?: number; width?: number; depth?: number },
): string | undefined {
  if (!dimensions) return undefined;
  const { length, width, depth } = dimensions;
  const parts = [length, width, depth].filter((value): value is number => value != null);
  if (parts.length === 0) return undefined;
  return `${parts.join(' × ')} mm`;
}

function SpecRow({ label, value }: { label: string; value?: string | number | null }): ReactElement | null {
  if (value == null || value === '') return null;
  return (
    <div className="grid grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] gap-4 border-b border-line/70 py-4 last:border-b-0">
      <dt className="text-xs uppercase tracking-luxe text-muted">{label}</dt>
      <dd className="font-serif text-lg font-light text-ink">{value}</dd>
    </div>
  );
}

/** Luxury gemstone detail — React owns composition; CMS owns all content. */
export function GemstoneDetailPage({ gemstone, className }: GemstoneDetailPageProps): ReactElement {
  const {
    name,
    categoryName,
    categorySlug,
    shortDescription,
    descriptionHtml,
    availability,
    priceOnRequest,
    isRare,
    isInvestmentGrade,
    attributes,
    origin,
    treatments,
    certificates,
    collections,
    relatedGemstones = [],
    referenceCode,
  } = gemstone;

  const treatmentNames = treatments?.map((treatment) => treatment.name).join(', ');
  const primaryCertificate = certificates?.[0];
  const laboratory =
    primaryCertificate?.laboratoryName ??
    certificates?.find((certificate) => certificate.laboratoryName)?.laboratoryName;
  const availabilityLabel = availability ? AVAILABILITY_LABELS[availability] : undefined;
  const dimensionsLabel = formatDimensions(attributes?.dimensions);
  const shapeLabel = formatShape(attributes?.shape);

  const investmentHighlights = [
    isInvestmentGrade ? { title: 'Investment Grade', body: 'Selected for enduring quality, provenance, and collector appeal.' } : null,
    isRare ? { title: 'Exceptional Rarity', body: 'A scarce natural stone distinguished by character and limited availability.' } : null,
    origin?.name
      ? {
          title: 'Provenance',
          body: origin.description || `Sourced from ${origin.name}${origin.region ? `, ${origin.region}` : ''}.`,
        }
      : null,
    primaryCertificate
      ? {
          title: 'Certified Authenticity',
          body:
            primaryCertificate.summary ||
            `Documented by ${primaryCertificate.laboratoryName || 'an independent laboratory'}${
              primaryCertificate.certificateNumber ? ` · ${primaryCertificate.certificateNumber}` : ''
            }.`,
        }
      : null,
  ].filter((item): item is { title: string; body: string } => item != null);

  const hasSpecifications = Boolean(
    attributes?.caratWeight != null ||
      dimensionsLabel ||
      origin?.name ||
      treatmentNames ||
      shapeLabel ||
      attributes?.color ||
      attributes?.clarity ||
      attributes?.cut ||
      laboratory ||
      primaryCertificate?.certificateNumber,
  );

  return (
    <article className={cn(className)}>
      {/* 1. Luxury Hero */}
      <section aria-labelledby="gemstone-hero-heading" className="border-b border-line bg-cream/40">
        <Container as="div" className="py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-luxe text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <a href="/gemstones" className="transition-colors hover:text-gold">
                  Gemstones
                </a>
              </li>
              {categoryName && categorySlug ? (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <a
                      href={`/gemstones?category=${categorySlug}`}
                      className="transition-colors hover:text-gold"
                    >
                      {categoryName}
                    </a>
                  </li>
                </>
              ) : null}
              <li aria-hidden="true">/</li>
              <li className="text-ink/70">{name}</li>
            </ol>
          </nav>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              {categoryName ? (
                <p className="text-xs uppercase tracking-luxe text-gold">{categoryName}</p>
              ) : null}
              <h1
                id="gemstone-hero-heading"
                className="mt-3 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-light leading-[1.1] text-ink"
              >
                {name}
              </h1>
              {referenceCode ? (
                <p className="mt-3 text-sm text-muted">Reference {referenceCode}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-3">
              {isRare ? (
                <span className="border border-gold/40 bg-ivory px-3 py-1.5 text-xs uppercase tracking-luxe text-gold">
                  Rare
                </span>
              ) : null}
              {isInvestmentGrade ? (
                <span className="border border-gold/40 bg-ivory px-3 py-1.5 text-xs uppercase tracking-luxe text-gold">
                  Investment Grade
                </span>
              ) : null}
              {availabilityLabel ? (
                <span className="border border-line bg-ivory px-3 py-1.5 text-xs uppercase tracking-luxe text-ink/70">
                  {availabilityLabel}
                </span>
              ) : null}
            </div>
          </div>
        </Container>
      </section>

      {/* 2–3. Gallery + Overview */}
      <section aria-label="Gemstone overview" className="bg-ivory">
        <Container as="div" className="py-14 lg:py-20">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <GemstoneMediaGallery
              featuredImage={gemstone.featuredImage}
              galleryImages={gemstone.galleryImages}
              video360={gemstone.video360}
              youtubeVideoUrl={gemstone.youtubeVideoUrl}
            />

            <div className="motion-safe:animate-fade-up motion-reduce:animate-none">
              <p className="text-xs uppercase tracking-luxe text-gold">Stone Overview</p>
              {shortDescription ? (
                <p className="mt-5 font-serif text-xl font-light leading-relaxed text-ink/90 sm:text-2xl">
                  {shortDescription}
                </p>
              ) : null}
              <div className="mt-8 space-y-3 text-sm leading-relaxed text-muted">
                {availabilityLabel ? <p>Availability: {availabilityLabel}</p> : null}
                <p>{priceOnRequest ? 'Price on request' : 'Available for private inquiry'}</p>
                {collections && collections.length > 0 ? (
                  <p>
                    Collection:{' '}
                    {collections.map((collection, index) => (
                      <span key={collection.id}>
                        {index > 0 ? ', ' : null}
                        <a href={`/collections/${collection.slug}`} className="text-ink underline-offset-4 hover:text-gold hover:underline">
                          {collection.name}
                        </a>
                      </span>
                    ))}
                  </p>
                ) : null}
              </div>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <ButtonLink href="#enquire" variant="secondary" size="lg" className="min-w-[14rem]">
                  Enquire about this gemstone
                </ButtonLink>
                <ButtonLink href="#consultation" variant="outline" size="lg" className="min-w-[14rem]">
                  Private consultation
                </ButtonLink>
              </div>
              {descriptionHtml ? (
                <div
                  className="rich-text mt-12 max-w-none border-t border-line pt-10 text-base leading-[1.85] text-muted"
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                />
              ) : null}
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Specifications */}
      {hasSpecifications ? (
        <section aria-labelledby="gemstone-specs-heading" className="border-y border-line bg-cream">
          <Container as="div" className="py-16 lg:py-20">
            <header className="max-w-2xl">
              <p className="text-xs uppercase tracking-luxe text-gold">Technical Profile</p>
              <h2
                id="gemstone-specs-heading"
                className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light text-ink"
              >
                Specifications
              </h2>
            </header>
            <dl className="mx-auto mt-10 max-w-3xl">
              <SpecRow label="Carat" value={attributes?.caratWeight != null ? `${attributes.caratWeight} ct` : undefined} />
              <SpecRow label="Dimensions" value={dimensionsLabel} />
              <SpecRow label="Origin" value={origin?.name} />
              <SpecRow label="Treatment" value={treatmentNames} />
              <SpecRow label="Shape" value={shapeLabel} />
              <SpecRow label="Color" value={attributes?.color} />
              <SpecRow label="Clarity" value={attributes?.clarity} />
              <SpecRow label="Cut" value={attributes?.cut} />
              <SpecRow label="Laboratory" value={laboratory} />
              <SpecRow label="Certificate number" value={primaryCertificate?.certificateNumber} />
            </dl>
          </Container>
        </section>
      ) : null}

      {/* 5. Investment Highlights */}
      {investmentHighlights.length > 0 ? (
        <section aria-labelledby="gemstone-investment-heading" className="bg-ivory">
          <Container as="div" className="py-16 lg:py-24">
            <header className="mx-auto max-w-2xl text-center">
              <p className="text-xs uppercase tracking-luxe text-gold">Collector Perspective</p>
              <h2
                id="gemstone-investment-heading"
                className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light text-ink"
              >
                Investment Highlights
              </h2>
            </header>
            <ul className="mx-auto mt-14 grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {investmentHighlights.map((item, index) => (
                <li
                  key={item.title}
                  className={cn(
                    'border border-line/80 bg-cream/40 p-8',
                    'motion-safe:animate-fade-up motion-reduce:animate-none',
                  )}
                  style={{ animationDelay: `${index * 80}ms` } satisfies CSSProperties}
                >
                  <h3 className="font-serif text-xl font-light text-ink">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {/* 6. Certification */}
      {certificates && certificates.length > 0 ? (
        <section aria-labelledby="gemstone-certification-heading" className="border-y border-line bg-cream">
          <Container as="div" className="py-16 lg:py-24">
            <header className="max-w-2xl">
              <p className="text-xs uppercase tracking-luxe text-gold">Assurance</p>
              <h2
                id="gemstone-certification-heading"
                className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light text-ink"
              >
                Certification
              </h2>
              {laboratory ? (
                <p className="mt-5 text-base leading-relaxed text-muted">
                  Independently documented by {laboratory}.
                </p>
              ) : null}
            </header>
            <ul className="mt-12 grid gap-8 lg:grid-cols-2">
              {certificates.map((certificate) => (
                <li key={certificate.id} className="border border-line bg-ivory p-6 shadow-sm lg:p-8">
                  <div className="grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start">
                    <div className="flex aspect-square items-center justify-center overflow-hidden border border-line bg-cream">
                      {certificate.document.kind === 'image' ? (
                        <CmsImage
                          asset={certificate.document}
                          className="h-full w-full object-cover"
                          sizes="8rem"
                        />
                      ) : (
                        <span className="px-3 text-center text-xs uppercase tracking-luxe text-muted">
                          Certificate
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-light text-ink">{certificate.title}</h3>
                      {certificate.laboratoryName ? (
                        <p className="mt-2 text-xs uppercase tracking-luxe text-gold">
                          {certificate.laboratoryName}
                        </p>
                      ) : null}
                      {certificate.certificateNumber ? (
                        <p className="mt-3 text-sm text-muted">No. {certificate.certificateNumber}</p>
                      ) : null}
                      {certificate.summary ? (
                        <p className="mt-4 text-sm leading-relaxed text-muted">{certificate.summary}</p>
                      ) : null}
                      <a
                        href={certificate.document.urls.original}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex text-sm uppercase tracking-luxe text-ink underline-offset-4 transition-colors hover:text-gold hover:underline"
                      >
                        View certificate
                      </a>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {/* 7. Origin Story */}
      {origin ? (
        <section aria-labelledby="gemstone-origin-heading" className="bg-ivory">
          <Container as="div" className="py-16 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:gap-16">
              {origin.image ? (
                <figure className="overflow-hidden border border-line bg-cream shadow-md">
                  <CmsImage
                    asset={origin.image}
                    className="aspect-[4/5] w-full object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </figure>
              ) : null}
              <div>
                <p className="text-xs uppercase tracking-luxe text-gold">Origin</p>
                <h2
                  id="gemstone-origin-heading"
                  className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light text-ink"
                >
                  {origin.name}
                </h2>
                {origin.region ? <p className="mt-3 text-sm uppercase tracking-luxe text-muted">{origin.region}</p> : null}
                {origin.description ? (
                  <p className="mt-8 max-w-[700px] text-base leading-[1.85] text-muted sm:text-[1.05rem]">
                    {origin.description}
                  </p>
                ) : null}
                {treatments && treatments.length > 0 ? (
                  <div className="mt-8 space-y-3">
                    <p className="text-xs uppercase tracking-luxe text-gold">Treatment disclosure</p>
                    {treatments.map((treatment) => (
                      <p key={treatment.id} className="text-sm leading-relaxed text-muted">
                        <span className="text-ink">{treatment.name}</span>
                        {treatment.description ? ` — ${treatment.description}` : null}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </Container>
        </section>
      ) : null}

      {/* Inquiry */}
      <section id="enquire" aria-label="Enquire about this gemstone" className="scroll-mt-24 border-y border-line bg-cream">
        <Container as="div" className="py-16 lg:py-20">
          <InquiryForm
            gemstoneId={gemstone.id}
            subjectLabel={gemstone.name}
            defaultInquiryType="gemstone"
            heading="Enquire about this gemstone"
            description="Share a few details and our specialists will respond personally with guidance and availability."
            className="mx-auto max-w-2xl"
          />
        </Container>
      </section>

      {/* 8. Related Gemstones */}
      {relatedGemstones.length > 0 ? (
        <section aria-labelledby="related-gemstones-heading" className="bg-ivory">
          <Container as="div" className="py-16 lg:py-24">
            <header className="mx-auto max-w-2xl text-center">
              <p className="text-xs uppercase tracking-luxe text-gold">Continue Exploring</p>
              <h2
                id="related-gemstones-heading"
                className="mt-4 font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-light text-ink"
              >
                Related Gemstones
              </h2>
            </header>
            <GemstoneGrid gemstones={relatedGemstones.slice(0, 4)} className="mt-4 px-0" />
          </Container>
        </section>
      ) : null}

      {/* 9. Consultation CTA */}
      <section id="consultation" aria-labelledby="gemstone-consultation-heading" className="scroll-mt-24 bg-ink text-ivory">
        <Container as="div" className="py-16 text-center lg:py-24">
          <p className="text-xs uppercase tracking-luxe text-gold">Private Consultation</p>
          <h2
            id="gemstone-consultation-heading"
            className={cn(
              'mx-auto mt-4 max-w-3xl font-serif text-[clamp(2rem,3.8vw,3rem)] font-light leading-[1.12] text-ivory',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
          >
            Speak with our gemologists about {name}
          </h2>
          <p
            className={cn(
              'mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
            style={{ animationDelay: '100ms' } satisfies CSSProperties}
          >
            Whether you are acquiring a singular stone or building a collection, our team offers discreet, expert guidance.
          </p>
          <div
            className={cn(
              'mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-5',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
            style={{ animationDelay: '180ms' } satisfies CSSProperties}
          >
            <ButtonLink href="#enquire" variant="secondary" size="lg" className="min-w-[14rem] focus-visible:ring-offset-ink">
              Begin enquiry
            </ButtonLink>
            <ButtonLink
              href="/contact"
              variant="outline"
              size="lg"
              className="min-w-[14rem] border-ivory/50 text-ivory hover:border-gold hover:bg-gold/10 hover:text-ivory focus-visible:ring-offset-ink"
            >
              Contact us
            </ButtonLink>
          </div>
        </Container>
      </section>
    </article>
  );
}
