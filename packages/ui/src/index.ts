/**
 * @gemstone/ui — the luxury design system.
 *
 * Phase 0 establishes design tokens, the Tailwind preset, and the `cn` helper.
 * Phase 2.1a adds public layout shell components driven by CMS DTOs.
 */
export { cn } from './utils/cn';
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
export { GemstoneGrid } from './catalog/GemstoneGrid';
export type { GemstoneGridProps } from './catalog/GemstoneGrid';
export { CollectionCard } from './catalog/CollectionCard';
export type { CollectionCardProps } from './catalog/CollectionCard';
export { CollectionGrid } from './catalog/CollectionGrid';
export type { CollectionGridProps } from './catalog/CollectionGrid';
export { CollectionDetailView } from './catalog/CollectionDetailView';
export type { CollectionDetailViewProps } from './catalog/CollectionDetailView';
