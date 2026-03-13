'use client'

import React, { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Server, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

const REGIONS = [
  { value: 'BR', label: '🇧🇷 Brasil' },
  { value: 'AR', label: '🇦🇷 Argentina' },
  { value: 'CL', label: '🇨🇱 Chile' },
  { value: 'MX', label: '🇲🇽 México' },
  { value: 'LATAM', label: '🌎 Outro LATAM' },
]

type SubmitState = 'idle' | 'validating' | 'success' | 'error'

export default function CadastrarServidorPage() {
  const { status } = useSession()
  const router = useRouter()

  const [form, setForm] = useState({
    name: '',
    ip: '',
    port: '7777',
    region: 'BR',
    maxPlayers: '100',
    description: '',
    rules: '',
    discordUrl: '',
    website: '',
    gamemonitoringId: '',
  })
  const [submitState, setSubmitState] = useState<SubmitState>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [serverStatus, setServerStatus] = useState<{ online: boolean; players: number } | null>(null)

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }))

  if (status === 'unauthenticated') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="w-12 h-12 rounded-full bg-charcoal-700 flex items-center justify-center mx-auto mb-4">
          <Server size={22} className="text-gray-500" />
        </div>
        <h1 className="text-lg font-bold text-white mb-2">Login necessário</h1>
        <p className="text-sm text-gray-500 mb-6">
          Você precisa estar logado com Discord para cadastrar um servidor.
        </p>
        <button
          onClick={() => signIn('discord')}
          className="px-5 py-2.5 rounded-lg bg-[#5865F2] hover:bg-[#4752c4] text-white text-sm font-medium transition-colors"
        >
          Entrar com Discord
        </button>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg('')
    setServerStatus(null)
    setSubmitState('validating')

    try {
      const res = await fetch('/api/servidores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          port: Number(form.port),
          maxPlayers: Number(form.maxPlayers),
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setErrorMsg(data.error ?? 'Erro ao cadastrar servidor.')
        setSubmitState('error')
        return
      }

      setServerStatus({
        online: data.server?.status === 'active',
        players: data.server?.currentPlayers ?? 0,
      })
      setSubmitState('success')

      setTimeout(() => router.push('/servidores'), 3000)
    } catch {
      setErrorMsg('Erro inesperado. Verifique sua conexão e tente novamente.')
      setSubmitState('error')
    }
  }

  if (submitState === 'success') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <CheckCircle size={40} className="text-jungle-400 mx-auto mb-4" />
        <h1 className="text-lg font-bold text-white mb-2">Servidor Cadastrado!</h1>
        {serverStatus?.online ? (
          <p className="text-sm text-jungle-400 mb-2">✅ Servidor encontrado e marcado como Ativo</p>
        ) : (
          <p className="text-sm text-yellow-400 mb-2">⏳ Servidor não respondeu — marcado como Pendente</p>
        )}
        <p className="text-xs text-gray-600">Redirecionando para a lista de servidores...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
      <Link
        href="/servidores"
        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-jungle-400 transition-colors mb-6"
      >
        <ArrowLeft size={13} />
        Voltar para Servidores
      </Link>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
          <Server size={20} className="text-jungle-400" />
          Cadastrar Servidor
        </h1>
        <p className="text-sm text-gray-500">
          Preencha os dados abaixo. O sistema verificará automaticamente se o servidor está online.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic info */}
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-300">Informações Básicas</h2>

          <Field label="Nome do Servidor *">
            <input
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Ex: Dino Survival BR #1"
              maxLength={60}
              required
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="IP / Hostname *">
              <input
                type="text"
                value={form.ip}
                onChange={(e) => update('ip', e.target.value)}
                placeholder="123.45.67.89"
                required
                className={inputCls}
              />
            </Field>
            <Field label="Porta *">
              <input
                type="number"
                value={form.port}
                onChange={(e) => update('port', e.target.value)}
                min={1}
                max={65535}
                required
                className={inputCls}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Região *">
              <select value={form.region} onChange={(e) => update('region', e.target.value)} className={selectCls}>
                {REGIONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Máximo de Jogadores *">
              <input
                type="number"
                value={form.maxPlayers}
                onChange={(e) => update('maxPlayers', e.target.value)}
                min={1}
                max={500}
                required
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Descrição">
            <textarea
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Descreva brevemente seu servidor..."
              rows={3}
              maxLength={300}
              className={`${inputCls} resize-none`}
            />
          </Field>
        </div>

        {/* Rules & Links */}
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-800 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-300">Regras e Links</h2>

          <Field label="Regras do Servidor">
            <textarea
              value={form.rules}
              onChange={(e) => update('rules', e.target.value)}
              placeholder="Liste as regras do servidor, uma por linha..."
              rows={5}
              className={`${inputCls} resize-none`}
            />
          </Field>

          <Field label="Link do Discord">
            <input
              type="url"
              value={form.discordUrl}
              onChange={(e) => update('discordUrl', e.target.value)}
              placeholder="https://discord.gg/..."
              className={inputCls}
            />
          </Field>

          <Field label="Website">
            <input
              type="url"
              value={form.website}
              onChange={(e) => update('website', e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </Field>

          <Field label="ID no gamemonitoring.net (opcional)">
            <input
              type="number"
              value={form.gamemonitoringId}
              onChange={(e) => update('gamemonitoringId', e.target.value)}
              placeholder="Ex: 10771775"
              min={1}
              className={inputCls}
            />
            <p className="mt-1 text-xs text-gray-600">
              Encontre o ID na URL do seu servidor em{' '}
              <a
                href="https://gamemonitoring.net"
                target="_blank"
                rel="noopener noreferrer"
                className="text-jungle-400 hover:underline"
              >
                gamemonitoring.net
              </a>
              . Quando informado, o status é consultado via esta API em vez de gamedig.
            </p>
          </Field>
        </div>

        {/* Info box */}
        <div className="flex gap-3 px-4 py-3 rounded-lg border border-jungle-500/20 bg-jungle-500/5">
          <CheckCircle size={16} className="text-jungle-400 shrink-0 mt-0.5" />
          <p className="text-xs text-gray-400 leading-relaxed">
            Ao enviar, o sistema tentará conectar ao seu servidor para verificar se está online. 
            Se não estiver acessível no momento, ele será marcado como <strong className="text-yellow-400">Pendente</strong> e reavaliado automaticamente.
          </p>
        </div>

        {submitState === 'error' && errorMsg && (
          <div className="flex items-start gap-2 px-4 py-3 rounded-lg border border-red-500/30 bg-red-500/10">
            <AlertCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{errorMsg}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitState === 'validating'}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-jungle-600 hover:bg-jungle-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
        >
          {submitState === 'validating' ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Verificando servidor...
            </>
          ) : (
            <>
              <Server size={15} />
              Cadastrar Servidor
            </>
          )}
        </button>
      </form>
    </div>
  )
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-charcoal-600 bg-charcoal-900 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-jungle-500 transition-colors'

const selectCls =
  'w-full px-3 py-2 rounded-lg border border-charcoal-600 bg-charcoal-900 text-sm text-gray-200 focus:outline-none focus:border-jungle-500 transition-colors'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
