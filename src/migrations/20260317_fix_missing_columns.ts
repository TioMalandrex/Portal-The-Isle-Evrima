import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Fix two missing DB columns that caused runtime errors:
 *
 * 1. `forum_posts.deleted_at` — The ForumPosts Payload collection declares a
 *    `deletedAt` (date) field used for soft-deletion, but this column was never
 *    added to the `forum_posts` table. Without it every query that selects or
 *    filters on this column throws "column deleted_at does not exist".
 *
 * 2. `payload_locked_documents_rels.wiki_articles_id` — When the WikiArticles
 *    collection was introduced in `20260316_wiki_schema.ts` the corresponding
 *    FK column was not added to Payload's internal relationship table. Payload
 *    CMS always queries this column for every registered collection, so its
 *    absence causes runtime errors when the admin panel loads.
 *
 * All DDL statements use IF NOT EXISTS / IF EXISTS guards so the migration is
 * safe to re-run (idempotent).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  // 1. Add deleted_at to forum_posts -----------------------------------------
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ADD COLUMN IF NOT EXISTS "deleted_at" timestamp(3) with time zone;
  `)

  // 2. Add wiki_articles_id FK column to payload_locked_documents_rels --------
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "wiki_articles_id" integer;
  `)

  // FK constraint (skip if already exists)
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels"
        ADD CONSTRAINT "payload_locked_documents_rels_wiki_articles_fk"
        FOREIGN KEY ("wiki_articles_id")
        REFERENCES "public"."wiki_articles"("id")
        ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)

  // Index on the new FK column
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_wiki_articles_id_idx"
      ON "payload_locked_documents_rels" USING btree ("wiki_articles_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Remove wiki_articles_id index
  await db.execute(sql`
    DROP INDEX IF EXISTS "payload_locked_documents_rels_wiki_articles_id_idx";
  `)

  // Remove FK constraint
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_wiki_articles_fk";
  `)

  // Remove wiki_articles_id column
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "wiki_articles_id";
  `)

  // Remove deleted_at from forum_posts
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      DROP COLUMN IF EXISTS "deleted_at";
  `)
}
