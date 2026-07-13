import type { CSSProperties, ReactElement, ReactNode } from 'react';

import type { GemstoneDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';
import { CmsImage } from '../media/CmsImage';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import { CompareRemoveButton } from './CompareRemoveButton';
import { COMPARE_PATH } from './compare-state';

export interface ComparePageViewProps {
  gemstones: GemstoneDto[];
  className?: string;
}

function boolLabel(value: boolean | undefined): string {
  if (value == null) return '—';
  return value ? 'Yes' : 'No';
}

function dimensionsLabel(gemstone: GemstoneDto): string {
  const dims = gemstone.attributes?.dimensions;
  if (!dims) return '—';
  const parts = [dims.length, dims.width, dims.depth].filter((n): n is number => n != null);
  if (parts.length === 0) return '—';
  return `${parts.join(' × ')} mm`;
}

function laboratoryLabel(gemstone: GemstoneDto): string {
  const names = gemstone.certificates
    ?.map((certificate) => certificate.laboratoryName)
    .filter((name): name is string => Boolean(name));
  if (!names || names.length === 0) return '—';
  return [...new Set(names)].join(', ');
}

function certificateLabel(gemstone: GemstoneDto): string {
  if (!gemstone.certificates?.length) return '—';
  return gemstone.certificates
    .map((certificate) => {
      const number = certificate.certificateNumber ? ` (${certificate.certificateNumber})` : '';
      return `${certificate.title}${number}`;
    })
    .join('; ');
}

function treatmentLabel(gemstone: GemstoneDto): string {
  if (!gemstone.treatments?.length) return '—';
  return gemstone.treatments.map((treatment) => treatment.name).join(', ');
}

function collectionLabel(gemstone: GemstoneDto): string {
  if (!gemstone.collections?.length) return '—';
  return gemstone.collections.map((collection) => collection.name).join(', ');
}

function stripHtml(html: string | undefined): string {
  if (!html) return '—';
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text || '—';
}

type MatrixRow = {
  label: string;
  values: ReactNode[];
};

function MatrixSection({
  title,
  rows,
  columnCount,
}: {
  title: string;
  rows: MatrixRow[];
  columnCount: number;
}): ReactElement {
  return (
    <section className="mt-12 first:mt-0">
      <h2 className="mb-4 font-serif text-2xl font-light text-ink">{title}</h2>
      <div className="overflow-x-auto border border-ink/10">
        <table className="w-full min-w-[40rem] border-collapse text-left">
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-ink/10 last:border-b-0">
                <th
                  scope="row"
                  className="sticky left-0 z-10 w-40 bg-ivory px-4 py-3 text-xs uppercase tracking-luxe text-muted sm:w-48"
                >
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={`${row.label}-${index}`}
                    className="min-w-[12rem] border-l border-ink/10 px-4 py-3 align-top text-sm text-ink"
                    style={{ width: `${100 / Math.max(columnCount, 1)}%` } satisfies CSSProperties}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Luxury side-by-side comparison — React owns layout; CMS owns gemstone data. */
export function ComparePageView({ gemstones, className }: ComparePageViewProps): ReactElement {
  if (gemstones.length === 0) {
    return (
      <article className={cn('bg-ivory', className)}>
        <Container as="div" className="py-20 text-center lg:py-28">
          <p className="text-xs uppercase tracking-luxe text-gold">Compare</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink sm:text-5xl">
            Select gemstones to compare
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-muted">
            Choose up to four pieces from the collection, then return here for a side-by-side review.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/gemstones" variant="secondary" size="lg">
              Browse gemstones
            </ButtonLink>
            <ButtonLink href="/search" variant="outline" size="lg">
              Search the collection
            </ButtonLink>
          </div>
        </Container>
      </article>
    );
  }

  const columnCount = gemstones.length;

  const overviewRows: MatrixRow[] = [
    {
      label: 'Images',
      values: gemstones.map((gemstone) => (
        <div key={gemstone.id} className="mx-auto aspect-square max-w-[11rem] overflow-hidden bg-cream">
          <CmsImage asset={gemstone.featuredImage} className="h-full w-full object-cover" sizes="180px" />
        </div>
      )),
    },
    {
      label: 'Name',
      values: gemstones.map((gemstone) => (
        <span key={gemstone.id} className="font-serif text-lg font-light">
          {gemstone.name}
        </span>
      )),
    },
    {
      label: 'Category',
      values: gemstones.map((gemstone) => gemstone.categoryName ?? '—'),
    },
    {
      label: 'Collection',
      values: gemstones.map((gemstone) => collectionLabel(gemstone)),
    },
    {
      label: 'Reference Code',
      values: gemstones.map((gemstone) => gemstone.referenceCode ?? '—'),
    },
    {
      label: 'Availability',
      values: gemstones.map((gemstone) => gemstone.availability ?? '—'),
    },
    {
      label: 'Price On Request',
      values: gemstones.map((gemstone) => boolLabel(gemstone.priceOnRequest)),
    },
    {
      label: 'Investment Grade',
      values: gemstones.map((gemstone) => boolLabel(gemstone.isInvestmentGrade)),
    },
    {
      label: 'Rare',
      values: gemstones.map((gemstone) => boolLabel(gemstone.isRare)),
    },
  ];

  const provenanceRows: MatrixRow[] = [
    {
      label: 'Origin',
      values: gemstones.map((gemstone) => gemstone.origin?.name ?? '—'),
    },
    {
      label: 'Treatment',
      values: gemstones.map((gemstone) => treatmentLabel(gemstone)),
    },
    {
      label: 'Laboratory',
      values: gemstones.map((gemstone) => laboratoryLabel(gemstone)),
    },
    {
      label: 'Certificate',
      values: gemstones.map((gemstone) => certificateLabel(gemstone)),
    },
  ];

  const attributeRows: MatrixRow[] = [
    {
      label: 'Carat',
      values: gemstones.map((gemstone) =>
        gemstone.attributes?.caratWeight != null ? `${gemstone.attributes.caratWeight} ct` : '—',
      ),
    },
    {
      label: 'Color',
      values: gemstones.map((gemstone) => gemstone.attributes?.color ?? '—'),
    },
    {
      label: 'Cut',
      values: gemstones.map((gemstone) => gemstone.attributes?.cut ?? '—'),
    },
    {
      label: 'Shape',
      values: gemstones.map((gemstone) => gemstone.attributes?.shape ?? '—'),
    },
    {
      label: 'Clarity',
      values: gemstones.map((gemstone) => gemstone.attributes?.clarity ?? '—'),
    },
    {
      label: 'Dimensions',
      values: gemstones.map((gemstone) => dimensionsLabel(gemstone)),
    },
  ];

  const narrativeRows: MatrixRow[] = [
    {
      label: 'Description',
      values: gemstones.map((gemstone) => (
        <p key={gemstone.id} className="line-clamp-6 leading-relaxed text-muted">
          {gemstone.shortDescription || stripHtml(gemstone.descriptionHtml)}
        </p>
      )),
    },
    {
      label: 'Actions',
      values: gemstones.map((gemstone) => (
        <div key={gemstone.id} className="flex flex-col gap-2">
          <ButtonLink href={`/gemstones/${gemstone.slug}`} variant="outline" size="sm">
            View Details
          </ButtonLink>
          <ButtonLink href={`/gemstones/${gemstone.slug}#enquire`} variant="secondary" size="sm">
            Enquire
          </ButtonLink>
          <CompareRemoveButton gemstoneId={gemstone.id} gemstoneSlug={gemstone.slug} />
        </div>
      )),
    },
  ];

  return (
    <article className={cn('bg-ivory pb-28', className)}>
      <header className="border-b border-ink/10 bg-gradient-to-b from-cream/70 to-ivory">
        <Container as="div" className="py-14 text-center lg:py-20">
          <p className="text-xs uppercase tracking-luxe text-gold">Private Review</p>
          <h1
            className={cn(
              'mt-4 font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-light text-ink',
              'motion-safe:animate-fade-up motion-reduce:animate-none',
            )}
          >
            Compare Gemstones
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-muted">
            A side-by-side study of provenance, craft, and certification — before you enquire.
          </p>
          <a
            href={COMPARE_PATH}
            className="mt-6 inline-block text-xs uppercase tracking-luxe text-gold transition-colors hover:text-ink"
          >
            {gemstones.length} selected
          </a>
        </Container>
      </header>

      <Container as="div" className="py-12 lg:py-16">
        <MatrixSection title="Overview" rows={overviewRows} columnCount={columnCount} />
        <MatrixSection title="Provenance & Trust" rows={provenanceRows} columnCount={columnCount} />
        <MatrixSection title="Specifications" rows={attributeRows} columnCount={columnCount} />
        <MatrixSection title="Narrative" rows={narrativeRows} columnCount={columnCount} />
      </Container>
    </article>
  );
}
