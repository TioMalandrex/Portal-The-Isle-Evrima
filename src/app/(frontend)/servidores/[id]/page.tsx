import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Users, Map, Wifi, WifiOff, ExternalLink, Shield, Calendar } from 'lucide-react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

const REGION_FLAGS: Record<string, string> = {
  BR: '🇧🇷',
  AR: '🇦🇷',
  CL: '🇨🇱',
  MX: '🇲🇽',
  LATAM: '🌎',
}

export default async function ServerDetailPage({ params }: PageProps) {
  const { id } = await params

  let server
  try {
    const payload = await getPayload({ config: configPromise })
    server = await payload.findByID({ collection: 'servers', id })
  } catch {
    notFound()
  }

  if (!server) notFound()

  const isOnline = server.status === 'active'
  const occupancyPct = server.maxPlayers > 0
    ? Math.min(100, Math.round(((server.currentPlayers ?? 0) / server.maxPlayers) * 100))
    : 0

  const barColor = occupancyPct >= 90 ? 'bg-red-500' : occupancyPct >= 70 ? 'bg-yellow-500' : 'bg-jungle-500'

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link
        href="/servidores"
        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-jungle-400 transition-colors mb-6"
      >
        <ArrowLeft size={13} />
        Voltar para Servidores
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Header card */}
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-xl font-bold text-white mb-1">{server.name}</h1>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-gray-500">
                    {REGION_FLAGS[server.region] ?? '🌎'} {server.region}
                  </span>
                  <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                    isOnline ? 'bg-jungle-600/30 text-jungle-400' : 'bg-red-600/30 text-red-400'
                  }`}>
                    {isOnline ? <Wifi size={10} /> : <WifiOff size={10} />}
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>

            {server.description && (
              <p className="text-sm text-gray-400 leading-relaxed mb-4">{server.description}</p>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="rounded-lg bg-charcoal-700/50 p-3">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                  <Users size={12} />
                  Jogadores
                </div>
                <div className="text-lg font-bold text-white">
                  {server.currentPlayers ?? 0}
                  <span className="text-sm font-normal text-gray-500">/{server.maxPlayers}</span>
                </div>
              </div>
              {server.map && (
                <div className="rounded-lg bg-charcoal-700/50 p-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                    <Map size={12} />
                    Mapa Atual
                  </div>
                  <div className="text-sm font-semibold text-white truncate">{server.map}</div>
                </div>
              )}
            </div>

            {/* Occupancy bar */}
            <div className="mb-1">
              <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                <span>Ocupação</span>
                <span>{occupancyPct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-charcoal-600 overflow-hidden">
                <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${occupancyPct}%` }} />
              </div>
            </div>
          </div>

          {/* Rules */}
          {server.rules && (
            <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white mb-3">
                <Shield size={15} className="text-jungle-400" />
                Regras do Servidor
              </h2>
              <pre className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap font-sans">
                {server.rules}
              </pre>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Connect */}
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-4">
            <h2 className="text-sm font-semibold text-white mb-3">Conectar</h2>
            <div className="rounded-lg bg-charcoal-700 p-3 mb-3 font-mono text-xs text-jungle-400 break-all">
              {server.ip}:{server.port}
            </div>
            <p className="text-[10px] text-gray-600">
              Abra o The Isle, vá em &quot;Servers&quot; e busque pelo IP acima ou use o console: connect {server.ip}:{server.port}
            </p>
          </div>

          {/* Links */}
          {(server.discordUrl || server.website) && (
            <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-4">
              <h2 className="text-sm font-semibold text-white mb-3">Links</h2>
              <div className="space-y-2">
                {server.discordUrl && (
                  <a
                    href={server.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#5865F2]/20 hover:bg-[#5865F2]/30 text-[#7289DA] text-xs transition-colors"
                  >
                    Discord
                    <ExternalLink size={11} className="ml-auto" />
                  </a>
                )}
                {server.website && (
                  <a
                    href={server.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-charcoal-700 hover:bg-charcoal-600 text-gray-300 text-xs transition-colors"
                  >
                    Website
                    <ExternalLink size={11} className="ml-auto" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Meta */}
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-4 space-y-2">
            {server.ownerName && (
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Dono</span>
                <span className="text-gray-300">{server.ownerName}</span>
              </div>
            )}
            {server.lastCheckedAt && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500 flex items-center gap-1">
                  <Calendar size={10} />
                  Última verificação
                </span>
                <span className="text-gray-400">
                  {new Date(server.lastCheckedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
