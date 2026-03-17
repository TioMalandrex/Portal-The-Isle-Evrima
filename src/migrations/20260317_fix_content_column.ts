import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Fix `forum_posts.content` column type mismatch.
 *
 * The initial schema migration created `forum_posts.content` as `jsonb` (a
 * leftover from when the field was `richText`/Lexical). The `ForumPosts`
 * Payload collection defines the field as `type: 'textarea'`, which expects a
 * plain-text (`varchar`) column. Passing a plain Markdown string to a `jsonb`
 * column raises:
 *
 *   error: invalid input syntax for type json
 *
 * This migration converts the column to `varchar` so that plain Markdown
 * content can be stored and retrieved correctly.
 *
 * Any pre-existing rows that stored a Lexical JSON blob are preserved as-is
 * (their `::text` representation will be the raw JSON string); there are
 * typically no such rows in production since every previous insert attempt
 * failed with the same error.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ALTER COLUMN "content" TYPE varchar
      USING content::text;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "forum_posts"
      ALTER COLUMN "content" TYPE jsonb
      USING content::jsonb;
  `)
}
