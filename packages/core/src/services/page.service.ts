import type { PageBlockDto, PageDto, SiteSettingsDto } from '@gemstone/contracts';

import type { CatalogService } from './catalog.service';
import type { EditorialService } from './editorial.service';
import type { GlobalConfigRepositoryPort, PageRepositoryPort, SectionRepositoryPort } from '../ports/content.ports';

export interface PageServiceDeps {
  pages: PageRepositoryPort;
  sections: SectionRepositoryPort;
  catalog: CatalogService;
  editorial: EditorialService;
  globalConfig: GlobalConfigRepositoryPort;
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

function enrichContactInfoBlocks(
  blocks: PageBlockDto[],
  settings: SiteSettingsDto | null,
): PageBlockDto[] {
  const mapEmbedUrl = settings?.maps?.googleMapsEmbedUrl;
  const contact = settings?.contact;

  return blocks.map((block) => {
    if (block.type !== 'contactInfo') {
      return block;
    }

    const data: Record<string, unknown> = { ...block.data };
    if (contact) {
      data.contact = contact;
    }
    if (block.data.showMap && mapEmbedUrl) {
      data.mapEmbedUrl = mapEmbedUrl;
    }

    return { ...block, data };
  });
}

async function resolvePage(
  page: PageDto | null,
  sections: SectionRepositoryPort,
  catalog: CatalogService,
  editorial: EditorialService,
  globalConfig: GlobalConfigRepositoryPort,
): Promise<PageDto | null> {
  if (!page) return null;
  const layout = await resolveLayout(page.layout, sections);
  const catalogEnriched = await catalog.enrichPageBlocks(layout);
  const editorialEnriched = await editorial.enrichPageBlocks(catalogEnriched);
  const settings = await globalConfig.getSiteSettings();
  const enrichedLayout = enrichContactInfoBlocks(editorialEnriched, settings);
  return { ...page, layout: enrichedLayout };
}

/** Fetches published CMS pages, resolves sections, and enriches dynamic blocks. */
export function createPageService({
  pages,
  sections,
  catalog,
  editorial,
  globalConfig,
}: PageServiceDeps) {
  return {
    async getPublishedBySlug(slug: string): Promise<PageDto | null> {
      const page = await pages.findPublishedBySlug(slug);
      return resolvePage(page, sections, catalog, editorial, globalConfig);
    },

    async getHomePage(): Promise<PageDto | null> {
      const page = await pages.findPublishedHome();
      return resolvePage(page, sections, catalog, editorial, globalConfig);
    },
  };
}

export type PageService = ReturnType<typeof createPageService>;
