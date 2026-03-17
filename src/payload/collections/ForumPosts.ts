import type { CollectionConfig } from 'payload'

export const ForumPosts: CollectionConfig = {
  slug: 'forum-posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'authorName', 'createdAt', 'isPinned'],
    group: 'Fórum',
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
      type: 'textarea',
      required: true,
      admin: { description: 'Markdown content' },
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

    // ── Wiki integration ──────────────────────────────────────────────────────
    {
      name: 'isWikiCandidate',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Marque para nomear este tópico como candidato a artigo da Evrimapedia. '
          + 'Um moderador poderá aprová-lo e publicá-lo na Wiki.',
      },
    },
    {
      name: 'wikiArticleSlug',
      type: 'text',
      admin: {
        description:
          'Slug do artigo da Wiki gerado a partir deste tópico (preenchido automaticamente '
          + 'após aprovação). Liga o post ao artigo correspondente.',
      },
    },
  ],
}
