'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, Filter, Plus, RefreshCw } from 'lucide-react'
import { ServerCard } from '@/components/ui/ServerCard'

interface Server {
  id: string
  name: string
  region: string
  currentPlayers: number
  maxPlayers: number
  map?: string
  status: 'active' | 'pending' | 'offline' | 'banned'
  description?: string
  isFeatured?: boolean
}

const REGIONS = [
  { value: 'all', label: 'Todas as Regiões' },
  { value: 'BR', label: '🇧🇷 Brasil' },
  { value: 'AR', label: '🇦🇷 Argentina' },
  { value: 'CL', label: '🇨🇱 Chile' },
  { value: 'MX', label: '🇲🇽 México' },
  { value: 'LATAM', label: '🌎 Outro LATAM' },
]

const STATUS_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: '✅ Online' },
  { value: 'pending', label: '⏳ Pendente' },
  { value: 'offline', label: '🔴 Offline' },
]

export default function ServidoresPage() {
  const [servers, setServers] = useState<Server[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [regionFilter, setRegionFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showFilters, setShowFilters] = useState(false)

  const fetchServers = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/servidores')
      const data = await res.json()
      setServers(data.servers ?? [])
    } catch {
      setServers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchServers()
    // Auto-refresh every 60 seconds so updated player counts appear
    const interval = setInterval(fetchServers, 60_000)
    return () => clearInterval(interval)
  }, [])

  const filtered = servers.filter((s) => {
    if (regionFilter !== 'all' && s.region !== regionFilter) return false
    if (statusFilter !== 'all' && s.status !== statusFilter) return false
    if (search && !s.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    if (a.isFeatured && !b.isFeatured) return -1
    if (!a.isFeatured && b.isFeatured) return 1
    if (a.status === 'active' && b.status !== 'active') return -1
    if (a.status !== 'active' && b.status === 'active') return 1
    return b.currentPlayers - a.currentPlayers
  })

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">Servidores LATAM</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {servers.length} servidor{servers.length !== 1 ? 'es' : ''} cadastrado{servers.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchServers}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-charcoal-600 bg-charcoal-800 hover:bg-charcoal-700 text-gray-400 text-xs transition-colors"
            title="Atualizar"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link
            href="/cadastrar-servidor"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white text-xs font-medium transition-colors"
          >
            <Plus size={13} />
            Cadastrar Servidor
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar servidor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-charcoal-600 bg-charcoal-800 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-jungle-500 transition-colors"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs transition-colors ${
              showFilters || regionFilter !== 'all' || statusFilter !== 'all'
                ? 'border-jungle-500 bg-jungle-500/10 text-jungle-400'
                : 'border-charcoal-600 bg-charcoal-800 text-gray-400 hover:bg-charcoal-700'
            }`}
          >
            <Filter size={13} />
            Filtros
            {(regionFilter !== 'all' || statusFilter !== 'all') && (
              <span className="w-4 h-4 rounded-full bg-jungle-500 text-charcoal-900 text-[10px] font-bold flex items-center justify-center">
                {[regionFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 p-4 rounded-lg border border-charcoal-700 bg-charcoal-800/50">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Região</label>
              <div className="flex flex-wrap gap-1.5">
                {REGIONS.map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setRegionFilter(r.value)}
                    className={`px-2.5 py-1 rounded text-xs transition-colors ${
                      regionFilter === r.value
                        ? 'bg-jungle-600 text-white'
                        : 'bg-charcoal-700 text-gray-400 hover:bg-charcoal-600'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Status</label>
              <div className="flex flex-wrap gap-1.5">
                {STATUS_FILTERS.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setStatusFilter(s.value)}
                    className={`px-2.5 py-1 rounded text-xs transition-colors ${
                      statusFilter === s.value
                        ? 'bg-jungle-600 text-white'
                        : 'bg-charcoal-700 text-gray-400 hover:bg-charcoal-600'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-charcoal-800 animate-pulse border border-charcoal-700" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-4xl mb-3">🦕</span>
          <p className="text-sm font-medium text-gray-400 mb-1">Nenhum servidor encontrado</p>
          <p className="text-xs text-gray-600 mb-4">Tente ajustar os filtros ou cadastre seu servidor!</p>
          <Link
            href="/cadastrar-servidor"
            className="px-4 py-2 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white text-xs font-medium transition-colors"
          >
            Cadastrar Servidor
          </Link>
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-600 mb-4">{sorted.length} resultado{sorted.length !== 1 ? 's' : ''}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sorted.map((server) => (
              <ServerCard
                key={server.id}
                id={server.id}
                name={server.name}
                region={server.region}
                currentPlayers={server.currentPlayers}
                maxPlayers={server.maxPlayers}
                map={server.map}
                status={server.status}
                description={server.description}
                isFeatured={server.isFeatured}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
