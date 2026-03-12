import { NextAuthOptions } from 'next-auth'
import DiscordProvider from 'next-auth/providers/discord'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { PrismaClient } from '@prisma/client'
import { Adapter } from 'next-auth/adapters'

const prisma = new PrismaClient()

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID!,
      clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'identify email',
        },
      },
      profile(profile) {
        // Use global_name (Discord display name) when available; fall back to username (@ handle)
        const displayName = (profile.global_name as string | null) ?? profile.username
        let imageUrl: string
        if (profile.avatar === null) {
          const defaultAvatarNumber = parseInt(profile.discriminator) % 5
          imageUrl = `https://cdn.discordapp.com/embed/avatars/${defaultAvatarNumber}.png`
        } else {
          const format = profile.avatar.startsWith('a_') ? 'gif' : 'png'
          imageUrl = `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.${format}`
        }
        return {
          id: profile.id,
          name: displayName,
          email: profile.email,
          image: imageUrl,
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id
        // role: USER | VERIFIED | MODERATOR | ADMIN
        session.user.role = (user as { role?: string }).role ?? 'USER'
        session.user.discordId = (user as { discordId?: string }).discordId ?? null
      }
      return session
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === 'discord' && profile) {
        try {
          const discordProfile = profile as { id?: string; username?: string; global_name?: string | null }
          if (user.id && discordProfile.id) {
            const displayName = discordProfile.global_name ?? discordProfile.username
            await prisma.user.update({
              where: { id: user.id },
              data: {
                discordId: discordProfile.id,
                username: discordProfile.username,
                name: displayName,
              },
            })
          }
        } catch {
          // User may not exist yet on first sign-in; adapter handles creation
        }
      }
      return true
    },
  },
  pages: {
    signIn: '/entrar',
    error: '/entrar',
  },
  session: {
    strategy: 'database',
  },
}
