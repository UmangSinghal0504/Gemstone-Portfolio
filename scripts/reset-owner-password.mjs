/**
 * One-time dev utility: list Owner email(s) and reset Owner password via Payload local API.
 *
 * Bootstrap context (no seed script in repo):
 * - First Owner is created when the users table is empty (createFirstUserOrAdmin).
 * - scripts/verify-phase1.mjs creates owner+{timestamp}@example.com / Owner!Passw0rd123
 * - Manual creation via http://localhost:3001/admin is also common.
 * - Payload stores passwords hashed; the original password cannot be recovered.
 *
 * Usage (from repo root, requires DATABASE_URL + PAYLOAD_SECRET in .env):
 *   node scripts/reset-owner-password.mjs --list     # show Owner email only
 *   node scripts/reset-owner-password.mjs            # reset to admin123
 *   RESET_OWNER_PASSWORD='YourTempPass123' node scripts/reset-owner-password.mjs
 *
 * DEV ONLY — never run against production without explicit intent.
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cmsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../apps/cms');
const script = './scripts/reset-owner-password.ts';
const extraArgs = process.argv.slice(2);

const result = spawnSync('pnpm', ['exec', 'payload', 'run', script, '--', ...extraArgs], {
  cwd: cmsDir,
  stdio: 'inherit',
  shell: true,
  env: process.env,
});

process.exit(result.status ?? 1);
