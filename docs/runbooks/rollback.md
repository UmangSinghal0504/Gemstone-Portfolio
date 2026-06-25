# Runbook: Rollback

> **Status:** Placeholder — concrete commands added in Phase 0. Purpose: revert a bad deployment quickly and safely.

## When to roll back

- Critical functionality broken, error spike, failed migration, or security regression after a deploy.

## Application rollback

1. Identify the last known-good release/build.
2. Re-deploy that release (platform redeploy or revert commit + deploy).
3. Verify critical flows.

## Database rollback (caution)

- Prefer **forward fixes** over destructive down-migrations.
- If a migration must be reversed, use the reversible down-migration; if data loss risk exists, restore from backup instead (see [`restore.md`](./restore.md)).

## After rollback

- [ ] Confirm system healthy (monitoring, smoke tests).
- [ ] Record the incident in [`incident-response.md`](./incident-response.md) flow and `DEVELOPMENT_LOG.md`.
- [ ] Root-cause before re-attempting the deploy.

## Notes

- Exact provider commands (Vercel/Coolify) to be added in Phase 0.
