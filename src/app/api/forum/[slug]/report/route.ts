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

  // ── Discord webhook notification (staff channel) ──────────────────────────
  // Activated via DISCORD_STAFF_WEBHOOK_URL env var.
  // Sends a structured embed card to the configured Discord channel whenever a
  // new forum report is submitted, so staff are alerted without needing to
  // check the admin panel manually.
  const webhookUrl = process.env.DISCORD_STAFF_WEBHOOK_URL
  if (webhookUrl) {
    const targetLabel = replyId
      ? `Resposta \`${replyId}\` no tópico \`${slug}\``
      : `Tópico \`${slug}\``

    const embedPayload = {
      embeds: [
        {
          title: '🚨 Nova Denúncia no Fórum',
          color: 0x8b2020, // blood-600
          fields: [
            { name: 'Alvo', value: targetLabel, inline: false },
            { name: 'Motivo', value: reason.trim().slice(0, 500), inline: false },
            { name: 'Denunciante', value: session.user.name ?? session.user.id, inline: true },
          ],
          timestamp: new Date().toISOString(),
          footer: { text: 'Portal The Isle LATAM — Moderação' },
        },
      ],
    }

    // Fire-and-forget — do not await so the response is not delayed.
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(embedPayload),
    }).catch(() => {
      // Swallow errors to avoid impacting report submission.
    })
  }

  return NextResponse.json({ report }, { status: 201 })
}
