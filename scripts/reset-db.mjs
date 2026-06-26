/**
 * DEV ONLY: drops and recreates the `public` schema of the database in
 * DATABASE_URL. Payload re-pushes the full schema on next CMS dev startup.
 *
 * Usage: node scripts/reset-db.mjs   (never run against production)
 */
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

function loadPg() {
  try {
    return require('pg');
  } catch {
    const pinned = path.resolve('node_modules/.pnpm/pg@8.20.0/node_modules/pg');
    return require(pinned);
  }
}

const { Client } = loadPg();

const client = new Client({ connectionString });
try {
  await client.connect();
  await client.query('DROP SCHEMA IF EXISTS public CASCADE;');
  await client.query('CREATE SCHEMA public;');
  console.log('DB_RESET_OK');
} catch (err) {
  console.error('DB_RESET_FAIL', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
