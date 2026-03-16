# Auditoria Geral – Portal The Isle LATAM
## Análise de Viabilidade de Implementação de Novas Funcionalidades

> **Documento puramente documental** — nenhuma alteração de código foi realizada.  
> Data de auditoria: 2026-03-16  
> Versão da base de código auditada: branch `main` / `copilot/create-audit-documentation-deep-forest`

---

## Índice

1. [Inventário de Arquivos e Estado Atual](#1-inventário-de-arquivos-e-estado-atual)  
2. [UI/UX – Imersão "Deep Forest"](#2-uiux--imersão-deep-forest)  
3. [O Fórum – "Evolução do Conhecimento"](#3-o-fórum--evolução-do-conhecimento)  
4. [Ferramentas de Sobrevivência (Utilitários)](#4-ferramentas-de-sobrevivência-utilitários)  
5. [Integração Profunda com Discord](#5-integração-profunda-com-discord)  
6. [Arquitetura Técnica – Upgrade Sugerido](#6-arquitetura-técnica--upgrade-sugerido)  
7. [Monetização e Sustentabilidade](#7-monetização-e-sustentabilidade)  
8. [Extensão do Banco de Dados](#8-extensão-do-banco-de-dados)  
9. [Mapa Interativo – Implementação Estilo Vulnona](#9-mapa-interativo--implementação-estilo-vulnona)  
10. [Wiki + Fórum – Integração](#10-wiki--fórum--integração)  
11. [Resumo Executivo de Viabilidade](#11-resumo-executivo-de-viabilidade)  
12. [Ordem de Implementação Sugerida](#12-ordem-de-implementação-sugerida)  

---

## 1. Inventário de Arquivos e Estado Atual

### 1.1 Estrutura de Diretórios Completa

```
Portal-The-Isle-Evrima/
│
├── .dockerignore
├── .env.example
├── .eslintrc.json
├── .gitignore
├── CHANGELOG.md
├── Dockerfile
├── README.md
├── docker-compose.yml
├── entrypoint.sh
├── next.config.mjs
├── nixpacks.toml
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
│
├── prisma/
│   └── schema.prisma                  ← Modelos NextAuth + moderação
│
├── public/
│   └── uploads/                       ← Imagens enviadas via Payload
│
├── docs/
│   ├── 01-inicio-rapido.md
│   ├── 02-autenticacao-discord.md
│   ├── 03-servidores.md
│   ├── 04-noticias.md
│   ├── 05-forum.md
│   ├── 06-painel-admin.md
│   ├── 07-roles-permissoes.md
│   ├── 08-deploy-coolify.md
│   ├── 09-variaveis-ambiente.md
│   ├── README.md
│   └── assets/
│
└── src/
    ├── app/
    │   ├── (frontend)/
    │   │   ├── page.tsx                ← Home pública
    │   │   ├── layout.tsx              ← Layout base do frontend
    │   │   ├── entrar/page.tsx         ← Login Discord
    │   │   ├── cadastrar-servidor/page.tsx
    │   │   ├── meus-servidores/page.tsx
    │   │   ├── perfil/
    │   │   │   ├── page.tsx            ← Perfil próprio
    │   │   │   └── [id]/page.tsx       ← Perfil público
    │   │   ├── servidores/
    │   │   │   ├── page.tsx            ← Lista de servidores
    │   │   │   └── [id]/page.tsx       ← Detalhe do servidor
    │   │   ├── noticias/
    │   │   │   ├── page.tsx            ← Feed de notícias
    │   │   │   ├── [slug]/page.tsx     ← Artigo completo
    │   │   │   └── submeter/page.tsx   ← Enviar notícia
    │   │   ├── forum/
    │   │   │   ├── page.tsx            ← Lista de tópicos
    │   │   │   ├── [slug]/page.tsx     ← Tópico + respostas
    │   │   │   └── novo/page.tsx       ← Criar tópico
    │   │   └── painel/
    │   │       ├── page.tsx            ← Dashboard admin
    │   │       ├── forum/page.tsx      ← Moderação de fórum
    │   │       └── usuarios/page.tsx   ← Gestão de usuários
    │   │
    │   ├── (payload)/
    │   │   ├── admin/
    │   │   │   ├── [[...segments]]/page.tsx
    │   │   │   ├── components/Logo.tsx ← Logo customizado
    │   │   │   ├── importMap.js
    │   │   │   └── views/DashboardView.tsx ← Dashboard Payload
    │   │   ├── api/[...slug]/route.ts
    │   │   ├── importMap.ts
    │   │   └── layout.tsx
    │   │
    │   ├── api/
    │   │   ├── auth/[...nextauth]/route.ts     ← OAuth Discord
    │   │   ├── forum/
    │   │   │   ├── route.ts                    ← CRUD posts
    │   │   │   ├── [slug]/route.ts             ← Post individual
    │   │   │   ├── [slug]/replies/route.ts     ← Respostas
    │   │   │   ├── [slug]/replies/[id]/route.ts
    │   │   │   ├── [slug]/report/route.ts      ← Denúncias
    │   │   │   └── [slug]/view/route.ts        ← Incrementar views
    │   │   ├── noticias/
    │   │   │   ├── route.ts
    │   │   │   ├── [id]/approve/route.ts
    │   │   │   └── [id]/reject/route.ts
    │   │   ├── servidores/
    │   │   │   ├── route.ts
    │   │   │   └── [id]/status/route.ts        ← Status ao vivo
    │   │   ├── admin/
    │   │   │   ├── forum/reports/route.ts
    │   │   │   ├── forum/reports/[id]/route.ts
    │   │   │   └── users/[id]/route.ts
    │   │   ├── gamemonitoring/lookup/route.ts
    │   │   └── health/route.ts
    │   │
    │   ├── fonts/
    │   ├── favicon.ico
    │   ├── globals.css
    │   └── layout.tsx
    │
    ├── components/
    │   ├── Providers.tsx
    │   ├── admin/
    │   │   ├── UserSearch.tsx
    │   │   └── UserTable.tsx
    │   ├── forum/
    │   │   ├── ForumAdminBar.tsx
    │   │   ├── ForumAdminActions.tsx
    │   │   ├── MarkdownEditor.tsx       ← Editor Markdown com preview
    │   │   ├── ReplyForm.tsx
    │   │   ├── ReportActionButtons.tsx
    │   │   └── ViewTracker.tsx
    │   ├── layout/
    │   │   ├── Header.tsx
    │   │   └── Footer.tsx
    │   ├── news/
    │   │   └── LexicalEditor.tsx        ← WYSIWYG Lexical
    │   ├── painel/
    │   │   └── PainelActions.tsx
    │   └── ui/
    │       ├── NewsCard.tsx
    │       ├── ServerCard.tsx
    │       └── ServerLiveStatus.tsx
    │
    ├── lib/
    │   ├── auth.ts                      ← Configuração NextAuth
    │   ├── gamedig.ts                   ← Consulta status de servidor
    │   ├── gamemonitoring.ts            ← API gamemonitoring.net
    │   ├── moderation.ts                ← Lógica de banimento
    │   ├── redis.ts                     ← Cache Redis (ioredis)
    │   ├── sanitize.ts                  ← Sanitização de HTML
    │   └── session.ts                   ← Helpers de sessão
    │
    ├── migrations/
    │   ├── 20260312_112202.ts
    │   ├── 20260312_171456.ts
    │   ├── 20260312_182800.ts
    │   ├── 20260313_133500.ts
    │   ├── 20260313_150000.ts
    │   ├── 20260313_165000.ts
    │   └── index.ts
    │
    ├── payload/
    │   ├── auth/nextAuthStrategy.ts     ← Integração NextAuth↔Payload
    │   └── collections/
    │       ├── Users.ts                 ← Usuários Payload (staff)
    │       ├── News.ts                  ← Notícias com aprovação
    │       ├── Servers.ts               ← Listagem de servidores
    │       ├── ForumPosts.ts            ← Tópicos do fórum
    │       ├── ForumReplies.ts          ← Respostas do fórum
    │       └── Media.ts                 ← Uploads de imagem
    │
    ├── seed/
    │   ├── index.ts
    │   ├── news-data.ts
    │   └── steam-news.ts
    │
    ├── styles/
    │   ├── admin-custom.css             ← CSS legado do admin
    │   └── payload-theme.css            ← Tema ativo do admin Payload
    │
    ├── types/
    │   ├── gamedig.d.ts
    │   └── next-auth.d.ts
    │
    └── payload.config.ts                ← Configuração central do Payload
```

### 1.2 Stack Tecnológico Atual

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Framework | Next.js | ^15.5 |
| React | React | ^19.2 |
| CMS | Payload CMS | ^3.79 |
| ORM (Payload) | Drizzle (via Payload) | auto |
| ORM (sessão) | Prisma | ^6.19 |
| Banco de dados | PostgreSQL | – |
| Cache | Redis (ioredis) | ^5.10 |
| Auth | NextAuth v4 + Discord | ^4.24 |
| CSS | Tailwind CSS | ^3.4 |
| Editor (CMS) | Lexical | 0.41.0 |
| Editor (Fórum) | react-markdown + remark-gfm | ^10 / ^4 |
| Game API | gamedig | ^5.3 |
| Ícones | lucide-react | ^0.577 |
| Imagem | sharp | ^0.34 |
| Deploy | Docker + Coolify | – |

### 1.3 Modelo de Dados Atual (Prisma – NextAuth)

| Modelo | Propósito |
|--------|-----------|
| `User` | Conta do usuário (Discord OAuth); inclui `role`, `forumBanned`, `bannedUntil` |
| `Account` | Conta OAuth vinculada ao User |
| `Session` | Token de sessão NextAuth |
| `ModerationLog` | Auditoria de ações de moderação |
| `ForumReport` | Denúncias de posts/respostas |
| `VerificationToken` | Tokens de verificação por email |

| Enum | Valores |
|------|---------|
| `Role` | USER, VERIFIED, EDITOR, MODERATOR, ADMIN |
| `ReportStatus` | PENDING, REVIEWED, DISMISSED |

### 1.4 Collections Payload Atuais

| Collection | Slug | Grupo Admin |
|-----------|------|-------------|
| Users (Payload) | `payload-users` | Administração |
| News | `news` | Conteúdo |
| Servers | `servers` | Servidores |
| Forum Posts | `forum-posts` | Fórum |
| Forum Replies | `forum-replies` | Fórum |
| Media | `media` | Mídia |

---

## 2. UI/UX – Imersão "Deep Forest"

### 2.1 Design de Interface (Theming)

#### 2.1.1 Paleta Dinâmica por Categoria

**Estado Atual:**  
O projeto já possui um `tailwind.config.ts` com paleta personalizada bem estruturada:
- `jungle` (verde musgo/floresta: `#0d1f15` → `#5cb87e`) — accent principal
- `amber` (âmbar/dourado: `#7a5a1e` → `#e8d090`) — destaques
- `blood` (vermelho/sangue: `#2a0808` → `#d97070`) — alertas e ações destrutivas
- `void` (preto profundo: `#0a0a0a` → `#1a1a1a`) — backgrounds
- `stone`, `charcoal`, `moss` — tons neutros complementares

**Análise:**  
A paleta existente já contempla parcialmente a visão "Deep Forest". O gap atual é que essa paleta **não é aplicada dinamicamente por categoria de conteúdo** — as cores são estáticas.

**O que precisaria ser implementado:**
- Variáveis CSS (`--color-accent`, `--color-bg-primary`) injetadas via classe no `<body>` ou em wrappers de categoria
- Mapeamento: Herbívoros → `jungle`, Carnívoros → `blood`/`amber`, Onívoros → mix
- No fórum: cada `category` do `ForumPosts` ganharia um tema de cor próprio
- Isso é **nativamente viável** com Tailwind (classes dinâmicas por categoria) e variáveis CSS

**Viabilidade: ✅ Alta** — a paleta já existe; é questão de criar wrappers de tema condicionais.

---

#### 2.1.2 Efeito de "Neblina" (Glassmorphism)

**Estado Atual:**  
- O `DashboardView.tsx` do admin Payload já usa classe `.isle-dashboard-card` com glassmorphism
- O `payload-theme.css` tem estilos de fundo e opacidade personalizados
- O frontend principal **não usa glassmorphism** ainda — componentes como `ServerCard.tsx`, `NewsCard.tsx` usam bordas sólidas com fundo escuro

**O que precisaria ser implementado:**
- Adicionar `backdrop-filter: blur(Xpx)` + `background: rgba(..., 0.X)` aos cards e menus do frontend
- Criar utility class no Tailwind (ex: `.glass-panel`) reutilizável
- Garantir performance: `backdrop-filter` pode ser custoso em mobile/hardware antigo — usar `@supports` para fallback
- O `Header.tsx` poderia ganhar fundo desfocado ao scrollar (sticky + glass)

**Dependências técnicas:**  
Tailwind já suporta `backdrop-blur-*` nativamente. Nenhuma nova biblioteca necessária.

**Viabilidade: ✅ Alta** — implementação de CSS puro/Tailwind sem dependência externa.

---

#### 2.1.3 Ícones Customizados (Pegadas de Dinossauros)

**Estado Atual:**  
- O projeto usa `lucide-react` para ícones no admin (DashboardView, Logo)
- Nenhum ícone de dinossauro customizado existe atualmente no projeto

**O que precisaria ser implementado:**
- Criar SVG customizados de pegadas de dinossauros (ou usar um pack de ícones temáticos)
- Substituir ícones de like, comentário, vizualização nos componentes `forum/` e `ui/`
- Possíveis fontes de ícones temáticos: Game Icons (gameicons.net — licença CC), ícones próprios
- Alternativa: usar emoji de dinossauro 🦕🦖 como fallback rápido, substituir progressivamente

**Viabilidade: ✅ Alta (design depende de assets)** — a implementação técnica é simples (componente SVG), mas exige a criação dos SVGs temáticos.

---

### 2.2 Micro-interações

#### 2.2.1 Transições de Página com "Fumaça" / Folhagem

**Estado Atual:**  
- O `tailwind.config.ts` já possui animações: `pulse-slow`, `fade-in`, `slide-up`
- Nenhuma transição de rota existe; Next.js App Router não tem transição de página nativa por padrão

**O que precisaria ser implementado:**
- Usar **View Transitions API** (suporte nativo no Chrome 111+ / Firefox 126+) com `next/link` customizado
- OU biblioteca como `framer-motion` para animações de entrada/saída de página
- Criar keyframes de "fumaça" ou "folhagem" (SVG animado ou CSS clip-path)
- As animações existentes no Tailwind (`fade-in`, `slide-up`) já são um bom ponto de partida

**Nova dependência possível:** `framer-motion` (verificar vulnerabilidades antes de instalar)  
**Alternativa sem nova dependência:** View Transitions API nativa + CSS

**Viabilidade: 🟡 Média-Alta** — requer nova lib OU uso da View Transitions API; ambas têm limitações em Server Components.

---

#### 2.2.2 Sons Ambientais (Opcionais, Desativados por Padrão)

**Estado Atual:**  
Nenhuma infraestrutura de áudio existe no projeto.

**O que precisaria ser implementado:**
- Armazenar arquivos de áudio em `/public/sounds/` (formato `.ogg` + `.mp3` para compatibilidade)
- Criar hook `useAmbientSound()` que respeita preferência do usuário (localStorage + UI toggle)
- Tocar sons ao receber notificações, clicar em botões de ação relevantes
- O toggle "sons ativados/desativados" pode ser no perfil ou em um botão flutuante na UI
- Respeitar `prefers-reduced-motion` por acessibilidade

**Viabilidade: ✅ Alta** — implementação com Web Audio API nativa, zero dependências extras.

---

## 3. O Fórum – "Evolução do Conhecimento"

### 3.1 Sistema de Reputação por Espécie (Gamificação)

#### 3.1.1 Badges de Dinossauros por Qualidade de Posts

**Estado Atual:**  
- O Prisma `User` tem campo `role` (USER, VERIFIED, EDITOR, MODERATOR, ADMIN) — funcional para autoridade, mas não para gamificação
- Não existe sistema de pontos, reputação ou badges no banco de dados
- O Payload `ForumPosts` não tem campo de "votos" ou "upvotes"

**O que precisaria ser implementado:**

**No Prisma (schema.prisma):**
```
Model User:
  + reputationPoints Int @default(0)
  + reputationBadge  String @default("juvenile")
  // Valores: juvenile | sub-adult | adult | apex | elder

Model ForumVote (novo modelo):
  id         String   @id @default(cuid())
  userId     String
  postSlug   String
  replyId    String?
  value      Int      // +1 upvote, -1 downvote
  createdAt  DateTime @default(now())
  user       User @relation(fields: [userId], references: [id])
```

**No Payload (ForumPosts.ts):**
- Adicionar campo `upvotes` (number, default: 0)
- Lógica de concessão de badge: cálculo automático ao atingir thresholds de pontos

**API Route necessária:** `POST /api/forum/[slug]/vote` e `POST /api/forum/[slug]/replies/[id]/vote`

**Viabilidade: ✅ Alta** — extensão direta do schema existente. Requer migração Prisma + nova API route + componente de votação.

---

#### 3.1.2 Wiki Integrada (Evrimapedia)

**Estado Atual:**  
- Não existe nenhuma collection de Wiki no projeto
- O Payload CMS já tem suporte a Collections com Lexical richText — perfeito para uma Wiki
- O fórum usa Markdown; a Wiki poderia usar o editor Lexical do Payload para conteúdo mais rico

**O que precisaria ser implementado:**

**Nova Collection Payload (`src/payload/collections/WikiArticles.ts`):**
```typescript
// Baseado no schema sugerido no briefing
fields:
  - slug (text, unique)
  - title (text)
  - content (richText/Lexical)
  - category ('Dino' | 'Planta' | 'Mecânica' | 'Mapa')
  - growthTime (number, opcional)
  - dietType (text, opcional) // 'S', 'S2', 'S3'
  - relatedForumTopicId (text, opcional)
  - authorId (text)
  - updatedAt (date)
```

**Integração Fórum → Wiki:**
- Campo `isWikiCandidate` (checkbox) nos ForumPosts — moderador pode aprovar
- Ao aprovar, um novo WikiArticle é criado automaticamente com `relatedForumTopicId`
- Botão "Discussão no Fórum" em cada página de artigo da Wiki

**Frontend:** Nova página `/wiki`, `/wiki/[slug]`

**Viabilidade: ✅ Alta** — extensão natural do Payload CMS existente; o padrão de Collection já está estabelecido.

---

#### 3.1.3 Threads de Clãs com "Territórios" e Mapa

**Estado Atual:**  
- A categoria `clans` já existe nos `ForumPosts` (category: 'clans')
- Não existe sistema de clãs, territórios ou mapa no banco de dados

**O que precisaria ser implementado:**

**Novos modelos Prisma:**
```
Model Clan:
  id          String   @id @default(cuid())
  name        String   @unique
  tag         String   // [TAG]
  leaderId    String
  discordUrl  String?
  description String?
  createdAt   DateTime @default(now())
  members     ClanMember[]
  territories ClanTerritory[]

Model ClanMember:
  userId    String
  clanId    String
  role      String // leader | officer | member

Model ClanTerritory:
  id       String @id @default(cuid())
  clanId   String
  serverId String // FK para servidor no Payload
  mapLayer String // 'Legacy' | 'Evrima' | 'Gateway'
  regionPolygon Json // array de coordenadas do polígono
```

**Viabilidade: 🟡 Média** — o sistema de clãs é uma feature completa e complexa. A parte de "território no mapa" depende do Mapa Interativo (item 4.1), que ainda não existe. Recomenda-se implementar em fases.

---

### 3.2 Funcionalidades Modernas do Fórum

#### 3.2.1 Rich Link Previews

**Estado Atual:**  
- O fórum usa Markdown puro (`react-markdown` + `remark-gfm`) sem preview de links
- Não há nenhum sistema de OG tag scraping ou card generation

**O que precisaria ser implementado:**
- API Route `GET /api/link-preview?url=...` que faz server-side fetch das OG tags do link alvo
- Componente `LinkPreviewCard.tsx` que renderiza o card visual
- Plugin Markdown customizado para detectar URLs e renderizá-las como cards
- Para links internos do Portal (servidores, wiki), o card seria gerado a partir do banco local

**Dependência possível:** `open-graph-scraper` ou `link-preview-js`  
**Segurança:** A API de preview deve ter rate limit e validação da URL (evitar SSRF)

**Viabilidade: ✅ Alta** — padrão comum em fóruns modernos; implementação em ~1 sprint.

---

#### 3.2.2 Live Updates (WebSockets / Real-time)

**Estado Atual:**  
- Nenhuma infraestrutura de WebSocket existe no projeto
- Respostas do fórum requerem refresh manual para aparecer
- O projeto usa Redis (ioredis) — poderia ser usado como pub/sub

**O que precisaria ser implementado:**

**Opção A — Supabase Realtime:**
- Migrar para Supabase (ou adicionar como serviço separado)
- Supabase tem Realtime integrado com PostgreSQL CDC (Change Data Capture)
- Impacto: maior mudança arquitetural

**Opção B — Socket.io + Redis Pub/Sub:**
- Criar servidor Socket.io separado (ou Next.js Route Handler com upgrade HTTP→WS)
- Usar Redis como broker de eventos entre instâncias
- Emite evento `new-reply` quando `POST /api/forum/[slug]/replies` é chamado
- Cliente subscreve ao canal do post atual

**Opção C — Server-Sent Events (SSE) — mais simples:**
- `GET /api/forum/[slug]/events` retorna stream SSE
- Ao criar reply, server faz push via SSE
- Unidirecional (server → client), suficiente para mostrar novas respostas
- Funciona nativamente no Next.js App Router com `ReadableStream`

**Viabilidade: 🟡 Média** (SSE = alta, Socket.io = média, Supabase = baixa por impacto).  
**Recomendação:** Iniciar com SSE para o fórum, evoluir para Socket.io se necessário.

---

## 4. Ferramentas de Sobrevivência (Utilitários)

### 4.1 Mapa Interativo Global (Spiro/Gateway)

**Estado Atual:**  
- Nenhum mapa existe no projeto
- Não existem tabelas de coordenadas de jogo no banco de dados
- O projeto usa Next.js App Router com suporte a pages dinâmicas

**O que precisaria ser implementado:**

**Biblioteca de Mapas:**
- **Leaflet.js** (`react-leaflet`) — melhor opção para mapas de jogo com sistema de coordenadas personalizado
  - Suporte a CRS customizado (necessário para converter coords do jogo)
  - Tiles de imagem (a imagem do mapa do jogo seria o "tile layer" base)
  - Marcadores, popups, camadas filtráveis
- **Alternativa:** `react-map-gl` (Mapbox) — requer API key e tem custo

**Schema do banco de dados (novo — ver item 8):**
- Tabela `map_points` com coordenadas do jogo (X, Y, Z)
- Tabela `map_layers` para separar Evrima / Gateway / Legacy

**Frontend:** Nova página `/mapa`  
**API Route:** `GET /api/mapa/pontos?layer=Evrima&type=Water` retorna GeoJSON-like

**Conversão de Coordenadas:**  
Conforme descrito no briefing, a fórmula de normalização:
```
x_mapa = (x_jogo - x_min) / (x_max - x_min) * 100
y_mapa = (z_jogo - z_min) / (z_max - z_min) * 100
```
Os valores de `x_min`, `x_max`, `z_min`, `z_max` seriam as "bounds" conhecidas do mapa de cada versão do jogo.

**Viabilidade: 🟡 Média** — tecnicamente viável, mas requer:
1. Levantamento das bounds reais dos mapas do The Isle Evrima
2. Criação ou obtenção da imagem do mapa (tile)
3. Curadoria dos pontos de interesse (POIs) pela comunidade

---

### 4.2 Calculadora de Crescimento & Dieta

**Estado Atual:**  
- Nenhuma calculadora existe
- Os dados de crescimento/dieta dos dinossauros não estão em nenhuma tabela do banco

**O que precisaria ser implementado:**

**Fonte de dados:** 
- Os dados nutricionais e de crescimento precisam ser mapeados manualmente (ou via scraping de wikis externas como The Isle Wiki)
- Melhor abordagem: criar tabela `DinoSpecies` no banco com `baseGrowthTime`, `dietBonusMultiplier`, etc.

**Fórmula sugerida no briefing:**
```
T_crescimento = T_base × (1 - M_dieta)
onde M_dieta é o bônus dos nutrientes
```

**Frontend:** Componente `GrowthCalculator.tsx` na página `/ferramentas` ou integrado à Wiki  
**Sem nova dependência** — cálculo puro em JavaScript

**Integração com Wiki:** Se a tabela `WikiArticles` tiver campos `growthTime` e `dietType`, a calculadora pode puxar os dados diretamente.

**Viabilidade: ✅ Alta** (se os dados dos dinos estiverem disponíveis) — o cálculo é simples; o desafio é curar os dados.

---

### 4.3 Simulador de Combate (Matchup Sheets)

**Estado Atual:**  
- Nenhuma tabela de combate existe no projeto

**O que precisaria ser implementado:**

**Schema (novo modelo ou extensão da Wiki):**
```
Model DinoStats:
  speciesId   String @id
  weight      Float
  baseDamage  Float
  bleedRate   Float
  armorRating Float
  // ... outros atributos de combate
```

**Frontend:** Componente `CombatSimulator.tsx` com:
- Seletor de espécie A vs espécie B
- Tabela comparativa de Weight, Damage, Bleed
- Indicador visual de vantagem/desvantagem
- Filtros por categoria (herbívoro, carnívoro, onívoro)

**Viabilidade: ✅ Alta** — implementação puramente front-end com dados estáticos inicialmente; depois integrar ao banco.

---

## 5. Integração Profunda com Discord

### 5.1 Bot de Sincronização

#### 5.1.1 Post Automático em Canais de Servidores Parceiros

**Estado Atual:**  
- Não existe nenhum bot Discord no projeto
- A autenticação é via Discord OAuth (NextAuth), mas não há integração com Discord API de bots

**O que precisaria ser implementado:**

**Arquitetura sugerida:**
- Microserviço separado usando `discord.js` (Node.js)
- OU bot serverless usando `discord-interactions` (chamadas HTTP puras, sem WebSocket permanente)

**Fluxo:**
1. Notícia é aprovada no Payload (`approvalStatus: published`)
2. Payload dispara `afterChange` hook → chama API interna `POST /api/internal/discord-announce`
3. A API itera sobre servidores parceiros com `discordWebhookUrl` cadastrado
4. Envia embed Discord formatado com título, resumo e link do artigo

**Para Role Sync via OAuth:**
- Ao usuário fazer login com Discord, verificar suas roles nos servidores parceiros via Discord API (`GET /guilds/{guild_id}/members/{user_id}`)
- Mapear role Discord → role Portal (ex: "VIP" → VERIFIED; "Dono" → EDITOR)
- Requer que o bot esteja nos servidores parceiros com permissão de leitura de membros

**Viabilidade: 🟡 Média** — tecnicamente viável, mas requer:
1. Criar aplicação Discord (Bot token)
2. Processo para onboarding de servidores parceiros (adicionar o bot)
3. Armazenar `discordWebhookUrl` e `discordGuildId` na collection `Servers`

---

#### 5.1.2 Discord Webhooks Avançados (Bug / Denúncia → Staff)

**Estado Atual:**  
- Existe `POST /api/forum/[slug]/report/route.ts` que cria `ForumReport` no Prisma
- Não há envio de webhook Discord ao criar denúncia

**O que precisaria ser implementado:**
- Adicionar campo `discordStaffWebhookUrl` na collection `Servers`
- No `afterOperation` do report, enviar embed Discord via `fetch` para o webhook do servidor afetado
- O embed incluiria: tipo de denúncia, link do post, autor, categoria

**Viabilidade: ✅ Alta** — extensão pequena no handler existente de reports. Sem nova biblioteca (fetch nativo). Apenas precisa do campo webhook na coleção de servidores.

---

## 6. Arquitetura Técnica – Upgrade Sugerido

### 6.1 Busca Instantânea (Typesense / Algolia)

**Estado Atual:**  
- Nenhum sistema de busca implementado (além de filtros de categoria)
- O Payload CMS tem busca básica no admin

**Análise Comparativa:**

| Solução | Prós | Contras | Custo |
|---------|------|---------|-------|
| **Typesense** | Self-hosted, gratuito, tolerante a typos, rápido | Requer infra adicional (container) | $0 infra própria |
| **Algolia** | SaaS fácil de integrar, SDK excelente | Custo por operação, dependência externa | Tier gratuito limitado |
| **PostgreSQL Full-Text Search** | Já disponível no banco atual | Sem tolerância a typos nativa | $0 |
| **Payload Search Plugin** | Integrado ao CMS existente | Básico | $0 |

**Recomendação:** Iniciar com **PostgreSQL FTS** (zero custo adicional, já disponível), evoluindo para Typesense se o volume de buscas justificar.

**Viabilidade: ✅ Alta (FTS nativa) / 🟡 Média (Typesense — infra extra).**

---

### 6.2 Notificações Centralizadas (Novu)

**Estado Atual:**  
- Nenhum sistema de notificações push/email existe
- O projeto tem Redis que poderia servir como broker de eventos

**Análise do Novu:**
- Novu é uma plataforma open-source de notificações (push, email, SMS, in-app)
- Self-hostável via Docker
- SDK para Next.js disponível (`@novu/react`, `@novu/node`)

**O que precisaria ser implementado:**
- Deploy do Novu (Docker Compose ou serviço separado)
- Definir "workflows" de notificação (ex: "nova resposta no seu post", "seu servidor foi aprovado")
- Integrar nos hooks do Payload e APIs relevantes

**Viabilidade: 🟡 Média** — Novu é bem documentado, mas adiciona complexidade de infra. Alternativa mais simples: sistema de notificações in-app com tabela `Notification` no Prisma + polling SSE.

---

### 6.3 Real-time (Socket.io / SWR / React Query)

**Estado Atual:**  
- Nenhum real-time; componentes usam fetch manual
- Redis já presente pode servir como pub/sub broker

**Opções analisadas:**

| Solução | Complexidade | Impacto | Recomendação |
|---------|-------------|---------|--------------|
| **SSE nativo** | Baixa | Apenas server→client | ✅ Começar aqui |
| **SWR polling** | Baixa | Polling a cada N segundos | ✅ Fácil adoção |
| **React Query** | Baixa-Média | Cache automático + refetch | ✅ Boa adoção |
| **Socket.io** | Alta | Bidirecional full-duplex | 🟡 Fase 2 |
| **Supabase Realtime** | Média | CDC PostgreSQL | 🔴 Mudança arquitetural |

**Recomendação:** `SWR` ou `React Query` para substituir os fetches manuais, com SSE para o fórum em tempo real.

**Viabilidade: ✅ Alta (SWR/RQ) / 🟡 Média (Socket.io).**

---

### 6.4 Analíticos (Umami)

**Estado Atual:**  
- Nenhum analytics implementado

**Umami:**
- Analytics open-source focado em privacidade (GDPR-friendly)
- Self-hostável via Docker (PostgreSQL compatível)
- Script de tracking simples (`<script>` no layout)
- Dashboard próprio com pageviews, sessões, referrers

**Integração:**
- Adicionar container Umami no `docker-compose.yml`
- Injetar script de tracking no `src/app/layout.tsx`
- Para donos de servidores: endpoint de API do Umami pode fornecer stats sobre a página do servidor específico

**Viabilidade: ✅ Alta** — integração trivial (1 script tag + 1 container Docker).

---

## 7. Monetização e Sustentabilidade

### 7.1 Destaque de Servidores Patrocinados

**Estado Atual:**  
- O `Servers` Payload collection já tem campo `isFeatured` (checkbox, default: false)
- Não existe sistema de pagamento ou gestão de destaque pago

**O que precisaria ser implementado:**

**Extensão da Collection Servers:**
```typescript
// Campos adicionais necessários
featuredUntil: date          // Expiração do destaque
featuredOrder: number        // Posição na lista patrocinada
sponsorshipTier: select      // 'bronze' | 'silver' | 'gold'
```

**Sistema de pagamento:**
- Integração com gateway de pagamento (ex: Stripe, Mercado Pago para LATAM)
- Painel do dono de servidor para contratar destaque

**UI:**
- Badge "Patrocinado" nos cards de servidor (já existe `ServerCard.tsx`)
- Ordenação: servidores patrocinados aparecem no topo com indicação visual clara

**Viabilidade: 🟡 Média** — o modelo de dados é simples; a integração com pagamento é a parte complexa. Pode-se iniciar com gestão manual (staff ativa `isFeatured` + `featuredUntil` pelo admin Payload).

---

### 7.2 Sistema de "Evolução" de Perfil (Cosméticos)

**Estado Atual:**  
- Perfil do usuário é básico (avatar Discord, role badge, nome)
- Nenhum sistema de cosméticos existe

**O que precisaria ser implementado:**

**Extensão do modelo User (Prisma):**
```
profileFrame    String?   // 'bioluminescent' | 'amber' | 'void'
nameColor       String?   // hex color ou classe CSS
profileBadges   String[]  // Array de badges colecionáveis
cosmetics       Json?     // Configurações visuais do perfil
```

**Frontend:**
- Componente `ProfileCosmetics.tsx` com pré-visualização em tempo real
- Loja de cosméticos (`/loja`) com sistema de créditos ou pagamento direto

**Viabilidade: 🟡 Média** — o front-end é simples; o sistema econômico (como os cosméticos são obtidos) precisa de definição de regras de negócio.

---

## 8. Extensão do Banco de Dados

### 8.1 Schema para a Wiki (WikiArticles)

**Análise de Localização (Payload vs Prisma):**

Dado que o projeto usa **Payload CMS** para conteúdo editorial e **Prisma** para dados transacionais/relacionais, a Wiki deve ser implementada como **Collection do Payload** (não tabela Prisma direta), pois:
- Herda o sistema de permissões do Payload automaticamente
- Ganha o editor Lexical WYSIWYG sem esforço extra
- Integra com o fluxo de aprovação existente
- O Payload usa Drizzle ORM e gerencia as migrations automaticamente

**Proposta de Collection Payload (`WikiArticles`):**

```typescript
export const WikiArticles: CollectionConfig = {
  slug: 'wiki-articles',
  admin: { group: 'Wiki', useAsTitle: 'title' },
  fields: [
    { name: 'slug', type: 'text', unique: true, required: true },
    { name: 'title', type: 'text', required: true },
    { name: 'content', type: 'richText' },   // Lexical
    {
      name: 'category',
      type: 'select',
      options: ['Dino', 'Planta', 'Mecânica', 'Mapa', 'Item'],
      required: true,
    },
    // Metadados técnicos (para Dinos)
    { name: 'growthTime', type: 'number' },       // em minutos
    { name: 'dietType', type: 'text' },           // 'S', 'S2', 'S3'
    { name: 'weight', type: 'number' },
    { name: 'baseDamage', type: 'number' },
    { name: 'bleedRate', type: 'number' },
    // Integração com Fórum
    { name: 'relatedForumTopicId', type: 'text' },
    // Imagem
    { name: 'thumbnail', type: 'upload', relationTo: 'media' },
    // Status
    { name: 'status', type: 'select', options: ['draft', 'published', 'review'] },
    { name: 'authorId', type: 'text', required: true },
  ],
}
```

**Nota:** O schema TypeScript sugerido no briefing com `pgTable` e `uuid` é compatível com a abordagem Drizzle, mas no contexto do Payload CMS, define-se via `CollectionConfig` e o Payload gera as tabelas automaticamente. Para campos não suportados nativamente pelo Payload (ex: dados técnicos específicos), pode-se usar campos customizados ou uma tabela Prisma separada `DinoStats`.

---

### 8.2 Schema do Mapa Interativo (MapPoints)

**Análise de Localização:**

Diferente da Wiki (conteúdo editorial), os pontos do mapa são dados **geoespaciais e comunitários** — mais adequados ao **Prisma** para consultas complexas e relações.

**Proposta de extensão do Prisma (schema.prisma):**

```prisma
model MapPoint {
  id            String   @id @default(cuid())
  name          String?
  type          String   // 'Water' | 'Food' | 'Migration' | 'Spawn' | 'Danger'
  
  // Coordenadas IN-GAME (X, Y, Z do The Isle)
  gameX         Float
  gameY         Float    // altitude
  gameZ         Float
  
  // Coordenadas normalizadas para o mapa 2D (calculadas)
  mapX          Float?   // % da largura do mapa
  mapY          Float?   // % da altura do mapa
  
  // Camada do mapa
  layer         String   @default("evrima") // 'legacy' | 'evrima' | 'gateway'
  
  // Relação com Wiki
  wikiArticleSlug String?  // Referência ao WikiArticle pelo slug
  
  // Metadados
  description   String?
  isVerified    Boolean  @default(false)
  submittedBy   String?  // userId do contribuidor
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model MapLayer {
  id       String @id @default(cuid())
  name     String @unique  // 'Evrima', 'Legacy', 'Gateway'
  imageUrl String          // URL da imagem do mapa
  boundsXMin Float
  boundsXMax Float
  boundsZMin Float
  boundsZMax Float
  isActive Boolean @default(true)
}
```

**Compatibilidade:**  
Este schema é uma **extensão pura** do `prisma/schema.prisma` existente — sem conflitos com os modelos atuais (User, Session, Account, ForumReport, ModerationLog).

---

### 8.3 Schemas Adicionais Necessários

**Para Gamificação (Fórum):**
```prisma
model ForumVote {
  id        String   @id @default(cuid())
  userId    String
  postSlug  String
  replyId   String?
  value     Int      // +1 ou -1
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([userId, postSlug, replyId])
}

// Extensão do modelo User existente:
// + reputationPoints Int @default(0)
// + reputationBadge  String @default("juvenile")
```

**Para Clãs:**
```prisma
model Clan {
  id          String        @id @default(cuid())
  name        String        @unique
  tag         String        @unique // [TAG] máx 5 chars
  leaderId    String
  discordUrl  String?
  description String?
  bannerUrl   String?
  createdAt   DateTime      @default(now())
  members     ClanMember[]
  territories ClanTerritory[]
  leader      User          @relation("ClanLeader", fields: [leaderId], references: [id])
}

model ClanMember {
  userId    String
  clanId    String
  role      String   @default("member") // leader | officer | member
  joinedAt  DateTime @default(now())
  clan      Clan     @relation(fields: [clanId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@id([userId, clanId])
}

model ClanTerritory {
  id             String @id @default(cuid())
  clanId         String
  serverId       String // slug do servidor no Payload
  mapLayer       String // 'legacy' | 'evrima' | 'gateway'
  regionPolygon  Json   // Array de {x, y} de coordenadas normalizadas
  clan           Clan   @relation(fields: [clanId], references: [id], onDelete: Cascade)
}
```

---

## 9. Mapa Interativo – Implementação Estilo Vulnona

### 9.1 Conversão de Coordenadas (The Math)

**Problema:** O The Isle Evrima usa coordenadas 3D no espaço de jogo (X, Y, Z) onde:
- X = Leste/Oeste
- Y = Altitude (não útil para mapa 2D)
- Z = Norte/Sul

**Fórmula de normalização para mapa 2D (conforme briefing):**
```
X_mapa (%) = (X_jogo - X_min) / (X_max - X_min) × 100
Y_mapa (%) = (Z_jogo - Z_min) / (Z_max - Z_min) × 100
```

**Implementação sugerida:**
```typescript
// src/lib/mapUtils.ts (novo arquivo)
interface MapBounds {
  xMin: number; xMax: number;
  zMin: number; zMax: number;
}

const MAP_BOUNDS: Record<string, MapBounds> = {
  evrima:  { xMin: 0, xMax: 100000, zMin: 0, zMax: 100000 }, // a confirmar
  legacy:  { xMin: 0, xMax: 100000, zMin: 0, zMax: 100000 }, // a confirmar
  gateway: { xMin: 0, xMax: 100000, zMin: 0, zMax: 100000 }, // a confirmar
}

export function gameToMapCoords(
  gameX: number, gameZ: number, layer: string
): { x: number; y: number } {
  const bounds = MAP_BOUNDS[layer]
  return {
    x: ((gameX - bounds.xMin) / (bounds.xMax - bounds.xMin)) * 100,
    y: ((gameZ - bounds.zMin) / (bounds.zMax - bounds.zMin)) * 100,
  }
}
```

**⚠️ Nota Crítica:** Os valores reais de `X_min`, `X_max`, `Z_min`, `Z_max` dos mapas do The Isle Evrima precisam ser levantados junto à comunidade ou documentação técnica do jogo. Sem esses valores, o mapa não pode ser calibrado corretamente.

---

### 9.2 Biblioteca de Mapas Recomendada

**Leaflet.js (via `react-leaflet`):**
- Suporte nativo a CRS customizado (`L.CRS.Simple`) — ideal para mapas de jogo sem projeção geográfica real
- Marcadores clicáveis com popups
- Camadas (Layers) para filtros (água, comida, migração)
- Imagem do mapa como `ImageOverlay` ou `TileLayer`
- Leve (~40KB gzip)

**Comparação:**

| Biblioteca | CRS Custom | Camadas | Tamanho | Licença |
|-----------|-----------|---------|---------|---------|
| `react-leaflet` | ✅ nativo | ✅ | ~40KB | BSD |
| `react-map-gl` (Mapbox) | ✅ custom | ✅ | ~200KB | MIT (custo API) |
| `deck.gl` | ✅ | ✅ | ~300KB | MIT |

**Recomendação: `react-leaflet`** — menor overhead, CRS.Simple nativo, sem custo de API.

---

### 9.3 Camadas e Filtragem Reativa

**Estrutura de camadas proposta:**

| Camada | Tipo de Ponto | Ícone | Filtro |
|--------|--------------|-------|--------|
| `water` | Fontes de água | 💧 | Sempre visível |
| `herbivore-food` | Comida de herbívoros | 🌿 | Filtro por dieta |
| `carnivore-food` | Comida de carnívoros | 🥩 | Filtro por dieta |
| `spawn` | Zonas de spawn | 🥚 | Por espécie |
| `migration` | Rotas de migração | 🗺️ | Opcional |
| `danger` | Zonas perigosas | ⚠️ | Alertas |
| `clan-territory` | Territórios de clãs | 🏴 | Por servidor |

**API Route:**
```
GET /api/mapa/pontos?layer=evrima&type=water,herbivore-food&server=...
```
Retorna array de `MapPoint` com coordenadas já normalizadas para o mapa 2D.

---

## 10. Wiki + Fórum – Integração

### 10.1 Fluxo de Aprovação Fórum → Wiki

```
[Usuário posta no Fórum]
        ↓
[Moderador marca post como "Conhecimento Útil"]
        ↓
[Sistema cria rascunho WikiArticle com relatedForumTopicId]
        ↓
[Editor refina o conteúdo na Wiki]
        ↓
[WikiArticle publicado]
        ↓
[Post do fórum ganha badge "Na Wiki" + link para o artigo]
```

**Campos necessários:**
- `ForumPost.isWikiCandidate` (boolean) — marcado pelo moderador
- `ForumPost.wikiArticleSlug` (text) — após criação do artigo Wiki
- `WikiArticle.relatedForumTopicId` (text) — link reverso

---

### 10.2 Preview de [[Nome do Dino]] no Fórum

**Proposta técnica:**
- Plugin customizado para `react-markdown` que detecta padrão `[[texto]]`
- Ao renderizar, faz fetch de `GET /api/wiki/preview?slug=texto`
- A API retorna: `{ title, category, growthTime, dietType, thumbnailUrl, mapMainLocation }`
- Renderiza `WikiHoverCard.tsx` — card flutuante com esses dados

**Implementação:**
```typescript
// src/components/forum/WikiMention.tsx
// Componente que envolve [[Nome]] e mostra tooltip/hover card
```

**Consideração de performance:**
- O fetch do hover card deve ser lazy (só ao hover, não ao render)
- Usar `SWR` com cache para evitar múltiplas requisições do mesmo dino
- Debounce no hover para evitar flickers

---

### 10.3 Sincronização Bidirecional Wiki ↔ Fórum

**Ao atualizar a Wiki (ex: mudança de patch):**
1. Editor salva novo `WikiArticle` com `updatedAt` recente
2. Hook `afterChange` no Payload gera automaticamente um `ForumPost` de anúncio:
   - Título: `[Atualização] Tenontosaurus – Dados atualizados (Patch X.X)`
   - Conteúdo: diff das mudanças + link para o artigo
   - Categoria: `guias`
   - `authorId` = sistema/bot

**Ao criar tópico de discussão via botão "Discussão no Fórum":**
- Cria `ForumPost` com `relatedWikiSlug` pré-preenchido
- O tópico aparece automaticamente na página da Wiki em uma seção "Discussão"

---

## 11. Resumo Executivo de Viabilidade

| Funcionalidade | Viabilidade | Complexidade | Dependências Novas | Prioridade |
|---------------|-------------|--------------|-------------------|-----------|
| Paleta dinâmica por categoria | ✅ Alta | Baixa | Nenhuma | 🔥 Alta |
| Glassmorphism no frontend | ✅ Alta | Baixa | Nenhuma | 🔥 Alta |
| Ícones customizados (SVG) | ✅ Alta | Baixa | Assets SVG | 🔥 Alta |
| Transições de página | 🟡 Média | Média | `framer-motion` (opt.) | 🟠 Média |
| Sons ambientais | ✅ Alta | Baixa | Nenhuma (Web Audio API) | 🟢 Baixa |
| Badges de reputação (fórum) | ✅ Alta | Média | Migração Prisma | 🔥 Alta |
| Wiki (Evrimapedia) | ✅ Alta | Média-Alta | Nova Collection Payload | 🔥 Alta |
| Territórios de clãs | 🟡 Média | Alta | Mapa (dep.) | 🟢 Baixa |
| Rich Link Previews | ✅ Alta | Média | `open-graph-scraper` | 🟠 Média |
| Live Updates (SSE) | ✅ Alta | Média | Nenhuma | 🟠 Média |
| Live Updates (Socket.io) | 🟡 Média | Alta | `socket.io` | 🟢 Baixa |
| Mapa interativo | 🟡 Média | Alta | `react-leaflet` + dados | 🟠 Média |
| Calculadora de crescimento | ✅ Alta | Baixa | Dados dos dinos | 🟠 Média |
| Simulador de combate | ✅ Alta | Baixa-Média | Dados dos dinos | 🟢 Baixa |
| Bot Discord (anúncios) | 🟡 Média | Média | `discord.js` ou webhooks | 🟠 Média |
| Role Sync Discord | 🟡 Média | Alta | Bot Discord nos servidores | 🟢 Baixa |
| Webhooks p/ staff | ✅ Alta | Baixa | Nenhuma (fetch nativo) | 🔥 Alta |
| Busca FTS (PostgreSQL) | ✅ Alta | Baixa-Média | Nenhuma | 🟠 Média |
| Busca Typesense | 🟡 Média | Média | Typesense container | 🟢 Baixa |
| Notificações (Novu) | 🟡 Média | Alta | Novu container + SDK | 🟢 Baixa |
| Notificações in-app simples | ✅ Alta | Média | Nenhuma | 🟠 Média |
| Analytics (Umami) | ✅ Alta | Baixa | Umami container | 🔥 Alta |
| Destaque de servidores | 🟡 Média | Média | Gateway de pagamento | 🟢 Baixa |
| Cosméticos de perfil | 🟡 Média | Média | Migração Prisma + UI | 🟢 Baixa |

### Legenda
- ✅ **Alta** — Sem bloqueadores; pode iniciar imediatamente
- 🟡 **Média** — Viável, mas requer decisões de arquitetura ou dependências externas
- 🔴 **Baixa** — Grandes mudanças arquiteturais ou dependências complexas
- 🔥 **Alta Prioridade** — Impacto imediato na experiência do usuário
- 🟠 **Média Prioridade** — Features importantes mas não urgentes
- 🟢 **Baixa Prioridade** — Nice-to-have ou dependente de outras features

---

## 12. Ordem de Implementação Sugerida

### Fase 1 – Visual e UX (Sem quebrar nada) ✅

> Mudanças puramente visuais/CSS; sem alteração de banco ou APIs.

1. **Glassmorphism** — Adicionar `backdrop-blur` e `bg-opacity` aos cards e menus existentes
2. **Paleta dinâmica por categoria** — Wrappers de tema no fórum e notícias
3. **Analytics Umami** — Um container Docker + um script tag no layout
4. **Webhooks Discord para staff** — Extensão pequena na API de reports existente
5. **Ícones customizados** — Criar SVGs temáticos e substituir nos componentes de fórum

### Fase 2 – Dados e Wiki 🟠

> Requer migrations do banco de dados e novas collections/páginas.

1. **WikiArticles Collection** — Nova Collection no Payload (sem quebrar nada existente)
2. **Integração Fórum → Wiki** — Campos `isWikiCandidate` e `wikiArticleSlug` nos posts
3. **Reputação por Espécie** — Campos `reputationPoints` + `reputationBadge` no User; modelo `ForumVote`
4. **Rich Link Previews** — API de preview + componente Markdown customizado

### Fase 3 – Ferramentas de Jogo 🟠

> Requer curadoria de dados do jogo (sem esses dados, as ferramentas são "vazias").

1. **Dados dos dinossauros** — Levantar e importar stats de crescimento, dieta, combate
2. **Calculadora de Crescimento** — Componente front-end puro + dados da Wiki
3. **Simulador de Combate** — Tabela comparativa front-end
4. **Mapa Interativo** — `react-leaflet` + bounds dos mapas + pontos de interesse

### Fase 4 – Real-time e Social 🟢

> Funcionalidades que aumentam retenção mas requerem mais infra.

1. **SSE para fórum** — Live updates sem Socket.io
2. **Notificações in-app** — Tabela `Notification` no Prisma + polling
3. **Sistema de Clãs** — Modelos Clan/ClanMember + páginas de fórum dedicadas
4. **Bot Discord** — Microserviço separado; integração com servidores parceiros

### Fase 5 – Monetização e Infra Avançada 🟢

> Requer definição de modelo de negócio e integrações de pagamento.

1. **Destaque de Servidores Patrocinados** — Gestão manual inicial via admin Payload
2. **Cosméticos de Perfil** — Migração Prisma + componentes de customização
3. **Busca Typesense** — Container adicional + indexação das coleções
4. **Notificações Novu** — Substituir sistema simples por Novu completo

---

*Documento gerado em: 2026-03-16 | Auditor: GitHub Copilot | Status: Apenas documental — nenhum código alterado*

---

## 13. Implementação das Fases 1 e 2 — Registro de Alterações

> **Data de implementação:** 2026-03-16  
> **Status:** ✅ Fase 1 e Fase 2 implementadas

### Fase 1 — Visual/UX implementada

#### 13.1 Glassmorphism (`src/app/globals.css`)

- Adicionadas classes utilitárias `.glass-panel` e `.glass-card` com `backdrop-filter: blur()` e `@supports` para fallback.
- Aplicada a classe `.glass-panel` no dropdown de perfil do `Header.tsx` (substituiu `bg-void-900` + `border` manual).
- Arquivo alterado: `src/app/globals.css`, `src/components/layout/Header.tsx`.

#### 13.2 Paleta Dinâmica por Categoria (`src/app/globals.css`)

- Adicionadas classes `.theme-cat-{geral|guias|bugs|clans|apresentacao}` que injetam tokens CSS (`--cat-accent`, `--cat-accent-light`, `--cat-bg`, `--cat-border`, `--cat-badge-bg`, `--cat-badge-color`).
- Adicionada classe `.forum-row` com `hover:background: var(--cat-bg)` para hover contextual.
- Adicionado `.cat-accent-dot` como marcador de cor por categoria.
- Aplicado no `forum/page.tsx` nas linhas de post e no `forum/[slug]/page.tsx` no artigo.
- Arquivos alterados: `src/app/globals.css`, `src/app/(frontend)/forum/page.tsx`, `src/app/(frontend)/forum/[slug]/page.tsx`.

#### 13.3 Analytics Umami (`src/app/(frontend)/layout.tsx`)

- Adicionado `<Script>` do Umami no `FrontendLayout` usando `next/script` com `strategy="afterInteractive"`.
- Ativado apenas quando `NEXT_PUBLIC_UMAMI_WEBSITE_ID` está definido — desativado por padrão.
- Nova variável de ambiente opcional: `NEXT_PUBLIC_UMAMI_URL` (padrão: CDN oficial do Umami).
- Arquivo alterado: `src/app/(frontend)/layout.tsx`.

#### 13.4 Discord Webhook para Staff (`src/app/api/forum/[slug]/report/route.ts`)

- Após criar o report, o sistema envia um embed Discord ao canal de staff (fire-and-forget, não bloqueia a resposta).
- Ativado somente quando `DISCORD_STAFF_WEBHOOK_URL` está definido.
- O embed contém: título, alvo do report (post ou reply), motivo e nome do denunciante.
- Arquivo alterado: `src/app/api/forum/[slug]/report/route.ts`.

#### 13.5 Ícones Customizados Dino (`src/components/ui/DinoIcons.tsx`)

- Criado componente `DinoIcons.tsx` com 7 ícones SVG temáticos:
  - `FootprintIcon` — substitui "Eye" no contador de visualizações do fórum.
  - `LeafIcon` — icon de herbívoro/natureza (uso opcional em categorias).
  - `ClawIcon` — icon de carnívoro/combate.
  - `DinoSkullIcon` — substitui "Lock" em tópicos fechados.
  - `DinoEggIcon` — para posts novos/não lidos.
  - `WikiBookIcon` — usado na wiki (listagem, artigo, breadcrumb).
  - `PawUpIcon` — para upvote/reputação.
- Substituídos `Lock` e `Eye` do `lucide-react` no forum por ícones temáticos.
- Arquivo criado: `src/components/ui/DinoIcons.tsx`.
- Arquivos alterados: `src/app/(frontend)/forum/page.tsx`, `src/app/(frontend)/forum/[slug]/page.tsx`.

#### 13.6 Wiki na Navegação

- Adicionado link "Wiki" no menu de navegação do `Header.tsx`.
- Adicionado link "Evrimapedia" no rodapé `Footer.tsx`.
- Arquivos alterados: `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`.

---

### Fase 2 — Schema da Wiki implementado

#### 13.7 WikiArticles Collection (`src/payload/collections/WikiArticles.ts`)

- Criada nova coleção Payload `WikiArticles` com slug `wiki-articles`.
- Campos de conteúdo: `title`, `slug`, `category`, `summary`, `content` (Lexical), `thumbnail`.
- Campos de metadados de dinossauros (condicionais a `category === 'dinosaur'`): `growthTime`, `dietType`, `weight`, `baseDamage`, `bleedRate`.
- Campo de integração com fórum: `relatedForumTopicId`.
- Workflow de publicação: `status` (`draft | review | published | archived`), `patchVersion`.
- Autoria e colaboradores: `authorId`, `authorName`, `contributors[]`.
- Tags para busca: `tags[]`.
- Controle de acesso: leitura pública apenas para `published`; criação/edição restrita a `MODERATOR`/`ADMIN`; deleção restrita a `ADMIN`.
- Grupo no painel: `Wiki`.
- Arquivo criado: `src/payload/collections/WikiArticles.ts`.

#### 13.8 Registro no Payload Config (`src/payload.config.ts`)

- `WikiArticles` importado e adicionado ao array `collections`.
- Arquivo alterado: `src/payload.config.ts`.

#### 13.9 Integração Fórum → Wiki (`src/payload/collections/ForumPosts.ts`)

- Adicionados dois novos campos ao final da coleção `ForumPosts`:
  - `isWikiCandidate` (checkbox, default `false`) — nomeia um post como candidato a artigo da Wiki.
  - `wikiArticleSlug` (text, opcional) — slug do artigo gerado após aprovação do moderador.
- Arquivo alterado: `src/payload/collections/ForumPosts.ts`.

#### 13.10 Reputação e Votos no Prisma (`prisma/schema.prisma`)

- Adicionados ao modelo `User`:
  - `reputationPoints Int @default(0)` — pontos acumulados por upvotes.
  - `reputationBadge String @default("juvenile")` — título baseado em fase de vida do dino.
- Criado modelo `ForumVote`:
  - `id`, `voterId` (FK para User), `postSlug?`, `replyId?`, `value` (+1 ou -1), `createdAt`.
  - Constraint única: um usuário só pode votar uma vez por alvo.
  - Índices em `postSlug` e `replyId` para queries eficientes.
- **Ação necessária após deploy:** `npx prisma migrate dev --name add_reputation_and_votes` + `npx prisma generate`.
- Arquivo alterado: `prisma/schema.prisma`.

#### 13.11 Migration Payload para Wiki (`src/migrations/20260316_wiki_schema.ts`)

- Criada migration Payload/Drizzle idempotente (usa `IF NOT EXISTS`/`IF EXISTS`):
  - Tipos ENUM: `enum_wiki_articles_category`, `enum_wiki_articles_diet_type`, `enum_wiki_articles_status`.
  - Tabela `wiki_articles` com todas as colunas.
  - Tabelas de array: `wiki_articles_contributors`, `wiki_articles_tags`.
  - Colunas adicionadas ao `forum_posts`: `is_wiki_candidate`, `wiki_article_slug`.
- Arquivo criado: `src/migrations/20260316_wiki_schema.ts`.
- Registrada em: `src/migrations/index.ts`.

#### 13.12 Rich Link Previews — API (`src/app/api/link-preview/route.ts`)

- Criada rota `GET /api/link-preview?url=...` que:
  - Valida URL (apenas `http`/`https`).
  - Bloqueia domínios privados/loopback (proteção SSRF).
  - Faz fetch com timeout de 5s e limita leitura a 256 KB.
  - Extrai OG tags (título, descrição, imagem, site name) via regex nas meta tags.
  - Retorna JSON com headers de cache (`Cache-Control: public, max-age=600, s-maxage=3600`).
- Arquivo criado: `src/app/api/link-preview/route.ts`.

#### 13.13 Rich Link Previews — Componente (`src/components/forum/LinkPreviewCard.tsx`)

- Criado componente client `LinkPreviewCard` que:
  - Faz fetch ao `/api/link-preview` no mount.
  - Exibe skeleton durante carregamento.
  - Cai para link simples se houver erro.
  - Links internos da Wiki têm estilo especial com `WikiBookIcon`.
  - Links externos abrem em `_blank` com `rel="noopener noreferrer"`.
- Integrado no `forum/[slug]/page.tsx` como renderer customizado do `ReactMarkdown`:
  - URLs "bare" (onde o texto do link é idêntico à URL) renderizam o card rico.
  - Links com texto descritivo renderizam como `<a>` normal.
- Arquivo criado: `src/components/forum/LinkPreviewCard.tsx`.
- Arquivo alterado: `src/app/(frontend)/forum/[slug]/page.tsx`.

#### 13.14 Wiki Frontend — Listagem (`src/app/(frontend)/wiki/page.tsx`)

- Criada página `/wiki` com:
  - Sidebar de categorias (Dinossauros, Plantas, Mecânicas, Mapas, Guias).
  - Formulário de busca por título/summary.
  - Grid de artigos publicados com thumbnail, título, resumo, versão do patch.
  - Estado vazio com WikiBookIcon.
- Arquivo criado: `src/app/(frontend)/wiki/page.tsx`.

#### 13.15 Wiki Frontend — Artigo (`src/app/(frontend)/wiki/[slug]/page.tsx`)

- Criada página `/wiki/[slug]` com:
  - Breadcrumb de retorno para `/wiki`.
  - Thumbnail opcional.
  - Badge de categoria e versão do patch.
  - Tabela de estatísticas de dinossauro (condicional).
  - Renderizador Lexical rich-text (reutilizado do padrão de `noticias/[slug]`).
  - Tags e link para tópico de origem no fórum.
  - Lista de colaboradores.
- Arquivo criado: `src/app/(frontend)/wiki/[slug]/page.tsx`.

---

*Documento atualizado em: 2026-03-16 | Implementador: GitHub Copilot | PR: copilot/create-audit-documentation-deep-forest*

---

## Seção 14 — Implementação da Fase 1.5 / 2.5 (2026-03-16 — segunda iteração)

> Esta seção documenta os componentes de "polimento" e interconectividade que complementam as Fases 1 e 2.

### 14.1 Wiki Mention Preview — componente de hover (`[[Dino]]`)

**Problema:** Forum não tinha forma de mencionar artigos da wiki com prévia visual.

**O que foi feito:**

- **`src/app/api/wiki/mention/route.ts`** — criada rota `GET /api/wiki/mention?q=<name>`:
  - Slugifica a query e busca primeiro por slug exato, depois por título com `like`.
  - Filtra apenas artigos com `status = published`.
  - Retorna `{title, slug, category, summary, dietType, weight, patchVersion}`.
  - Cache via `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`.

- **`src/components/forum/WikiMentionPreview.tsx`** — componente `'use client'`:
  - Recebe `name` prop (o texto dentro de `[[...]]`).
  - Ao fazer hover (com debounce de 120ms), busca metadados na API e exibe um card flutuante animado (`.wiki-mention-card`).
  - Ícones contextuais: `ClawIcon` para carnívoros (C1–C3), `LeafIcon` para herbívoros.
  - Fallback gracioso: se artigo não existe, exibe mensagem "Artigo não encontrado na wiki."
  - Link sempre aponta para `/wiki/<slug>`.

- **`src/app/globals.css`** — adicionados estilos `.wiki-mention-wrapper`, `.wiki-mention-link`, `.wiki-mention-card`, `.wiki-mention-loading`, `.wiki-mention-skeleton`, `.wiki-mention-not-found`, e animação `@keyframes wikiCardIn`.

- **`src/app/(frontend)/forum/[slug]/page.tsx`** — modificado:
  - Adicionada função `preprocessWikiMentions(markdown)` que converte `[[Name]]` → `[Name](wiki://EncodedName)`.
  - No renderer `a` do `ReactMarkdown`, se `href` começa com `wiki://`, renderiza `<WikiMentionPreview>`.
  - O pré-processamento ocorre no servidor antes de passar o conteúdo para o cliente.

### 14.2 ReputationBadge — badges de estágio de vida

**Problema:** O sistema de reputação existia apenas no banco de dados (pontos + badge string) sem representação visual na UI.

**O que foi feito:**

- **`src/components/forum/ReputationBadge.tsx`** — novo componente `'use client'`:
  - 5 tiers baseados em `reputationPoints`:
    | Tier | Pontos | Emoji | Cor |
    |---|---|---|---|
    | `juvenile`   | 0–49    | 🥚 | Cinza neutro |
    | `sub-adult`  | 50–199  | 🦎 | Verde jungle |
    | `adult`      | 200–499 | 🦕 | Âmbar |
    | `veteran`    | 500–999 | 💀 | Vermelho sangue |
    | `apex-elder` | 1000+   | 👑 | Dourado com glow |
  - Props: `badge` (string do DB), `points` (numérico), `showPoints`, `compact` (emoji único para espaços apertados).
  - Funções exportadas: `tierFromPoints(n)`, `tierFromBadge(str)`.

- **`src/app/globals.css`** — adicionados:
  - `.rep-badge`, `.rep-badge-compact`, `.rep-badge-label`, `.rep-badge-pts`.
  - `.rep-juvenile`, `.rep-sub-adult`, `.rep-adult`, `.rep-veteran`, `.rep-apex`.

- **`src/app/(frontend)/forum/[slug]/page.tsx`** — modificado:
  - Busca `reputationPoints` e `reputationBadge` do autor via Prisma (best-effort, não-bloqueante).
  - Exibe `<ReputationBadge compact />` ao lado do nome do autor no cabeçalho do post.

- **`src/components/forum/ReplyForm.tsx`** — modificado:
  - Adicionado campo `authorReputationBadge?: string | null` ao tipo `Reply`.
  - Importa e renderiza `<ReputationBadge compact />` ao lado do nome do autor de cada resposta.

- **`src/payload/collections/ForumReplies.ts`** — adicionado campo `authorReputationBadge` (texto, posição sidebar).

- **`src/app/api/forum/[slug]/replies/route.ts`** — modificado:
  - No POST, busca `reputationBadge` atual do usuário no Prisma e salva no campo `authorReputationBadge` da reply (snapshot do tier no momento da postagem).

- **`src/migrations/20260316_wiki_schema.ts`** — atualizado:
  - `up()`: adiciona `author_reputation_badge varchar NOT NULL DEFAULT 'juvenile'` em `forum_replies`.
  - `down()`: remove a coluna.

### 14.3 Botão "Sugerir para a Wiki" (moderadores)

**Problema:** Não havia forma de os moderadores marcarem posts úteis como candidatos à wiki pela interface.

**O que foi feito:**

- **`src/components/forum/SuggestWikiButton.tsx`** — novo componente `'use client'`:
  - Renderiza um banner de candidato a wiki se `isWikiCandidate = true` (clicável para editar).
  - Em modo de edição: campo de texto para o `wikiArticleSlug` + botão Salvar.
  - Chama `PATCH /api/forum/[slug]` com `{ isWikiCandidate: true, wikiArticleSlug }`.
  - Feedback visual: spinner durante salvamento, tick verde após sucesso.

- **`src/app/api/forum/[slug]/route.ts`** — modificado:
  - Extrai `isWikiCandidate` e `wikiArticleSlug` do body.
  - Novo caso no switch (`suggest-wiki`) e fallback direto quando `isWikiCandidate !== undefined`, permitindo chamadas sem `action`.

- **`src/app/(frontend)/forum/[slug]/page.tsx`** — modificado:
  - Lê sessão do servidor para determinar role.
  - Renderiza `<SuggestWikiButton>` condicionalmente para MODERATOR/ADMIN.

### 14.4 API de Votação (`/api/forum/[slug]/vote`)

**Problema:** O modelo `ForumVote` existia no Prisma mas não havia rota de API para registrar votos.

**O que foi feito:**

- **`src/app/api/forum/[slug]/vote/route.ts`** — criada rota `POST`:
  - Body: `{ value: 1 | -1, replyId?: string }`.
  - Detecta voto existente: segundo voto idêntico remove (toggle); voto oposto altera.
  - Calcula net score do post/reply.
  - Incrementa `reputationPoints` do votante em +1 ao dar upvote e recalcula o `reputationBadge`.
  - Resposta: `{ voteValue, netScore, authorReputation: { points, badge } }`.

---

### Resumo de Status Atualizado

| Recurso | Status Anterior | Status Atual | Observação |
|---|---|---|---|
| Identidade Visual | 80% | 85% | CSS das badges e wiki mentions |
| Wiki (Backend) | 100% | 100% | Coluna `author_reputation_badge` adicionada à migration |
| Wiki (Frontend) | 90% | 95% | WikiMentionPreview + SuggestWikiButton |
| Fórum Interativo | 60% | 90% | ReputationBadge + voto API + wiki mentions |

---

*Documento atualizado em: 2026-03-16 (iteração 2) | Implementador: GitHub Copilot | PR: copilot/create-audit-documentation-deep-forest*

---

## §15 — Iteração 3: Fechamento das Fases 1 e 2 (2026-03-16)

### 15.1 Transições "Deep Forest" (Fase 1 — Visual/UX)

**Problema:** Não havia nenhuma transição animada entre páginas. O visual "de imersão" ficava estático após o carregamento inicial.

**O que foi feito:**

- **`src/components/layout/PageTransition.tsx`** — novo componente cliente:
  - Usa `usePathname()` do Next.js App Router para detectar mudanças de rota.
  - A cada navegação, remove e re-adiciona a classe CSS `page-entering` (com `offsetWidth` para forçar reflow), garantindo que a animação reinicie.
  - Renderiza um `<div class="fog-vignette">` persistente (pointer-events: none) que escurece as bordas do viewport com gradientes radiais, simulando a "visibilidade limitada da selva".
  - Remove a classe após 700 ms para não interferir com interações.

- **`src/app/(frontend)/layout.tsx`** — modificado:
  - O conteúdo do `<main>` é agora envolvido em `<PageTransition>`.

- **`src/app/globals.css`** — adicionado:
  - `@keyframes deepForestEnter`: opacidade 0→1, translateY 8px→0, blur 6px→0 em 600 ms com easing `cubic-bezier(0.22, 1, 0.36, 1)`.
  - `.page-entering`: aplica a animação.
  - `@media (prefers-reduced-motion: reduce)`: desativa a animação para utilizadores com esta preferência de acessibilidade.
  - `.fog-vignette`: gradientes radiais nos 4 cantos/bordas para efeito de neblina.

### 15.2 Automação Wiki → Fórum (Fase 2 — Interconectividade)

**Problema:** Artigos da Wiki podiam ser publicados sem qualquer notificação automática no fórum.

**O que foi feito:**

- **`src/payload/collections/WikiArticles.ts`** — adicionada secção `hooks.afterChange`:
  - Trigger: `doc.status === 'published'`.
  - **Para novas publicações** (`operation === 'create'` ou mudança de status para `published`): sempre gera um tópico.
  - **Para edições de artigos já publicados**: compara os `WATCHED_FIELDS` (título, resumo, patchVersion, dietType, weight, baseDamage, bleedRate, growthTime, content) entre `doc` e `previousDoc`. Só gera um tópico se pelo menos um campo mudou — evitando spam por saves de metadados.
  - Cria um post na coleção `forum-posts` com `{ category: 'guias', overrideAccess: true }`. O slug inclui timestamp para garantir unicidade.
  - Erros são capturados com `try/catch` e logados mas **nunca interrompem o save do artigo**.

### 15.3 Tabela de Estatísticas Dinâmica com Temas de Dieta (Fase 1+2)

**Problema:** A tabela de stats dos dinossauros era visualmente básica e não comunicava a tipologia de dieta de forma imersiva.

**O que foi feito:**

- **`src/app/(frontend)/wiki/[slug]/page.tsx`** — modificado:
  - Adicionada função `dietThemeClass(dietType)` que mapeia o campo `dietType` (S1–S3, C1–C3, OMN, PISC) para classes CSS `dino-stats-carnivore`, `dino-stats-herbivore`, `dino-stats-omnivore`, `dino-stats-piscivore` ou `dino-stats-default`.
  - Adicionado componente `DietBadge` inline que renderiza o ícone (🦷/🌿/🍃/🐟) e o label de dieta no cabeçalho da tabela.
  - Adicionados **indicadores de classe de estágio** (S1/S2/S3 para herbívoros, C1/C2/C3 para carnívoros): badges em fileira, com o estágio actual em opacidade total e os demais atenuados (opacity: 0.3).
  - Cada linha de stat tem agora um ícone emoji (⚖️ peso, 🕐 crescimento, ⚔️ dano, 🩸 sangramento).

- **`src/app/globals.css`** — adicionado:
  - CSS custom-properties (`--stats-border`, `--stats-header`, `--stats-badge-bg`, `--stats-badge-text`, `--stats-icon-color`) por classe de tema.
  - Classes `.dino-stats-table`, `.dino-stats-table-header`, `.dino-stats-table-title`, `.diet-class-badge`, `.dino-stats-row`, `.dino-stats-row-icon`, `.dino-stats-row-label`, `.dino-stats-row-value`.

---

### Resumo de Status Atualizado (Iteração 3)

| Recurso | Status Ant. | Status Atual | Observação |
|---|---|---|---|
| Identidade Visual | 85% | **95%** | Transições DeepForest + fog vignette |
| Wiki (Backend) | 100% | **100%** | Hook afterChange para auto-thread |
| Wiki (Frontend) | 95% | **100%** | Stats table temática com diet badges |
| Fórum Interativo | 90% | **95%** | Auto-thread por edição da Wiki |

---

*Documento atualizado em: 2026-03-16 (iteração 3) | Implementador: GitHub Copilot | PR: copilot/create-audit-documentation-deep-forest*
