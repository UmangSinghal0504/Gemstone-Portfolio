import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { config as loadEnv } from 'dotenv';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import sharp from 'sharp';

import { collections as schemaCollections, globals } from '@gemstone/cms/schema';
import { mediaMetadataBeforeChange } from '@gemstone/cms/hooks/media-metadata';

const collections = schemaCollections.map((collection) =>
  collection.slug === 'media'
    ? {
        ...collection,
        hooks: {
          ...collection.hooks,
          beforeChange: [
            mediaMetadataBeforeChange,
            ...(collection.hooks?.beforeChange ?? []),
          ],
        },
      }
    : collection,
);

/**
 * Payload configuration (composition for the CMS host — ADR-0006).
 *
 * The PORTABLE schema (collections, globals, fields, access, hooks) lives in
 * `@gemstone/cms` so it is decoupled from this Next.js host. This file only
 * wires infrastructure choices: PostgreSQL, the editor, media storage, sharp.
 * Swapping the CMS later means replacing this app + the adapter — not the schema
 * consumers (PROJECT_RULES.md §2, §5).
 */

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Next.js only auto-loads env files from the app directory. This is a monorepo
// with a single shared `.env` at the workspace root, so load it explicitly.
// On hosting platforms (e.g. Vercel) there is no .env file and the dashboard
// env vars are used instead.
const rootEnv = path.resolve(dirname, '../../../.env');
if (existsSync(rootEnv)) {
  loadEnv({ path: rootEnv, override: true });
}

const s3Configured = Boolean(
  process.env.S3_BUCKET && process.env.S3_ENDPOINT && process.env.S3_ACCESS_KEY_ID,
);

export default buildConfig({
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      logout: {
        Button: '/components/admin/LogoutButton#LogoutButton',
      },
      afterNavLinks: ['/components/admin/AnalyticsNavLink#AnalyticsNavLink'],
      views: {
        analytics: {
          Component: '/components/admin/AnalyticsDashboardView#AnalyticsDashboardView',
          path: '/analytics',
          exact: true,
          meta: {
            title: 'Analytics',
            description: 'Business intelligence dashboard',
          },
        },
      },
    },
    meta: {
      titleSuffix: ' · Gemstone CMS',
    },
  },
  collections,
  globals,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
  }),
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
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
