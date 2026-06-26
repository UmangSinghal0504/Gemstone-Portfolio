import type { BlogPostCardDto, BlogPostDto } from '@gemstone/contracts';

import type { EditorialRepositoryPort } from '../ports/content.ports';

export interface EditorialServiceDeps {
  editorial: EditorialRepositoryPort;
}

export function createEditorialService({ editorial }: EditorialServiceDeps) {
  return {
    listBlogPosts(options?: { limit?: number; page?: number }): Promise<BlogPostCardDto[]> {
      return editorial.listBlogPosts(options);
    },

    getBlogPostBySlug(slug: string): Promise<BlogPostDto | null> {
      return editorial.findBlogPostBySlug(slug);
    },
  };
}

export type EditorialService = ReturnType<typeof createEditorialService>;
