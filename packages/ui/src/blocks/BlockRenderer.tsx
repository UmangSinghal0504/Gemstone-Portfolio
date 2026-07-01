import type { ReactElement } from 'react';

import type {
  CollectionDto,
  GemstoneCardDto,
  MediaAssetDto,
  PageBlockDto,
  TeamMemberDto,
  TestimonialDto,
} from '@gemstone/contracts';

import { TeamGridBlock, TestimonialsBlock } from './EditorialBlocks';
import { CollectionGrid } from '../catalog/CollectionGrid';
import { GemstoneGrid } from '../catalog/GemstoneGrid';
import { CmsImage } from '../media/CmsImage';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function formatContactAddressLines(contact: unknown): string[] {
  if (!contact || typeof contact !== 'object') return [];

  const record = contact as Record<string, unknown>;
  const lines: string[] = [];

  const addressLine1 = asString(record.addressLine1);
  const addressLine2 = asString(record.addressLine2);
  const city = asString(record.city);
  const state = asString(record.state);
  const postalCode = asString(record.postalCode);
  const country = asString(record.country);

  if (addressLine1) lines.push(addressLine1);
  if (addressLine2) lines.push(addressLine2);

  const cityState = [city, state].filter(Boolean).join(', ');
  const cityStatePostal = [cityState, postalCode].filter(Boolean).join(cityState ? ' ' : '');
  if (cityStatePostal) lines.push(cityStatePostal);
  if (country) lines.push(country);

  return lines;
}

function asMedia(value: unknown): MediaAssetDto | undefined {
  if (!value || typeof value !== 'object' || !('id' in value)) return undefined;
  return value as MediaAssetDto;
}

function HeroBannerBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const background = asMedia(data.background);
  const alignment = asString(data.alignment) ?? 'center';
  const alignClass =
    alignment === 'left' ? 'items-start text-left' : alignment === 'right' ? 'items-end text-right' : 'items-center text-center';
  const ctas = Array.isArray(data.ctas)
    ? data.ctas.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    : [];

  return (
    <section className="relative flex min-h-[68vh] items-stretch overflow-hidden bg-ink text-ivory">
      {background ? (
        <CmsImage asset={background} className="absolute inset-0 h-full w-full object-cover" priority />
      ) : null}
      {data.overlay !== false ? (
        <div
          className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/45 to-ink/20"
          aria-hidden
        />
      ) : null}
      <div
        className={cn(
          'relative z-10 mx-auto flex w-full max-w-4xl flex-col justify-center px-4 py-28 sm:px-6 lg:py-36 motion-safe:animate-fade-up',
          alignClass,
        )}
      >
        <h1 className="font-serif text-4xl font-light leading-[1.05] sm:text-5xl lg:text-6xl">
          {String(data.heading ?? '')}
        </h1>
        {data.subheading ? (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/85">
            {String(data.subheading)}
          </p>
        ) : null}
        {ctas.length > 0 ? (
          <div className="mt-10 flex flex-wrap gap-4">
            {ctas.map((cta, index) => {
              const isSecondary = asString(cta.style) === 'secondary';
              return (
                <ButtonLink
                  key={index}
                  href={String(cta.url ?? '#')}
                  variant={isSecondary ? 'ghost' : 'secondary'}
                  size="lg"
                  className={
                    isSecondary ? 'border-ivory/60 text-ivory hover:bg-ivory/10' : undefined
                  }
                >
                  {String(cta.label ?? '')}
                </ButtonLink>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function RichTextBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const width = asString(data.width) ?? 'normal';
  const widthClass =
    width === 'narrow' ? 'max-w-prose' : width === 'wide' ? 'max-w-5xl' : 'max-w-3xl';

  return (
    <section className="px-4 py-16 sm:px-6 lg:py-20">
      <div
        className={cn('rich-text mx-auto', widthClass)}
        dangerouslySetInnerHTML={{ __html: String(data.contentHtml ?? '') }}
      />
    </section>
  );
}

function CallToActionBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  return (
    <section className="border-y border-line bg-cream px-4 py-20 text-center sm:px-6 lg:py-24">
      <div className="mx-auto max-w-2xl">
        <h2 className="font-serif text-3xl font-light text-ink sm:text-4xl">
          {String(data.heading ?? '')}
        </h2>
        {data.body ? (
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted">{String(data.body)}</p>
        ) : null}
        {data.buttonLabel && data.buttonURL ? (
          <ButtonLink
            href={String(data.buttonURL)}
            variant="primary"
            size="lg"
            className="mt-10"
          >
            {String(data.buttonLabel)}
          </ButtonLink>
        ) : null}
      </div>
    </section>
  );
}

function DividerBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const spacing = asString(data.spacing) ?? 'medium';
  const py = spacing === 'small' ? 'py-6' : spacing === 'large' ? 'py-20' : 'py-12';
  return (
    <div className={cn('px-6', py)} aria-hidden>
      <hr className="mx-auto max-w-7xl border-line" />
    </div>
  );
}

function MediaGalleryBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const images = Array.isArray(data.images)
    ? data.images.map(asMedia).filter((m): m is MediaAssetDto => m != null)
    : [];
  const columns = asString(data.columns) ?? '3';
  const gridClass =
    columns === '2' ? 'grid-cols-2' : columns === '4' ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3';

  return (
    <section className="px-6 py-12">
      {data.heading ? (
        <h2 className="mb-8 text-center font-serif text-2xl font-light">{String(data.heading)}</h2>
      ) : null}
      <div className={cn('mx-auto grid max-w-6xl gap-4', gridClass)}>
        {images.map((image) => (
          <CmsImage key={image.id} asset={image} className="aspect-square w-full object-cover" />
        ))}
      </div>
    </section>
  );
}

function FeatureGridBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const features = Array.isArray(data.features) ? data.features : [];
  return (
    <section className="px-6 py-12">
      {data.heading ? (
        <h2 className="mb-10 text-center font-serif text-2xl font-light">{String(data.heading)}</h2>
      ) : null}
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
        {features.map((item, index) => {
          const feature = item as Record<string, unknown>;
          const icon = asMedia(feature.icon);
          return (
            <div key={index} className="text-center">
              {icon ? (
                <CmsImage asset={icon} className="mx-auto mb-4 h-12 w-12 object-contain" />
              ) : null}
              <h3 className="font-serif text-lg">{String(feature.title ?? '')}</h3>
              {feature.description ? (
                <p className="mt-2 text-sm text-muted">{String(feature.description)}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StatsStripBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const stats = Array.isArray(data.stats) ? data.stats : [];
  return (
    <section className="border-y border-line bg-ink px-6 py-12 text-ivory">
      <div className="mx-auto grid max-w-4xl gap-8 text-center sm:grid-cols-2 md:grid-cols-4">
        {stats.map((item, index) => {
          const stat = item as Record<string, unknown>;
          return (
            <div key={index}>
              <p className="font-serif text-3xl">{String(stat.value ?? '')}</p>
              <p className="mt-2 text-xs uppercase tracking-luxe text-ivory/70">
                {String(stat.label ?? '')}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function FaqBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const items = Array.isArray(data.items) ? data.items : [];
  return (
    <section className="px-6 py-12">
      {data.heading ? (
        <h2 className="mb-8 text-center font-serif text-2xl font-light">{String(data.heading)}</h2>
      ) : null}
      <dl className="mx-auto max-w-3xl space-y-6">
        {items.map((item, index) => {
          const faq = item as Record<string, unknown>;
          return (
            <div key={index}>
              <dt className="font-serif text-lg text-ink">{String(faq.question ?? '')}</dt>
              <dd className="mt-2 text-muted">{String(faq.answer ?? '')}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function EmbedVideoBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  return (
    <section className="px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="aspect-video bg-ink/5">
          <iframe
            src={String(data.url ?? '')}
            title={String(data.caption ?? 'Embedded video')}
            className="h-full w-full"
            allowFullScreen
          />
        </div>
        {data.caption ? <p className="mt-3 text-center text-sm text-muted">{String(data.caption)}</p> : null}
      </div>
    </section>
  );
}

function ContactInfoBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const mapEmbedUrl = asString(data.mapEmbedUrl);
  const addressLines = formatContactAddressLines(data.contact);

  return (
    <section className="px-6 py-12 text-center">
      {data.heading ? <h2 className="font-serif text-2xl font-light">{String(data.heading)}</h2> : null}
      {data.body ? <p className="mx-auto mt-4 max-w-prose text-muted">{String(data.body)}</p> : null}
      {addressLines.length > 0 ? (
        <address className="mx-auto mt-6 max-w-prose not-italic text-sm leading-relaxed text-ink">
          {addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
      ) : null}
      {data.showMap && mapEmbedUrl ? (
        <div className="mx-auto mt-10 max-w-4xl overflow-hidden border border-line">
          <iframe
            src={mapEmbedUrl}
            title="Location map"
            className="aspect-video w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : null}
    </section>
  );
}

function asGemstoneCards(value: unknown): GemstoneCardDto[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is GemstoneCardDto =>
      !!item && typeof item === 'object' && 'id' in item && 'slug' in item && 'featuredImage' in item,
  );
}

function asCollectionDtos(value: unknown): CollectionDto[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is CollectionDto =>
      !!item && typeof item === 'object' && 'id' in item && 'slug' in item && 'name' in item,
  );
}

function GemstoneShowcaseBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const gemstones = asGemstoneCards(data.gemstones);
  const heading = asString(data.heading);
  return <GemstoneGrid gemstones={gemstones} heading={heading} />;
}

function CollectionShowcaseBlock({ data }: { data: Record<string, unknown> }): ReactElement {
  const collections = asCollectionDtos(data.collections);
  const heading = asString(data.heading);
  return <CollectionGrid collections={collections} heading={heading} />;
}

function asTestimonials(value: unknown): TestimonialDto[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is TestimonialDto =>
      !!item && typeof item === 'object' && 'id' in item && 'quote' in item && 'authorName' in item,
  );
}

function asTeamMembers(value: unknown): TeamMemberDto[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is TeamMemberDto =>
      !!item && typeof item === 'object' && 'id' in item && 'name' in item && 'role' in item,
  );
}

function TestimonialsBlockWrapper({ data }: { data: Record<string, unknown> }): ReactElement {
  return (
    <TestimonialsBlock
      heading={asString(data.heading)}
      testimonials={asTestimonials(data.testimonials)}
    />
  );
}

function TeamGridBlockWrapper({ data }: { data: Record<string, unknown> }): ReactElement {
  return (
    <TeamGridBlock heading={asString(data.heading)} members={asTeamMembers(data.members)} />
  );
}

function PlaceholderBlock({ type, data }: { type: string; data: Record<string, unknown> }): ReactElement {
  const heading = asString(data.heading);
  return (
    <section className="px-6 py-12 text-center">
      {heading ? <h2 className="font-serif text-2xl font-light text-ink">{heading}</h2> : null}
      <p className="mt-4 text-sm uppercase tracking-luxe text-muted">
        {type} — full rendering in a later phase
      </p>
    </section>
  );
}

/** Renders a single CMS page block by type slug. Props from PageBlockDto only. */
export function BlockRenderer({ block }: { block: PageBlockDto }): ReactElement {
  switch (block.type) {
    case 'heroBanner':
      return <HeroBannerBlock data={block.data} />;
    case 'richText':
      return <RichTextBlock data={block.data} />;
    case 'callToAction':
      return <CallToActionBlock data={block.data} />;
    case 'divider':
      return <DividerBlock data={block.data} />;
    case 'mediaGallery':
      return <MediaGalleryBlock data={block.data} />;
    case 'featureGrid':
      return <FeatureGridBlock data={block.data} />;
    case 'statsStrip':
      return <StatsStripBlock data={block.data} />;
    case 'faq':
      return <FaqBlock data={block.data} />;
    case 'embedVideo':
      return <EmbedVideoBlock data={block.data} />;
    case 'contactInfo':
      return <ContactInfoBlock data={block.data} />;
    case 'gemstoneShowcase':
      return <GemstoneShowcaseBlock data={block.data} />;
    case 'collectionShowcase':
      return <CollectionShowcaseBlock data={block.data} />;
    case 'testimonialsBlock':
      return <TestimonialsBlockWrapper data={block.data} />;
    case 'teamGrid':
      return <TeamGridBlockWrapper data={block.data} />;
    default:
      return <PlaceholderBlock type={block.type} data={block.data} />;
  }
}
