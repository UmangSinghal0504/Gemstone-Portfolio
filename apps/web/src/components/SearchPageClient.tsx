'use client';

import { useRouter } from 'next/navigation';
import { useCallback, type ReactElement } from 'react';

import type { SearchResult, SearchSuggestion } from '@gemstone/contracts';
import { SearchPageView } from '@gemstone/ui';

export interface SearchPageClientProps {
  result: SearchResult;
  suggestions?: SearchSuggestion[];
}

/** Next.js client bridge — keeps URL state shareable with soft navigation. */
export function SearchPageClient({ result, suggestions }: SearchPageClientProps): ReactElement {
  const router = useRouter();

  const onNavigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

  const onQueryNavigate = useCallback(
    (href: string) => {
      router.replace(href);
    },
    [router],
  );

  return (
    <SearchPageView
      result={result}
      suggestions={suggestions}
      suggestEndpoint="/api/search/suggest"
      onNavigate={onNavigate}
      onQueryNavigate={onQueryNavigate}
    />
  );
}
