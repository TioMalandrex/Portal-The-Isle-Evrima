import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Corrective migration — fix wiki sub-table ID column types.
 *
 * The original 20260316_wiki_schema migration created `wiki_articles_tags` and
 * `wiki_articles_contributors` with `id serial PRIMARY KEY` (integer).
 * Payload CMS generates hex ObjectID strings for array-field sub-table rows,
 * causing an "invalid input syntax for type integer" error on wiki seed.
 *
 * This migration drops both affected sub-tables and recreates them with the
 * correct `id varchar PRIMARY KEY NOT NULL` column, matching the pattern used
 * by every other Payload sub-table in the project (e.g. `news_tags`).
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Drop tables that have the wrong id type (no data to preserve — seed populates them).
  await db.execute(sql`DROP TABLE IF EXISTS "wiki_articles_tags";`)
  await db.execute(sql`DROP TABLE IF EXISTS "wiki_articles_contributors";`)

  // Recreate with the correct varchar id ─────────────────────────────────────
  await db.execute(sql`
    CREATE TABLE "wiki_articles_contributors" (
      "id"         varchar  PRIMARY KEY NOT NULL,
      "_order"     integer  NOT NULL,
      "_parent_id" integer  NOT NULL REFERENCES "wiki_articles"("id") ON DELETE CASCADE,
      "user_id"    varchar,
      "user_name"  varchar
    );
  `)

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "wiki_articles_contributors_order_idx"     ON "wiki_articles_contributors"("_order");
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "wiki_articles_contributors_parent_id_idx" ON "wiki_articles_contributors"("_parent_id");
  `)

  await db.execute(sql`
    CREATE TABLE "wiki_articles_tags" (
      "id"         varchar  PRIMARY KEY NOT NULL,
      "_order"     integer  NOT NULL,
      "_parent_id" integer  NOT NULL REFERENCES "wiki_articles"("id") ON DELETE CASCADE,
      "tag"        varchar
    );
  `)

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "wiki_articles_tags_order_idx"     ON "wiki_articles_tags"("_order");
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "wiki_articles_tags_parent_id_idx" ON "wiki_articles_tags"("_parent_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Restore the (buggy) serial id tables so the migration is reversible.
  await db.execute(sql`DROP TABLE IF EXISTS "wiki_articles_tags";`)
  await db.execute(sql`DROP TABLE IF EXISTS "wiki_articles_contributors";`)

  await db.execute(sql`
    CREATE TABLE "wiki_articles_contributors" (
      "id"         serial   PRIMARY KEY,
      "_order"     integer  NOT NULL,
      "_parent_id" integer  NOT NULL REFERENCES "wiki_articles"("id") ON DELETE CASCADE,
      "user_id"    varchar,
      "user_name"  varchar
    );
  `)

  await db.execute(sql`
    CREATE TABLE "wiki_articles_tags" (
      "id"         serial   PRIMARY KEY,
      "_order"     integer  NOT NULL,
      "_parent_id" integer  NOT NULL REFERENCES "wiki_articles"("id") ON DELETE CASCADE,
      "tag"        varchar
    );
  `)
}
