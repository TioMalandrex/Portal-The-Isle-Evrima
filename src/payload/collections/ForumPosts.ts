import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

export const ForumPosts: CollectionConfig = {
  slug: 'forum-posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'authorName', 'createdAt'],
  },
  access: {
    read: () => true,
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
      options: [
        { label: 'Geral', value: 'general' },
        { label: 'Ajuda / Suporte', value: 'support' },
        { label: 'Sugestões', value: 'suggestions' },
        { label: 'Denúncias', value: 'reports' },
        { label: 'Off-Topic', value: 'off-topic' },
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
      admin: {
        description: 'Prisma User ID',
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
  ],
}
