import { mediaAssetDtoSchema, type MediaAssetDto } from '@gemstone/contracts';

import { buildMediaFileUrl } from '../config/cms-base-url';

type PayloadMediaSize = {
  url?: string | null;
  filename?: string | null;
  width?: number | null;
  height?: number | null;
};

type PayloadMediaDoc = {
  id?: string | number;
  alt?: string | null;
  caption?: string | null;
  kind?: string | null;
  mimeType?: string | null;
  filename?: string | null;
  url?: string | null;
  width?: number | null;
  height?: number | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  dominantColor?: string | null;
  sizes?: Record<string, PayloadMediaSize | null> | null;
};

function sizeUrl(doc: PayloadMediaDoc, sizeName: string): string | undefined {
  const size = doc.sizes?.[sizeName];
  if (size?.url) return size.url.startsWith('http') ? size.url : buildMediaFileUrl(size.filename ?? undefined);
  if (size?.filename) return buildMediaFileUrl(size.filename);
  return undefined;
}

function inferKind(doc: PayloadMediaDoc): MediaAssetDto['kind'] {
  if (doc.kind === 'video' || doc.mimeType?.startsWith('video/')) return 'video';
  if (doc.kind === 'document' || doc.mimeType === 'application/pdf') return 'document';
  return 'image';
}

/** Maps a Payload media document to a clean MediaAssetDto. Payload fields never leave the adapter. */
export function mapMediaAsset(raw: unknown): MediaAssetDto | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const doc = raw as PayloadMediaDoc;
  const id = doc.id != null ? String(doc.id) : undefined;
  if (!id) return undefined;

  const width = doc.imageWidth ?? doc.width ?? undefined;
  const height = doc.imageHeight ?? doc.height ?? undefined;
  const original =
    (doc.url?.startsWith('http') ? doc.url : buildMediaFileUrl(doc.filename ?? undefined)) ??
    buildMediaFileUrl(doc.filename ?? undefined);

  if (!original) return undefined;

  const dto: MediaAssetDto = {
    id,
    alt: doc.alt ?? '',
    caption: doc.caption ?? undefined,
    kind: inferKind(doc),
    width: width ?? undefined,
    height: height ?? undefined,
    aspectRatio: width && height ? width / height : undefined,
    dominantColor: doc.dominantColor ?? undefined,
    urls: {
      original,
      thumbnail: sizeUrl(doc, 'thumbnail'),
      small: sizeUrl(doc, 'thumbnail'),
      medium: sizeUrl(doc, 'card'),
      large: sizeUrl(doc, 'hero'),
      webp: undefined,
      avif: undefined,
    },
  };

  return mediaAssetDtoSchema.parse(dto);
}
