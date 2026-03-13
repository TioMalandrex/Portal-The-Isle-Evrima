import { NextRequest, NextResponse } from 'next/server'
import { after } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { queryServer } from '@/lib/gamedig'
import { queryServerFromGameMonitoring } from '@/lib/gamemonitoring'
import { cacheSet, cacheGetMany, SERVER_STATUS_KEY, SERVER_STATUS_TTL } from '@/lib/redis'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

/** How many seconds until a server's status is considered stale and needs a live refresh */
const STALE_THRESHOLD_SECONDS = 120

interface CachedStatus {
  online: boolean
  players: number
  maxPlayers: number
  ping: number
  map: string
}

/** GET /api/servidores — List all registered servers, merging live status from Redis cache */
export async function GET() {
  const payload = await getPayload({ config: configPromise })

  // Fetch all non-banned servers — including offline ones so they remain visible
  const { docs } = await payload.find({
    collection: 'servers',
    where: {
      status: {
        in: ['active', 'pending', 'offline'],
      },
    },
    sort: '-isFeatured',
    limit: 100,
  })

  // Bulk-fetch cached statuses from Redis in one round-trip
  const cacheKeys = docs.map((s) => SERVER_STATUS_KEY(String(s.id)))
  const cachedStatuses = await cacheGetMany<CachedStatus>(cacheKeys)

  // Merge cache data into each server's record so callers get fresh player counts
  const servers = docs.map((server, i) => {
    const cached = cachedStatuses[i]
    if (!cached) return server

    // Decide the display status based on cache:
    // - 'pending' can only move to 'active' (never force it to 'offline' from cache alone)
    // - 'active' / 'offline' follow the live result
    const mergedStatus =
      server.status === 'pending'
        ? cached.online
          ? 'active'
          : 'pending'
        : cached.online
          ? 'active'
          : 'offline'

    return {
      ...server,
      currentPlayers: cached.players,
      map: cached.map || server.map,
      status: mergedStatus,
    }
  })

  // Identify servers whose status is stale (not checked recently)
  const staleThreshold = new Date(Date.now() - STALE_THRESHOLD_SECONDS * 1000)
  const staleServers = docs.filter((s) => {
    if (!s.lastCheckedAt) return true
    return new Date(s.lastCheckedAt) < staleThreshold
  })

  if (staleServers.length > 0) {
    // Refresh stale servers in the background after the response is sent
    after(async () => {
      const refreshPayload = await getPayload({ config: configPromise })
      await Promise.allSettled(
        staleServers.map(async (server) => {
          const id = String(server.id)
          const status = server.gamemonitoringId
            ? await queryServerFromGameMonitoring(server.gamemonitoringId)
            : await queryServer(server.ip, server.port)

          // Only promote pending→active; never demote pending→offline.
          // active and offline transition freely based on live query.
          const newStatus = status.online
            ? 'active'
            : server.status === 'pending'
              ? 'pending'
              : 'offline'

          await refreshPayload.update({
            collection: 'servers',
            id,
            data: {
              currentPlayers: status.players,
              status: newStatus,
              map: status.map || server.map,
              lastCheckedAt: new Date().toISOString(),
            },
          })
          await cacheSet(
            SERVER_STATUS_KEY(id),
            {
              online: status.online,
              players: status.players,
              maxPlayers: server.maxPlayers,
              ping: status.ping,
              map: status.map || server.map,
            },
            SERVER_STATUS_TTL,
          )
        }),
      )
    })
  }

  return NextResponse.json({ servers })
}

/** POST /api/servidores — Register a new server */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Não autorizado. Faça login com Discord.' }, { status: 401 })
  }

  const body = await request.json()
  const { name, region, maxPlayers, description, rules, discordUrl, website, gamemonitoringId } = body
  let { ip, port } = body

  if (!name || !region) {
    return NextResponse.json({ error: 'Campos obrigatórios: name, region' }, { status: 400 })
  }

  // Validate gamemonitoringId if provided
  const parsedGmId = gamemonitoringId ? Number(gamemonitoringId) : undefined
  if (gamemonitoringId !== undefined && gamemonitoringId !== '' && (!parsedGmId || isNaN(parsedGmId))) {
    return NextResponse.json({ error: 'ID do gamemonitoring.net inválido (deve ser um número)' }, { status: 400 })
  }

  // Query server to verify it exists — prefer gamemonitoring.net when ID is provided
  const gmStatus = parsedGmId ? await queryServerFromGameMonitoring(parsedGmId) : null
  const status = gmStatus ?? (await queryServer(ip, Number(port)))

  // When using gamemonitoring.net integration, auto-fill ip/port from the API response
  if (gmStatus) {
    if (!ip) ip = gmStatus.ip
    if (!port) port = gmStatus.port
  }

  if (!ip || !port) {
    return NextResponse.json({ error: 'Campos obrigatórios: ip, port (ou informe o ID do gamemonitoring.net)' }, { status: 400 })
  }

  // Validate port range
  if (Number(port) < 1 || Number(port) > 65535) {
    return NextResponse.json({ error: 'Porta inválida (1–65535)' }, { status: 400 })
  }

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
      ...(parsedGmId ? { gamemonitoringId: parsedGmId } : {}),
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
