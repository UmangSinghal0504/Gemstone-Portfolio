import path from 'node:path';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { config as loadEnv } from 'dotenv';

/**
 * Payload configuration for the adapter Local API transport (ADR-0007).
 * Mirrors apps/cms/src/payload.config.ts — shared schema, adapter-private host wiring.
 * Heavy dependencies are loaded dynamically so health-only paths avoid Payload at build time.
 */

const dirname = path.dirname(fileURLToPath(import.meta.url));
const nodeRequire = createRequire(import.meta.url);
const rootEnv = path.resolve(dirname, '../../../../../.env');

if (existsSync(rootEnv)) {
  loadEnv({ path: rootEnv, override: true });
}

const s3Configured = Boolean(
  process.env.S3_BUCKET && process.env.S3_ENDPOINT && process.env.S3_ACCESS_KEY_ID,
);

export async function createPayloadConfig() {
  const [{ buildConfig }, { postgresAdapter }, { lexicalEditor }, { s3Storage }, { collections, globals }] =
    await Promise.all([
      import('payload'),
      import('@payloadcms/db-postgres'),
      import('@payloadcms/richtext-lexical'),
      import('@payloadcms/storage-s3'),
      import('@gemstone/cms/schema'),
    ]);

  const sharp = nodeRequire('sharp') as { default?: typeof import('sharp') } & typeof import('sharp');

  return buildConfig({
    admin: {
      user: 'users',
      importMap: { baseDir: path.resolve(dirname, '../../../../../apps/cms/src') },
      meta: { titleSuffix: ' · Gemstone CMS' },
    },
    collections,
    globals,
    editor: lexicalEditor(),
    secret: process.env.PAYLOAD_SECRET || '',
    db: postgresAdapter({
      pool: { connectionString: process.env.DATABASE_URL },
    }),
    sharp: sharp.default ?? sharp,
    typescript: {
      outputFile: path.resolve(dirname, '../../../../../apps/cms/src/payload-types.ts'),
    },
    plugins: s3Configured
      ? [
          s3Storage({
            collections: { media: true },
            bucket: process.env.S3_BUCKET as string,
            config: {
              endpoint: process.env.S3_ENDPOINT,
              region: process.env.S3_REGION || 'auto',
              credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
              },
              forcePathStyle: true,
            },
          }),
        ]
      : [],
  });
}
