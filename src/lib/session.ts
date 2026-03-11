import { getServerSession } from 'next-auth'
import { authOptions } from './auth'

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  return session
}

export async function requireModerator() {
  const session = await requireAuth()
  const role = session.user.role as string
  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    throw new Error('Forbidden: Moderator only')
  }
  return session
}

/** @deprecated use requireModerator */
export async function requireStaff() {
  return requireModerator()
}
