import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Remove the HTML-editor toggle from the news table.
 *
 * The `content_type` / `content_html` dual-editor system was replaced with a
 * single Lexical richText editor (`content`).  All new articles are created via
 * the Lexical editor on the frontend and saved as Lexical JSON in the `content`
 * column, so the `content_html` / `content_type` columns are no longer needed.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "news"
      DROP COLUMN IF EXISTS "content_type",
      DROP COLUMN IF EXISTS "content_html";
  `)

  await db.execute(sql`
    DROP TYPE IF EXISTS "public"."enum_news_content_type";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_news_content_type" AS ENUM('text', 'html');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)

  await db.execute(sql`
    ALTER TABLE "news"
      ADD COLUMN IF NOT EXISTS "content_type" "enum_news_content_type" NOT NULL DEFAULT 'text',
      ADD COLUMN IF NOT EXISTS "content_html" varchar;
  `)
}
