#!/bin/sh
set -e

# ---------------------------------------------------------------------------
# 1. Apply Prisma migrations (NextAuth tables: User, Session, Account, etc.)
#
#    NOTE: `prisma migrate deploy` only runs pending migrations listed in
#    prisma/migrations/ and NEVER drops tables that are not in the Prisma
#    schema. This is safe to run alongside Payload-managed tables (news,
#    forum_posts, wiki_articles, etc.) which live in the same database.
#
#    Using `db push` instead would attempt to DROP all Payload tables on
#    every deploy, causing data loss and failing with a data-loss warning.
#
#    BASELINE STEP: If the database was previously populated by `db push`
#    (no _prisma_migrations table), `migrate deploy` fails with P3005.
#    We resolve this by marking the initial migration as already applied.
#    If the migration is already tracked (normal re-deploy), this is a no-op.
# ---------------------------------------------------------------------------
echo "⏳  Applying Prisma migrations…"
node ./node_modules/prisma/build/index.js migrate resolve \
  --applied 20260312000000_init 2>/dev/null || true
node ./node_modules/prisma/build/index.js migrate deploy 2>&1 \
  && echo "✅  Prisma migrations applied." \
  || echo "⚠️   Prisma migrate deploy failed — the server will start anyway."

# ---------------------------------------------------------------------------
# 2. Run Payload migrations (creates all Payload/CMS tables: news, forum_posts,
#    servers, media, etc.).
#
#    NOTE: In production, `push: true` in @payloadcms/db-postgres is intentionally
#    skipped by the library (it only runs in NODE_ENV=development). Tables are
#    created via migrations only. Running this explicitly before the server starts
#    ensures tables exist before the first request and before onInit fires.
#
#    In Nixpacks:  full node_modules available — this runs normally.
#    In Docker standalone: payload CLI may not be available; the prodMigrations
#    registered in payload.config.ts serve as the fallback (Payload runs them
#    inside connect() on startup).
# ---------------------------------------------------------------------------
echo "⏳  Running Payload migrations…"
PAYLOAD_CONFIG_PATH=src/payload.config.ts \
  npx payload migrate 2>&1 \
  && echo "✅  Payload migrations complete." \
  || echo "⚠️   Payload migrate failed — server will start anyway (prodMigrations will retry)."

# ---------------------------------------------------------------------------
# 3. Start the Next.js server.
# ---------------------------------------------------------------------------
echo "🚀  Starting Next.js server…"
# ─── Path resolution ────────────────────────────────────────────────────────
# Docker (standalone):  Dockerfile copies .next/standalone/ contents into
#                       WORKDIR, so server.js ends up at the root → use it.
# Nixpacks:             The full directory tree is preserved, so the standalone
#                       server lives at .next/standalone/server.js.
# ────────────────────────────────────────────────────────────────────────────
if [ -f "server.js" ]; then
  exec node server.js
else
  exec node .next/standalone/server.js
fi
