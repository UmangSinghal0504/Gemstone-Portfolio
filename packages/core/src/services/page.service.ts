import type { PageDto } from '@gemstone/contracts';

import type { PageRepositoryPort } from '../ports/content.ports';

export interface PageServiceDeps {
  pages: PageRepositoryPort;
}

/** Fetches published CMS pages. Block resolution expands in Phase 2.1b. */
export function createPageService({ pages }: PageServiceDeps) {
  return {
    async getPublishedBySlug(slug: string): Promise<PageDto | null> {
      return pages.findPublishedBySlug(slug);
    },

    async getHomePage(): Promise<PageDto | null> {
      return pages.findPublishedHome();
    },
  };
}

export type PageService = ReturnType<typeof createPageService>;
