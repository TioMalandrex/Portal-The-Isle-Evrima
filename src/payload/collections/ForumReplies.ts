import type { CollectionConfig } from 'payload'

export const ForumReplies: CollectionConfig = {
  slug: 'forum-replies',
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: ['postId', 'authorName', 'createdAt'],
    group: 'Fórum',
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
    {
      name: 'authorReputationBadge',
      type: 'text',
      admin: {
        description: 'Life-stage reputation tier at time of posting (juvenile | sub-adult | adult | veteran | apex-elder). Null for legacy replies.',
        position: 'sidebar',
      },
    },
    {
      name: 'editedAt',
      type: 'date',
      admin: { description: 'Timestamp of last edit by author' },
    },
    {
      name: 'deletedAt',
      type: 'date',
      admin: { description: 'Set to soft-delete this reply' },
    },
  ],
}
