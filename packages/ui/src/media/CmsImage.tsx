import type { ReactElement } from 'react';

import type { MediaAssetDto } from '@gemstone/contracts';

export interface CmsImageProps {
  asset: MediaAssetDto;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

/**
 * Responsive CMS image from MediaAssetDto.
 * Uses native img to keep @gemstone/ui free of Next.js; apps/web may wrap with next/image later.
 */
export function CmsImage({ asset, className, priority, sizes }: CmsImageProps): ReactElement {
  const src = asset.urls.large ?? asset.urls.medium ?? asset.urls.original;

  return (
    <img
      src={src}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      sizes={sizes}
    />
  );
}
