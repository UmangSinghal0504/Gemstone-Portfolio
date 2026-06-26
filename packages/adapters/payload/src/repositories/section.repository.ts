import type { SectionRepositoryPort } from '@gemstone/core';

import { mapPageBlocks } from '../mappers/blocks.mapper';
import { pageDtoSchema } from '@gemstone/contracts';
import type { ContentTransport } from '../transport/content-transport.port';
import { publishedWhere } from './query.helpers';

/** Fetches published reusable sections. Full block resolution expands in Phase 2.1b. */
export function createPayloadSectionRepository(
  transport: ContentTransport,
): SectionRepositoryPort {
  return {
    async findPublishedById(id: string) {
      const numericId = Number(id);
      const idFilter = Number.isFinite(numericId)
        ? { id: { equals: numericId } }
        : { id: { equals: id } };

      const doc = await transport.findOne('sections', {
        where: publishedWhere(idFilter),
        depth: 1,
      });
      if (!doc) return null;

      const sectionId = doc.id != null ? String(doc.id) : id;
      const name = String(doc.name ?? 'Section').trim();
      const slug = String(doc.slug ?? sectionId).trim();

      return pageDtoSchema.parse({
        id: sectionId,
        title: name,
        slug,
        layout: mapPageBlocks(doc.blocks),
      });
    },
  };
}
