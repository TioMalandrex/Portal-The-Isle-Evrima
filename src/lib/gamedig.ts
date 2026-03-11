import { GameDig, QueryResult } from 'gamedig'

export interface ServerStatus {
  online: boolean
  players: number
  maxPlayers: number
  map: string
  ping: number
  name: string
}

/**
 * Query a The Isle: Evrima server using gamedig.
 * Returns live status or an offline status object on failure.
 */
export async function queryServer(ip: string, port: number): Promise<ServerStatus> {
  try {
    const result: QueryResult = await GameDig.query({
      type: 'theisle',
      host: ip,
      port: port,
    })

    return {
      online: true,
      players: result.players.length,
      maxPlayers: result.maxplayers,
      map: result.map ?? 'Unknown',
      ping: Math.round(result.ping),
      name: result.name,
    }
  } catch {
    return {
      online: false,
      players: 0,
      maxPlayers: 0,
      map: '',
      ping: 0,
      name: '',
    }
  }
}
