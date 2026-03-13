'use client'

import React, { useState, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Eye, Pencil, Bold, Italic, Code, Link2, List, Quote } from 'lucide-react'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  maxLength?: number
  className?: string
}

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = 'Escreva em Markdown...',
  rows = 8,
  maxLength,
  className = '',
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<'write' | 'preview'>('write')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function wrap(before: string, after: string, defaultText: string) {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end) || defaultText
    const newValue = value.slice(0, start) + before + selected + after + value.slice(end)
    onChange(newValue)
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(start + before.length, start + before.length + selected.length)
    }, 0)
  }

  function insertLine(prefix: string, defaultText: string) {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const lineEnd = value.indexOf('\n', start)
    const end = lineEnd === -1 ? value.length : lineEnd
    const lineContent = value.slice(lineStart, end) || defaultText
    const newValue = value.slice(0, lineStart) + prefix + lineContent + value.slice(end)
    onChange(newValue)
    setTimeout(() => {
      el.focus()
      const newCursor = lineStart + prefix.length + lineContent.length
      el.setSelectionRange(newCursor, newCursor)
    }, 0)
  }

  const toolbar = [
    { icon: <Bold size={12} />, title: 'Negrito (Ctrl+B)', action: () => wrap('**', '**', 'texto em negrito') },
    { icon: <Italic size={12} />, title: 'Itálico (Ctrl+I)', action: () => wrap('*', '*', 'texto em itálico') },
    { icon: <Code size={12} />, title: 'Código', action: () => wrap('`', '`', 'código') },
    { icon: <Quote size={12} />, title: 'Citação', action: () => insertLine('> ', 'citação') },
    { icon: <List size={12} />, title: 'Lista', action: () => insertLine('- ', 'item da lista') },
    { icon: <Link2 size={12} />, title: 'Link', action: () => wrap('[', '](url)', 'texto do link') },
  ]

  return (
    <div className={`rounded-lg border border-jungle-900/50 bg-void-900 overflow-hidden ${className}`}>
      {/* Tab bar */}
      <div className="flex items-center justify-between border-b border-jungle-900/40 px-2 py-1.5 gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={`flex items-center gap-1 px-3 py-1 rounded text-xs font-medium transition-colors ${
              tab === 'write'
                ? 'bg-jungle-900/60 text-jungle-300 border border-jungle-800/50'
                : 'text-stone-500 hover:text-stone-300'
            }`}
          >
            <Pencil size={10} /> Escrever
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={`flex items-center gap-1 px-3 py-1 rounded text-xs font-medium transition-colors ${
              tab === 'preview'
                ? 'bg-jungle-900/60 text-jungle-300 border border-jungle-800/50'
                : 'text-stone-500 hover:text-stone-300'
            }`}
          >
            <Eye size={10} /> Prévia
          </button>
        </div>
        {/* Toolbar (only in write mode) */}
        {tab === 'write' && (
          <div className="flex items-center gap-0.5">
            {toolbar.map((btn, i) => (
              <button
                key={i}
                type="button"
                title={btn.title}
                onClick={btn.action}
                className="p-1.5 rounded text-stone-500 hover:text-stone-200 hover:bg-jungle-900/40 transition-colors"
              >
                {btn.icon}
              </button>
            ))}
          </div>
        )}
        {maxLength && (
          <span className="text-[10px] text-stone-700 ml-auto">
            {value.length}/{maxLength}
          </span>
        )}
      </div>

      {/* Content area */}
      {tab === 'write' ? (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
          className="w-full px-4 py-3 bg-transparent text-stone-200 text-sm placeholder-stone-700 focus:outline-none resize-vertical font-mono leading-relaxed"
        />
      ) : (
        <div className="px-4 py-3 min-h-[120px]">
          {value.trim() ? (
            <div className="isle-prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-stone-700 text-sm italic">Nada para visualizar ainda.</p>
          )}
        </div>
      )}
    </div>
  )
}
