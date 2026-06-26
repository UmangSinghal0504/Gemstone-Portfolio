/**
 * Phase 1 live runtime verification against the running CMS (apps/cms) on :3001.
 *
 * Exercises the Payload REST API to prove the database, auth, RBAC, CRUD, media
 * pipeline, draft/publish workflow, and version history all work end-to-end.
 *
 * Usage: node scripts/verify-phase1.mjs   (CMS dev server must be running)
 *
 * IMPORTANT: This script creates the *first* Owner account (bootstrap). It only
 * works when the users table is empty. If an Owner already exists, use:
 *   node scripts/verify-phase1-complete.mjs
 * which creates a temporary admin via overrideAccess, runs the same checks, and
 * cleans up without touching the original Owner.
 */

const BASE = process.env.CMS_URL ?? 'http://localhost:3001';
const ORIGIN = BASE;

const OWNER = {
  name: 'Platform Owner',
  email: `owner+${Date.now()}@example.com`,
  password: 'Owner!Passw0rd123',
  role: 'owner',
};

let token = null;
let cookie = null;
const results = [];

function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  const tag = ok ? 'PASS' : 'FAIL';
  console.log(`[${tag}] ${name}${detail ? ` — ${detail}` : ''}`);
}

function authHeaders(extra = {}) {
  const h = { Origin: ORIGIN, ...extra };
  if (token) h['Authorization'] = `JWT ${token}`;
  if (cookie) h['Cookie'] = cookie;
  return h;
}

async function readBody(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// 1x1 transparent PNG.
const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

async function main() {
  // 1) RBAC: unauthenticated create must be denied.
  {
    const res = await fetch(`${BASE}/api/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
      body: JSON.stringify({ title: 'Should Fail' }),
    });
    record('RBAC: anonymous cannot create category', res.status === 403, `status ${res.status}`);
  }

  // 2) Create first Owner (bootstrap; access bypassed for first user).
  {
    const res = await fetch(`${BASE}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
      body: JSON.stringify(OWNER),
    });
    const body = await readBody(res);
    const ok = res.ok && body?.doc?.role === 'owner';
    record('Create first Owner account', ok, ok ? `id ${body.doc.id}` : JSON.stringify(body));
    if (!ok) throw new Error('Owner creation failed — aborting.');
  }

  // 3) Authentication: login as Owner.
  {
    const res = await fetch(`${BASE}/api/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
      body: JSON.stringify({ email: OWNER.email, password: OWNER.password }),
    });
    const body = await readBody(res);
    token = body?.token ?? null;
    const setCookie = res.headers.getSetCookie?.() ?? [];
    const pt = setCookie.find((c) => c.startsWith('payload-token='));
    if (pt) cookie = pt.split(';')[0];
    record('Authentication: Owner login', res.ok && Boolean(token), `status ${res.status}`);
    if (!token && !cookie) throw new Error('Login failed — aborting.');
  }

  // 4) Authenticated identity check (/me).
  {
    const res = await fetch(`${BASE}/api/users/me`, { headers: authHeaders() });
    const body = await readBody(res);
    record(
      'Auth token resolves current user (/me)',
      res.ok && body?.user?.email === OWNER.email,
      `role ${body?.user?.role}`,
    );
  }

  // 5) CRUD on a collection (categories).
  let categoryId = null;
  {
    const res = await fetch(`${BASE}/api/categories`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ name: 'Sapphires' }),
    });
    const body = await readBody(res);
    categoryId = body?.doc?.id ?? null;
    record(
      'CRUD create (category)',
      res.ok && Boolean(categoryId),
      categoryId ? `id ${categoryId}` : JSON.stringify(body).slice(0, 200),
    );
  }
  {
    const res = await fetch(`${BASE}/api/categories/${categoryId}`, { headers: authHeaders() });
    const body = await readBody(res);
    record('CRUD read (category)', res.ok && body?.name === 'Sapphires', `status ${res.status}`);
  }
  {
    const res = await fetch(`${BASE}/api/categories/${categoryId}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ name: 'Blue Sapphires' }),
    });
    const body = await readBody(res);
    record(
      'CRUD update (category)',
      res.ok && body?.doc?.name === 'Blue Sapphires',
      `status ${res.status}`,
    );
  }

  // 6) Media upload + metadata pipeline.
  {
    const form = new FormData();
    form.append('file', new Blob([PNG_1x1], { type: 'image/png' }), 'pixel.png');
    form.append('_payload', JSON.stringify({ alt: 'Test pixel' }));
    const res = await fetch(`${BASE}/api/media`, {
      method: 'POST',
      headers: authHeaders(),
      body: form,
    });
    const body = await readBody(res);
    const doc = body?.doc;
    const ok = res.ok && Boolean(doc?.id) && doc?.mimeType === 'image/png';
    const meta = doc
      ? `kind=${doc.kind} hash=${doc.fileHash ? 'yes' : 'no'} sizes=${doc.sizes ? Object.keys(doc.sizes).length : 0}`
      : '';
    record('Media upload + metadata', ok, ok ? meta : JSON.stringify(body).slice(0, 300));
  }

  // 7) Draft/Publish workflow (pages).
  const slug = `test-page-${Date.now()}`;
  let pageId = null;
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
    const body = await readBody(res);
    pageId = body?.doc?.id ?? null;
    record('Create page as draft', res.ok && Boolean(pageId), `status ${res.status}`);
  }
  {
    // Public (anonymous) read must NOT see the draft.
    const res = await fetch(`${BASE}/api/pages?where[slug][equals]=${slug}`, {
      headers: { Origin: ORIGIN },
    });
    const body = await readBody(res);
    record(
      'Draft hidden from public read',
      res.ok && body?.totalDocs === 0,
      `totalDocs ${body?.totalDocs}`,
    );
  }
  {
    const res = await fetch(`${BASE}/api/pages/${pageId}`, {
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
    const body = await readBody(res);
    record(
      'Published page visible to public',
      res.ok && body?.totalDocs === 1,
      `totalDocs ${body?.totalDocs}`,
    );
  }

  // 8) Version history.
  {
    const res = await fetch(`${BASE}/api/pages/versions?where[parent][equals]=${pageId}`, {
      headers: authHeaders(),
    });
    const body = await readBody(res);
    record(
      'Version history recorded',
      res.ok && (body?.totalDocs ?? 0) >= 1,
      `versions ${body?.totalDocs}`,
    );
  }

  // 9) RBAC delete (owner allowed) + cleanup.
  {
    const res = await fetch(`${BASE}/api/categories/${categoryId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    record('RBAC: owner can delete (cleanup)', res.ok, `status ${res.status}`);
  }

  const failed = results.filter((r) => !r.ok);
  console.log('\n──────────────────────────────────────────');
  console.log(`RESULT: ${results.length - failed.length}/${results.length} checks passed`);
  console.log(
    failed.length === 0 ? 'ALL GREEN' : `FAILED: ${failed.map((f) => f.name).join('; ')}`,
  );
  process.exit(failed.length === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('VERIFICATION ERROR:', err.message);
  process.exit(1);
});
