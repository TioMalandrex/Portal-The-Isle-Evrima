import { getServerSession } from 'next-auth'
import { authOptions } from './auth'

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  return session
}

export async function requireStaff() {
  const session = await requireAuth()
  const role = session.user.role as string
  if (!['STAFF', 'ADMIN'].includes(role)) {
    throw new Error('Forbidden: Staff only')
  }
  return session
}
