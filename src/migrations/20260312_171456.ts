import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Create the enum type only if it doesn't already exist.
  // PostgreSQL has no "CREATE TYPE IF NOT EXISTS" syntax, so we use a DO block.
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_news_content_type" AS ENUM('text', 'html');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `)

  // Add columns only if they don't already exist (idempotent).
  await db.execute(sql`
    ALTER TABLE "news"
      ADD COLUMN IF NOT EXISTS "content_type" "enum_news_content_type" NOT NULL DEFAULT 'text',
      ADD COLUMN IF NOT EXISTS "content_html" varchar,
      ALTER COLUMN "content" DROP NOT NULL;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "news"
      DROP COLUMN IF EXISTS "content_type",
      DROP COLUMN IF EXISTS "content_html",
      ALTER COLUMN "content" SET NOT NULL;
  `)
  await db.execute(sql`
    DROP TYPE IF EXISTS "public"."enum_news_content_type";
  `)
}
