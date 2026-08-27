import type {
  BlogPostCardDto,
  BlogPostDto,
  CategoryDto,
  CollectionDetailDto,
  CollectionDto,
  CreateInquiryInput,
  FooterDto,
  GemstoneCardDto,
  GemstoneDto,
  InquiryDto,
  NavigationDto,
  PageDto,
  RedirectDto,
  SearchQuery,
  SearchResult,
  SearchSuggestion,
  SiteSettingsDto,
  TeamMemberDto,
  TestimonialDto,
  WishlistItemDto,
} from '@gemstone/contracts';

import type { InquiryStatus } from '../domain/inquiry';

/** Published CMS page by slug. */
export interface PageRepositoryPort {
  findPublishedBySlug(slug: string): Promise<PageDto | null>;
  findPublishedHome(): Promise<PageDto | null>;
  listPublishedSlugs(): Promise<Array<{ slug: string; updatedAt?: string }>>;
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
  listPublicGemstoneSlugs(): Promise<Array<{ slug: string }>>;
  listPublicCollectionSlugs(): Promise<Array<{ slug: string }>>;
}

export interface EditorialRepositoryPort {
  listBlogPosts(options?: { limit?: number; page?: number }): Promise<BlogPostCardDto[]>;
  findBlogPostBySlug(slug: string): Promise<BlogPostDto | null>;
  listFeaturedTestimonials(options?: { limit?: number }): Promise<TestimonialDto[]>;
  listTestimonialsByIds(ids: string[]): Promise<TestimonialDto[]>;
  listTeamMembersByIds(ids: string[]): Promise<TeamMemberDto[]>;
  listPublishedBlogSlugs(): Promise<Array<{ slug: string; publishedAt?: string }>>;
}

export interface GlobalConfigRepositoryPort {
  getSiteSettings(): Promise<SiteSettingsDto | null>;
  getNavigation(): Promise<NavigationDto | null>;
  getFooter(): Promise<FooterDto | null>;
}

export interface RedirectRepositoryPort {
  findByFromPath(path: string): Promise<RedirectDto | null>;
}

/**
 * Guest wishlist persistence — localStorage adapter in Phase 3.8.
 * Authenticated sync uses AuthRepositoryPort wishlist methods (Phase 3.9).
 * Future: replace guest adapter / merge strategy without changing UI.
 */
export interface WishlistRepositoryPort {
  list(): Promise<WishlistItemDto[]>;
  add(item: WishlistItemDto): Promise<WishlistItemDto[]>;
  removeById(id: string): Promise<WishlistItemDto[]>;
  clear(): Promise<void>;
}

/** Persisted customer inquiry write/read path. */
export interface InquiryRepositoryPort {
  create(input: CreateInquiryRepositoryInput): Promise<InquiryDto>;
  /** Account dashboard — consultations for the authenticated customer email. */
  listByEmail(email: string, options?: { limit?: number }): Promise<InquiryDto[]>;
}

export type CreateInquiryRepositoryInput = CreateInquiryInput & {
  referenceNumber: string;
  status: InquiryStatus;
};

/**
 * Catalog discovery search — Payload-backed in Phase 3.4.
 * Future adapters: Postgres FTS, Meilisearch, Elasticsearch, AI semantic (Phase 5+).
 */
export interface SearchRepositoryPort {
  searchGemstones(query: SearchQuery): Promise<SearchResult>;
  suggest(q: string, limit?: number): Promise<SearchSuggestion[]>;
}

/**
 * @deprecated Phase 3.9B — first-party intelligence uses AnalyticsEventRepositoryPort
 * + EventBusPort in `intelligence.ports.ts`. Third-party pixels may return later.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface AnalyticsPort {}
