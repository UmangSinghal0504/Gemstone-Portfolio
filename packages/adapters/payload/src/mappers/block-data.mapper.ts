import { mapLexicalToHtml } from './lexical.mapper';
import { mapMediaAsset } from './media.mapper';
import { extractRelationIds, extractRelationSlug } from './catalog.mapper';

function mapMediaList(raw: unknown): ReturnType<typeof mapMediaAsset>[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(mapMediaAsset).filter((m): m is NonNullable<typeof m> => m != null);
}

function relationId(raw: unknown): string | undefined {
  if (raw == null) return undefined;
  if (typeof raw === 'object' && 'id' in raw) return String((raw as { id: unknown }).id);
  return String(raw);
}

/** Maps raw Payload block fields to clean, render-ready data (no Payload internals). */
export function mapBlockData(blockType: string, raw: Record<string, unknown>): Record<string, unknown> {
  switch (blockType) {
    case 'heroBanner':
      return {
        heading: String(raw.heading ?? ''),
        subheading: (raw.subheading as string | undefined) ?? undefined,
        background: mapMediaAsset(raw.background),
        overlay: raw.overlay !== false,
        alignment: (raw.alignment as string | undefined) ?? 'center',
        ctas: Array.isArray(raw.ctas)
          ? raw.ctas.map((cta) => {
              const c = cta as Record<string, unknown>;
              return {
                label: String(c.label ?? ''),
                url: String(c.url ?? ''),
                style: (c.style as string | undefined) ?? 'primary',
              };
            })
          : [],
      };

    case 'richText':
      return {
        contentHtml: mapLexicalToHtml(raw.content),
        width: (raw.width as string | undefined) ?? 'normal',
      };

    case 'mediaGallery':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        images: mapMediaList(raw.images),
        columns: (raw.columns as string | undefined) ?? '3',
      };

    case 'gemstoneShowcase':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        subheading: (raw.subheading as string | undefined) ?? undefined,
        mode: (raw.mode as string | undefined) ?? 'manual',
        limit: typeof raw.limit === 'number' ? raw.limit : 6,
        gemstoneIds: extractRelationIds(raw.gemstones),
        categorySlug: extractRelationSlug(raw.category),
      };

    case 'collectionShowcase':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        collectionIds: extractRelationIds(raw.collections),
      };

    case 'testimonialsBlock':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        mode: (raw.mode as string | undefined) ?? 'featured',
        testimonialIds: extractRelationIds(raw.testimonials),
      };

    case 'teamGrid':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        memberIds: extractRelationIds(raw.members),
      };

    case 'featureGrid':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        features: Array.isArray(raw.features)
          ? raw.features.map((item) => {
              const f = item as Record<string, unknown>;
              return {
                icon: mapMediaAsset(f.icon),
                title: String(f.title ?? ''),
                description: (f.description as string | undefined) ?? undefined,
              };
            })
          : [],
      };

    case 'statsStrip':
      return {
        stats: Array.isArray(raw.stats)
          ? raw.stats.map((item) => {
              const s = item as Record<string, unknown>;
              return {
                value: String(s.value ?? ''),
                label: String(s.label ?? ''),
              };
            })
          : [],
      };

    case 'callToAction':
      return {
        heading: String(raw.heading ?? ''),
        body: (raw.body as string | undefined) ?? undefined,
        buttonLabel: (raw.buttonLabel as string | undefined) ?? undefined,
        buttonURL: (raw.buttonURL as string | undefined) ?? undefined,
      };

    case 'faq':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        items: Array.isArray(raw.items)
          ? raw.items.map((item) => {
              const q = item as Record<string, unknown>;
              return {
                question: String(q.question ?? ''),
                answer: String(q.answer ?? ''),
              };
            })
          : [],
      };

    case 'embedVideo':
      return {
        url: String(raw.url ?? ''),
        caption: (raw.caption as string | undefined) ?? undefined,
      };

    case 'contactInfo':
      return {
        heading: (raw.heading as string | undefined) ?? undefined,
        body: (raw.body as string | undefined) ?? undefined,
        showMap: Boolean(raw.showMap),
      };

    case 'divider':
      return {
        spacing: (raw.spacing as string | undefined) ?? 'medium',
      };

    case 'reusableSection': {
      const sectionId = relationId(raw.section);
      return sectionId ? { sectionId } : {};
    }

    default:
      return {};
  }
}
