/**
 * One-time dev utility: list Owner account(s) and optionally reset password.
 *
 *   pnpm exec payload run ./scripts/reset-owner-password.ts
 *   pnpm exec payload run ./scripts/reset-owner-password.ts -- --list
 *   RESET_OWNER_PASSWORD='YourTempPass123' pnpm exec payload run ./scripts/reset-owner-password.ts
 *
 * See also: ../../scripts/reset-owner-password.mjs (root wrapper).
 *
 * Does not modify application code — uses Payload local API with overrideAccess only.
 */

import { getPayload } from 'payload';

import config from '@payload-config';

const listOnly = process.argv.includes('--list');
const newPassword = process.env.RESET_OWNER_PASSWORD ?? 'admin123';

async function main() {
  const payload = await getPayload({ config });

  const owners = await payload.find({
    collection: 'users',
    where: { role: { equals: 'owner' } },
    limit: 10,
    overrideAccess: true,
  });

  if (owners.totalDocs === 0) {
    console.error('No Owner account found (role=owner).');
    process.exit(1);
  }

  console.log(`Found ${owners.totalDocs} Owner account(s):`);
  for (const doc of owners.docs) {
    console.log(`  - id=${doc.id}  email=${doc.email}  name=${doc.name ?? '(none)'}`);
  }

  if (listOnly) {
    console.log('\n(list-only — password unchanged)');
    process.exit(0);
  }

  const target = owners.docs[0];
  if (!target) {
    console.error('No Owner account found (role=owner).');
    process.exit(1);
  }
  if (owners.totalDocs > 1) {
    console.warn('\nMultiple owners found; resetting password for the first match only.');
  }

  await payload.update({
    collection: 'users',
    id: target.id,
    data: { password: newPassword },
    overrideAccess: true,
  });

  console.log(`\nPassword reset for ${target.email}`);
  console.log('Temporary password:', newPassword);
  console.log('Log in at http://localhost:3001/admin and change this password immediately.');
}

try {
  await main();
} catch (err) {
  console.error('RESET_OWNER_PASSWORD_FAILED:', err instanceof Error ? err.message : err);
  process.exit(1);
}
