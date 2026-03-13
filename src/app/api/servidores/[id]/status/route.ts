import { NextRequest, NextResponse } from 'next/server'
import { queryServer } from '@/lib/gamedig'
import { queryServerFromGameMonitoring } from '@/lib/gamemonitoring'
import { cacheGet, cacheSet, SERVER_STATUS_KEY, SERVER_STATUS_TTL } from '@/lib/redis'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

/** GET /api/servidores/[id]/status — Get cached or live status for a server */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  // Try cache first
  const cached = await cacheGet<{
    online: boolean
    players: number
    maxPlayers: number
    ping: number
    map: string
  }>(SERVER_STATUS_KEY(id))

  if (cached) {
    return NextResponse.json({ ...cached, cached: true })
  }

  // Fetch server record to get IP/port
  const payload = await getPayload({ config: configPromise })
  const server = await payload.findByID({ collection: 'servers', id })

  if (!server) {
    return NextResponse.json({ error: 'Servidor não encontrado' }, { status: 404 })
  }

  const status = server.gamemonitoringId
    ? await queryServerFromGameMonitoring(server.gamemonitoringId)
    : await queryServer(server.ip, server.port)

  // Update Payload record
  await payload.update({
    collection: 'servers',
    id,
    data: {
      currentPlayers: status.players,
      status: status.online ? 'active' : 'offline',
      map: status.map,
      lastCheckedAt: new Date().toISOString(),
    },
  })

  // Cache result
  await cacheSet(
    SERVER_STATUS_KEY(id),
    {
      online: status.online,
      players: status.players,
      maxPlayers: server.maxPlayers,
      ping: status.ping,
      map: status.map,
    },
    SERVER_STATUS_TTL,
  )

  return NextResponse.json({
    online: status.online,
    players: status.players,
    maxPlayers: server.maxPlayers,
    ping: status.ping,
    map: status.map,
    cached: false,
  })
}
