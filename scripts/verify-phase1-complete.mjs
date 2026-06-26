/**
 * Phase 1 complete runtime verification when an Owner already exists.
 *
 * Bootstrap inspection:
 * - No seed script in the repo. First account is created via `createFirstUserOrAdmin`
 *   (packages/cms/src/access) when the users table is empty.
 * - Payload stores passwords hashed; prior Owner credentials cannot be recovered.
 * - scripts/verify-phase1.mjs used `Owner!Passw0rd123` with a timestamp email during
 *   the original bootstrap — the email is not persisted anywhere retrievable.
 *
 * This wrapper delegates to the Payload CLI script in apps/cms, which:
 * 1. Confirms Owner bootstrap completed (users count >= 1).
 * 2. Creates a temporary admin via overrideAccess (local Payload API).
 * 3. Runs authentication, RBAC, CRUD, media, draft/publish, and version tests via REST.
 * 4. Deletes all temporary records and the temporary admin.
 * 5. Leaves the original Owner account untouched.
 *
 * Usage: node scripts/verify-phase1-complete.mjs
 * Requires: CMS dev server on :3001, DATABASE_URL + PAYLOAD_SECRET in root .env
 *
 * For a pristine database (no users yet), use scripts/verify-phase1.mjs instead.
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cmsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../apps/cms');
const script = './scripts/verify-phase1-complete.ts';

const result = spawnSync('pnpm', ['exec', 'payload', 'run', script], {
  cwd: cmsDir,
  stdio: 'inherit',
  shell: true,
});

process.exit(result.status ?? 1);
