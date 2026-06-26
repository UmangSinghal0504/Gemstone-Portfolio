# CONTRIBUTING.md

> The development workflow and standards. Any contributor — human developer or AI assistant — **must** read and follow this, together with [`PROJECT_RULES.md`](./PROJECT_RULES.md).

---

## 1. Golden Rules

1. **`PROJECT_RULES.md` is binding.** When in doubt, it wins.
2. **Follow the architecture** (Hexagonal / Ports & Adapters) — see [`ARCHITECTURE.md`](./ARCHITECTURE.md).
3. **One phase at a time.** Do not build ahead of the approved roadmap.
4. **Documentation is part of the work** — never optional.
5. **Never weaken security or quality to save time.**

---

## 2. Architecture Boundaries (enforced)

- **No Payload imports** outside `packages/cms` and `packages/adapters/payload` (lint-enforced).
- The **frontend** imports only `packages/core` (services) and `packages/contracts` — never Payload, never adapters directly.
- **Business logic** lives in `packages/core` and depends only on **ports**.
- New external systems (search, email, payments, AI) are added as **port + adapter**, never inline.

---

## 3. Code Standards

- **TypeScript strict**; no `any` to bypass typing.
- **SOLID**, Clean Architecture, DRY.
- Reusable, presentational UI components; data passed via props/DTOs.
- Comments explain **why**, not **what**.
- All inputs validated (Zod); all endpoints authorized server-side.
- Lint, type-check, format, and tests **must pass** before merge.

---

## 4. Testing

- **Framework:** **Vitest**. Run all tests with `pnpm test` (Turbo runs each package's `vitest run`).
- **Core:** unit tests that run **without Payload/DB/network**, using port fakes (proves CMS-independence). See `packages/core/src/services/health.service.test.ts` for the canonical example.
- **Adapters:** integration tests against real/containerized services.
- **Critical flows:** end-to-end tests (Playwright) — added as user-facing flows land.
- Tests are part of the Definition of Done (below) and run in CI.

---

## 5. Git Workflow

- Branch per change; descriptive commits (Conventional Commits recommended).
- PRs run CI (lint, types, tests, build, architecture boundary checks).
- No direct commits to the main branch in shared environments.
- Migrations are version-controlled; no untracked schema changes.

---

## 6. Per-Phase Workflow (mandatory)

For each phase:

1. Implement only the approved scope.
2. Keep documentation in sync **before** finishing the phase:
   - Update `README.md` (status, progress, milestone, latest updates, date).
   - Update `PROJECT_STATUS.md` (current state, tasks, risks, debt).
   - Update `ROADMAP.md` (phase status).
   - Append to `CHANGELOG.md` (new version).
   - Append to `DEVELOPMENT_LOG.md` (full diary entry).
   - Update `AI_CONTEXT.md` (current phase, tasks, TODOs).
   - Update `docs/glossary.md` if any new business/architectural/technical term was introduced (**required, same phase**).
   - Add/Update ADRs in `docs/adr/` for any architectural decisions; `docs/decisions/` for business decisions.
3. Report to the Owner:
   - **What** was built, **why** that way, **how** it follows the architecture.
4. **Wait for explicit approval** before starting the next phase.

---

## 7. Definition of Done (per phase)

- [ ] Scope implemented and matches the roadmap.
- [ ] Architecture boundaries respected (CI passes boundary checks).
- [ ] Tests written and passing (`pnpm test`; core without Payload).
- [ ] Security rules honored (validation, authz, secrets, uploads).
- [ ] Documentation updated (README, PROJECT_STATUS, ROADMAP, CHANGELOG, DEVELOPMENT_LOG, AI_CONTEXT, ADRs/decisions).
- [ ] Glossary updated if any new term was introduced.
- [ ] Owner approval obtained.

---

## 8. Adding Dependencies

- Justify need; check for a free/OSS alternative; verify maintenance, popularity, and license.
- Avoid vendor lock-in; prefer standards (Postgres, S3 API, Docker).
- Record significant choices as ADRs.
