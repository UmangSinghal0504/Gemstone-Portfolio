# Runbook: Secret Rotation

> **Status:** Placeholder — concrete steps added in Phase 0. Purpose: rotate credentials/keys safely, routinely and after any suspected exposure.

## What to rotate

- Database credentials
- `PAYLOAD_SECRET` / session signing secrets
- S3/R2 access keys
- Email provider API key
- Cloudflare Turnstile secret
- Any third-party API keys (future: Stripe, AI providers)

## When to rotate

- On a routine schedule (e.g., periodically).
- **Immediately** after suspected exposure, staff offboarding, or a security incident.

## Procedure (outline)

1. Generate the new secret in the provider.
2. Add the new value to the host/secret store (do not remove the old yet if dual-key supported).
3. Deploy/restart so the app picks up the new value.
4. Verify the system works with the new secret.
5. Revoke/delete the old secret.
6. Record the rotation date.

## Rules

- Secrets live only in the host/secret store — never in code, logs, or the repo.
- Never share secrets over insecure channels.

## Notes

- Provider-specific steps to be filled in during Phase 0.
