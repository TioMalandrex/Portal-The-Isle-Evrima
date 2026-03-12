import type { AuthStrategy } from 'payload'
import { PrismaClient } from '@prisma/client'

// Module-level singleton to avoid creating multiple connections
const prisma = new PrismaClient()

// Maps the NextAuth/frontend role to the Payload CMS role
const PAYLOAD_ROLE_MAP: Record<string, string> = {
  ADMIN: 'admin',
  MODERATOR: 'staff',
}

/**
 * Custom Payload authentication strategy that bridges the NextAuth (Discord
 * OAuth) session with the Payload CMS admin panel.
 *
 * On every request to the Payload admin or API this strategy:
 *   1. Reads the next-auth session-token cookie from the incoming request
 *   2. Validates the token against the Prisma sessions table
 *   3. Restricts access to MODERATOR and ADMIN frontend roles only
 *   4. Finds or auto-provisions a payload-users document for that Discord user
 *   5. Returns the document so Payload considers the request authenticated
 *
 * This allows Discord-authenticated moderators and admins to open the Payload
 * admin panel — including pending news items — without a separate login.
 */
export const nextAuthStrategy: AuthStrategy = {
  name: 'nextauth-discord',
  authenticate: async ({ headers, payload }) => {
    try {
      // ── 1. Parse the next-auth session token from the Cookie header ──────
      const cookieHeader = headers.get('cookie') ?? ''
      let sessionToken: string | undefined

      for (const part of cookieHeader.split(';')) {
        const eqIdx = part.indexOf('=')
        if (eqIdx === -1) continue
        const key = part.slice(0, eqIdx).trim()
        if (
          key === 'next-auth.session-token' ||
          key === '__Secure-next-auth.session-token'
        ) {
          try {
            sessionToken = decodeURIComponent(part.slice(eqIdx + 1).trim())
          } catch {
            sessionToken = part.slice(eqIdx + 1).trim()
          }
          break
        }
      }

      if (!sessionToken) return { user: null }

      // ── 2. Validate session against Prisma database ───────────────────────
      const session = await prisma.session.findUnique({
        where: { sessionToken },
        include: { user: true },
      })

      if (!session || session.expires < new Date()) return { user: null }

      const { user } = session
      if (!user.email) return { user: null }

      // ── 3. Only allow MODERATOR and ADMIN roles ───────────────────────────
      const payloadRole = PAYLOAD_ROLE_MAP[user.role as string]
      if (!payloadRole) return { user: null }

      const displayName = user.name ?? user.username ?? user.email

      // ── 4. Find or auto-provision a payload-users document ────────────────
      const found = await payload.find({
        collection: 'payload-users',
        where: { email: { equals: user.email } },
        limit: 1,
        overrideAccess: true,
      })

      if (found.docs.length > 0) {
        const existing = found.docs[0] as Record<string, unknown>

        // Keep the Payload record in sync with the frontend role / display name.
        // Note: password is intentionally excluded from the update — the account
        // can only be accessed via this strategy, never via email+password login.
        if (existing['role'] !== payloadRole || existing['name'] !== displayName) {
          const updated = await payload.update({
            collection: 'payload-users',
            id: found.docs[0].id,
            data: { role: payloadRole, name: displayName },
            overrideAccess: true,
          })
          return { user: { ...updated, collection: 'payload-users' as const } }
        }

        return { user: { ...found.docs[0], collection: 'payload-users' as const } }
      }

      // First access — create a Payload user for this Discord account.
      // A cryptographically random password is set so the account can *only*
      // be accessed via this strategy (the hash is never exposed to the user).
      const randomBytes = crypto.getRandomValues(new Uint8Array(32))
      const randomPassword = Buffer.from(randomBytes).toString('hex')
      const created = await payload.create({
        collection: 'payload-users',
        data: {
          email: user.email,
          name: displayName,
          role: payloadRole,
          password: randomPassword,
        },
        overrideAccess: true,
        disableVerificationEmail: true,
      })

      return { user: { ...created, collection: 'payload-users' as const } }
    } catch (err) {
      payload.logger.warn({ err }, '[nextAuthStrategy] authentication failed')
      return { user: null }
    }
  },
}
