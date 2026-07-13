import type { ReactElement } from 'react';

import type { MediaAssetDto } from '@gemstone/contracts';

export interface CmsImageProps {
  asset: MediaAssetDto;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

function buildSrcSet(asset: MediaAssetDto): string | undefined {
  const candidates: Array<[string | undefined, number]> = [
    [asset.urls.thumbnail, 400],
    [asset.urls.small, 640],
    [asset.urls.medium, 960],
    [asset.urls.large, 1280],
    [asset.urls.original, 1920],
  ];

  const parts = candidates
    .filter(([url]) => Boolean(url))
    .map(([url, width]) => `${url} ${width}w`);

  return parts.length > 0 ? parts.join(', ') : undefined;
}

function pickFallbackSrc(asset: MediaAssetDto): string {
  return asset.urls.large ?? asset.urls.medium ?? asset.urls.small ?? asset.urls.original;
}

/**
 * Responsive CMS image from MediaAssetDto.
 * Uses native img with srcset to keep @gemstone/ui free of Next.js.
 */
export function CmsImage({
  asset,
  className,
  priority,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw',
}: CmsImageProps): ReactElement {
  const src = pickFallbackSrc(asset);
  const srcSet = buildSrcSet(asset);
  const alt = asset.alt?.trim() || '';

  return (
    <img
      src={src}
      srcSet={srcSet}
      alt={alt}
      width={asset.width}
      height={asset.height}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      // fetchPriority is widely supported; cast keeps older JSX typings happy.
      {...(priority ? ({ fetchPriority: 'high' } as { fetchPriority: 'high' }) : {})}
      sizes={srcSet ? sizes : undefined}
    />
  );
}
