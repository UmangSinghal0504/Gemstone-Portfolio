import type { PageBlockDto, TestimonialDto } from '@gemstone/contracts';

import type { EditorialRepositoryPort } from '../ports/content.ports';

export interface EditorialServiceDeps {
  editorial: EditorialRepositoryPort;
}

async function resolveTestimonials(
  editorial: EditorialRepositoryPort,
  data: Record<string, unknown>,
): Promise<TestimonialDto[]> {
  const mode = String(data.mode ?? 'featured');
  const limit = typeof data.limit === 'number' ? data.limit : 6;

  if (mode === 'featured') {
    return editorial.listFeaturedTestimonials({ limit });
  }

  const testimonialIds = Array.isArray(data.testimonialIds)
    ? data.testimonialIds.filter((id): id is string => typeof id === 'string')
    : [];
  if (testimonialIds.length > 0) {
    return editorial.listTestimonialsByIds(testimonialIds);
  }

  return editorial.listFeaturedTestimonials({ limit });
}

export function createEditorialService({ editorial }: EditorialServiceDeps) {
  return {
    listBlogPosts(options?: { limit?: number; page?: number }) {
      return editorial.listBlogPosts(options);
    },

    getBlogPostBySlug(slug: string) {
      return editorial.findBlogPostBySlug(slug);
    },

    /** Resolves editorial block data for CMS page rendering. */
    async enrichPageBlocks(blocks: PageBlockDto[]): Promise<PageBlockDto[]> {
      const enriched: PageBlockDto[] = [];

      for (const block of blocks) {
        if (block.type === 'testimonialsBlock') {
          const testimonials = await resolveTestimonials(editorial, block.data);
          enriched.push({ ...block, data: { ...block.data, testimonials } });
          continue;
        }

        if (block.type === 'teamGrid') {
          const memberIds = Array.isArray(block.data.memberIds)
            ? block.data.memberIds.filter((id): id is string => typeof id === 'string')
            : [];
          const members =
            memberIds.length > 0 ? await editorial.listTeamMembersByIds(memberIds) : [];
          enriched.push({ ...block, data: { ...block.data, members } });
          continue;
        }

        enriched.push(block);
      }

      return enriched;
    },
  };
}

export type EditorialService = ReturnType<typeof createEditorialService>;
