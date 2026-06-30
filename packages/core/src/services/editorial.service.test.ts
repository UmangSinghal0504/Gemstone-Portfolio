import { describe, expect, it, vi } from 'vitest';

import type { TestimonialDto } from '@gemstone/contracts';

import { createEditorialService } from './editorial.service';
import type { EditorialRepositoryPort } from '../ports/content.ports';

describe('EditorialService.enrichPageBlocks', () => {
  const sampleTestimonial: TestimonialDto = {
    id: '1',
    authorName: 'Client',
    quote: 'Exceptional quality.',
  };

  it('resolves testimonialsBlock in featured mode', async () => {
    const listFeaturedTestimonials = vi.fn(async () => [sampleTestimonial]);
    const editorial: EditorialRepositoryPort = {
      listBlogPosts: async () => [],
      findBlogPostBySlug: async () => null,
      listFeaturedTestimonials,
      listTestimonialsByIds: async () => [],
      listTeamMembersByIds: async () => [],
      listPublishedBlogSlugs: async () => [],
    };

    const service = createEditorialService({ editorial });
    const enriched = await service.enrichPageBlocks([
      { type: 'testimonialsBlock', id: 't1', data: { mode: 'featured' } },
    ]);

    expect(listFeaturedTestimonials).toHaveBeenCalled();
    expect(enriched[0]?.data.testimonials).toEqual([sampleTestimonial]);
  });
});
