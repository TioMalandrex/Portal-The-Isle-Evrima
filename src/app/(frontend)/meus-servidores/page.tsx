'use client'

import React, { useEffect, useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Link from 'next/link'
import { Server, Plus, Edit } from 'lucide-react'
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

export default function MeusServidoresPage() {
  const { data: session, status } = useSession()
  const [servers, setServers] = useState<Server[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session?.user?.id) return
    fetch('/api/servidores')
      .then((res) => res.json())
      .then((data) => {
        const mine = (data.servers ?? []).filter(
          (s: { ownerId?: string }) => s.ownerId === session.user?.id,
        )
        setServers(mine)
      })
      .catch(() => setServers([]))
      .finally(() => setLoading(false))
  }, [session])

  if (status === 'unauthenticated') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-lg font-bold text-white mb-2">Login necessário</h1>
        <button
          onClick={() => signIn('discord')}
          className="px-5 py-2.5 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] text-white text-sm font-medium"
        >
          Entrar com Discord
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Server size={20} className="text-jungle-400" />
            Meus Servidores
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Gerencie os servidores que você cadastrou</p>
        </div>
        <Link
          href="/cadastrar-servidor"
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white text-xs font-medium transition-colors"
        >
          <Plus size={13} />
          Novo Servidor
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-charcoal-800 animate-pulse border border-charcoal-700" />
          ))}
        </div>
      ) : servers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-charcoal-700 bg-charcoal-800">
          <Server size={32} className="text-gray-600 mb-3" />
          <p className="text-sm font-medium text-gray-400 mb-1">Você ainda não tem servidores</p>
          <p className="text-xs text-gray-600 mb-4">Cadastre seu servidor The Isle para a comunidade!</p>
          <Link
            href="/cadastrar-servidor"
            className="px-4 py-2 rounded-lg bg-jungle-600 hover:bg-jungle-500 text-white text-xs font-medium transition-colors"
          >
            Cadastrar Servidor
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {servers.map((server) => (
            <div key={server.id} className="relative group">
              <ServerCard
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
              {/* Management actions overlay */}
              <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Link
                  href={`/admin/collections/servers/${server.id}`}
                  target="_blank"
                  className="p-1.5 rounded bg-charcoal-900/90 text-gray-400 hover:text-white transition-colors"
                  title="Editar no Admin"
                >
                  <Edit size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
