/**
 * Static seed data for the `news` collection.
 *
 * Only the portal welcome notice is seeded statically.
 * All other news is fetched automatically from the Steam GetNewsForApp API
 * (The Isle, App ID 376210) on first startup via `seedNewsFromSteam()`.
 *
 * O campo `content` usa o formato interno do editor Lexical (Payload CMS v3).
 */

// ─── helpers ────────────────────────────────────────────────────────────────

type TextNode = { type: 'text'; text: string; version: 1; format?: number }
type ParagraphNode = {
  type: 'paragraph'; version: 1; direction: 'ltr'; format: ''; indent: 0
  children: TextNode[]
}
type HeadingNode = {
  type: 'heading'; tag: 'h2' | 'h3'; version: 1; direction: 'ltr'; format: ''; indent: 0
  children: TextNode[]
}
type ListItemNode = {
  type: 'listitem'; version: 1; value: number; direction: 'ltr'; format: ''; indent: 0
  children: TextNode[]
}
type ListNode = {
  type: 'list'; listType: 'bullet'; version: 1; direction: 'ltr'
  format: ''; indent: 0; start: 1; tag: 'ul'
  children: ListItemNode[]
}
type LexicalChild = ParagraphNode | HeadingNode | ListNode

function t(text: string): TextNode {
  return { type: 'text', text, version: 1 }
}
function p(text: string): ParagraphNode {
  return { type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, children: [t(text)] }
}
function h2(text: string): HeadingNode {
  return { type: 'heading', tag: 'h2', version: 1, direction: 'ltr', format: '', indent: 0, children: [t(text)] }
}
function ul(...items: string[]): ListNode {
  return {
    type: 'list', listType: 'bullet', version: 1,
    direction: 'ltr', format: '', indent: 0, start: 1, tag: 'ul',
    children: items.map((text, i) => ({
      type: 'listitem', version: 1, value: i + 1,
      direction: 'ltr', format: '', indent: 0,
      children: [t(text)],
    })),
  }
}
function lexical(...nodes: LexicalChild[]) {
  return {
    root: {
      type: 'root', version: 1, direction: 'ltr', format: '', indent: 0,
      children: nodes,
    },
  }
}

// ─── types ───────────────────────────────────────────────────────────────────

export type NewsSeedItem = {
  title: string
  slug: string
  category: 'devblog' | 'patch-notes' | 'community' | 'portal-notice' | 'guide'
  summary: string
  content: ReturnType<typeof lexical>
  authorName: string
  approvalStatus: 'published'
  publishedAt: string
  tags: { tag: string }[]
}

// ─── static seed: portal welcome notice (always seeded) ──────────────────────

export const NEWS_SEED: NewsSeedItem[] = [

  // Portal Notice — pinned welcome message
  {
    title: 'Bem-vindo(a) ao Portal The Isle LATAM 🦕',
    slug: 'bem-vindo-portal-the-isle-latam',
    category: 'portal-notice',
    summary:
      'O hub definitivo da comunidade brasileira e LATAM de The Isle: Evrima chegou! Notícias, fórum, lista de servidores e muito mais — tudo em português.',
    authorName: 'Equipe Portal LATAM',
    approvalStatus: 'published',
    publishedAt: '2026-03-01T12:00:00.000Z',
    tags: [{ tag: 'portal' }, { tag: 'comunidade' }, { tag: 'latam' }],
    content: lexical(
      p('Após meses de desenvolvimento, o Portal The Isle LATAM está no ar! 🎉'),
      p(
        'Esta plataforma nasceu da necessidade de centralizar tudo o que a comunidade PT-BR precisa: ' +
        'notícias traduzidas, fórum de discussão, lista de servidores LATAM verificados e muito mais.',
      ),
      h2('O que você encontra aqui'),
      ul(
        '📰 Notícias — DevBlogs, Patch Notes e novidades traduzidas para PT-BR.',
        '💬 Fórum — Discussão geral, dicas, guias e recrutamento de servidores.',
        '🖥️ Servidores — Lista de servidores LATAM com status em tempo real (online/jogadores).',
        '🔐 Login com Discord — Sem senha. Entre com sua conta Discord em um clique.',
      ),
      h2('Como contribuir'),
      p(
        'Qualquer membro logado pode submeter notícias para revisão ou criar tópicos no fórum. ' +
        'Usuários Verificados podem publicar notícias diretamente. Entre em contato no Discord para solicitar verificação.',
      ),
      p('Boa sobrevivência! 🦴'),
    ),
  },

]

// ─── !! NOTE !! ──────────────────────────────────────────────────────────────
// The 6 fictional DevBlog / patch-notes articles that were previously seeded
// here have been removed. Real The Isle news is now fetched automatically from
// the Steam GetNewsForApp API (App ID 376210) via src/seed/steam-news.ts on
// first startup. See seedNewsFromSteam() in src/seed/index.ts.
// ────────────────────────────────────────────────────────────────────────────

