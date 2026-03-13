import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * This migration fixes two issues introduced when the ForumReplies collection was added:
 *
 * 1. `payload_locked_documents_rels` is missing the `forum_replies_id` FK column.
 *    Payload CMS generates queries that reference this column for every registered
 *    collection, so its absence causes runtime errors in production.
 *
 * 2. The `forum_replies` table is missing the `edited_at` and `deleted_at` columns
 *    that are declared in the ForumReplies collection definition (editedAt / deletedAt).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  // 1. Add forum_replies_id FK column to payload_locked_documents_rels
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      ADD COLUMN IF NOT EXISTS "forum_replies_id" integer;
  `)

  // 2. Add the FK constraint (skip if already exists)
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels"
        ADD CONSTRAINT "payload_locked_documents_rels_forum_replies_fk"
        FOREIGN KEY ("forum_replies_id")
        REFERENCES "public"."forum_replies"("id")
        ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)

  // 3. Add index on the new column
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_forum_replies_id_idx"
      ON "payload_locked_documents_rels" USING btree ("forum_replies_id");
  `)

  // 4. Add missing soft-delete / edit-tracking columns to forum_replies
  await db.execute(sql`
    ALTER TABLE "forum_replies"
      ADD COLUMN IF NOT EXISTS "edited_at"  timestamp(3) with time zone,
      ADD COLUMN IF NOT EXISTS "deleted_at" timestamp(3) with time zone;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Remove edited_at / deleted_at from forum_replies
  await db.execute(sql`
    ALTER TABLE "forum_replies"
      DROP COLUMN IF EXISTS "edited_at",
      DROP COLUMN IF EXISTS "deleted_at";
  `)

  // Remove index
  await db.execute(sql`
    DROP INDEX IF EXISTS "payload_locked_documents_rels_forum_replies_id_idx";
  `)

  // Remove FK constraint
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_forum_replies_fk";
  `)

  // Remove forum_replies_id column
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "forum_replies_id";
  `)
}
