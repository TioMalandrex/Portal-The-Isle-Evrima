'use client'

import React, { useState, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronDown, Check, Loader2, User, ShieldAlert, ShieldCheck } from 'lucide-react'

const ROLES = ['USER', 'VERIFIED', 'MODERATOR', 'ADMIN'] as const
type Role = (typeof ROLES)[number]

const ROLE_LABEL: Record<Role, string> = {
  USER: 'Usuário',
  VERIFIED: 'Verificado',
  MODERATOR: 'Moderador',
  ADMIN: 'Administrador',
}

const ROLE_COLOR: Record<Role, string> = {
  USER: 'text-stone-400',
  VERIFIED: 'text-amber-400',
  MODERATOR: 'text-blue-400',
  ADMIN: 'text-blood-400',
}

export type UserRow = {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  username?: string | null
  role: Role
  forumBanned: boolean
  createdAt: string
}

interface RolePickerProps {
  userId: string
  currentRole: Role
  isSelf: boolean
}

function RolePicker({ userId, currentRole, isSelf }: RolePickerProps) {
  const [open, setOpen] = useState(false)
  const [role, setRole] = useState<Role>(currentRole)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSelect = useCallback(
    async (newRole: Role) => {
      if (newRole === role || isSelf) return
      setOpen(false)
      setLoading(true)
      setSuccess(false)
      try {
        const res = await fetch(`/api/admin/users/${userId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: newRole }),
        })
        if (res.ok) {
          setRole(newRole)
          setSuccess(true)
          setTimeout(() => setSuccess(false), 2000)
        }
      } finally {
        setLoading(false)
      }
    },
    [role, isSelf, userId],
  )

  if (isSelf) {
    return (
      <span className={`text-xs font-medium ${ROLE_COLOR[role]}`}>
        {ROLE_LABEL[role]}
      </span>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={loading}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-jungle-800/50 bg-jungle-950/60 hover:border-jungle-700/60 text-xs font-medium transition-colors disabled:opacity-50"
      >
        {loading ? (
          <Loader2 size={11} className="animate-spin text-stone-400" />
        ) : success ? (
          <Check size={11} className="text-jungle-400" />
        ) : null}
        <span className={ROLE_COLOR[role]}>{ROLE_LABEL[role]}</span>
        <ChevronDown size={11} className="text-stone-500" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-40 rounded-xl border border-jungle-800/60 bg-void-900 shadow-soft-lg z-20 overflow-hidden">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => handleSelect(r)}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-jungle-900/30 transition-colors flex items-center justify-between ${
                  r === role ? 'font-semibold' : ''
                }`}
              >
                <span className={ROLE_COLOR[r]}>{ROLE_LABEL[r]}</span>
                {r === role && <Check size={10} className="text-jungle-400" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

interface ForumBanToggleProps {
  userId: string
  isBanned: boolean
  isSelf: boolean
}

function ForumBanToggle({ userId, isBanned, isSelf }: ForumBanToggleProps) {
  const [banned, setBanned] = useState(isBanned)
  const [loading, setLoading] = useState(false)

  const handleToggle = useCallback(async () => {
    if (isSelf) return
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forumBanned: !banned }),
      })
      if (res.ok) {
        setBanned((v) => !v)
      }
    } finally {
      setLoading(false)
    }
  }, [banned, isSelf, userId])

  if (isSelf) return null

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      title={banned ? 'Remover ban do fórum' : 'Banir do fórum'}
      className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-medium transition-colors disabled:opacity-50 ${
        banned
          ? 'border-jungle-700/40 bg-jungle-900/30 text-jungle-300 hover:bg-jungle-800/40'
          : 'border-amber-800/40 bg-amber-900/20 text-amber-500 hover:bg-amber-800/30'
      }`}
    >
      {loading ? (
        <Loader2 size={9} className="animate-spin" />
      ) : banned ? (
        <ShieldCheck size={9} />
      ) : (
        <ShieldAlert size={9} />
      )}
      {banned ? 'Desbanir' : 'Ban Fórum'}
    </button>
  )
}

interface UserTableProps {
  users: UserRow[]
  currentUserId: string
}

export function UserTable({ users, currentUserId }: UserTableProps) {
  return (
    <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
      {users.length === 0 ? (
        <div className="p-8 text-center text-sm text-stone-600">
          Nenhum usuário encontrado.
        </div>
      ) : (
        users.map((user, idx) => {
          const isSelf = user.id === currentUserId
          return (
            <div
              key={user.id}
              className={`flex items-center gap-4 px-5 py-3.5 ${
                idx !== users.length - 1 ? 'border-b border-jungle-900/40' : ''
              } ${isSelf ? 'bg-jungle-950/30' : ''}`}
            >
              {/* Avatar */}
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? 'Avatar'}
                  width={32}
                  height={32}
                  className="rounded-full border border-jungle-700/50 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-jungle-900 border border-jungle-700/50 flex items-center justify-center shrink-0">
                  <User size={14} className="text-jungle-400" />
                </div>
              )}

              {/* Name / username */}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/perfil/${user.id}`}
                  className="text-sm font-medium text-stone-300 hover:text-stone-100 transition-colors truncate block"
                >
                  {user.name ?? user.username ?? 'Desconhecido'}
                  {isSelf && (
                    <span className="ml-2 text-[10px] text-stone-600">(você)</span>
                  )}
                </Link>
                <div className="text-[10px] text-stone-600 truncate">
                  {user.email ?? user.username ?? ''}
                  {' · '}
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : ''}
                </div>
              </div>

              {/* Forum ban toggle */}
              <ForumBanToggle
                userId={user.id}
                isBanned={user.forumBanned}
                isSelf={isSelf}
              />

              {/* Role picker */}
              <RolePicker
                userId={user.id}
                currentRole={user.role}
                isSelf={isSelf}
              />
            </div>
          )
        })
      )}
    </div>
  )
}

interface RolePickerProps {
  userId: string
  currentRole: Role
  isSelf: boolean
}

function RolePicker({ userId, currentRole, isSelf }: RolePickerProps) {
  const [open, setOpen] = useState(false)
  const [role, setRole] = useState<Role>(currentRole)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSelect = useCallback(
    async (newRole: Role) => {
      if (newRole === role || isSelf) return
      setOpen(false)
      setLoading(true)
      setSuccess(false)
      try {
        const res = await fetch(`/api/admin/users/${userId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: newRole }),
        })
        if (res.ok) {
          setRole(newRole)
          setSuccess(true)
          setTimeout(() => setSuccess(false), 2000)
        }
      } finally {
        setLoading(false)
      }
    },
    [role, isSelf, userId],
  )

  if (isSelf) {
    return (
      <span className={`text-xs font-medium ${ROLE_COLOR[role]}`}>
        {ROLE_LABEL[role]}
      </span>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={loading}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-jungle-800/50 bg-jungle-950/60 hover:border-jungle-700/60 text-xs font-medium transition-colors disabled:opacity-50"
      >
        {loading ? (
          <Loader2 size={11} className="animate-spin text-stone-400" />
        ) : success ? (
          <Check size={11} className="text-jungle-400" />
        ) : null}
        <span className={ROLE_COLOR[role]}>{ROLE_LABEL[role]}</span>
        <ChevronDown size={11} className="text-stone-500" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-40 rounded-xl border border-jungle-800/60 bg-void-900 shadow-soft-lg z-20 overflow-hidden">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => handleSelect(r)}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-jungle-900/30 transition-colors flex items-center justify-between ${
                  r === role ? 'font-semibold' : ''
                }`}
              >
                <span className={ROLE_COLOR[r]}>{ROLE_LABEL[r]}</span>
                {r === role && <Check size={10} className="text-jungle-400" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

interface UserTableProps {
  users: UserRow[]
  currentUserId: string
}

export function UserTable({ users, currentUserId }: UserTableProps) {
  return (
    <div className="rounded-xl border border-jungle-800/40 bg-void-900 overflow-hidden">
      {users.length === 0 ? (
        <div className="p-8 text-center text-sm text-stone-600">
          Nenhum usuário encontrado.
        </div>
      ) : (
        users.map((user, idx) => {
          const isSelf = user.id === currentUserId
          return (
            <div
              key={user.id}
              className={`flex items-center gap-4 px-5 py-3.5 ${
                idx !== users.length - 1 ? 'border-b border-jungle-900/40' : ''
              } ${isSelf ? 'bg-jungle-950/30' : ''}`}
            >
              {/* Avatar */}
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? 'Avatar'}
                  width={32}
                  height={32}
                  className="rounded-full border border-jungle-700/50 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-jungle-900 border border-jungle-700/50 flex items-center justify-center shrink-0">
                  <User size={14} className="text-jungle-400" />
                </div>
              )}

              {/* Name / username */}
              <div className="flex-1 min-w-0">
                <Link
                  href={`/perfil/${user.id}`}
                  className="text-sm font-medium text-stone-300 hover:text-stone-100 transition-colors truncate block"
                >
                  {user.name ?? user.username ?? 'Desconhecido'}
                  {isSelf && (
                    <span className="ml-2 text-[10px] text-stone-600">(você)</span>
                  )}
                </Link>
                <div className="text-[10px] text-stone-600 truncate">
                  {user.email ?? user.username ?? ''}
                  {' · '}
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : ''}
                </div>
              </div>

              {/* Role picker */}
              <RolePicker
                userId={user.id}
                currentRole={user.role}
                isSelf={isSelf}
              />
            </div>
          )
        })
      )}
    </div>
  )
}
