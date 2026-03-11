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
          const discordProfile = profile as { id?: string; username?: string }
          if (user.id && discordProfile.id) {
            await prisma.user.update({
              where: { id: user.id },
              data: {
                discordId: discordProfile.id,
                username: discordProfile.username,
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
