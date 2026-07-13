'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactElement,
} from 'react';

import type { SearchSuggestion } from '@gemstone/contracts';

import { cn } from '../utils/cn';

export interface SearchBarProps {
  value?: string;
  suggestions?: SearchSuggestion[];
  /** Optional autocomplete endpoint returning `{ suggestions: SearchSuggestion[] }`. */
  suggestEndpoint?: string;
  /** Debounced navigation when the query changes. */
  onQueryNavigate?: (query: string) => void;
  /** Immediate navigation on submit / suggestion select. */
  onNavigate?: (href: string) => void;
  debounceMs?: number;
  className?: string;
  placeholder?: string;
}

/** Large premium search bar with debounced input and autocomplete. */
export function SearchBar({
  value = '',
  suggestions = [],
  suggestEndpoint,
  onQueryNavigate,
  onNavigate,
  debounceMs = 320,
  className,
  placeholder = 'Search by gemstone, collection, origin, or reference…',
}: SearchBarProps): ReactElement {
  const listId = useId();
  const [input, setInput] = useState(value);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [remoteSuggestions, setRemoteSuggestions] = useState<SearchSuggestion[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInput(value);
  }, [value]);

  useEffect(() => {
    if (!onQueryNavigate) return;
    const handle = window.setTimeout(() => {
      if (input.trim() === (value ?? '').trim()) return;
      onQueryNavigate(input.trim());
    }, debounceMs);
    return () => window.clearTimeout(handle);
  }, [input, value, debounceMs, onQueryNavigate]);

  useEffect(() => {
    if (!suggestEndpoint) {
      setRemoteSuggestions([]);
      return;
    }

    const q = input.trim();
    if (!q) {
      setRemoteSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const handle = window.setTimeout(async () => {
      try {
        const response = await fetch(`${suggestEndpoint}?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) return;
        const data = (await response.json()) as { suggestions?: SearchSuggestion[] };
        setRemoteSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
      } catch {
        // Ignore abort / network errors — suggestions are progressive enhancement.
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(handle);
    };
  }, [input, suggestEndpoint]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const mergedSuggestions =
    remoteSuggestions.length > 0 ? remoteSuggestions : suggestions;
  const visibleSuggestions = open && input.trim() ? mergedSuggestions.slice(0, 8) : [];

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    setOpen(false);
    onQueryNavigate?.(input.trim());
  };

  const selectSuggestion = (suggestion: SearchSuggestion) => {
    setOpen(false);
    if (suggestion.href && onNavigate) {
      onNavigate(suggestion.href);
      return;
    }
    setInput(suggestion.label);
    onQueryNavigate?.(suggestion.label);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!visibleSuggestions.length) {
      if (event.key === 'Escape') setOpen(false);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % visibleSuggestions.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? visibleSuggestions.length - 1 : index - 1));
      return;
    }
    if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      const suggestion = visibleSuggestions[activeIndex];
      if (suggestion) selectSuggestion(suggestion);
      return;
    }
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={rootRef} className={cn('relative mx-auto w-full max-w-3xl', className)}>
      <form role="search" onSubmit={submit}>
        <label htmlFor="search-collection-input" className="sr-only">
          Search the collection
        </label>
        <div className="flex items-stretch overflow-hidden rounded-sm border border-ink/15 bg-ivory shadow-sm transition-shadow focus-within:border-gold focus-within:shadow-md">
          <span className="flex items-center pl-4 text-muted sm:pl-5" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </span>
          <input
            id="search-collection-input"
            type="search"
            value={input}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls={listId}
            aria-expanded={visibleSuggestions.length > 0}
            placeholder={placeholder}
            className="min-h-[3.5rem] w-full bg-transparent px-3 py-3 font-serif text-lg font-light text-ink placeholder:text-muted/70 focus:outline-none sm:min-h-[4rem] sm:px-4 sm:text-xl"
            onChange={(event) => {
              setInput(event.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
          />
          <button
            type="submit"
            className="shrink-0 border-l border-ink/10 bg-ink px-5 text-xs uppercase tracking-luxe text-ivory transition-colors hover:bg-charcoal sm:px-7"
          >
            Search
          </button>
        </div>
      </form>

      {visibleSuggestions.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-2 max-h-80 w-full overflow-auto rounded-sm border border-ink/10 bg-ivory py-2 shadow-lg"
        >
          {visibleSuggestions.map((suggestion, index) => (
            <li key={`${suggestion.type}-${suggestion.value}`} role="option" aria-selected={index === activeIndex}>
              <button
                type="button"
                className={cn(
                  'flex w-full items-baseline justify-between gap-4 px-4 py-2.5 text-left transition-colors',
                  index === activeIndex ? 'bg-cream' : 'hover:bg-cream/80',
                )}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectSuggestion(suggestion)}
              >
                <span>
                  <span className="block font-serif text-base font-light text-ink">{suggestion.label}</span>
                  {suggestion.meta ? (
                    <span className="mt-0.5 block text-xs uppercase tracking-luxe text-muted">{suggestion.meta}</span>
                  ) : null}
                </span>
                <span className="shrink-0 text-[0.65rem] uppercase tracking-luxe text-gold">{suggestion.type}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
