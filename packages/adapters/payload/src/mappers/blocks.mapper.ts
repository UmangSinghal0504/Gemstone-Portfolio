import { pageBlockDtoSchema, type PageBlockDto } from '@gemstone/contracts';

import { mapBlockData } from './block-data.mapper';

const STRIP_KEYS = new Set([
  'blockType',
  'id',
  'blockName',
  '_uuid',
  'createdAt',
  'updatedAt',
]);

/** Maps Payload block arrays to PageBlockDto[]. Internal Payload fields are stripped. */
export function mapPageBlocks(raw: unknown): PageBlockDto[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((block): PageBlockDto | null => {
      if (!block || typeof block !== 'object') return null;
      const b = block as Record<string, unknown>;
      const type = String(b.blockType ?? 'unknown');
      const id = String(b.id ?? '');
      if (!id) return null;

      const rawData: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(b)) {
        if (!STRIP_KEYS.has(key)) rawData[key] = value;
      }

      const data = mapBlockData(type, rawData);

      return pageBlockDtoSchema.parse({ type, id, data });
    })
    .filter((b): b is PageBlockDto => b !== null);
}
