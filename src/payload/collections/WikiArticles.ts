import type { CollectionConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

/**
 * WikiArticles — Evrimapedia knowledge base.
 *
 * Each article represents a piece of persistent, community-verified knowledge
 * about The Isle: Evrima (dinosaurs, plants, mechanics, etc.).
 *
 * Integration hooks:
 * - `relatedForumTopicId`: optional back-link to the forum post that originated
 *   the article (populated when a moderator promotes a forum thread to the wiki).
 * - `isWikiCandidate` on ForumPosts triggers the moderation queue to review
 *   whether a thread should become a wiki article.
 */
export const WikiArticles: CollectionConfig = {
  slug: 'wiki-articles',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'status', 'updatedAt'],
    group: 'Wiki',
    description: 'Base de conhecimento Evrimapedia — artigos verificados pela comunidade.',
  },
  access: {
    read: ({ req }) => {
      const user = req.user as { role?: string } | null
      if (user && ['staff', 'admin', 'MODERATOR', 'ADMIN'].includes(user.role ?? '')) return true
      // Public can only read published articles.
      return { status: { equals: 'published' } }
    },
    create: ({ req }) => {
      const user = req.user as { role?: string } | null
      return ['staff', 'admin', 'MODERATOR', 'ADMIN'].includes(user?.role ?? '')
    },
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
    // ── Core fields ──────────────────────────────────────────────────────────
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Nome do artigo (ex: "Tenontosaurus", "Sistema de Sangramento")' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'URL amigável — sem espaços, letras minúsculas (ex: tenontosaurus)' },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'dinosaur',
      options: [
        { label: '🦕 Dinossauro',   value: 'dinosaur' },
        { label: '🌿 Planta',       value: 'plant' },
        { label: '⚙️ Mecânica',     value: 'mechanic' },
        { label: '🗺️ Mapa / Local', value: 'location' },
        { label: '📋 Guia Geral',   value: 'guide' },
      ],
      admin: { description: 'Tipo de conteúdo do artigo' },
    },
    {
      name: 'summary',
      type: 'textarea',
      admin: { description: 'Resumo curto exibido nos cards de listagem (máx. 250 chars)' },
    },
    {
      name: 'content',
      type: 'richText',
      editor: lexicalEditor({}),
      admin: { description: 'Conteúdo completo do artigo (editor Lexical WYSIWYG)' },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Imagem de destaque do artigo (render do dino, screenshot, etc.)' },
    },

    // ── Dino-specific metadata ───────────────────────────────────────────────
    {
      name: 'growthTime',
      type: 'number',
      min: 0,
      admin: {
        description: 'Tempo de crescimento base (em minutos, conforme último patch)',
        condition: (data) => data?.category === 'dinosaur',
      },
    },
    {
      name: 'dietType',
      type: 'select',
      options: [
        { label: 'Herbívoro (S1)',    value: 'S1' },
        { label: 'Herbívoro (S2)',    value: 'S2' },
        { label: 'Herbívoro (S3)',    value: 'S3' },
        { label: 'Carnívoro (C1)',    value: 'C1' },
        { label: 'Carnívoro (C2)',    value: 'C2' },
        { label: 'Carnívoro (C3)',    value: 'C3' },
        { label: 'Omnívoro',         value: 'OMN' },
        { label: 'Piscívoro',        value: 'PISC' },
      ],
      admin: {
        description: 'Tipo de dieta conforme The Isle',
        condition: (data) => data?.category === 'dinosaur',
      },
    },
    {
      name: 'weight',
      type: 'number',
      min: 0,
      admin: {
        description: 'Peso adulto (em kg)',
        condition: (data) => data?.category === 'dinosaur',
      },
    },
    {
      name: 'baseDamage',
      type: 'number',
      min: 0,
      admin: {
        description: 'Dano base do ataque principal (conforme último patch)',
        condition: (data) => data?.category === 'dinosaur',
      },
    },
    {
      name: 'bleedRate',
      type: 'number',
      min: 0,
      admin: {
        description: 'Taxa de sangramento infligido por ataque',
        condition: (data) => data?.category === 'dinosaur',
      },
    },

    // ── Forum integration ────────────────────────────────────────────────────
    {
      name: 'relatedForumTopicId',
      type: 'text',
      admin: {
        description: 'Slug do tópico do fórum que originou este artigo (opcional). '
          + 'Exibido como "Discussão no Fórum" na página do artigo.',
      },
    },

    // ── Publication workflow ─────────────────────────────────────────────────
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: '📝 Rascunho',    value: 'draft' },
        { label: '🔍 Em Revisão', value: 'review' },
        { label: '✅ Publicado',  value: 'published' },
        { label: '⏸️ Arquivado',  value: 'archived' },
      ],
      admin: { description: 'Status editorial do artigo' },
    },
    {
      name: 'patchVersion',
      type: 'text',
      admin: {
        description: 'Versão do jogo em que os dados foram verificados (ex: 0.19.0.0)',
      },
    },

    // ── Authorship ───────────────────────────────────────────────────────────
    {
      name: 'authorId',
      type: 'text',
      required: true,
      admin: { description: 'Prisma User ID do autor principal' },
    },
    {
      name: 'authorName',
      type: 'text',
    },
    {
      name: 'contributors',
      type: 'array',
      admin: { description: 'Colaboradores adicionais que editaram o artigo' },
      fields: [
        { name: 'userId',   type: 'text' },
        { name: 'userName', type: 'text' },
      ],
    },

    // ── Tags / search ────────────────────────────────────────────────────────
    {
      name: 'tags',
      type: 'array',
      admin: { description: 'Tags para facilitar busca (ex: "carnívoro", "baixo nível", "gataway")' },
      fields: [{ name: 'tag', type: 'text' }],
    },
  ],
}
