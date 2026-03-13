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
 * Uses the 'tie' game type which invokes the EOS (Epic Online Services)
 * matchmaking protocol — the only protocol Evrima servers support.
 * ('theisle' is the old pre-Evrima game and uses the Valve/UDP protocol.)
 * Returns live status or an offline status object on failure.
 */
export async function queryServer(ip: string, port: number): Promise<ServerStatus> {
  try {
    const result: QueryResult = await GameDig.query({
      type: 'tie',
      host: ip,
      port: port,
      // Give the Epic API enough time to respond
      attemptTimeout: 15000,
      maxRetries: 2,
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
