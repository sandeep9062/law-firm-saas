# Green Cases (frontend)

Frontend for Green Cases, a SaaS that helps small US immigration law firms prepare family-based green card cases
(I-130, I-485, I-765, I-864). Documents are uploaded, data is extracted, forms are pre-filled, and **an attorney reviews
and approves everything**. The AI only assists. This tool does not provide legal advice.

**Stack:** Next.js 15 (App Router) · TypeScript (strict) · Tailwind CSS · shadcn/ui-style components · lucide-react ·
React Hook Form + Zod · TanStack Query.

## Setup
```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck    # tsc --noEmit
npm run lint
npm run build && npm start
```
Requires Node 18.18+ (20 recommended). The build downloads Google Fonts (Source Serif 4, Source Sans 3), so it needs internet access.

**Demo login:** any email and password signs you in. The session lives in `localStorage`.

## Routes
| Route | What it is |
|---|---|
| `/` | Marketing landing page, FAQ, "Book a free pilot" form |
| `/login`, `/signup` | Mock authentication |
| `/app` | Case dashboard: search, status filter, progress |
| `/app/cases/new` | 3-step new case wizard |
| `/app/cases/[id]` | Case detail: Documents, Forms, Evidence, Cover letter, Review, Activity |
| `/app/settings` | Firm profile, team, billing placeholder |

Try case `c_1001` (Attorney Review) to see the full review flow, or `c_1004` (already approved).

## Structure
```
app/            routes: (marketing), (auth), (app)/app/...
components/     ui/ primitives · layout/ shells · cases/ · case-detail/ · wizard/ · settings/ · marketing/ · auth/
lib/api/        typed API client (mock) + TanStack Query keys
lib/auth/       mock auth behind useAuth()
lib/validation/ all Zod schemas
mocks/          seeded data (5 cases, per-case details, settings)
types/          shared TypeScript types
```

## Plugging in a real backend
Every network call goes through `lib/api/client.ts` and returns a typed Promise. Replace each function body with a
`fetch` to your API; components and query keys don't change. Mock state is in-memory and **resets on reload**.
Throw `ApiError(message, status)` for failures so the UI can show 404 and generic error states.

## Adding real auth (NextAuth or Clerk)
1. Replace the internals of `AuthProvider` in `lib/auth/auth.tsx` and keep the `useAuth()` shape (`user`, `status`, `signIn`, `signUp`, `signOut`).
2. Protect `/app/*` in `middleware.ts` (the client-side redirect in `components/layout/app-shell.tsx` is only a UX guard, not security).
3. Remove the demo-mode note on the login page.

## What is mocked
- Document upload and extraction: files are not stored or processed; extracted data and confidence scores are generated from case details.
- "Approve and export" downloads a plain-text packet, not filing-ready PDFs.
- Billing, invitations, and the pilot request form do not send anything.
- Pricing on the landing page is illustrative.

## Accessibility notes
Skip link, labelled form controls with `aria-describedby` errors, keyboard-navigable tabs, native `<dialog>` for confirmations,
confidence shown as text (not color alone), reduced-motion support, AA-contrast palette.
