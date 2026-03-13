import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface RouteContext {
  params: Promise<{ slug: string }>
}

/** POST /api/forum/[slug]/report — submit a report on a post or reply */
export async function POST(request: NextRequest, { params }: RouteContext) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado. Faça login com Discord.' }, { status: 401 })
  }

  const { slug } = await params
  const body = await request.json()
  const { reason, replyId } = body as { reason: string; replyId?: string }

  if (!reason?.trim()) {
    return NextResponse.json({ error: 'Motivo da denúncia é obrigatório.' }, { status: 400 })
  }
  if (reason.trim().length > 500) {
    return NextResponse.json({ error: 'Motivo muito longo (máx. 500 caracteres).' }, { status: 400 })
  }

  // Prevent duplicate pending reports from the same user on the same target
  const existing = await prisma.forumReport.findFirst({
    where: {
      reporterId: session.user.id,
      postSlug: slug,
      replyId: replyId ?? null,
      status: 'PENDING',
    },
  })

  if (existing) {
    return NextResponse.json(
      { error: 'Você já enviou uma denúncia pendente para este conteúdo.' },
      { status: 409 },
    )
  }

  const report = await prisma.forumReport.create({
    data: {
      reporterId: session.user.id,
      postSlug: slug,
      replyId: replyId ?? null,
      reason: reason.trim(),
    },
  })

  return NextResponse.json({ report }, { status: 201 })
}
