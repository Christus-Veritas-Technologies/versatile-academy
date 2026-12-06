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

## Demo scope

- Staff portal: only the **Overview** page is built, and it's read-only. Other sections show a
  "Coming soon · This is a demo" page.
- Parent portal: **Results** and **Report cards** (print / save as PDF) work. Fee receipts and Profile are "coming soon".
- Mark-sheet progress on the dashboard is illustrative; everything else is computed from the database.

## Brand

All school-specific facts (name, motto, address, phone, admission-number prefix) live in
`apps/web/src/lib/site.ts` and `apps/server/src/brand.ts`. Colours are the tokens at the top of
`apps/web/src/app/globals.css`, and the logo is `apps/web/public/logo.svg`.
