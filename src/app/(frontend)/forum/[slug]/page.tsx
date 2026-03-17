export const dynamic = 'force-dynamic'

import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Eye, Pin, MessageSquare } from 'lucide-react'
import { DinoSkullIcon } from '@/components/ui/DinoIcons'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import ReplyForm, { type Reply } from '@/components/forum/ReplyForm'
import ViewTracker from '@/components/forum/ViewTracker'
import ForumAdminBar from '@/components/forum/ForumAdminBar'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { LinkPreviewCard } from '@/components/forum/LinkPreviewCard'
import { WikiMentionPreview } from '@/components/forum/WikiMentionPreview'
import { ReputationBadge } from '@/components/forum/ReputationBadge'
import { SuggestWikiButton } from '@/components/forum/SuggestWikiButton'
import { VoteButton } from '@/components/forum/VoteButton'

type ForumPost = {
  id: string | number
  title: string
  category: string
  authorId?: string
  authorName?: string
  authorAvatar?: string
  createdAt: string
  viewCount?: number
  replyCount?: number
  isPinned?: boolean
  isLocked?: boolean
  content?: string
  slug?: string
  isWikiCandidate?: boolean
  wikiArticleSlug?: string | null
}

/**
 * Preprocesses Markdown to convert [[Name]] wiki mentions to
 * [Name](wiki://Name) so they are handled by the custom `a` renderer.
 * Names longer than 80 chars or containing newlines are left as-is.
 */
function preprocessWikiMentions(markdown: string): string {
  return markdown.replace(/\[\[([^\]\n]{1,80})\]\]/g, (_, name: string) => {
    const trimmed = name.trim()
    const encoded = encodeURIComponent(trimmed)
    return `[${trimmed}](wiki://${encoded})`
  })
}

const CATEGORY_LABELS: Record<string, string> = {
  geral:        '💬 Discussão Geral',
  guias:        '📖 Dicas & Guias',
  bugs:         '🐛 Bugs & Problemas',
  clans:        '🦕 Clãs & Grupos',
  apresentacao: '👋 Apresentações',
}

const CATEGORY_THEME: Record<string, string> = {
  geral:        'theme-cat-geral',
  guias:        'theme-cat-guias',
  bugs:         'theme-cat-bugs',
  clans:        'theme-cat-clans',
  apresentacao: 'theme-cat-apresentacao',
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ForumPostPage({ params }: PageProps) {
  const { slug } = await params
  let post: ForumPost | null = null
  let initialReplies: Reply[] = []

  try {
    const payload = await getPayload({ config: configPromise })

    const [postResult, repliesResult] = await Promise.all([
      payload.find({
        collection: 'forum-posts',
        where: { slug: { equals: slug } },
        limit: 1,
      }),
      payload.find({
        collection: 'forum-replies',
        where: {
          and: [
            { postId: { equals: slug } },
            { deletedAt: { exists: false } },
          ],
        },
        sort: 'createdAt',
        limit: 200,
      }),
    ])

    post = postResult.docs[0] as unknown as ForumPost | null
    initialReplies = repliesResult.docs as unknown as Reply[]
  } catch {
    notFound()
  }

  if (!post) notFound()
  // If the post was soft-deleted, treat as not found
  if ((post as unknown as { deletedAt?: string | null }).deletedAt) notFound()

  // Fetch author's reputation from Prisma (best-effort, non-blocking)
  let authorRepBadge: string | null = null
  let authorRepPoints: number | null = null
  if (post.authorId) {
    try {
      const prismaUser = await prisma.user.findUnique({
        where: { id: post.authorId },
        select: { reputationPoints: true, reputationBadge: true },
      })
      if (prismaUser) {
        authorRepBadge  = prismaUser.reputationBadge
        authorRepPoints = prismaUser.reputationPoints
      }
    } catch { /* reputation is non-critical */ }
  }

  // Check session for moderator features
  const session = await getServerSession(authOptions)
  const userRole = (session?.user as { role?: string } | undefined)?.role ?? ''
  const canModerate = ['MODERATOR', 'ADMIN'].includes(userRole)

  const catLabel = CATEGORY_LABELS[post.category] ?? post.category
  const catTheme = CATEGORY_THEME[post.category] ?? ''
  const date = new Date(post.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  const processedContent = preprocessWikiMentions(post.content ?? '')

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      {/* Silently increment view count on client */}
      <ViewTracker slug={slug} />

      {/* Back */}
      <Link href="/forum" className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors mb-6">
        <ArrowLeft size={14} /> Fórum
      </Link>

      {/* Admin actions (only visible to MODERATOR/ADMIN) */}
      <ForumAdminBar
        slug={slug}
        isLocked={post.isLocked ?? false}
        isPinned={post.isPinned ?? false}
        category={post.category}
        authorId={post.authorId ?? ''}
        isWikiCandidate={post.isWikiCandidate ?? false}
      />

      <article className={`card p-6 sm:p-8 ${catTheme}`}>
        {/* Category + flags */}
        <div className="flex items-center flex-wrap gap-2 mb-4">
          <span className="badge badge-jungle">{catLabel}</span>
          {post.isPinned && (
            <span className="badge badge-amber"><Pin size={8} /> Fixado</span>
          )}
          {post.isLocked && (
            <span className="badge badge-blood"><DinoSkullIcon size={8} /> Fechado</span>
          )}
        </div>

        {/* Title */}
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-100 mb-5 leading-snug">
          {post.title}
        </h1>

        {/* Author bar */}
        <div className="flex items-center gap-3 pb-5 border-b border-jungle-900/40 mb-6">
          {post.authorAvatar ? (
            <Image
              src={post.authorAvatar}
              alt={post.authorName ?? '?'}
              width={36}
              height={36}
              className="rounded-full border border-jungle-800/50"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-jungle-900 border border-jungle-800/50 flex items-center justify-center text-xs text-jungle-300 font-bold uppercase">
              {(post.authorName ?? '?').charAt(0)}
            </div>
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-stone-300">{post.authorName ?? 'Anônimo'}</span>
              {authorRepBadge && (
                <ReputationBadge badge={authorRepBadge} points={authorRepPoints} compact />
              )}
            </div>
            <div className="text-[10px] text-stone-600">{date}</div>
          </div>
          <div className="ml-auto flex items-center gap-3 text-[10px] text-stone-600">
            <span className="flex items-center gap-1">
              <Eye size={10} /> {post.viewCount ?? 0}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare size={10} /> {post.replyCount ?? initialReplies.length}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="isle-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => {
                // Wiki mention: wiki://EncodedName
                if (href?.startsWith('wiki://')) {
                  const name = decodeURIComponent(href.slice(7))
                  return <WikiMentionPreview name={name}>{children}</WikiMentionPreview>
                }
                // Bare URL: render a rich preview card
                const isBare = href && String(children) === href
                if (isBare) {
                  return <LinkPreviewCard url={href} />
                }
                return (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                )
              },
            }}
          >
            {processedContent}
          </ReactMarkdown>
        </div>

        {/* Moderator: Suggest for Wiki */}
        {canModerate && (
          <SuggestWikiButton
            postSlug={slug}
            isWikiCandidate={post.isWikiCandidate ?? false}
            wikiArticleSlug={post.wikiArticleSlug ?? null}
          />
        )}

        {/* Vote widget */}
        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-jungle-900/40">
          <VoteButton
            postSlug={slug}
            isAuthenticated={!!session}
          />
          {!session && (
            <span className="text-[10px] text-stone-600">Entre para votar</span>
          )}
        </div>
      </article>

      {/* Reply section */}
      <ReplyForm
        slug={slug}
        isLocked={post.isLocked ?? false}
        initialReplies={initialReplies}
      />
    </div>
  )
}
