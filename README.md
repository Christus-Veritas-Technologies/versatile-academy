# First Class Academy

Website and results portal for **First Class Academy**, Mutare: *Where standards are set*.

A Turborepo monorepo (pnpm workspaces) with two apps:

| App | Stack | What it does |
| --- | --- | --- |
| `apps/web` | Next.js 16 (App Router), Tailwind CSS v4, shadcn/ui (Radix), Framer Motion, TanStack Query, React Hook Form + Zod | Public website (Home, About, Academics, Admissions, Contact), parent/student results portal, printable report cards, and the read-only School Head dashboard |
| `apps/server` | Hono on the **Bun** runtime, Prisma 7 + PostgreSQL, Zod | Auth (httpOnly JWT cookie, argon2id), results & report data, staff analytics, contact form |

## Running locally

```bash
pnpm install
docker run -d --name fca-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=firstclass -p 5432:5432 postgres:17-alpine
cp apps/server/.env.example apps/server/.env      # adjust if needed
pnpm --filter server exec prisma migrate deploy
pnpm db:seed
pnpm dev                                          # web on :3000, API on :3001
```

`apps/web/.env.local` needs `NEXT_PUBLIC_API_URL=http://localhost:3001`.

### Everything in Docker

```bash
cp .env.example .env
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

`docker-compose.yml` is the single deployment file (db + server + web). The server container runs
`prisma migrate deploy`, then the idempotent seed, then the API, on every start.

## Seeded accounts

| Who | Login | Password |
| --- | --- | --- |
| Root / Director | `ROOT_EMAIL` (default `admin@firstclassacademy.co.zw`) | `ROOT_PASSWORD` (default `FirstClass2026`) |
| Demo parent (Nyasha & Kuda Mlambo) | `parent@firstclassacademy.co.zw` | `DEMO_PASSWORD` (default `FirstClass2026`) |
| Demo student | `FCA/2024/0147` | `DEMO_PASSWORD` |

The seed also creates 602 students across Forms 1 to Upper Sixth with three terms of 2026 results. It only
runs the demo part on an empty database, and never overwrites the root password unless
`ROOT_RESET_PASSWORD=true`.

## What's in the portal

**Staff (Director / admin):**
- **Overview**: read-only school dashboard.
- **Students**: search everyone, add a student (auto FCA admission number), open a profile to edit details,
  see every term, guardians, and download the PDF report.
- **Mark entry**: pick term, class and subject; edit CA (/30) and exam (/70) inline with validation; saving updates
  every dashboard and parent view.
- **Report cards**: per-student PDFs, or a whole class as one print-ready PDF.
- **Messages**: inbox for the website contact form (read, replied, archived, with a live unread badge).
- Classes, Teachers and Attendance show a "coming soon · this is a demo" page.

**Parents and students:**
- **Results** and **Report cards**: "Download report" builds the branded two-page PDF.
- **Profile**: edit name and phone, change password, link another child by admission number and surname.
- Fee receipts is "coming soon".

The PDF (`apps/web/src/components/pdf/report-document.tsx`) is generated in the browser with
`@react-pdf/renderer`, using the brand fonts in `apps/web/public/fonts` and `apps/web/public/logo-pdf.png`.
Mark-sheet progress on the overview is illustrative; everything else is computed from the database.

## Brand

All school-specific facts (name, motto, address, phone, admission-number prefix) live in
`apps/web/src/lib/site.ts` and `apps/server/src/brand.ts`. Colours are the tokens at the top of
`apps/web/src/app/globals.css`, and the logo is `apps/web/public/logo.svg`.
