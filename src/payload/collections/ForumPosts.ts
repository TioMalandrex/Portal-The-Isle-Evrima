import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

export const ForumPosts: CollectionConfig = {
  slug: 'forum-posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'authorName', 'createdAt', 'isPinned'],
  },
  access: {
    read: () => true, // visitors can read
    create: ({ req }) => {
      // Must be logged in (any role)
      const user = req.user as { role?: string } | null
      return !!user?.role
    },
    update: ({ req }) => {
      const user = req.user as { role?: string } | null
      return ['MODERATOR', 'ADMIN'].includes(user?.role ?? '')
    },
    delete: ({ req }) => {
      const user = req.user as { role?: string } | null
      return ['MODERATOR', 'ADMIN'].includes(user?.role ?? '')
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
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'geral',
      options: [
        { label: '💬 Discussão Geral', value: 'geral' },
        { label: '📖 Dicas & Guias', value: 'guias' },
        { label: '🐛 Bugs & Problemas', value: 'bugs' },
        { label: '🦕 Clãs & Grupos', value: 'clans' },
        { label: '👋 Apresentações', value: 'apresentacao' },
      ],
    },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({}),
      required: true,
    },
    {
      name: 'authorId',
      type: 'text',
      required: true,
      admin: { description: 'Prisma User ID' },
    },
    {
      name: 'authorName',
      type: 'text',
    },
    {
      name: 'authorAvatar',
      type: 'text',
    },
    {
      name: 'isPinned',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'isLocked',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'viewCount',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'replyCount',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'deletedAt',
      type: 'date',
      admin: { description: 'Set to soft-delete this post' },
    },
  ],
}
