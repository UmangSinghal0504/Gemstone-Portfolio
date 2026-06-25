# Runbook: Incident Response

> **Status:** Placeholder — refined before production launch. Purpose: a calm, repeatable process when something breaks or a security incident is suspected.

## Severity levels

- **SEV1** — site down / data breach / payment failure (future). Immediate action.
- **SEV2** — major feature broken, no data loss.
- **SEV3** — minor/degraded, workaround exists.

## Response steps

1. **Detect & declare** — note time, symptoms, severity.
2. **Contain** — stop the bleeding (roll back, disable feature flag, block abusive traffic via Cloudflare).
3. **Assess** — scope and impact (data, users, security).
4. **Communicate** — inform the Owner; for security, restrict info to need-to-know.
5. **Remediate** — fix forward or restore (see [`rollback.md`](./rollback.md) / [`restore.md`](./restore.md)).
6. **Recover** — verify healthy; resume normal operation.
7. **Post-incident review** — root cause, timeline, action items in `DEVELOPMENT_LOG.md`.

## Security-specific

- Suspected credential leak → follow [`secret-rotation.md`](./secret-rotation.md) immediately.
- Preserve logs/evidence; do not tamper.
- Assess data exposure; prepare disclosure if user data affected.

## Contacts

- Owner: _to be added._
- Providers (Cloudflare/host/DB) support links: _to be added._
