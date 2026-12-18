# BugVerify — Crowdsourced Bug Reporting & Verification Platform

A full-stack **Next.js 16 (App Router)** web application for crowdsourced software testing, structured bug reporting, automated evidence collection, developer investigation, and fix verification.

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Cache Components, Partial Prefetching) + TypeScript
- **UI:** Tailwind CSS v4 + shadcn/ui (`radix-rhea`) + Lucide Icons
- **Database & ORM:** PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)
- **Authentication & RBAC:** Auth.js v5 (`next-auth@beta`) with Credentials + `proxy.ts` & server-side RBAC
- **State & Caching:** TanStack Query (`staleTime: 0`) + Next.js `"use cache"`, `cacheTag()`, `cacheLife()`, and `updateTag()`
- **Validation:** Zod v4
- **Evidence Storage:** S3-compatible object storage (`@aws-sdk/client-s3`) with local development fallback (`storage/`)
- **Browser Evidence:** `getDisplayMedia` + `MediaRecorder` screen capture, `public/sdk/bugverify.js` error collector, and browser environment metadata

## Architecture

- `app/` — Pages, layouts, and API route handlers (`/api/auth/[...nextauth]`, `/api/evidence/[id]`, `/api/sdk/logs`)
- `server/controllers/` — `"use server"` Server Actions + request validation & authorization coordination
- `server/services/` — Business logic, Prisma queries (`"use cache"`), and database transactions
- `server/permissions/` — Centralized RBAC & project access guards (`rbac.ts`)
- `hooks/` — Feature-specific TanStack Query hooks consuming Server Actions
- `features/` — Feature UI components consuming hooks
- `components/` — Shared UI primitives (`ui/`), `skeletons/`, `layout/`, `shared/`, and `cache-keys.ts`
- `lib/` — Prisma singleton (`db/`), Auth.js config (`auth/`), storage (`storage/`), Zod schemas (`validations/`)
- `prisma/` — `schema.prisma`, migrations, and `seed.ts`

## Getting Started

1. **Configure environment variables** (copy `.env.example` to `.env`):
   - `DATABASE_URL` — PostgreSQL connection string
   - `AUTH_SECRET` — Random secret for Auth.js
   - `AUTH_URL` — Base URL (e.g., `http://localhost:3000`)
   - Optional `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` (if omitted, evidence files are stored locally under `storage/` and served via `/api/evidence/[id]`)

2. **Install dependencies, migrate, and seed:**

```bash
bun install
bunx prisma generate
bunx prisma migrate dev
bun prisma/seed.ts
```

3. **Seeded Demo Accounts** (password: `Password123!`):
   - **Administrator:** `admin@bugverify.dev`
   - **Beta Tester:** `tester@bugverify.dev`
   - **Developer:** `dev@bugverify.dev`

4. **Run development server:**

```bash
bun run dev
```

## Verification & Build Commands

```bash
bun test           # Run unit tests
bun run typecheck  # TypeScript check (tsc --noEmit)
bun run lint       # ESLint check
bun run build      # Production Next.js build
```
