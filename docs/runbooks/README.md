# Operational Runbooks (`docs/runbooks/`)

Step-by-step operational guides for maintaining the application in production. These are **followed during real operations and incidents** — keep them accurate and tested. Vague runbooks are worse than none.

| Runbook                                                | Purpose                                          |
| ------------------------------------------------------ | ------------------------------------------------ |
| [`deployment-checklist.md`](./deployment-checklist.md) | Pre/post steps for a safe production deploy.     |
| [`rollback.md`](./rollback.md)                         | How to revert a bad deployment quickly.          |
| [`restore.md`](./restore.md)                           | How to restore data from backups (and verify).   |
| [`incident-response.md`](./incident-response.md)       | What to do when something breaks or is breached. |
| [`secret-rotation.md`](./secret-rotation.md)           | How to rotate credentials and keys safely.       |

> These are **placeholders** to be completed with concrete commands during/after Phase 0 once the infrastructure exists.
