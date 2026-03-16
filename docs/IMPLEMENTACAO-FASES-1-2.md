# Implementação das Fases 1 e 2 — Notas Detalhadas

> **Data:** 2026-03-16  
> **Branch:** `copilot/create-audit-documentation-deep-forest`  
> **Contexto:** Implementação das Fases 1 (Visual/UX) e 2 (Schema da Wiki) conforme planejadas em `docs/AUDITORIA-GERAL.md`.

---

## Índice

1. [Fase 1 — Visual/UX](#fase-1--visualux)
   - [1.1 Glassmorphism](#11-glassmorphism)
   - [1.2 Paleta Dinâmica por Categoria](#12-paleta-dinâmica-por-categoria)
   - [1.3 Ícones Customizados Dino](#13-ícones-customizados-dino)
   - [1.4 Analytics Umami](#14-analytics-umami)
   - [1.5 Discord Webhook para Staff](#15-discord-webhook-para-staff)
   - [1.6 Wiki na Navegação](#16-wiki-na-navegação)
2. [Fase 2 — Schema da Wiki](#fase-2--schema-da-wiki)
   - [2.1 WikiArticles Collection](#21-wikiarticles-collection)
   - [2.2 Registro no Payload Config](#22-registro-no-payload-config)
   - [2.3 Integração Fórum → Wiki](#23-integração-fórum--wiki)
   - [2.4 Reputação e Votos (Prisma)](#24-reputação-e-votos-prisma)
   - [2.5 Migration Payload](#25-migration-payload)
   - [2.6 Rich Link Previews — API](#26-rich-link-previews--api)
   - [2.7 Rich Link Previews — Componente](#27-rich-link-previews--componente)
   - [2.8 Wiki Frontend](#28-wiki-frontend)
3. [Dependências e Variáveis de Ambiente](#dependências-e-variáveis-de-ambiente)
4. [Ações Necessárias Após Deploy](#ações-necessárias-após-deploy)

---

## Fase 1 — Visual/UX

### 1.1 Glassmorphism

**Arquivo alterado:** `src/app/globals.css`

**O que foi feito:**

Adicionado um bloco CSS no início de `globals.css` com duas classes utilitárias:

```css
@supports (backdrop-filter: blur(1px)) {
  .glass-panel {
    background: rgba(10, 10, 10, 0.55);
    backdrop-filter: blur(14px) saturate(1.4);
    -webkit-backdrop-filter: blur(14px) saturate(1.4);
  }
  .glass-card {
    background: rgba(10, 14, 10, 0.50);
    backdrop-filter: blur(10px) saturate(1.3);
    -webkit-backdrop-filter: blur(10px) saturate(1.3);
  }
}
/* fallback para browsers sem backdrop-filter */
.glass-panel { background: var(--bg-card); }
.glass-card  { background: var(--bg-raised); }
```

O uso de `@supports` garante que browsers que não suportam `backdrop-filter` (Firefox < 103 sem flag, Edge Legacy) recebam um fallback com fundo sólido em vez de exibir um card transparente e ilegível.

**Aplicação:**

- `src/components/layout/Header.tsx`: a `div` do dropdown de perfil passou de:
  ```html
  class="... rounded-xl border border-jungle-800/60 bg-void-900 shadow-soft-lg ..."
  ```
  para:
  ```html
  class="... glass-panel shadow-soft-lg ..."
  ```

**Por que não usar Tailwind `backdrop-blur-*`?**

O Tailwind tem a classe `backdrop-blur-md`, mas ela não inclui o `@supports` fallback. A abordagem com CSS puro garante compatibilidade mais ampla e permite adicionar `saturate()` de forma limpa.

---

### 1.2 Paleta Dinâmica por Categoria

**Arquivo alterado:** `src/app/globals.css`, `src/app/(frontend)/forum/page.tsx`, `src/app/(frontend)/forum/[slug]/page.tsx`

**O que foi feito:**

Adicionadas classes `.theme-cat-{categoria}` que definem tokens CSS por escopo:

| Variável          | Uso                                               |
|-------------------|---------------------------------------------------|
| `--cat-accent`    | Cor primária da categoria (dot, bordas ativas)    |
| `--cat-accent-light` | Variante clara (textos sobre fundo escuro)     |
| `--cat-bg`        | Background sutil no hover das linhas de post      |
| `--cat-border`    | Cor de borda ao focar/hover                       |
| `--cat-badge-bg`  | Background do badge de categoria                  |
| `--cat-badge-color` | Cor do texto do badge                           |

| Categoria      | Cor accent   | Razão                                           |
|----------------|--------------|-------------------------------------------------|
| `geral`        | Verde Jungle | Alinhado com a paleta primária do portal        |
| `guias`        | Âmbar        | Remete a "conhecimento", livros, tochas          |
| `bugs`         | Sangue       | Vermelho de alerta; bugs = perigo               |
| `clans`        | Marrom/âmbar | Tom tribal/guerreiro                            |
| `apresentacao` | Verde médio  | Tom de boas-vindas, natureza nova               |

A classe `.forum-row` foi adicionada para substituir o `hover:bg-jungle-900/15` estático:

```css
.forum-row:hover {
  background: var(--cat-bg, rgba(45, 90, 61, 0.07));
}
```

Assim, cada linha do fórum faz hover com a cor da sua categoria.

O dot colorido `.cat-accent-dot` é um inline-block circular de 6px que aparece antes do label da categoria:

```css
.cat-accent-dot {
  display: inline-block;
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--cat-accent, #3a7a52);
  ...
}
```

**Passos de implementação:**

1. Adicionados os tokens CSS em `globals.css`.
2. Adicionado `themeClass` ao objeto `CATEGORIES` em `forum/page.tsx`.
3. Substituído `hover:bg-jungle-900/15` por `.forum-row` + `{cat?.themeClass ?? ''}` na classe do `<Link>`.
4. Adicionado `CATEGORY_THEME` map em `forum/[slug]/page.tsx`.
5. Aplicada `catTheme` no `<article className={`card p-6 sm:p-8 ${catTheme}`}>`.

---

### 1.3 Ícones Customizados Dino

**Arquivo criado:** `src/components/ui/DinoIcons.tsx`  
**Arquivos alterados:** `src/app/(frontend)/forum/page.tsx`, `src/app/(frontend)/forum/[slug]/page.tsx`

**O que foi feito:**

Criado arquivo `DinoIcons.tsx` exportando 7 componentes SVG React temáticos:

| Componente     | Substituiu        | Onde é usado                         |
|----------------|-------------------|--------------------------------------|
| `FootprintIcon` | `Eye` (lucide)   | Contador de visualizações no fórum    |
| `DinoSkullIcon` | `Lock` (lucide)  | Badge de tópico fechado               |
| `WikiBookIcon`  | —                | Páginas wiki (listagem, artigo)       |
| `LeafIcon`      | —                | Disponível para herbívoro/natureza    |
| `ClawIcon`      | —                | Disponível para carnívoro/combate     |
| `DinoEggIcon`   | —                | Posts novos (disponível)              |
| `PawUpIcon`     | —                | Upvote/reputação (disponível)         |

Todos aceitam `size?: number` e `...SVGProps<SVGSVGElement>` para máxima flexibilidade. Todos usam `fill: currentColor` para herdar a cor do contexto.

**Passos de implementação:**

1. Desenhados os SVGs usando paths/ellipses simplificados (24x24 viewBox).
2. Exportados como componentes funcionais React.
3. Importados e substituídos nos arquivos de fórum.
4. Removidos `Lock` e `Eye` do import do `lucide-react` nas páginas modificadas.

---

### 1.4 Analytics Umami

**Arquivo alterado:** `src/app/(frontend)/layout.tsx`

**O que foi feito:**

Adicionado `import Script from 'next/script'` e tag de script Umami condicional:

```tsx
const umamiId  = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
const umamiUrl = process.env.NEXT_PUBLIC_UMAMI_URL ?? 'https://analytics.umami.is/script.js'

{umamiId && (
  <Script
    src={umamiUrl}
    data-website-id={umamiId}
    strategy="afterInteractive"
  />
)}
```

**Por que `strategy="afterInteractive"`?**

O Umami é apenas analytics — não é crítico para renderização inicial. `afterInteractive` garante que o script carregue apenas após a página ser interativa, sem impactar o LCP/FID.

**Por que condicional?**

Muitos deployments (staging, desenvolvimento local) não devem enviar analytics. Ao exigir `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, o script simplesmente não é injetado se a variável não estiver definida — sem necessidade de `.env` diferente por ambiente.

**Variáveis de ambiente adicionadas (opcionais):**

| Variável                       | Padrão                             | Descrição                         |
|--------------------------------|------------------------------------|-----------------------------------|
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | (não definida = desativado)        | ID do site no Umami               |
| `NEXT_PUBLIC_UMAMI_URL`        | `https://analytics.umami.is/script.js` | URL do script (self-hosted)   |

---

### 1.5 Discord Webhook para Staff

**Arquivo alterado:** `src/app/api/forum/[slug]/report/route.ts`

**O que foi feito:**

Após `prisma.forumReport.create(...)`, adicionado bloco de notificação Discord:

```typescript
const webhookUrl = process.env.DISCORD_STAFF_WEBHOOK_URL
if (webhookUrl) {
  const embedPayload = {
    embeds: [{
      title: '🚨 Nova Denúncia no Fórum',
      color: 0x8b2020,
      fields: [
        { name: 'Alvo',       value: targetLabel,                   inline: false },
        { name: 'Motivo',     value: reason.trim().slice(0, 500),   inline: false },
        { name: 'Denunciante', value: session.user.name ?? ...,     inline: true  },
      ],
      ...
    }],
  }
  fetch(webhookUrl, { method: 'POST', ... }).catch(() => {})
}
```

**Design decisions:**

- **Fire-and-forget** (`fetch` sem `await`): a submissão do report não deve falhar se o Discord estiver offline. O `catch` silencioso garante isso.
- **Env-gated**: sem `DISCORD_STAFF_WEBHOOK_URL`, nenhuma chamada externa é feita.
- **Slice de 500 chars**: o campo de motivo pode ter até 500 chars (validado antes), mas o Discord embed tem limite de 1024 chars por campo — 500 está bem dentro do limite.
- **Cor `0x8b2020`** (blood-600): cor de alerta que chama atenção no canal Discord sem ser vermelho puro demais.

**Variável de ambiente adicionada (opcional):**

| Variável                    | Descrição                                     |
|-----------------------------|-----------------------------------------------|
| `DISCORD_STAFF_WEBHOOK_URL` | URL do webhook do canal de moderação Discord  |

---

### 1.6 Wiki na Navegação

**Arquivos alterados:** `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`

Adicionados links para `/wiki` no menu de navegação principal e no rodapé, seguindo o mesmo padrão dos links existentes.

---

## Fase 2 — Schema da Wiki

### 2.1 WikiArticles Collection

**Arquivo criado:** `src/payload/collections/WikiArticles.ts`

**Campos:**

| Campo                  | Tipo       | Obrigatório | Notas                                             |
|------------------------|------------|-------------|---------------------------------------------------|
| `title`                | text       | ✅          | Nome do artigo                                    |
| `slug`                 | text       | ✅          | URL amigável, único                               |
| `category`             | select     | ✅          | dinosaur / plant / mechanic / location / guide    |
| `summary`              | textarea   | —           | Exibido nos cards                                 |
| `content`              | richText   | —           | Lexical WYSIWYG                                   |
| `thumbnail`            | upload     | —           | Relação com `media`                               |
| `growthTime`           | number     | —           | Minutos (só para dinosaur)                        |
| `dietType`             | select     | —           | S1/S2/S3/C1/C2/C3/OMN/PISC (só para dinosaur)    |
| `weight`               | number     | —           | Kg adulto (só para dinosaur)                      |
| `baseDamage`           | number     | —           | Dano base (só para dinosaur)                      |
| `bleedRate`            | number     | —           | Taxa de sangramento (só para dinosaur)            |
| `relatedForumTopicId`  | text       | —           | Slug do tópico de origem no fórum                 |
| `status`               | select     | ✅          | draft / review / published / archived             |
| `patchVersion`         | text       | —           | ex: "0.19.0.0"                                    |
| `authorId`             | text       | ✅          | Prisma User ID                                    |
| `authorName`           | text       | —           |                                                   |
| `contributors`         | array      | —           | [{userId, userName}]                              |
| `tags`                 | array      | —           | [{tag}]                                           |

**Controle de acesso:**

- Leitura pública: apenas `status = published`.
- Criação: `MODERATOR` / `ADMIN` / `staff`.
- Edição: `MODERATOR` / `ADMIN` / `staff`.
- Deleção: `ADMIN` apenas.

**Por que campos de dino são condicionais?**

O campo `condition: (data) => data?.category === 'dinosaur'` faz o painel Payload ocultar os campos de estatísticas quando a categoria não é `dinosaur`, mantendo o formulário limpo para artigos de mecânica, mapas, etc.

---

### 2.2 Registro no Payload Config

**Arquivo alterado:** `src/payload.config.ts`

```typescript
import { WikiArticles } from './payload/collections/WikiArticles'
// ...
collections: [PayloadUsers, News, Servers, ForumPosts, ForumReplies, WikiArticles, Media],
```

Com `push: true` ativo no adaptador Postgres, a tabela `wiki_articles` é criada automaticamente na próxima inicialização em desenvolvimento.

---

### 2.3 Integração Fórum → Wiki

**Arquivo alterado:** `src/payload/collections/ForumPosts.ts`

Adicionados ao final dos `fields`:

```typescript
{
  name: 'isWikiCandidate',
  type: 'checkbox',
  defaultValue: false,
  admin: {
    description: 'Nomear este tópico como candidato a artigo da Evrimapedia...',
  },
},
{
  name: 'wikiArticleSlug',
  type: 'text',
  admin: {
    description: 'Slug do artigo da Wiki após aprovação...',
  },
},
```

**Fluxo de uso:**

1. Um usuário (ou moderador) marca `isWikiCandidate = true` em um tópico com conteúdo valioso.
2. Um moderador revisa o tópico e cria o artigo correspondente em `wiki-articles`.
3. O moderador preenche `wikiArticleSlug` no post do fórum, criando o link bidirecional.
4. A página do artigo wiki exibe o link "Discussão original no Fórum →".

---

### 2.4 Reputação e Votos (Prisma)

**Arquivo alterado:** `prisma/schema.prisma`

**Campos adicionados ao modelo `User`:**

```prisma
reputationPoints Int    @default(0)
reputationBadge  String @default("juvenile")
```

**Sistema de badges por fase de vida:**

| Badge         | Pontos aproximados | Fase do dino   |
|---------------|-------------------|----------------|
| `juvenile`    | 0–49              | Filhote        |
| `sub-adult`   | 50–199            | Sub-adulto     |
| `adult`       | 200–499           | Adulto         |
| `elder`       | 500–999           | Ancião         |
| `apex-elder`  | 1000+             | Apex ancião    |

A lógica de progressão de badges (incrementar `reputationPoints` + atualizar `reputationBadge` com base na pontuação) deverá ser implementada na API de votos (Fase 2 continuação).

**Modelo `ForumVote`:**

```prisma
model ForumVote {
  id         String   @id @default(cuid())
  voterId    String
  postSlug   String?
  replyId    String?
  value      Int      // +1 ou -1
  createdAt  DateTime @default(now())

  voter User @relation("VoterVotes", fields: [voterId], references: [id], onDelete: Cascade)

  @@unique([voterId, postSlug, replyId])
  @@index([postSlug])
  @@index([replyId])
}
```

O `@@unique([voterId, postSlug, replyId])` garante que um usuário só pode votar uma vez por alvo (post ou reply), com controle no nível do banco de dados.

---

### 2.5 Migration Payload

**Arquivo criado:** `src/migrations/20260316_wiki_schema.ts`  
**Arquivo alterado:** `src/migrations/index.ts`

A migration é idempotente — todas as operações usam `IF NOT EXISTS` e `IF EXISTS`:

```sql
-- ENUMs
CREATE TYPE IF NOT EXISTS "enum_wiki_articles_category" AS ENUM(...);

-- Tabela principal
CREATE TABLE IF NOT EXISTS "wiki_articles" (...);

-- Sub-tabelas para arrays Payload
CREATE TABLE IF NOT EXISTS "wiki_articles_contributors" (...);
CREATE TABLE IF NOT EXISTS "wiki_articles_tags" (...);

-- Colunas no forum_posts
ALTER TABLE "forum_posts"
  ADD COLUMN IF NOT EXISTS "is_wiki_candidate"  boolean  NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "wiki_article_slug"  varchar;
```

A função `down` faz o rollback em ordem inversa (colunas → tabelas de arrays → tabela principal → enums).

---

### 2.6 Rich Link Previews — API

**Arquivo criado:** `src/app/api/link-preview/route.ts`

**Endpoint:** `GET /api/link-preview?url=https://...`

**Segurança implementada (proteção SSRF):**

| Camada                     | Implementação                                                  |
|----------------------------|----------------------------------------------------------------|
| Validação de esquema       | Apenas `http:` e `https:` permitidos                          |
| Bloqueio de hosts privados | RFC-1918, loopback, link-local, CGNAT, `.local`, `.internal`  |
| Timeout                    | `AbortController` com 5 segundos                              |
| Limite de leitura          | Máximo 256 KB de HTML parseado                                |
| User-Agent identificado    | `PortalIsleBot/1.0` com URL de contato                        |

**Extração de metadados:**

O parser usa regex multi-padrão para extrair OG tags nos dois formatos possíveis (`property="og:title" content="..."` e `content="..." property="og:title"`), além de fallback para `<meta name="description">` e `<title>`.

**Cache:**

`Cache-Control: public, max-age=600, s-maxage=3600` — 10 minutos no browser, 1 hora no CDN. Reduz chamadas repetidas para a mesma URL.

---

### 2.7 Rich Link Previews — Componente

**Arquivo criado:** `src/components/forum/LinkPreviewCard.tsx`

**Integração com ReactMarkdown** (`forum/[slug]/page.tsx`):

```tsx
components={{
  a: ({ href, children }) => {
    const isBare = href && String(children) === href
    if (isBare) return <LinkPreviewCard url={href} />
    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
  },
}}
```

Um "bare link" é quando o texto do link é idêntico à URL — o caso de colar uma URL sem formatação no Markdown. Nesse caso, o card rico é exibido. Links com texto descritivo continuam sendo `<a>` normais.

---

### 2.8 Wiki Frontend

**Arquivo criado:** `src/app/(frontend)/wiki/page.tsx`

- Rota: `/wiki`
- Sidebar com filtro por categoria.
- Formulário de busca (server-side via `searchParams`).
- Grid de artigos com thumbnail, título, resumo e versão do patch.
- Estado vazio com `WikiBookIcon`.

**Arquivo criado:** `src/app/(frontend)/wiki/[slug]/page.tsx`

- Rota: `/wiki/[slug]`
- Renderiza artigos com status `published` apenas.
- Tabela de estatísticas de dinossauro (condicional para `category === 'dinosaur'`).
- Renderizador Lexical rich-text (mesmo padrão de `noticias/[slug]/page.tsx`).
- Link de volta para o tópico do fórum de origem.

---

## Dependências e Variáveis de Ambiente

### Novas dependências de código

**Nenhuma nova dependência npm foi adicionada.** Todos os recursos implementados utilizam bibliotecas já existentes no projeto:

- `react-markdown` + `remark-gfm` — já no projeto (LinkPreviewCard integração).
- `next/script` — já no framework Next.js (Umami).
- API nativa `fetch` — Node.js 18+ (link-preview API).

### Novas variáveis de ambiente

| Variável                       | Obrigatório | Padrão                                      | Descrição                          |
|--------------------------------|-------------|---------------------------------------------|------------------------------------|
| `DISCORD_STAFF_WEBHOOK_URL`    | Não         | —                                           | Webhook para notificações de report |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Não         | —                                           | Ativa o analytics Umami             |
| `NEXT_PUBLIC_UMAMI_URL`        | Não         | `https://analytics.umami.is/script.js`      | URL do script Umami (self-hosted)   |

---

## Ações Necessárias Após Deploy

### Prisma (reputação + votos)

```bash
# Gerar e aplicar a migration do Prisma
npx prisma migrate dev --name add_reputation_and_votes

# Regenerar o Prisma Client
npx prisma generate
```

### Payload (wiki schema)

A migration `20260316_wiki_schema.ts` está registrada em `src/migrations/index.ts` e será aplicada automaticamente via `prodMigrations` na inicialização em produção.

Em desenvolvimento, com `push: true`, as tabelas são criadas/atualizadas automaticamente na próxima inicialização do servidor.

### Variáveis de ambiente

Adicionar ao `.env` (e ao painel de variáveis do Coolify) conforme necessidade:

```env
# Discord webhook para moderação (opcional)
DISCORD_STAFF_WEBHOOK_URL=https://discord.com/api/webhooks/...

# Umami analytics (opcional)
NEXT_PUBLIC_UMAMI_WEBSITE_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
# NEXT_PUBLIC_UMAMI_URL=https://seu-umami.com/script.js  # apenas se self-hosted
```

---

*Documento gerado em: 2026-03-16 | Implementador: GitHub Copilot*

---

## Segunda Iteração — Polimento e Interconectividade (2026-03-16)

Esta seção detalha os componentes implementados na segunda passagem, focada nos dois diferenciais críticos identificados na revisão: **Hover Preview de Menções à Wiki** e **Badges de Reputação por Estágio de Vida**.

---

### Feature A: Wiki Mention Preview (`[[Dino Name]]`)

#### Problema

O fórum aceitava Markdown mas não havia forma de fazer referências interativas à wiki. Usuários queriam escrever `[[Carnotaurus]]` e ter uma prévia do artigo.

#### Arquitetura

```
Markdown Raw → preprocessWikiMentions() → ReactMarkdown → a renderer → WikiMentionPreview
                                                                              ↓
                                                               GET /api/wiki/mention?q=Name
                                                                              ↓
                                                               Payload: wiki-articles (published)
```

#### Passo 1 — API de Lookup (`src/app/api/wiki/mention/route.ts`)

```typescript
// GET /api/wiki/mention?q=Carnotaurus
// Retorna: { title, slug, category, summary, dietType, weight, patchVersion }
```

- Slugifica a query (`Carnotaurus` → `carnotaurus`) para lookup exato por slug.
- Fallback: busca por título com operador `like` do Payload.
- Filtra: `status = 'published'` (rascunhos não aparecem).
- Cache: `s-maxage=300` (5 min no CDN/edge).

#### Passo 2 — Pré-processamento no Servidor

Em `forum/[slug]/page.tsx` (Server Component):

```typescript
function preprocessWikiMentions(markdown: string): string {
  return markdown.replace(/\[\[([^\]]+)\]\]/g, (_, name) => {
    return `[${name}](wiki://${encodeURIComponent(name)})`
  })
}
// "Conheça o [[Carnotaurus]] aqui"
// → "Conheça o [Carnotaurus](wiki://Carnotaurus) aqui"
```

Isso converte as menções para links com protocolo especial `wiki://` antes de passar para o ReactMarkdown.

#### Passo 3 — Renderer Customizado

No `ReactMarkdown`:

```tsx
a: ({ href, children }) => {
  if (href?.startsWith('wiki://')) {
    const name = decodeURIComponent(href.slice(7))
    return <WikiMentionPreview name={name}>{children}</WikiMentionPreview>
  }
  // ... demais renderers
}
```

#### Passo 4 — Componente `WikiMentionPreview`

- **Estado:** `visible` (hover), `loading` (fetch), `fetched` (evita re-fetch), `meta` (dados da API).
- **Debounce:** 120ms antes de mostrar o card (evita flicker ao passar o mouse rápido).
- **Card flutuante:** posicionado acima do link com `position: absolute; bottom: calc(100% + 6px)`.
- **Animação:** `@keyframes wikiCardIn` (fade + translateY de 4px → 0).
- **Ícones contextuais:** `ClawIcon` para carnívoros (C1-C3), `LeafIcon` para demais.
- **Cleanup:** `useEffect` para limpar o timeout no unmount.

#### CSS adicionado em `globals.css`

```css
.wiki-mention-wrapper { position: relative; display: inline; }
.wiki-mention-link    { color: #d9bc70; text-decoration: underline dotted; }
.wiki-mention-card    { position: absolute; bottom: calc(100% + 6px); z-index: 50; ... }
@keyframes wikiCardIn { from { opacity:0; transform: translateY(4px); } ... }
```

---

### Feature B: Reputation Badges (Estágios de Vida)

#### Problema

O banco tinha `reputationPoints` e `reputationBadge` mas não havia representação visual, e não havia lógica de recalcular o tier automaticamente.

#### Tiers Implementados

| Tier | `reputationBadge` | Pontos | Emoji | Cor |
|---|---|---|---|---|
| Juvenil   | `juvenile`   | 0–49    | 🥚 | Cinza `#9a9a9a` |
| Sub-adulto | `sub-adult`  | 50–199  | 🦎 | Verde `#5cb87e` |
| Adulto    | `adult`      | 200–499 | 🦕 | Âmbar `#d9bc70` |
| Veterano  | `veteran`    | 500–999 | 💀 | Vermelho `#d97070` |
| Apex Elder | `apex-elder` | 1000+  | 👑 | Dourado com glow |

#### Passo 1 — Componente `ReputationBadge`

```tsx
// Modo compacto (apenas emoji, para lista de respostas)
<ReputationBadge badge="adult" compact />

// Modo completo (emoji + label + pontos opcionais)
<ReputationBadge badge="apex-elder" points={1240} showPoints />
```

Exporta também as funções utilitárias:
```typescript
export function tierFromPoints(points: number): Tier
export function tierFromBadge(badge: string): Tier
```

#### Passo 2 — Exibição no Post Principal

Em `forum/[slug]/page.tsx`:

```typescript
// Busca Prisma no servidor (best-effort)
const prismaUser = await prisma.user.findUnique({
  where: { id: post.authorId },
  select: { reputationPoints: true, reputationBadge: true },
})
```

```tsx
<span className="flex items-center gap-1.5">
  <span className="text-sm font-medium text-stone-300">{post.authorName}</span>
  {authorRepBadge && (
    <ReputationBadge badge={authorRepBadge} points={authorRepPoints} compact />
  )}
</span>
```

#### Passo 3 — Snapshot nas Respostas

No POST de `/api/forum/[slug]/replies`:
```typescript
authorReputationBadge: await prisma.user
  .findUnique({ where: { id: userId }, select: { reputationBadge: true } })
  .then(u => u?.reputationBadge ?? 'juvenile')
  .catch(() => 'juvenile'),
```

O badge é snapshot no momento da postagem, preservando o histórico mesmo que o usuário suba de tier depois.

#### Passo 4 — API de Votação

`POST /api/forum/[slug]/vote` com body `{ value: 1 | -1, replyId?: string }`:
- Toggle: mesmo voto duas vezes remove.
- Ao dar upvote: `reputationPoints += 1` no votante + recalcula badge se ultrapassou threshold.
- Responde `{ voteValue, netScore, authorReputation: { points, badge } }`.

#### Passo 5 — Migration

Em `20260316_wiki_schema.ts`, adicionado no `up()`:
```sql
ALTER TABLE "forum_replies"
  ADD COLUMN IF NOT EXISTS "author_reputation_badge" varchar NOT NULL DEFAULT 'juvenile';
```

---

### Feature C: Botão "Sugerir para Wiki"

Componente `SuggestWikiButton` renderizado apenas para MODERATOR/ADMIN no `forum/[slug]/page.tsx`.

**Fluxo:**
1. Clique no botão → expande form inline.
2. Moderador digita o slug do artigo alvo (ex: `carnotaurus`).
3. `PATCH /api/forum/[slug]` com `{ isWikiCandidate: true, wikiArticleSlug: 'carnotaurus' }`.
4. Banner amarelo "Candidato à Wiki → /wiki/carnotaurus" fica visível.

O PATCH route foi atualizado para aceitar `isWikiCandidate` diretamente no body sem necessitar de `action`.

---

### Ações Pós-Deploy (segunda iteração)

```bash
# Reaplicar migration (adicionou author_reputation_badge em forum_replies)
# Em produção a migration corre automaticamente via prodMigrations.
# Em dev com push: true, é automático.

# Prisma (se não foi feito ainda)
npx prisma migrate dev --name add_reputation_and_votes
npx prisma generate
```

---

*Documento atualizado em: 2026-03-16 (iteração 2) | Implementador: GitHub Copilot*

---

## Iteração 3 — Fechamento Final (2026-03-16)

### Feature D: Transições "Deep Forest" (CSS-only)

**Arquivo novo:** `src/components/layout/PageTransition.tsx`

Componente cliente que envolve o conteúdo da página na layout frontend. Usa `usePathname()` do Next.js App Router para detectar navegações e reinicia a animação CSS `deepForestEnter` a cada mudança de rota.

**Técnica de reinício de animação:**
```tsx
el.classList.remove('page-entering')
void el.offsetWidth   // força reflow do browser — NÃO remover
el.classList.add('page-entering')
```

**Animação `@keyframes deepForestEnter`:**
- Duração: 600 ms / easing: `cubic-bezier(0.22, 1, 0.36, 1)` (spring suave)
- Frame 0: `opacity: 0; translateY(8px); blur(6px)`
- Frame 35%: `opacity: 0.55; blur(2px)`
- Frame 100%: `opacity: 1; translateY(0); blur(0)`

**Fog vignette:** div persistente `position: fixed; inset: 0; pointer-events: none; z-index: 5` com 4 gradientes radiais nos cantos/bordas para efeito de profundidade/neblina.

**Acessibilidade:** `@media (prefers-reduced-motion: reduce)` desativa a animação.

---

### Feature E: Wiki → Fórum Auto-Thread (`afterChange` hook)

**Arquivo modificado:** `src/payload/collections/WikiArticles.ts`

Hook `afterChange` adicionado à coleção `WikiArticles`:

```typescript
WATCHED_FIELDS = ['title', 'summary', 'patchVersion', 'dietType',
                  'weight', 'baseDamage', 'bleedRate', 'growthTime', 'content']
```

**Lógica de trigger:**
1. `doc.status !== 'published'` → skip (nunca gera thread para rascunhos).
2. `operation === 'create'` ou `previousDoc.status !== 'published'` → publicação nova → sempre gera.
3. `operation === 'update'` + `previousDoc.status === 'published'` → só gera se algum `WATCHED_FIELD` mudou.

**Criação do post:**
```typescript
req.payload.create({
  collection: 'forum-posts',
  data: {
    title:   `📚 [Wiki] Publicação/Atualização: ${title}`,
    slug:    `wiki-${slug}-${Date.now()}`,
    category: 'guias',
    content: '**Artigo:** [...]\n...',
  },
  overrideAccess: true,
})
```

O `slug` inclui timestamp para garantir unicidade mesmo com múltiplas edições rápidas.
Erros são capturados e logados — nunca interrompem o save do artigo.

---

### Feature F: Tabela de Estatísticas com Temas de Dieta

**Arquivo modificado:** `src/app/(frontend)/wiki/[slug]/page.tsx`

**Mapeamento dietType → tema visual:**

| dietType | Classe CSS | Cor de acento |
|---|---|---|
| S1, S2, S3 | `dino-stats-herbivore` | verde-jungle `#22c55e` |
| C1, C2, C3 | `dino-stats-carnivore` | vermelho-sangue `#ef4444` |
| OMN | `dino-stats-omnivore` | âmbar `#f59e0b` |
| PISC | `dino-stats-piscivore` | azul-céu `#0ea5e9` |
| (outros) | `dino-stats-default` | stone neutro |

**Indicadores de classe S1–S3 / C1–C3:**
- Fileira de badges com os 3 estágios de classe.
- O estágio do artigo aparece em opacidade total; os demais em `opacity: 0.3`.

**Ícones por linha de stat:** ⚖️ Peso · 🕐 Crescimento · ⚔️ Dano base · 🩸 Sangramento.

---

### Ações Pós-Deploy (terceira iteração)

```bash
# Nenhuma migration de base de dados adicional necessária nesta iteração.
# O hook afterChange é código puro — ativo após próximo deploy/restart do servidor.

# Para testar localmente o auto-thread:
# 1. Abra o painel admin do Payload (/admin)
# 2. Crie ou edite um artigo wiki com status "Publicado"
# 3. Verifique /forum que um novo tópico 📚 [Wiki] aparece em "Guias"
```

---

*Documento atualizado em: 2026-03-16 (iteração 3) | Implementador: GitHub Copilot*
