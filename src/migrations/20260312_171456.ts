import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_news_content_type" AS ENUM('text', 'html');
  ALTER TABLE "news"
    ADD COLUMN "content_type" "enum_news_content_type" NOT NULL DEFAULT 'text',
    ADD COLUMN "content_html" varchar,
    ALTER COLUMN "content" DROP NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "news"
    DROP COLUMN "content_type",
    DROP COLUMN "content_html",
    ALTER COLUMN "content" SET NOT NULL;
  DROP TYPE "public"."enum_news_content_type";`)
}
