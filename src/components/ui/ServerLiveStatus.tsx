'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { Users, Map, Wifi, WifiOff, RefreshCw } from 'lucide-react'

interface LiveStatus {
  online: boolean
  players: number
  maxPlayers: number
  ping: number
  map: string
  cached?: boolean
}

interface ServerLiveStatusProps {
  serverId: string
  /** Initial values from the DB (shown while the live fetch is in progress) */
  initialPlayers: number
  initialMaxPlayers: number
  initialMap?: string
  initialOnline: boolean
}

/** Fetches and auto-refreshes live server status from the status API endpoint */
export function ServerLiveStatus({
  serverId,
  initialPlayers,
  initialMaxPlayers,
  initialMap,
  initialOnline,
}: ServerLiveStatusProps) {
  const [status, setStatus] = useState<LiveStatus>({
    online: initialOnline,
    players: initialPlayers,
    maxPlayers: initialMaxPlayers,
    map: initialMap ?? '',
    ping: 0,
  })
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/servidores/${serverId}/status`)
      if (res.ok) {
        const data: LiveStatus = await res.json()
        setStatus(data)
      }
    } catch {
      // keep existing state on error
    } finally {
      setLoading(false)
    }
  }, [serverId])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 60_000)
    return () => clearInterval(interval)
  }, [refresh])

  const isOnline = status.online
  const occupancyPct =
    status.maxPlayers > 0
      ? Math.min(100, Math.round((status.players / status.maxPlayers) * 100))
      : 0
  const barColor =
    occupancyPct >= 90 ? 'bg-red-500' : occupancyPct >= 70 ? 'bg-yellow-500' : 'bg-jungle-500'

  return (
    <>
      {/* Online badge */}
      <span
        className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
          isOnline ? 'bg-jungle-600/30 text-jungle-400' : 'bg-red-600/30 text-red-400'
        }`}
      >
        {loading ? (
          <RefreshCw size={10} className="animate-spin" />
        ) : isOnline ? (
          <Wifi size={10} />
        ) : (
          <WifiOff size={10} />
        )}
        {isOnline ? 'Online' : 'Offline'}
      </span>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4 mt-4">
        <div className="rounded-lg bg-charcoal-700/50 p-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
            <Users size={12} />
            Jogadores
          </div>
          <div className="text-lg font-bold text-white">
            {loading ? (
              <span className="inline-block w-8 h-5 rounded bg-charcoal-600 animate-pulse" />
            ) : (
              status.players
            )}
            <span className="text-sm font-normal text-gray-500">/{status.maxPlayers}</span>
          </div>
        </div>
        {(status.map || initialMap) && (
          <div className="rounded-lg bg-charcoal-700/50 p-3">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
              <Map size={12} />
              Mapa Atual
            </div>
            <div className="text-sm font-semibold text-white truncate">
              {status.map || initialMap}
            </div>
          </div>
        )}
      </div>

      {/* Ping */}
      {status.ping > 0 && (
        <div className="mb-4 text-xs text-gray-500">
          Ping:{' '}
          <span
            className={`font-mono font-semibold ${
              status.ping < 80
                ? 'text-jungle-400'
                : status.ping < 150
                  ? 'text-yellow-400'
                  : 'text-red-400'
            }`}
          >
            {status.ping}ms
          </span>
        </div>
      )}

      {/* Occupancy bar */}
      <div className="mb-1">
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>Ocupação</span>
          <span>{occupancyPct}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-charcoal-600 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${barColor}`}
            style={{ width: `${occupancyPct}%` }}
          />
        </div>
      </div>
    </>
  )
}
