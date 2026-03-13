import type { CollectionConfig } from 'payload'

export const Servers: CollectionConfig = {
  slug: 'servers',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'region', 'status', 'ip', 'port'],
    group: 'Servidores',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'ip',
      type: 'text',
      required: true,
      admin: {
        description: 'Server IP address or hostname',
      },
    },
    {
      name: 'port',
      type: 'number',
      required: true,
      defaultValue: 7777,
      min: 1,
      max: 65535,
    },
    {
      name: 'region',
      type: 'select',
      required: true,
      options: [
        { label: '🇧🇷 Brasil', value: 'BR' },
        { label: '🇦🇷 Argentina', value: 'AR' },
        { label: '🇨🇱 Chile', value: 'CL' },
        { label: '🇲🇽 México', value: 'MX' },
        { label: '🌎 Outro LATAM', value: 'LATAM' },
      ],
    },
    {
      name: 'maxPlayers',
      type: 'number',
      required: true,
      defaultValue: 100,
      min: 1,
    },
    {
      name: 'currentPlayers',
      type: 'number',
      defaultValue: 0,
      min: 0,
      admin: {
        description: 'Updated automatically by the server status job',
      },
    },
    {
      name: 'map',
      type: 'text',
      admin: {
        description: 'Current map name (filled by gamedig or gamemonitoring.net)',
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: '⏳ Pendente', value: 'pending' },
        { label: '✅ Ativo', value: 'active' },
        { label: '🔴 Offline', value: 'offline' },
        { label: '⛔ Banido', value: 'banned' },
      ],
    },
    {
      name: 'rules',
      type: 'textarea',
      admin: {
        description: 'Server rules shown on detail page',
      },
    },
    {
      name: 'discordUrl',
      type: 'text',
      admin: {
        description: 'Discord invite link for this server',
      },
    },
    {
      name: 'website',
      type: 'text',
    },
    {
      name: 'bannerImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'ownerId',
      type: 'text',
      required: true,
      admin: {
        description: 'Prisma User ID of the owner',
      },
    },
    {
      name: 'ownerName',
      type: 'text',
    },
    {
      name: 'gamemonitoringId',
      type: 'number',
      admin: {
        description:
          'ID numérico do servidor no gamemonitoring.net (ex: 10771775). Quando preenchido, este ID é usado como fonte primária de status em vez do gamedig.',
      },
    },
    {
      name: 'lastCheckedAt',
      type: 'date',
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Pin this server to the top of the listing',
      },
    },
  ],
}
