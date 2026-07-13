/**
 * Safely remove Next.js / Turborepo local caches.
 *
 * Removes ONLY:
 *   - apps/web/.next
 *   - apps/cms/.next
 *   - .turbo (repo root)
 *
 * Never touches media, database files, .env, or source.
 *
 * Usage:
 *   node scripts/clean-dev-cache.mjs web
 *   node scripts/clean-dev-cache.mjs cms
 *   node scripts/clean-dev-cache.mjs all
 */
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = (process.argv[2] ?? 'all').toLowerCase();

const PATHS = {
  web: [path.join(root, 'apps', 'web', '.next')],
  cms: [path.join(root, 'apps', 'cms', '.next')],
  turbo: [path.join(root, '.turbo')],
};

function removeDir(dir) {
  if (!existsSync(dir)) {
    console.log(`skip (missing): ${path.relative(root, dir)}`);
    return;
  }
  rmSync(dir, { recursive: true, force: true });
  console.log(`removed: ${path.relative(root, dir)}`);
}

const selected = [];
if (target === 'web') {
  selected.push(...PATHS.web);
} else if (target === 'cms') {
  selected.push(...PATHS.cms);
} else if (target === 'all') {
  selected.push(...PATHS.web, ...PATHS.cms, ...PATHS.turbo);
} else {
  console.error(`Unknown target "${target}". Use: web | cms | all`);
  process.exit(1);
}

console.log(`Cleaning local caches (${target})…`);
console.log('Note: stop running Next.js / turbo processes first, or .next may regenerate incompletely.');
for (const dir of selected) {
  removeDir(dir);
}
console.log('Done. Media and database files were not touched.');
