/**
 * @gemstone/ui — the luxury design system.
 *
 * Phase 0 establishes design tokens, the Tailwind preset, and the `cn` helper.
 * Phase 2.1a adds public layout shell components driven by CMS DTOs.
 */
export { cn } from './utils/cn';
export { Button, ButtonLink, buttonClassName } from './primitives/Button';
export type {
  ButtonProps,
  ButtonLinkProps,
  ButtonVariant,
  ButtonSize,
} from './primitives/Button';
export { Container } from './layout/Container';
export type { ContainerProps } from './layout/Container';
export { SiteHeader } from './layout/SiteHeader';
export type { SiteHeaderProps } from './layout/SiteHeader';
export { SiteFooter } from './layout/SiteFooter';
export type { SiteFooterProps } from './layout/SiteFooter';
export { CmsImage } from './media/CmsImage';
export type { CmsImageProps } from './media/CmsImage';
export { BlockRenderer } from './blocks/BlockRenderer';
export { PageRenderer } from './blocks/PageRenderer';
export type { PageRendererProps } from './blocks/PageRenderer';
export { GemstoneCard, GemstoneDetail } from './catalog/GemstoneCard';
export type { GemstoneCardProps, GemstoneDetailProps } from './catalog/GemstoneCard';
export { GemstoneDetailPage } from './catalog/GemstoneDetailPage';
export type { GemstoneDetailPageProps } from './catalog/GemstoneDetailPage';
export { GemstoneMediaGallery } from './catalog/GemstoneMediaGallery';
export type { GemstoneMediaGalleryProps } from './catalog/GemstoneMediaGallery';
export { GemstoneGrid } from './catalog/GemstoneGrid';
export type { GemstoneGridProps } from './catalog/GemstoneGrid';
export { CollectionCard } from './catalog/CollectionCard';
export type { CollectionCardProps } from './catalog/CollectionCard';
export { CollectionGrid } from './catalog/CollectionGrid';
export type { CollectionGridProps } from './catalog/CollectionGrid';
export { CollectionDetailView } from './catalog/CollectionDetailView';
export type { CollectionDetailViewProps } from './catalog/CollectionDetailView';
export { BlogPostCard, BlogPostDetail } from './editorial/BlogPostCard';
export type { BlogPostCardProps, BlogPostDetailProps } from './editorial/BlogPostCard';
export { BlogPostGrid } from './editorial/BlogPostGrid';
export type { BlogPostGridProps } from './editorial/BlogPostGrid';
export { TestimonialsBlock, TeamGridBlock } from './blocks/EditorialBlocks';
export type { TestimonialsBlockProps, TeamGridBlockProps } from './blocks/EditorialBlocks';
export { InquiryForm } from './inquiry/InquiryForm';
export type { InquiryFormProps } from './inquiry/InquiryForm';
export type {
  AboutPageContent,
  AboutPageContentProps,
  CtaButton,
  ContactPageContent,
  ContactPageContentProps,
  HeroContent,
  HomePageContent,
  HomePageViewProps,
  SectionHeader,
} from './content/types';
export { HomeHero } from './homepage/HomeHero';
export type { HomeHeroProps } from './homepage/HomeHero';
export { HomePageView } from './homepage/HomePageView';
export { TrustStrip } from './homepage/TrustStrip';
export type { TrustStripProps } from './homepage/TrustStrip';
export { HeritageSection } from './homepage/HeritageSection';
export type { HeritageSectionProps } from './homepage/HeritageSection';
export { WhyChooseUs } from './homepage/WhyChooseUs';
export type { WhyChooseUsProps } from './homepage/WhyChooseUs';
export { FeaturedCollections } from './homepage/FeaturedCollections';
export type { FeaturedCollectionsProps } from './homepage/FeaturedCollections';
export { FeaturedGemstones } from './homepage/FeaturedGemstones';
export type { FeaturedGemstonesProps } from './homepage/FeaturedGemstones';
export { JournalPreview } from './homepage/JournalPreview';
export type { JournalPreviewProps } from './homepage/JournalPreview';
export { HomepageTestimonials } from './homepage/HomepageTestimonials';
export type { HomepageTestimonialsProps } from './homepage/HomepageTestimonials';
export { HomepageFinalCta } from './homepage/HomepageFinalCta';
export type { HomepageFinalCtaProps } from './homepage/HomepageFinalCta';
export { AboutPage } from './about/AboutPage';
export { ContactPage } from './contact/ContactPage';
export type { ContactPageProps } from './contact/ContactPage';
export { SearchPageView } from './search/SearchPageView';
export type { SearchPageViewProps } from './search/SearchPageView';
export { SearchHero } from './search/SearchHero';
export type { SearchHeroProps } from './search/SearchHero';
export { SearchBar } from './search/SearchBar';
export type { SearchBarProps } from './search/SearchBar';
export { SearchQuickFilters } from './search/SearchQuickFilters';
export type { SearchQuickFiltersProps } from './search/SearchQuickFilters';
export { SearchFilters } from './search/SearchFilters';
export type { SearchFiltersProps } from './search/SearchFilters';
export { SearchFilterDrawer } from './search/SearchFilterDrawer';
export type { SearchFilterDrawerProps } from './search/SearchFilterDrawer';
export { SearchSortSelect } from './search/SearchSort';
export type { SearchSortProps } from './search/SearchSort';
export { SearchResultsGrid } from './search/SearchResultsGrid';
export type { SearchResultsGridProps } from './search/SearchResultsGrid';
export { SearchEmptyState } from './search/SearchEmptyState';
export type { SearchEmptyStateProps } from './search/SearchEmptyState';
export { SearchPagination } from './search/SearchPagination';
export type { SearchPaginationProps } from './search/SearchPagination';
export { SearchCta } from './search/SearchCta';
export type { SearchCtaProps } from './search/SearchCta';
export {
  SEARCH_PATH,
  SEARCH_SORT_OPTIONS,
  buildSearchHref,
  countActiveSearchFilters,
  hasActiveSearchFilters,
  parseSearchQuery,
  patchSearchQuery,
} from './search/search-url';
export { ComparisonProvider, useComparison, useComparisonOptional } from './compare/ComparisonContext';
export { CompareToggle } from './compare/CompareToggle';
export type { CompareToggleProps } from './compare/CompareToggle';
export { StickyComparisonBar } from './compare/StickyComparisonBar';
export { ComparisonToastHost } from './compare/ComparisonToast';
export { ComparePageView } from './compare/ComparePageView';
export type { ComparePageViewProps } from './compare/ComparePageView';
export { ComparePageClient } from './compare/ComparePageClient';
export type { ComparePageClientProps } from './compare/ComparePageClient';
export { GemstoneDetailCompareActions } from './compare/GemstoneDetailCompareActions';
export type { GemstoneDetailCompareActionsProps } from './compare/GemstoneDetailCompareActions';
export {
  COMPARE_MAX,
  COMPARE_PATH,
  COMPARE_STORAGE_KEY,
  buildCompareHref,
  parseCompareSlugs,
} from './compare/compare-state';
export type { ComparisonItem } from './compare/compare-state';
export { WishlistProvider, useWishlist, useWishlistOptional } from './wishlist/WishlistContext';
export type { WishlistApi, WishlistProviderProps } from './wishlist/WishlistContext';
export { WishlistToggle, WishlistButton } from './wishlist/WishlistToggle';
export type { WishlistToggleProps } from './wishlist/WishlistToggle';
export { WishlistBadge } from './wishlist/WishlistBadge';
export type { WishlistBadgeProps } from './wishlist/WishlistBadge';
export { WishlistToastHost } from './wishlist/WishlistToast';
export { WishlistPageView } from './wishlist/WishlistPageView';
export type { WishlistPageViewProps } from './wishlist/WishlistPageView';
export { WishlistHero } from './wishlist/WishlistHero';
export type { WishlistHeroProps } from './wishlist/WishlistHero';
export { WishlistGrid } from './wishlist/WishlistGrid';
export type { WishlistGridProps } from './wishlist/WishlistGrid';
export { WishlistEmptyState } from './wishlist/WishlistEmptyState';
export type { WishlistEmptyStateProps } from './wishlist/WishlistEmptyState';
export { WishlistActions } from './wishlist/WishlistActions';
export type { WishlistActionsProps } from './wishlist/WishlistActions';
export {
  WISHLIST_PATH,
  WISHLIST_STORAGE_KEY,
  createLocalStorageWishlistRepository,
  readWishlistStorage,
  writeWishlistStorage,
} from './wishlist/wishlist-state';
export type { LocalStorageWishlistRepository, WishlistToast } from './wishlist/wishlist-state';
export { ConsultationPageView } from './consultation/ConsultationPageView';
export type { ConsultationPageViewProps } from './consultation/ConsultationPageView';
export { ConsultationForm } from './consultation/ConsultationForm';
export type { ConsultationFormProps } from './consultation/ConsultationForm';
export { ConsultationSuccessView } from './consultation/ConsultationSuccessView';
export type { ConsultationSuccessViewProps } from './consultation/ConsultationSuccessView';
export { ConsultationHero } from './consultation/ConsultationHero';
export { ConsultationFaq } from './consultation/ConsultationFaq';
export { ConsultationClosingCta } from './consultation/ConsultationClosingCta';
export { ConsultationFeatureSection } from './consultation/ConsultationFeatureSection';
export {
  DEFAULT_CONSULTATION_CONTENT,
} from './consultation/consultation-content';
export type {
  ConsultationContext,
  ConsultationFaqItem,
  ConsultationFormDefaults,
  ConsultationPageContent,
} from './consultation/consultation-content';
export { buildWhatsAppConsultationLink } from './consultation/whatsapp';
export type { WhatsAppConsultationContext } from './consultation/whatsapp';
export { AuthSessionProvider, useAuthSession, useAuthSessionOptional } from './auth/AuthSessionProvider';
export { AccountBadge } from './auth/AccountBadge';
export { LoginPageView } from './auth/LoginPageView';
export type { LoginPageViewProps } from './auth/LoginPageView';
export { RegisterPageView } from './auth/RegisterPageView';
export { ForgotPasswordPageView, ResetPasswordPageView } from './auth/PasswordPages';
export {
  AccountDashboardView,
  AccountProfileView,
  AccountWishlistView,
  AccountConsultationsView,
  AccountSettingsView,
} from './account/AccountPages';
