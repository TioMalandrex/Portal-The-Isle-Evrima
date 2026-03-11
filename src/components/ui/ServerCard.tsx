import React from 'react'
import Link from 'next/link'
import { Users, Map, Wifi, WifiOff, Star } from 'lucide-react'

const REGION_FLAGS: Record<string, string> = {
  BR: '🇧🇷',
  AR: '🇦🇷',
  CL: '🇨🇱',
  MX: '🇲🇽',
  LATAM: '🌎',
}

const REGION_LABELS: Record<string, string> = {
  BR: 'Brasil',
  AR: 'Argentina',
  CL: 'Chile',
  MX: 'México',
  LATAM: 'LATAM',
}

interface ServerCardProps {
  id: string
  name: string
  region: string
  currentPlayers: number
  maxPlayers: number
  map?: string
  status: 'active' | 'pending' | 'offline' | 'banned'
  description?: string
  ping?: number
  isFeatured?: boolean
}

function OccupancyBar({ current, max }: { current: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((current / max) * 100)) : 0
  const color =
    pct >= 90
      ? 'bg-red-500'
      : pct >= 70
        ? 'bg-yellow-500'
        : 'bg-jungle-500'

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Users size={11} />
          <span>
            {current}/{max}
          </span>
        </div>
        <span className="text-xs text-gray-500">{pct}%</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-charcoal-600 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function ServerCard({
  id,
  name,
  region,
  currentPlayers,
  maxPlayers,
  map,
  status,
  description,
  ping,
  isFeatured,
}: ServerCardProps) {
  const isOnline = status === 'active'

  return (
    <Link href={`/servidores/${id}`} className="block group">
      <article className={`
        relative rounded-xl border bg-charcoal-800 p-4 
        transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg 
        ${isFeatured
          ? 'border-jungle-500/60 shadow-[0_0_12px_rgba(34,197,94,0.15)]'
          : 'border-charcoal-700 hover:border-charcoal-600'
        }
      `}>
        {/* Featured badge */}
        {isFeatured && (
          <div className="absolute -top-2 -right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-jungle-500 text-charcoal-900">
            <Star size={10} fill="currentColor" />
            Destaque
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-white text-sm leading-tight truncate group-hover:text-jungle-400 transition-colors">
              {name}
            </h3>
            {description && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{description}</p>
            )}
          </div>

          {/* Status + Region */}
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <div className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
              isOnline
                ? 'bg-jungle-600/30 text-jungle-400'
                : status === 'pending'
                  ? 'bg-yellow-600/30 text-yellow-400'
                  : 'bg-red-600/30 text-red-400'
            }`}>
              {isOnline ? <Wifi size={10} /> : <WifiOff size={10} />}
              {isOnline ? 'Online' : status === 'pending' ? 'Pendente' : 'Offline'}
            </div>
            <span className="text-xs text-gray-400 bg-charcoal-700 px-1.5 py-0.5 rounded">
              {REGION_FLAGS[region] ?? '🌎'} {REGION_LABELS[region] ?? region}
            </span>
          </div>
        </div>

        {/* Map + Ping */}
        <div className="flex items-center gap-3 mb-3 text-xs text-gray-500">
          {map && (
            <div className="flex items-center gap-1">
              <Map size={11} />
              <span className="truncate max-w-[120px]">{map}</span>
            </div>
          )}
          {ping !== undefined && ping > 0 && (
            <div className={`ml-auto text-xs font-mono ${ping < 80 ? 'text-jungle-400' : ping < 150 ? 'text-yellow-400' : 'text-red-400'}`}>
              {ping}ms
            </div>
          )}
        </div>

        {/* Occupancy bar */}
        <OccupancyBar current={currentPlayers} max={maxPlayers} />
      </article>
    </Link>
  )
}
