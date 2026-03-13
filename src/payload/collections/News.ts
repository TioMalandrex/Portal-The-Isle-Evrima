import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

export const News: CollectionConfig = {
  slug: 'news',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'approvalStatus', 'publishedAt'],
    group: 'Conteúdo',
  },
  access: {
    read: ({ req }) => {
      // Public can read published articles.
      // Payload-native users (staff/admin) and frontend moderators/admins can read all
      // (including pending and rejected), so the Payload admin panel works correctly.
      const user = req.user as { role?: string } | null
      if (user && ['staff', 'admin', 'MODERATOR', 'ADMIN', 'VERIFIED'].includes(user.role ?? '')) return true
      return { approvalStatus: { equals: 'published' } }
    },
    create: () => true, // anyone can submit
    update: ({ req }) => {
      const user = req.user as { role?: string } | null
      return ['staff', 'admin', 'MODERATOR', 'ADMIN'].includes(user?.role ?? '')
    },
    delete: ({ req }) => {
      const user = req.user as { role?: string } | null
      return ['admin', 'ADMIN'].includes(user?.role ?? '')
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL amigável (ex: "patch-notes-0-12")',
      },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'DevBlog', value: 'devblog' },
        { label: 'Patch Notes', value: 'patch-notes' },
        { label: 'Notícia da Comunidade', value: 'community' },
        { label: 'Aviso do Portal', value: 'portal-notice' },
        { label: 'Guia', value: 'guide' },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Resumo exibido nos cards (máx. 200 chars)',
      },
    },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({}),
      admin: {
        description: 'Conteúdo completo do artigo (editor visual Lexical).',
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
    // Authorship (may differ from Payload CMS user)
    {
      name: 'authorId',
      type: 'text',
      admin: {
        description: 'Prisma User ID do autor',
        readOnly: false,
      },
    },
    {
      name: 'authorName',
      type: 'text',
    },
    {
      name: 'authorAvatar',
      type: 'text',
    },
    // Approval workflow
    {
      name: 'approvalStatus',
      type: 'select',
      defaultValue: 'pending',
      required: true,
      options: [
        { label: 'Pendente', value: 'pending' },
        { label: 'Publicado', value: 'published' },
        { label: 'Rejeitado', value: 'rejected' },
      ],
      admin: {
        description: 'Usuários comuns enviam como "pending". Verificados/Admins publicam direto.',
      },
    },
    {
      name: 'rejectionReason',
      type: 'textarea',
      admin: {
        description: 'Motivo de rejeição (opcional, visível ao autor)',
        condition: (data) => data?.approvalStatus === 'rejected',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
  ],
}
