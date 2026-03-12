import type { CollectionConfig } from 'payload'

export const ForumReplies: CollectionConfig = {
  slug: 'forum-replies',
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: ['postId', 'authorName', 'createdAt'],
  },
  access: {
    read: () => true,
    create: ({ req }) => {
      const user = req.user as { role?: string } | null
      return !!user?.role
    },
    update: ({ req }) => {
      const user = req.user as { role?: string } | null
      return ['MODERATOR', 'ADMIN', 'staff', 'admin'].includes(user?.role ?? '')
    },
    delete: ({ req }) => {
      const user = req.user as { role?: string } | null
      return ['MODERATOR', 'ADMIN', 'staff', 'admin'].includes(user?.role ?? '')
    },
  },
  fields: [
    {
      name: 'postId',
      type: 'text',
      required: true,
      admin: { description: 'Slug of the parent forum post' },
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
    },
    {
      name: 'authorId',
      type: 'text',
      required: true,
    },
    {
      name: 'authorName',
      type: 'text',
    },
    {
      name: 'authorAvatar',
      type: 'text',
    },
  ],
}
