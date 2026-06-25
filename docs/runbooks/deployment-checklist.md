# Runbook: Deployment Checklist

> **Status:** Placeholder — concrete commands added in Phase 0. Purpose: ensure every production deploy is safe and reversible.

## Pre-Deployment

- [ ] All CI checks green (lint, types, tests, build, architecture boundary checks).
- [ ] Database migrations reviewed and reversible.
- [ ] Environment variables present and correct in target environment.
- [ ] Changelog & docs updated (per Documentation Rules).
- [ ] Backup taken / confirmed recent (see [`restore.md`](./restore.md)).
- [ ] Feature flags set correctly for this release.

## Deployment

- [ ] Deploy to staging; smoke-test critical flows.
- [ ] Run migrations (gated) and verify success.
- [ ] Promote to production.

## Post-Deployment

- [ ] Verify site loads (home, a collection, a gemstone detail, admin login).
- [ ] Check error monitoring (no new spikes).
- [ ] Check key metrics / uptime.
- [ ] Confirm Cloudflare cache behaving as expected.
- [ ] If problems: follow [`rollback.md`](./rollback.md).

## Notes

- Target RPO/RTO and exact commands to be filled in once infrastructure exists.
