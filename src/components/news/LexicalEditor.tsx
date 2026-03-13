'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { LexicalComposer } from '@lexical/react/LexicalComposer'
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin'
import { ListPlugin } from '@lexical/react/LexicalListPlugin'
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  HeadingNode,
  QuoteNode,
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
} from '@lexical/rich-text'
import {
  ListNode,
  ListItemNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
  $isListNode,
} from '@lexical/list'
import { CodeNode } from '@lexical/code'
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
  COMMAND_PRIORITY_LOW,
  $createParagraphNode,
  EditorState,
} from 'lexical'
import { $setBlocksType } from '@lexical/selection'
import { $getNearestNodeOfType } from '@lexical/utils'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Pilcrow,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

type BlockType = 'paragraph' | 'h1' | 'h2' | 'h3' | 'quote' | 'ul' | 'ol'

interface ToolbarState {
  isBold: boolean
  isItalic: boolean
  isUnderline: boolean
  isStrikethrough: boolean
  isCode: boolean
  blockType: BlockType
}

// ─── Toolbar Plugin ───────────────────────────────────────────────────────────

function ToolbarPlugin({ onStateChange }: { onStateChange: (state: ToolbarState) => void }) {
  const [editor] = useLexicalComposerContext()

  const updateToolbar = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) return

    const anchorNode = selection.anchor.getNode()
    const element =
      anchorNode.getKey() === 'root'
        ? anchorNode
        : anchorNode.getTopLevelElementOrThrow()

    let blockType: BlockType = 'paragraph'
    if ($isHeadingNode(element)) {
      blockType = element.getTag() as BlockType
    } else if ($isListNode(element)) {
      const listType = element.getListType()
      blockType = listType === 'number' ? 'ol' : 'ul'
    } else {
      const listNode = $getNearestNodeOfType(anchorNode, ListNode)
      if (listNode) {
        blockType = listNode.getListType() === 'number' ? 'ol' : 'ul'
      } else if (
        element.getType() === 'quote' ||
        anchorNode.getParent()?.getType() === 'quote'
      ) {
        blockType = 'quote'
      }
    }

    onStateChange({
      isBold: selection.hasFormat('bold'),
      isItalic: selection.hasFormat('italic'),
      isUnderline: selection.hasFormat('underline'),
      isStrikethrough: selection.hasFormat('strikethrough'),
      isCode: selection.hasFormat('code'),
      blockType,
    })
  }, [onStateChange])

  useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        updateToolbar()
        return false
      },
      COMMAND_PRIORITY_LOW,
    )
  }, [editor, updateToolbar])

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => updateToolbar())
    })
  }, [editor, updateToolbar])

  return null
}

// ─── Toolbar UI ───────────────────────────────────────────────────────────────

function Toolbar({ state }: { state: ToolbarState }) {
  const [editor] = useLexicalComposerContext()

  function formatBlock(type: BlockType) {
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return

      if (type === 'paragraph') {
        $setBlocksType(selection, () => $createParagraphNode())
      } else if (type === 'h1' || type === 'h2' || type === 'h3') {
        $setBlocksType(selection, () => $createHeadingNode(type))
      } else if (type === 'quote') {
        $setBlocksType(selection, () => $createQuoteNode())
      }
    })

    if (type === 'ul') {
      if (state.blockType === 'ul') {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
      } else {
        editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
      }
    } else if (type === 'ol') {
      if (state.blockType === 'ol') {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
      } else {
        editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
      }
    }
  }

  const btnBase =
    'flex items-center justify-center w-8 h-8 rounded transition-colors text-stone-400 hover:text-stone-200 hover:bg-jungle-900/40 disabled:opacity-40'
  const btnActive = 'bg-jungle-800/60 text-jungle-300'

  return (
    <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-jungle-900/50 bg-void-950">
      {/* Block type */}
      <button
        type="button"
        title="Parágrafo"
        onClick={() => formatBlock('paragraph')}
        className={`${btnBase} ${state.blockType === 'paragraph' ? btnActive : ''}`}
      >
        <Pilcrow size={14} />
      </button>
      <button
        type="button"
        title="Título 1"
        onClick={() => formatBlock('h1')}
        className={`${btnBase} ${state.blockType === 'h1' ? btnActive : ''}`}
      >
        <Heading1 size={14} />
      </button>
      <button
        type="button"
        title="Título 2"
        onClick={() => formatBlock('h2')}
        className={`${btnBase} ${state.blockType === 'h2' ? btnActive : ''}`}
      >
        <Heading2 size={14} />
      </button>
      <button
        type="button"
        title="Título 3"
        onClick={() => formatBlock('h3')}
        className={`${btnBase} ${state.blockType === 'h3' ? btnActive : ''}`}
      >
        <Heading3 size={14} />
      </button>
      <button
        type="button"
        title="Citação"
        onClick={() => formatBlock('quote')}
        className={`${btnBase} ${state.blockType === 'quote' ? btnActive : ''}`}
      >
        <Quote size={14} />
      </button>

      <div className="w-px h-5 bg-jungle-900/60 mx-0.5" />

      {/* Text format */}
      <button
        type="button"
        title="Negrito"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
        className={`${btnBase} ${state.isBold ? btnActive : ''}`}
      >
        <Bold size={14} />
      </button>
      <button
        type="button"
        title="Itálico"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
        className={`${btnBase} ${state.isItalic ? btnActive : ''}`}
      >
        <Italic size={14} />
      </button>
      <button
        type="button"
        title="Sublinhado"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}
        className={`${btnBase} ${state.isUnderline ? btnActive : ''}`}
      >
        <Underline size={14} />
      </button>
      <button
        type="button"
        title="Tachado"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')}
        className={`${btnBase} ${state.isStrikethrough ? btnActive : ''}`}
      >
        <Strikethrough size={14} />
      </button>
      <button
        type="button"
        title="Código inline"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'code')}
        className={`${btnBase} ${state.isCode ? btnActive : ''}`}
      >
        <Code size={14} />
      </button>

      <div className="w-px h-5 bg-jungle-900/60 mx-0.5" />

      {/* Lists */}
      <button
        type="button"
        title="Lista com marcadores"
        onClick={() => formatBlock('ul')}
        className={`${btnBase} ${state.blockType === 'ul' ? btnActive : ''}`}
      >
        <List size={14} />
      </button>
      <button
        type="button"
        title="Lista numerada"
        onClick={() => formatBlock('ol')}
        className={`${btnBase} ${state.blockType === 'ol' ? btnActive : ''}`}
      >
        <ListOrdered size={14} />
      </button>
    </div>
  )
}

// ─── Editor nodes ─────────────────────────────────────────────────────────────

const EDITOR_NODES = [HeadingNode, QuoteNode, ListNode, ListItemNode, CodeNode]

// ─── Main LexicalEditor component ────────────────────────────────────────────

interface LexicalEditorProps {
  /** Initial Lexical JSON string. Only used on first mount. */
  value: string
  /** Called with the serialised JSON string on every change. */
  onChange: (json: string) => void
  placeholder?: string
  minHeight?: number
}

export default function LexicalEditor({
  value,
  onChange,
  placeholder = 'Escreva o conteúdo da notícia…',
  minHeight = 300,
}: LexicalEditorProps) {
  const [toolbarState, setToolbarState] = useState<ToolbarState>({
    isBold: false,
    isItalic: false,
    isUnderline: false,
    isStrikethrough: false,
    isCode: false,
    blockType: 'paragraph',
  })

  const handleChange = useCallback(
    (editorState: EditorState) => {
      onChange(JSON.stringify(editorState.toJSON()))
    },
    [onChange],
  )

  const initialConfig = {
    namespace: 'news-editor',
    nodes: EDITOR_NODES,
    onError: (error: Error) => console.error('[LexicalEditor]', error),
    initialEditorState: value,
  }

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="lexical-editor rounded-lg border border-jungle-900/50 overflow-hidden bg-void-900">
        <ToolbarPlugin onStateChange={setToolbarState} />
        <Toolbar state={toolbarState} />

        <div className="relative">
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className="isle-prose lexical-content-editable px-5 py-4 focus:outline-none"
                style={{ minHeight }}
              />
            }
            placeholder={
              <div className="lexical-placeholder">{placeholder}</div>
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>

        <HistoryPlugin />
        <ListPlugin />
        <OnChangePlugin onChange={handleChange} ignoreSelectionChange />
      </div>
    </LexicalComposer>
  )
}
