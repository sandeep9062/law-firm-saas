# CaseFlow API

Standalone backend for the CaseFlow frontend. Fastify + TypeScript + Zod. Deployable on its own (Docker or any Node 20+ host).
CaseFlow assists attorneys and does not provide legal advice. Nothing is approved or exported without attorney action.

> **Status: working API on in-memory storage.** Data resets when the process restarts and only one instance can run.
> It is suitable for integration and demos, **not for real client data**. See "Before handling real client data".

## Run
```bash
npm install
cp .env.example .env     # optional, defaults work for local dev
npm run dev              # http://localhost:4000
npm test                 # 14 tests: auth, tenant isolation, roles, approval gating, validation
npm run build && npm start
docker build -t caseflow-api . && docker run -p 4000:4000 -e ALLOWED_ORIGINS=https://app.example.com caseflow-api
```
Demo logins (dev only, fake data): `elena@martinezlaw.example` (Attorney), `james@…` (Paralegal), `dana@…` (Admin). Password: `demo-password-1`.
The server refuses to start with demo data enabled when `NODE_ENV=production`.

## Configuration (`.env.example`)
`ALLOWED_ORIGINS` (the web app's origin, used for CORS and the Origin check), `PORT`, `HOST`, `SEED_DEMO_DATA`, `AUTH_RATE_LIMIT_MAX`, `LOG_LEVEL`. Validated at startup.

## Connecting the frontend
Simplest and cookie-friendly: proxy through the Next.js app so the browser only talks to one origin. In the frontend `next.config.ts`:
```ts
async rewrites() { return [{ source: "/api/:path*", destination: `${process.env.API_INTERNAL_URL}/api/:path*` }]; }
```
Then replace the bodies in the frontend's `lib/api/client.ts` with `fetch("/api/v1/...", { credentials: "same-origin" })`.
Alternatively serve the API on a sibling subdomain and set `ALLOWED_ORIGINS` accordingly. Cookies would then need a `Domain` setting, which is not configured yet.

## Endpoints (`/api/v1`)
| Method and path | Who |
|---|---|
| POST `/auth/signup`, `/auth/login`, `/auth/logout`; GET `/auth/session` | public / session |
| GET, POST `/cases`; GET `/cases/:id` | any signed-in user, scoped to their firm |
| POST `/cases/:id/documents`; PATCH `/cases/:id/forms/:formId/fields/:fieldId` | any user |
| POST `/cases/:id/evidence/:evidenceId/upload`; PUT `/cases/:id/cover-letter`; POST `/cases/:id/cover-letter/regenerate` | any user |
| PUT `/cases/:id/review-checks/:checkId` | any user |
| POST `/cases/:id/approve` | **Attorney only**, all required checks ticked, once |
| GET, PUT `/firm`; GET `/team`; POST `/team/invite`; DELETE `/team/:id` | read: any; write: Admin or Attorney |
| POST `/pilot-requests` | public, rate limited, honeypot |
| GET `/health`, `/ready` | public |

Errors are always `{ "error": { "code", "message", "fieldErrors"? } }`: 401 no session, 403 wrong role or origin, 404 missing or other firm's data, 409 conflict, 422 validation or rule failure, 429 rate limit.

## What is implemented
- Sessions: random tokens stored hashed, httpOnly + SameSite=Lax cookie (Secure in production), idle and absolute expiry, revoked on logout.
- scrypt password hashing, generic login errors, lockout after 5 failures, per-route rate limits.
- Tenant isolation: every case lookup takes the caller's firm id; other firms' data returns 404. Tested.
- Server-enforced approval and role checks. Approved cases are locked.
- Audit trail per case (field edits log the label, never the value). Logs exclude bodies, query strings, and cookies.
- Helmet security headers, CORS allowlist, Origin check on mutating requests, body size limit, Zod validation on every input.

## Not implemented yet (be explicit with stakeholders)
1. **Persistence.** Replace `src/store.ts` with a Postgres implementation. `db/schema.sql` is the target schema (with an append-only audit trigger and encryption-ready columns).
2. **File storage.** Documents are registered by name only. Add S3-compatible presigned upload and download, magic-byte checks, size limits, and virus scanning.
3. **Extraction and form filling.** Extracted data and confidence come from `src/mocks/`. Add a job queue and an `ExtractionProvider` behind an interface; never overwrite fields with `edited: true`.
4. **Invites.** Invited members are created but cannot sign in until an email and token-accept flow exists.
5. **Shared contract.** `src/types.ts`, `src/schemas.ts`, and `src/mocks/` are copies of the frontend files. Generate an OpenAPI spec and derive frontend types from it to prevent drift.
6. **Distributed rate limiting and lockout** (currently per process; use Redis for several instances).

## Before handling real client data
Persistent encrypted database with backups and tested restores; field-level encryption for dates of birth, passport and A-numbers; encrypted file storage with short-lived signed URLs;
a zero-retention, no-training agreement with any AI vendor; retention and deletion policy; log and access review; penetration test; incident response plan;
and review by counsel for state bar confidentiality and cloud/AI-tool rules. This codebase makes no compliance claims.
