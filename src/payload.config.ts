import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { PayloadUsers } from './payload/collections/Users'
import { News } from './payload/collections/News'
import { Servers } from './payload/collections/Servers'
import { ForumPosts } from './payload/collections/ForumPosts'
import { ForumReplies } from './payload/collections/ForumReplies'
import { WikiArticles } from './payload/collections/WikiArticles'
import { Media } from './payload/collections/Media'
import { seedNewsIfEmpty, seedWikiIfEmpty } from './seed'
import { migrations } from './migrations'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  sharp,
  admin: {
    user: PayloadUsers.slug,
    meta: {
      titleSuffix: '— Portal The Isle LATAM',
    },
    components: {
      graphics: {
        Logo: '@/app/(payload)/admin/components/Logo#Logo',
        Icon: '@/app/(payload)/admin/components/Logo#Icon',
      },
      views: {
        Dashboard: {
          Component: '@/app/(payload)/admin/views/DashboardView#DashboardView',
        },
      },
    },
  },
  editor: lexicalEditor({}),
  collections: [PayloadUsers, News, Servers, ForumPosts, ForumReplies, WikiArticles, Media],
  secret: process.env.PAYLOAD_SECRET ?? 'payload-secret-change-me',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    // Development: push schema changes automatically (ignored in production).
    // Production: tables are created/updated via prodMigrations below.
    push: true,
    // prodMigrations: applied automatically during payload.db.connect() in production
    // (NODE_ENV === 'production'), before onInit fires. This ensures all Payload
    // tables exist by the time the seed runs.
    prodMigrations: migrations,
  }),
  upload: {
    limits: {
      fileSize: 5000000, // 5MB
    },
  },
  onInit: async (payload) => {
    try {
      await seedNewsIfEmpty(payload)
      await seedWikiIfEmpty(payload)
      payload.logger.info('Payload inicializado com sucesso e banco sincronizado.')
    } catch (err) {
      payload.logger.error({ err }, 'Erro na inicialização/seed do Payload.')
    }
  },
})
