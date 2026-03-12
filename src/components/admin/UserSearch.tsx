'use client'

import React, { useCallback, useRef, useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'

export function UserSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()
  const [value, setValue] = useState(searchParams.get('q') ?? '')
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = useCallback(
    (q: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (q) {
        params.set('q', q)
      } else {
        params.delete('q')
      }
      params.delete('pagina')
      startTransition(() => {
        router.push(`/painel/usuarios?${params.toString()}`)
      })
    },
    [router, searchParams],
  )

  return (
    <div className="relative flex-1 max-w-sm">
      <Search
        size={14}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 pointer-events-none"
      />
      <input
        ref={inputRef}
        type="text"
        placeholder="Buscar por nome, email ou username…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit(value)
        }}
        className="w-full pl-8 pr-8 py-2 text-sm bg-void-900 border border-jungle-800/50 rounded-lg text-stone-300 placeholder-stone-600 focus:outline-none focus:border-jungle-600/70 transition-colors"
      />
      {value && (
        <button
          onClick={() => {
            setValue('')
            submit('')
            inputRef.current?.focus()
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300"
        >
          <X size={13} />
        </button>
      )}
      {pending && (
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-jungle-500 border-t-transparent animate-spin" />
      )}
    </div>
  )
}
