import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { queryServer } from '@/lib/gamedig'
import { cacheSet, SERVER_STATUS_KEY, SERVER_STATUS_TTL } from '@/lib/redis'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

/** GET /api/servidores — List all active servers */
export async function GET() {
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: 'servers',
    where: {
      status: {
        in: ['active', 'pending'],
      },
    },
    sort: '-isFeatured',
    limit: 100,
  })

  return NextResponse.json({ servers: docs })
}

/** POST /api/servidores — Register a new server */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado. Faça login com Discord.' }, { status: 401 })
  }

  const body = await request.json()
  const { name, ip, port, region, maxPlayers, description, rules, discordUrl, website } = body

  if (!name || !ip || !port || !region) {
    return NextResponse.json({ error: 'Campos obrigatórios: name, ip, port, region' }, { status: 400 })
  }

  // Validate port range
  if (port < 1 || port > 65535) {
    return NextResponse.json({ error: 'Porta inválida (1–65535)' }, { status: 400 })
  }

  // Query server to verify it exists
  const status = await queryServer(ip, Number(port))

  const payload = await getPayload({ config: configPromise })

  const server = await payload.create({
    collection: 'servers',
    data: {
      name,
      ip,
      port: Number(port),
      region,
      maxPlayers: Number(maxPlayers ?? 100),
      currentPlayers: status.online ? status.players : 0,
      map: status.online ? status.map : '',
      status: status.online ? 'active' : 'pending',
      description: description ?? '',
      rules: rules ?? '',
      discordUrl: discordUrl ?? '',
      website: website ?? '',
      ownerId: session.user.id,
      ownerName: session.user.name ?? 'Desconhecido',
      lastCheckedAt: new Date().toISOString(),
    },
  })

  // Cache initial status
  await cacheSet(
    SERVER_STATUS_KEY(String(server.id)),
    {
      online: status.online,
      players: status.players,
      maxPlayers: status.maxPlayers,
      ping: status.ping,
      map: status.map,
    },
    SERVER_STATUS_TTL,
  )

  return NextResponse.json({ server }, { status: 201 })
}
