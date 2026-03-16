import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Phase 2 – Wiki Schema
 *
 * 1. Creates the `wiki_articles` table for the WikiArticles Payload collection.
 * 2. Adds `is_wiki_candidate` and `wiki_article_slug` columns to `forum_posts`.
 *
 * All column/table additions use IF NOT EXISTS / IF EXISTS guards so the
 * migration is safe to re-run (idempotent).
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // ── Wiki category enum ─────────────────────────────────────────────────────
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_wiki_articles_category"
        AS ENUM('dinosaur', 'plant', 'mechanic', 'location', 'guide');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)

  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_wiki_articles_diet_type"
        AS ENUM('S1','S2','S3','C1','C2','C3','OMN','PISC');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)

  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_wiki_articles_status"
        AS ENUM('draft','review','published','archived');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)

  // ── wiki_articles table ────────────────────────────────────────────────────
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "wiki_articles" (
      "id"                       serial        PRIMARY KEY,
      "title"                    varchar       NOT NULL,
      "slug"                     varchar       NOT NULL UNIQUE,
      "category"                 "public"."enum_wiki_articles_category" NOT NULL DEFAULT 'dinosaur',
      "summary"                  varchar,
      "content"                  jsonb,
      "thumbnail_id"             integer       REFERENCES "media"("id") ON DELETE SET NULL,
      "growth_time"              numeric,
      "diet_type"                "public"."enum_wiki_articles_diet_type",
      "weight"                   numeric,
      "base_damage"              numeric,
      "bleed_rate"               numeric,
      "related_forum_topic_id"   varchar,
      "status"                   "public"."enum_wiki_articles_status" NOT NULL DEFAULT 'draft',
      "patch_version"            varchar,
      "author_id"                varchar       NOT NULL,
      "author_name"              varchar,
      "updated_at"               timestamptz   NOT NULL DEFAULT now(),
      "created_at"               timestamptz   NOT NULL DEFAULT now()
    );
  `)

  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "wiki_articles_slug_idx"     ON "wiki_articles"("slug");
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "wiki_articles_category_idx" ON "wiki_articles"("category");
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "wiki_articles_status_idx"   ON "wiki_articles"("status");
  `)

  // ── wiki_articles_contributors (array sub-table) ───────────────────────────
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "wiki_articles_contributors" (
      "id"                 varchar PRIMARY KEY NOT NULL,
      "_order"             integer NOT NULL,
      "_parent_id"         integer NOT NULL REFERENCES "wiki_articles"("id") ON DELETE CASCADE,
      "user_id"            varchar,
      "user_name"          varchar
    );
  `)

  // ── wiki_articles_tags (array sub-table) ───────────────────────────────────
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "wiki_articles_tags" (
      "id"         varchar PRIMARY KEY NOT NULL,
      "_order"     integer NOT NULL,
      "_parent_id" integer NOT NULL REFERENCES "wiki_articles"("id") ON DELETE CASCADE,
      "tag"        varchar
    );
  `)

  // ── forum_posts: wiki-integration columns ─────────────────────────────────
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ADD COLUMN IF NOT EXISTS "is_wiki_candidate"  boolean      NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS "wiki_article_slug"  varchar;
  `)

  // ── forum_replies: reputation snapshot column ─────────────────────────────
  await db.execute(sql`
    ALTER TABLE "forum_replies"
      ADD COLUMN IF NOT EXISTS "author_reputation_badge" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Remove forum_replies column
  await db.execute(sql`
    ALTER TABLE "forum_replies"
      DROP COLUMN IF EXISTS "author_reputation_badge";
  `)

  // Remove forum_posts columns
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      DROP COLUMN IF EXISTS "is_wiki_candidate",
      DROP COLUMN IF EXISTS "wiki_article_slug";
  `)

  // Drop wiki tables (order matters due to foreign keys)
  await db.execute(sql`DROP TABLE IF EXISTS "wiki_articles_tags";`)
  await db.execute(sql`DROP TABLE IF EXISTS "wiki_articles_contributors";`)
  await db.execute(sql`DROP TABLE IF EXISTS "wiki_articles";`)

  // Drop enum types
  await db.execute(sql`DROP TYPE IF EXISTS "public"."enum_wiki_articles_status";`)
  await db.execute(sql`DROP TYPE IF EXISTS "public"."enum_wiki_articles_diet_type";`)
  await db.execute(sql`DROP TYPE IF EXISTS "public"."enum_wiki_articles_category";`)
}
