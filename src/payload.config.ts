import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { PayloadUsers } from './payload/collections/Users'
import { News } from './payload/collections/News'
import { Servers } from './payload/collections/Servers'
import { ForumPosts } from './payload/collections/ForumPosts'
import { Media } from './payload/collections/Media'
import { seedNewsIfEmpty } from './seed'
import path from 'path'
import { fileURLToPath } from 'url'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: PayloadUsers.slug,
    meta: {
      titleSuffix: '— Portal The Isle LATAM',
    },
  },
  editor: lexicalEditor({}),
  collections: [PayloadUsers, News, Servers, ForumPosts, Media],
  secret: process.env.PAYLOAD_SECRET ?? 'payload-secret-change-me',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    // Mantemos o push: true para ele criar as tabelas no banco de dados automaticamente
    push: true, 
  }),
  upload: {
    limits: {
      fileSize: 5000000, // 5MB
    },
  },
  onInit: async (payload) => {
    try {
      await seedNewsIfEmpty(payload)
      payload.logger.info('Payload inicializado com sucesso e banco sincronizado.')
    } catch (err) {
      // CORREÇÃO AQUI: Passamos o 'err' como objeto para satisfazer o TypeScript do Logger
      payload.logger.error({ err }, 'Erro na inicialização/seed do Payload')
    }
  },
})
