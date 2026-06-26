import type { PageBlockDto, PageDto } from '@gemstone/contracts';

import type { CatalogService } from './catalog.service';
import type { PageRepositoryPort, SectionRepositoryPort } from '../ports/content.ports';

export interface PageServiceDeps {
  pages: PageRepositoryPort;
  sections: SectionRepositoryPort;
  catalog: CatalogService;
}

async function resolveLayout(
  layout: PageBlockDto[],
  sections: SectionRepositoryPort,
): Promise<PageBlockDto[]> {
  const resolved: PageBlockDto[] = [];

  for (const block of layout) {
    if (block.type === 'reusableSection') {
      const sectionId = block.data.sectionId;
      if (typeof sectionId === 'string' && sectionId) {
        const section = await sections.findPublishedById(sectionId);
        if (section?.layout.length) {
          resolved.push(...section.layout);
          continue;
        }
      }
    }
    resolved.push(block);
  }

  return resolved;
}

async function resolvePage(
  page: PageDto | null,
  sections: SectionRepositoryPort,
  catalog: CatalogService,
): Promise<PageDto | null> {
  if (!page) return null;
  const layout = await resolveLayout(page.layout, sections);
  const enrichedLayout = await catalog.enrichPageBlocks(layout);
  return { ...page, layout: enrichedLayout };
}

/** Fetches published CMS pages, resolves sections, and enriches catalog showcase blocks. */
export function createPageService({ pages, sections, catalog }: PageServiceDeps) {
  return {
    async getPublishedBySlug(slug: string): Promise<PageDto | null> {
      const page = await pages.findPublishedBySlug(slug);
      return resolvePage(page, sections, catalog);
    },

    async getHomePage(): Promise<PageDto | null> {
      const page = await pages.findPublishedHome();
      return resolvePage(page, sections, catalog);
    },
  };
}

export type PageService = ReturnType<typeof createPageService>;
