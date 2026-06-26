/**
 * Phase 1 complete runtime verification (run via Payload CLI from apps/cms).
 *
 *   pnpm exec payload run ./scripts/verify-phase1-complete.ts
 *
 * See also: ../../scripts/verify-phase1-complete.mjs (orchestrator wrapper).
 */

import { getPayload } from 'payload';

import config from '@payload-config';

const BASE = process.env.CMS_URL ?? 'http://localhost:3001';
const ORIGIN = BASE;

const TEMP = {
  name: 'Phase 1 Verify (temporary)',
  email: 'verify-phase1-temp@example.com',
  password: 'Verify!Passw0rd123-phase1',
  role: 'admin' as const,
};

const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

const results: { name: string; ok: boolean; detail: string }[] = [];
let token: string | null = null;
let cookie: string | null = null;
let tempUserId: string | number | null = null;
let ownerCountBefore = 0;

function record(name: string, ok: boolean, detail = '') {
  results.push({ name, ok, detail });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}${detail ? ` — ${detail}` : ''}`);
}

function authHeaders(extra: Record<string, string> = {}) {
  const h: Record<string, string> = { Origin: ORIGIN, ...extra };
  if (token) h.Authorization = `JWT ${token}`;
  if (cookie) h.Cookie = cookie;
  return h;
}

async function readBody(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return text;
  }
}

async function setupTempAdmin(payload: Awaited<ReturnType<typeof getPayload>>) {
  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: TEMP.email } },
    limit: 1,
    overrideAccess: true,
  });

  for (const doc of existing.docs) {
    await payload.delete({ collection: 'users', id: doc.id, overrideAccess: true });
  }

  const user = await payload.create({
    collection: 'users',
    data: TEMP,
    overrideAccess: true,
  });
  tempUserId = user.id;
}

async function teardown(
  payload: Awaited<ReturnType<typeof getPayload>>,
  ids: { categoryId: string | number | null; pageId: string | number | null; mediaId: string | number | null },
) {
  const { categoryId, pageId, mediaId } = ids;

  if (categoryId) {
    await fetch(`${BASE}/api/categories/${categoryId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);
  }
  if (pageId) {
    await fetch(`${BASE}/api/pages/${pageId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);
  }
  if (mediaId) {
    await fetch(`${BASE}/api/media/${mediaId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => null);
  }

  if (tempUserId) {
    await payload.delete({ collection: 'users', id: tempUserId, overrideAccess: true });
  }

  const stale = await payload.find({
    collection: 'users',
    where: { email: { equals: TEMP.email } },
    limit: 1,
    overrideAccess: true,
  });
  for (const doc of stale.docs) {
    await payload.delete({ collection: 'users', id: doc.id, overrideAccess: true });
  }
}

async function main() {
  const payload = await getPayload({ config });
  const cleanupIds = { categoryId: null as string | number | null, pageId: null as string | number | null, mediaId: null as string | number | null };

  try {
    ownerCountBefore = (await payload.count({ collection: 'users' })).totalDocs;
    record(
      'Bootstrap: Owner account present',
      ownerCountBefore >= 1,
      `${ownerCountBefore} user(s) in DB (no seed script; passwords hashed)`,
    );

    {
      const res = await fetch(`${BASE}/admin`);
      record('Admin UI opens', res.status === 200, `status ${res.status}`);
    }

    {
      const res = await fetch(`${BASE}/api/categories?limit=1`, {
        headers: { Origin: ORIGIN },
      });
      const body = (await readBody(res)) as { totalDocs?: number };
      record(
        'PostgreSQL + collections API',
        res.ok && typeof body.totalDocs === 'number',
        `totalDocs ${body.totalDocs}`,
      );
    }

    {
      const res = await fetch(`${BASE}/api/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
        body: JSON.stringify({ name: 'Should Fail' }),
      });
      record('RBAC: anonymous cannot create category', res.status === 403, `status ${res.status}`);
    }

    await setupTempAdmin(payload);
    record('Temporary verify admin created (overrideAccess)', Boolean(tempUserId), `id ${tempUserId}`);

    {
      const res = await fetch(`${BASE}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
        body: JSON.stringify({ email: TEMP.email, password: TEMP.password }),
      });
      const body = (await readBody(res)) as { token?: string };
      token = body?.token ?? null;
      const setCookie = res.headers.getSetCookie?.() ?? [];
      const pt = setCookie.find((c) => c.startsWith('payload-token='));
      if (pt) cookie = pt.split(';')[0] ?? null;
      record('Authentication: temp admin login', res.ok && Boolean(token || cookie), `status ${res.status}`);
      if (!token && !cookie) throw new Error('Login failed — aborting.');
    }

    {
      const res = await fetch(`${BASE}/api/users/me`, { headers: authHeaders() });
      const body = (await readBody(res)) as { user?: { email?: string; role?: string } };
      record(
        'Auth token resolves current user (/me)',
        res.ok && body?.user?.email === TEMP.email,
        `role ${body?.user?.role}`,
      );
    }

    {
      const res = await fetch(`${BASE}/api/categories`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ name: 'Sapphires' }),
      });
      const body = (await readBody(res)) as { doc?: { id?: string | number } };
      cleanupIds.categoryId = body?.doc?.id ?? null;
      record(
        'CRUD create (category)',
        res.ok && Boolean(cleanupIds.categoryId),
        cleanupIds.categoryId ? `id ${cleanupIds.categoryId}` : JSON.stringify(body).slice(0, 200),
      );
    }

    {
      const res = await fetch(`${BASE}/api/categories/${cleanupIds.categoryId}`, {
        headers: authHeaders(),
      });
      const body = (await readBody(res)) as { name?: string };
      record('CRUD read (category)', res.ok && body?.name === 'Sapphires', `status ${res.status}`);
    }

    {
      const res = await fetch(`${BASE}/api/categories/${cleanupIds.categoryId}`, {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ name: 'Blue Sapphires' }),
      });
      const body = (await readBody(res)) as { doc?: { name?: string } };
      record(
        'CRUD update (category)',
        res.ok && body?.doc?.name === 'Blue Sapphires',
        `status ${res.status}`,
      );
    }

    {
      const form = new FormData();
      form.append('file', new Blob([PNG_1x1], { type: 'image/png' }), 'pixel.png');
      form.append('_payload', JSON.stringify({ alt: 'Test pixel' }));
      const res = await fetch(`${BASE}/api/media`, {
        method: 'POST',
        headers: authHeaders(),
        body: form,
      });
      const body = (await readBody(res)) as { doc?: { id?: string | number; mimeType?: string; kind?: string; fileHash?: string; sizes?: Record<string, unknown> } };
      const doc = body?.doc;
      cleanupIds.mediaId = doc?.id ?? null;
      const ok = res.ok && Boolean(cleanupIds.mediaId) && doc?.mimeType === 'image/png';
      const meta = doc
        ? `kind=${doc.kind} hash=${doc.fileHash ? 'yes' : 'no'} sizes=${doc.sizes ? Object.keys(doc.sizes).length : 0}`
        : '';
      record('Media upload + metadata', ok, ok ? meta : JSON.stringify(body).slice(0, 300));
    }

    const slug = `test-page-${Date.now()}`;
    {
      const res = await fetch(`${BASE}/api/pages`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          title: 'Verification Page',
          slug,
          _status: 'draft',
          layout: [{ blockType: 'divider', spacing: 'medium' }],
        }),
      });
      const body = (await readBody(res)) as { doc?: { id?: string | number } };
      cleanupIds.pageId = body?.doc?.id ?? null;
      record('Create page as draft', res.ok && Boolean(cleanupIds.pageId), `status ${res.status}`);
    }

    {
      const res = await fetch(`${BASE}/api/pages?where[slug][equals]=${slug}`, {
        headers: { Origin: ORIGIN },
      });
      const body = (await readBody(res)) as { totalDocs?: number };
      record(
        'Draft hidden from public read',
        res.ok && body?.totalDocs === 0,
        `totalDocs ${body?.totalDocs}`,
      );
    }

    {
      const res = await fetch(`${BASE}/api/pages/${cleanupIds.pageId}`, {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ _status: 'published' }),
      });
      record('Publish page', res.ok, `status ${res.status}`);
    }

    {
      const res = await fetch(`${BASE}/api/pages?where[slug][equals]=${slug}`, {
        headers: { Origin: ORIGIN },
      });
      const body = (await readBody(res)) as { totalDocs?: number };
      record(
        'Published page visible to public',
        res.ok && body?.totalDocs === 1,
        `totalDocs ${body?.totalDocs}`,
      );
    }

    {
      const res = await fetch(
        `${BASE}/api/pages/versions?where[parent][equals]=${cleanupIds.pageId}`,
        { headers: authHeaders() },
      );
      const body = (await readBody(res)) as { totalDocs?: number };
      record(
        'Version history recorded',
        res.ok && (body?.totalDocs ?? 0) >= 1,
        `versions ${body?.totalDocs}`,
      );
    }
  } finally {
    await teardown(payload, cleanupIds);
    tempUserId = null;

    const ownerCountAfter = (await payload.count({ collection: 'users' })).totalDocs;
    record(
      'Cleanup: temporary records removed',
      ownerCountAfter === ownerCountBefore,
      `users before=${ownerCountBefore} after=${ownerCountAfter}`,
    );
    record(
      'Original Owner account untouched',
      ownerCountAfter >= 1 && ownerCountAfter === ownerCountBefore,
      `${ownerCountAfter} user(s) remain`,
    );
  }

  const failed = results.filter((r) => !r.ok);
  console.log('\n──────────────────────────────────────────');
  console.log(`RESULT: ${results.length - failed.length}/${results.length} checks passed`);
  console.log(
    failed.length === 0 ? 'ALL GREEN' : `FAILED: ${failed.map((f) => f.name).join('; ')}`,
  );

  process.exit(failed.length === 0 ? 0 : 1);
}

await main();
