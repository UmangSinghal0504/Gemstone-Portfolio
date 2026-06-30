import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

import type { CollectionBeforeChangeHook } from 'payload';

const require = createRequire(import.meta.url);

/**
 * Enrich uploaded media with portable metadata:
 *  - `fileHash`     : sha256 of the bytes (dedupe / integrity)
 *  - `kind`         : image | video | document (derived from mime type)
 *  - `imageWidth/Height`, `dominantColor` : for images, via sharp
 *
 * All enrichment is best-effort and never blocks an upload.
 */
export const mediaMetadataBeforeChange: CollectionBeforeChangeHook = async ({ req, data }) => {
  const file = req.file;
  if (!file?.data) return data;

  try {
    data.fileHash = createHash('sha256').update(file.data).digest('hex');
  } catch {
    /* hashing is non-fatal */
  }

  const mime = file.mimetype ?? '';
  data.kind = mime.startsWith('image/')
    ? 'image'
    : mime.startsWith('video/')
      ? 'video'
      : 'document';

  if (data.kind === 'image') {
    const sharp = require('sharp') as typeof import('sharp');
    try {
      const meta = await sharp(file.data).metadata();
      if (meta.width) data.imageWidth = meta.width;
      if (meta.height) data.imageHeight = meta.height;
    } catch {
      /* dimensions are non-fatal */
    }
    try {
      const { dominant } = await sharp(file.data).stats();
      const toHex = (n: number) => n.toString(16).padStart(2, '0');
      data.dominantColor = `#${toHex(dominant.r)}${toHex(dominant.g)}${toHex(dominant.b)}`;
    } catch {
      /* dominant colour is non-fatal */
    }
  }

  return data;
};
