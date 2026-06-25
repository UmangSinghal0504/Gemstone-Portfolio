# SECURITY.md

> All approved security decisions, architecture, and roadmap. Production-grade and OWASP-aligned, sized for an SMB (no formal SOC2/PCI/ISO at this stage, but designed to allow it later).
>
> **Version:** 1.0 · **Last updated:** 2026-06-25

---

## 1. Security Model & Principles

- **Defense in depth:** Cloudflare (edge) → host platform → application (Next.js/Payload) → PostgreSQL.
- **Least privilege** everywhere (users, roles, DB, services).
- **Secure by default; fail closed.**
- **Never trust the client** — validate and authorize on the server.
- **Own our data** — portability and encrypted backups.

---

## 2. Authentication

- **Argon2id** password hashing (OWASP-recommended).
- **Optional 2FA (TOTP)** for administrators/staff, with recovery codes.
- **Secure password reset:** single-use, short-lived, hashed tokens; no account enumeration.
- **Session management:** secure, HttpOnly, SameSite cookies; idle + absolute timeouts; shorter sessions for staff.
- **Login attempt limits** and **account lockout** with auto-expiring cooldown.

---

## 3. Authorization Model (RBAC)

- Roles: **Owner, Admin, Editor, Sales, Customer**.
- Enforced **server-side** in the service layer and at the data boundary — never solely in the UI or solely in the CMS admin.
- Least-privilege per role; admin-only actions restricted and audited.
- Staff (`users`) and `customers` are separate identity domains (no privilege bleed).

---

## 4. Application Security

- **HTTPS everywhere** (Cloudflare + host auto-TLS).
- **Security headers:** CSP (report-only → enforced), HSTS, X-Frame-Options/`frame-ancestors`, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.
- **CSRF protection** (SameSite + tokens), **XSS** (React escaping + sanitized rich text + CSP), **SQLi** (parameterized queries only).
- **Input validation** with Zod on every input; **output sanitization** on render.
- **Rate limiting** (Cloudflare + app-level) and **bot protection** (Cloudflare Turnstile + honeypots) on public/auth forms and AI endpoints.

---

## 5. File Upload Security

- Allowlist by **MIME + magic bytes** (not extension); enforce **size limits**.
- **Randomized filenames**; strip original names/paths.
- Stored in **non-executable S3-compatible storage** (R2/MinIO); private originals where appropriate.
- Optional async malware scanning (deferrable; mitigated by strict validation + non-executable storage).

---

## 6. Database Security

- **Encryption at rest** (provider) and **in transit** (TLS).
- **Least-privilege DB roles** (separate runtime vs. migration).
- Secrets only in host/secret store; DB not publicly reachable beyond the app.
- No credentials in code, client bundles, logs, or the repo.

---

## 7. Monitoring & Logging

- **Login history**, **failed-login logs**, **admin activity audit trail** (append-only).
- **Error monitoring** (Sentry/GlitchTip).
- **Suspicious-activity alerts** (repeated failures, lockouts, new-device admin login, form-spam spikes).

---

## 8. Backup & Recovery

- **Daily automated backups** + point-in-time recovery (managed) or scheduled `pg_dump` to off-box storage (self-hosted).
- **Documented, tested restore** procedure with periodic **restore verification**.
- Media durability via R2/MinIO (optional versioning).

---

## 9. Dependency & Secrets Security

- Automated updates (Dependabot/Renovate); scanning (`npm audit`, CodeQL); secret scanning (gitleaks).
- Vet new dependencies (maintenance, popularity, license) before adoption.
- Secret rotation policy; no secrets committed.

---

## 10. Infrastructure Security

- **Cloudflare** (free): DNS, SSL, CDN, DDoS, WAF basics, Turnstile.
- **Host platform** (Vercel/VPS): auto-HTTPS, isolation, env-var encryption.
- **Managed/self-hosted PostgreSQL** with backups and network isolation.
- **R2/MinIO** with private buckets and CDN delivery.

---

## 11. Future Security Roadmap

- Distributed rate limiting (Redis/Upstash) at scale.
- Real-time malware scanning for uploads.
- Webhook signature verification + payment-integrity rules (with e-commerce).
- PII data classification, retention, and right-to-erasure workflows.
- Formal incident-response runbook (`docs/`).
- Optional path toward formal compliance (SOC2/PCI via Stripe) if business requires.

---

## 12. Reporting a Vulnerability

Security issues should be reported privately to the Owner (contact to be added). Do not open public issues for vulnerabilities. A response/disclosure process will be documented before public launch.

### Changelog

| Version | Date       | Change                                                     |
| ------- | ---------- | ---------------------------------------------------------- |
| 1.0     | 2026-06-25 | Initial approved security architecture (pending sign-off). |
