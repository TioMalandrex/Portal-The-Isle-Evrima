import type { CollectionConfig } from 'payload'
import { nextAuthStrategy } from '../auth/nextAuthStrategy'

export const PayloadUsers: CollectionConfig = {
  slug: 'payload-users',
  // Bridge Discord/NextAuth sessions with the Payload admin panel.
  // MODERATOR and ADMIN frontend users are auto-provisioned as Payload
  // staff/admin users so they can view and edit pending news items without
  // a separate login.
  auth: {
    strategies: [nextAuthStrategy],
  },
  admin: {
    useAsTitle: 'email',
    group: 'Administração',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'staff',
      options: [
        { label: 'Staff', value: 'staff' },
        { label: 'Admin', value: 'admin' },
      ],
    },
  ],
}
