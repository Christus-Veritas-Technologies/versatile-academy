# syntax=docker/dockerfile:1.7
# Build context: repository root.

FROM node:22-bookworm-slim AS deps
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --filter server...
COPY apps/server apps/server
# prisma.config.ts reads DATABASE_URL; generating the client doesn't connect, so a placeholder is fine.
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build pnpm --filter server exec prisma generate

FROM oven/bun:1-slim AS runner
# The Prisma CLI (used for `migrate deploy` on start-up) runs on Node.
COPY --from=deps /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY --from=deps /app /app
WORKDIR /app/apps/server
ENV NODE_ENV=production PORT=3001
EXPOSE 3001
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD bun -e "fetch('http://127.0.0.1:'+(process.env.PORT||3001)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# Apply migrations, make sure the root user (and demo data) exist, then serve.
CMD ["sh", "-c", "node node_modules/prisma/build/index.js migrate deploy && bun prisma/seed.ts && exec bun src/index.ts"]
