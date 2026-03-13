import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "servers"
      ADD COLUMN IF NOT EXISTS "gamemonitoring_id" numeric;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "servers"
      DROP COLUMN IF EXISTS "gamemonitoring_id";
  `)
}
