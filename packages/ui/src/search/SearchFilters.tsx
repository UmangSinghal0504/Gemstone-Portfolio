'use client';

import type { FormEvent, ReactElement } from 'react';

import type { SearchFacets, SearchQuery } from '@gemstone/contracts';

import { cn } from '../utils/cn';
import { buildSearchHref, patchSearchQuery } from './search-url';

export interface SearchFiltersProps {
  query: SearchQuery;
  facets: SearchFacets;
  className?: string;
  idPrefix?: string;
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactElement | ReactElement[] | null;
}): ReactElement | null {
  if (!children || (Array.isArray(children) && children.length === 0)) return null;
  return (
    <fieldset className="border-b border-ink/10 pb-6">
      <legend className="mb-3 text-xs uppercase tracking-luxe text-ink">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

function OptionLink({
  href,
  label,
  active,
  count,
}: {
  href: string;
  label: string;
  active: boolean;
  count?: number;
}): ReactElement {
  return (
    <a
      href={href}
      className={cn(
        'flex items-center justify-between gap-3 text-sm transition-colors',
        active ? 'text-ink' : 'text-muted hover:text-ink',
      )}
    >
      <span className="flex items-center gap-2">
        <span
          className={cn(
            'inline-block h-3.5 w-3.5 border',
            active ? 'border-ink bg-ink' : 'border-ink/25 bg-transparent',
          )}
          aria-hidden
        />
        {label}
      </span>
      {typeof count === 'number' ? (
        <span className="text-xs tabular-nums text-muted/80">{count}</span>
      ) : null}
    </a>
  );
}

/** Desktop sidebar / drawer filter panel — every control maps to URL state. */
export function SearchFilters({
  query,
  facets,
  className,
  idPrefix = 'search-filter',
}: SearchFiltersProps): ReactElement {
  const toggle = (patch: Partial<SearchQuery>) => buildSearchHref(patchSearchQuery(query, patch));

  const onCaratSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const caratMinRaw = String(form.get('caratMin') ?? '').trim();
    const caratMaxRaw = String(form.get('caratMax') ?? '').trim();
    const caratMin = caratMinRaw ? Number(caratMinRaw) : undefined;
    const caratMax = caratMaxRaw ? Number(caratMaxRaw) : undefined;
    window.location.assign(
      buildSearchHref(
        patchSearchQuery(query, {
          caratMin: Number.isFinite(caratMin) ? caratMin : undefined,
          caratMax: Number.isFinite(caratMax) ? caratMax : undefined,
        }),
      ),
    );
  };

  return (
    <div className={cn('space-y-6', className)}>
      <FilterGroup title="Category">
        {facets.categories.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({ category: query.category === option.slug ? undefined : option.slug })}
            label={option.name}
            active={query.category === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Collection">
        {facets.collections.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({
              collection: query.collection === option.slug ? undefined : option.slug,
            })}
            label={option.name}
            active={query.collection === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Origin">
        {facets.origins.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({ origin: query.origin === option.slug ? undefined : option.slug })}
            label={option.name}
            active={query.origin === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Treatment">
        {facets.treatments.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({
              treatment: query.treatment === option.slug ? undefined : option.slug,
            })}
            label={option.name}
            active={query.treatment === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Laboratory">
        {facets.laboratories.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({
              laboratory: query.laboratory === option.slug ? undefined : option.slug,
            })}
            label={option.name}
            active={query.laboratory === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Tags">
        {facets.tags.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({ tag: query.tag === option.slug ? undefined : option.slug })}
            label={option.name}
            active={query.tag === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Shape">
        {facets.shapes.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({ shape: query.shape === option.slug ? undefined : option.slug })}
            label={option.name}
            active={query.shape === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Cut">
        {facets.cuts.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({ cut: query.cut === option.slug ? undefined : option.slug })}
            label={option.name}
            active={query.cut === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Color">
        {facets.colors.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({ color: query.color === option.slug ? undefined : option.slug })}
            label={option.name}
            active={query.color === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Clarity">
        {facets.clarities.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({ clarity: query.clarity === option.slug ? undefined : option.slug })}
            label={option.name}
            active={query.clarity === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Availability">
        {facets.availabilities.map((option) => (
          <OptionLink
            key={option.slug}
            href={toggle({
              availability:
                query.availability === option.slug
                  ? undefined
                  : (option.slug as SearchQuery['availability']),
            })}
            label={option.name}
            active={query.availability === option.slug}
            count={option.count}
          />
        ))}
      </FilterGroup>

      <fieldset className="border-b border-ink/10 pb-6">
        <legend className="mb-3 text-xs uppercase tracking-luxe text-ink">Merchandising</legend>
        <div className="space-y-2">
          <OptionLink
            href={toggle({ rare: query.rare ? undefined : true })}
            label="Rare"
            active={query.rare === true}
          />
          <OptionLink
            href={toggle({ investment: query.investment ? undefined : true })}
            label="Investment Grade"
            active={query.investment === true}
          />
          <OptionLink
            href={toggle({ priceOnRequest: query.priceOnRequest ? undefined : true })}
            label="Price on Request"
            active={query.priceOnRequest === true}
          />
        </div>
      </fieldset>

      <form onSubmit={onCaratSubmit} className="space-y-3">
        <p className="text-xs uppercase tracking-luxe text-ink">Carat range</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-carat-min`} className="sr-only">
              Minimum carat
            </label>
            <input
              id={`${idPrefix}-carat-min`}
              name="caratMin"
              type="number"
              min={0}
              step="0.01"
              defaultValue={query.caratMin ?? ''}
              placeholder="Min"
              className="w-full border border-ink/15 bg-ivory px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-carat-max`} className="sr-only">
              Maximum carat
            </label>
            <input
              id={`${idPrefix}-carat-max`}
              name="caratMax"
              type="number"
              min={0}
              step="0.01"
              defaultValue={query.caratMax ?? ''}
              placeholder="Max"
              className="w-full border border-ink/15 bg-ivory px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-gold focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="text-xs uppercase tracking-luxe text-gold transition-colors hover:text-ink"
        >
          Apply carat range
        </button>
      </form>
    </div>
  );
}
