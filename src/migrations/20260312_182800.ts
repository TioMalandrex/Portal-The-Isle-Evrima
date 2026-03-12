import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Recreate the forum_posts category enum with the new values.
  // We must DROP DEFAULT before ALTER COLUMN ... TYPE because PostgreSQL
  // cannot cast an existing column default of the old enum type automatically.
  await db.execute(sql`
    ALTER TABLE "forum_posts" ALTER COLUMN "category" DROP DEFAULT;
  `)
  await db.execute(sql`
    ALTER TYPE "public"."enum_forum_posts_category" RENAME TO "enum_forum_posts_category_old";
  `)
  await db.execute(sql`
    CREATE TYPE "public"."enum_forum_posts_category" AS ENUM('geral', 'guias', 'bugs', 'clans', 'apresentacao');
  `)
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ALTER COLUMN "category" TYPE "public"."enum_forum_posts_category"
      USING category::text::"public"."enum_forum_posts_category";
  `)
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ALTER COLUMN "category" SET DEFAULT 'geral'::"public"."enum_forum_posts_category";
  `)
  await db.execute(sql`
    DROP TYPE "public"."enum_forum_posts_category_old";
  `)

  // Create the forum_replies table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "forum_replies" (
      "id"           serial PRIMARY KEY NOT NULL,
      "post_id"      varchar NOT NULL,
      "content"      varchar NOT NULL,
      "author_id"    varchar NOT NULL,
      "author_name"  varchar,
      "author_avatar" varchar,
      "updated_at"   timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at"   timestamp(3) with time zone DEFAULT now() NOT NULL
    );
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "forum_replies_created_at_idx" ON "forum_replies" USING btree ("created_at");
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "forum_replies_post_id_idx" ON "forum_replies" USING btree ("post_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "forum_replies";`)

  // Revert the category enum to only the original two values.
  // Drop default before ALTER COLUMN ... TYPE for the same reason as in `up`.
  await db.execute(sql`
    ALTER TABLE "forum_posts" ALTER COLUMN "category" DROP DEFAULT;
  `)
  await db.execute(sql`
    ALTER TYPE "public"."enum_forum_posts_category" RENAME TO "enum_forum_posts_category_old";
  `)
  await db.execute(sql`
    CREATE TYPE "public"."enum_forum_posts_category" AS ENUM('geral', 'guias');
  `)
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ALTER COLUMN "category" TYPE "public"."enum_forum_posts_category"
      USING CASE
        WHEN category::text IN ('geral', 'guias') THEN category::text
        ELSE 'geral'
      END::"public"."enum_forum_posts_category";
  `)
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ALTER COLUMN "category" SET DEFAULT 'geral'::"public"."enum_forum_posts_category";
  `)
  await db.execute(sql`
    DROP TYPE "public"."enum_forum_posts_category_old";
  `)
}
