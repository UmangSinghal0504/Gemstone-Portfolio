# Runbook: Backup Restore

> **Status:** Placeholder — concrete commands added in Phase 0. Purpose: restore data from backups and verify integrity.

## Backup sources

- **Path A (managed):** provider daily backups + point-in-time recovery (PITR).
- **Path B (self-hosted):** scheduled `pg_dump` to off-box storage (R2); media in MinIO/R2.

## Restore procedure (outline)

1. Identify the target restore point (timestamp / backup file).
2. Provision/select the restore target (new DB instance recommended for safety).
3. Restore the database (PITR or `pg_restore`).
4. Restore media if needed.
5. Point the application at the restored data (env/connection string).
6. Verify integrity (record counts, key entities, admin login, sample pages).

## Backup verification (scheduled)

- [ ] Perform a **periodic test-restore** to a scratch environment.
- [ ] Confirm the restored data is complete and usable.
- [ ] Record the verification date.

## Notes

- Exact commands, retention windows, and RPO/RTO to be defined in Phase 0.
