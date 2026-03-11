#!/bin/sh
set -e

# ---------------------------------------------------------------------------
# Sync the Prisma schema with the database before the server starts.
# This is safe and idempotent:
#   - Creates tables/columns that don't exist yet (first deploy).
#   - Adds new columns introduced by schema changes (subsequent deploys).
#   - Never drops existing columns or tables (non-destructive by default).
# If DATABASE_URL is not set Prisma will print an error and we continue
# anyway so the app can still boot (useful when DB is a separate service).
# ---------------------------------------------------------------------------
echo "⏳  Syncing Prisma schema with the database…"
node ./node_modules/prisma/build/index.js db push --skip-generate 2>&1 \
  && echo "✅  Database schema is up to date." \
  || echo "⚠️   Prisma schema push failed — the server will start anyway."

echo "🚀  Starting Next.js server…"
exec node server.js
