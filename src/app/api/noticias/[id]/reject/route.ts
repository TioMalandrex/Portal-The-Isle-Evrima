import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions)
  const role = session?.user?.role ?? ''

  if (!['MODERATOR', 'ADMIN'].includes(role)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const rejectionReason: string | undefined = body.rejectionReason

  const payload = await getPayload({ config: configPromise })

  await payload.update({
    collection: 'news',
    id,
    data: {
      approvalStatus: 'rejected',
      ...(rejectionReason ? { rejectionReason } : {}),
    },
  })

  return NextResponse.json({ success: true, id, status: 'rejected' })
}
