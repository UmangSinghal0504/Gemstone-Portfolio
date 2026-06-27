import type {
  BlogPostCardDto,
  BlogPostDto,
  CategoryDto,
  CollectionDetailDto,
  CollectionDto,
  FooterDto,
  GemstoneCardDto,
  GemstoneDto,
  NavigationDto,
  PageDto,
  RedirectDto,
  SiteSettingsDto,
  TeamMemberDto,
  TestimonialDto,
} from '@gemstone/contracts';

/** Published CMS page by slug. */
export interface PageRepositoryPort {
  findPublishedBySlug(slug: string): Promise<PageDto | null>;
  findPublishedHome(): Promise<PageDto | null>;
}

/** Reusable section blocks (Phase 2.1b expands resolution). */
export interface SectionRepositoryPort {
  findPublishedById(id: string): Promise<PageDto | null>;
}

/** Temporary catalog aggregate — split into Gemstone/Collection/Category services later. */
export interface CatalogRepositoryPort {
  findGemstoneBySlug(slug: string): Promise<GemstoneDto | null>;
  listGemstones(options?: { limit?: number; categorySlug?: string }): Promise<GemstoneCardDto[]>;
  listFeaturedGemstones(options?: { limit?: number }): Promise<GemstoneCardDto[]>;
  listGemstonesByIds(ids: string[]): Promise<GemstoneCardDto[]>;
  listRelatedGemstones(gemstoneSlug: string, limit?: number): Promise<GemstoneCardDto[]>;
  findCollectionBySlug(slug: string): Promise<CollectionDto | null>;
  findCollectionDetailBySlug(slug: string): Promise<CollectionDetailDto | null>;
  listCollections(options?: { limit?: number }): Promise<CollectionDto[]>;
  listCollectionsByIds(ids: string[]): Promise<CollectionDto[]>;
  findCategoryBySlug(slug: string): Promise<CategoryDto | null>;
}

export interface EditorialRepositoryPort {
  listBlogPosts(options?: { limit?: number; page?: number }): Promise<BlogPostCardDto[]>;
  findBlogPostBySlug(slug: string): Promise<BlogPostDto | null>;
  listFeaturedTestimonials(options?: { limit?: number }): Promise<TestimonialDto[]>;
  listTestimonialsByIds(ids: string[]): Promise<TestimonialDto[]>;
  listTeamMembersByIds(ids: string[]): Promise<TeamMemberDto[]>;
}

export interface GlobalConfigRepositoryPort {
  getSiteSettings(): Promise<SiteSettingsDto | null>;
  getNavigation(): Promise<NavigationDto | null>;
  getFooter(): Promise<FooterDto | null>;
}

export interface RedirectRepositoryPort {
  findByFromPath(path: string): Promise<RedirectDto | null>;
}

/** Placeholder — Postgres FTS, Meilisearch, Elasticsearch, AI search (Phase 5+). */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SearchRepositoryPort {}

/** Placeholder — future analytics event dispatch adapters. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface AnalyticsPort {}
