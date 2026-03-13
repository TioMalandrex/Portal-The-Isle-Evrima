import type { ServerStatus } from './gamedig'

const GAMEMONITORING_API = 'https://api.gamemonitoring.net/servers'

interface GameMonitoringResponse {
  response: {
    id: number
    ip: string
    port: number
    name: string
    numplayers: number
    maxplayers: number
    map: string | null
    status: boolean
    version: string | null
    country: string | null
    language: string | null
  }
}

/**
 * Query a The Isle: Evrima server using the gamemonitoring.net API.
 * Returns live status or an offline status object on failure.
 */
export async function queryServerFromGameMonitoring(
  gamemonitoringId: number | string,
): Promise<ServerStatus> {
  try {
    const res = await fetch(`${GAMEMONITORING_API}/${gamemonitoringId}`, {
      next: { revalidate: 0 },
      signal: AbortSignal.timeout(10000),
    })

    if (!res.ok) {
      return offlineStatus()
    }

    const data: GameMonitoringResponse = await res.json()
    const { response } = data

    return {
      online: response.status === true,
      players: response.numplayers ?? 0,
      maxPlayers: response.maxplayers ?? 0,
      map: response.map ?? '',
      ping: 0,
      name: response.name ?? '',
    }
  } catch {
    return offlineStatus()
  }
}

function offlineStatus(): ServerStatus {
  return {
    online: false,
    players: 0,
    maxPlayers: 0,
    map: '',
    ping: 0,
    name: '',
  }
}
