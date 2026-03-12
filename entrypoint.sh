#!/bin/sh
set -e

# ---------------------------------------------------------------------------
# 1. Sync Prisma schema (NextAuth tables: User, Session, Account, etc.)
# ---------------------------------------------------------------------------
echo "⏳  Syncing Prisma schema with the database…"
node ./node_modules/prisma/build/index.js db push --skip-generate 2>&1 \
  && echo "✅  Prisma schema is up to date." \
  || echo "⚠️   Prisma schema push failed — the server will start anyway."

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
