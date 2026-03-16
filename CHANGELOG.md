# Changelog

Todas as mudanças notáveis neste projeto serão documentadas aqui.

O formato segue o padrão [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [Unreleased]

### Adicionado

#### 📖 Evrimapedia — Wiki de Dinossauros
- Nova coleção **WikiArticles** no Payload CMS com campos especializados para artigos de dinossauros:
  - `dietType` (S1–S3 / C1–C3 / OMN), `weight`, `patchVersion`, `tags`, conteúdo Lexical rico
  - Workflow de publicação (`draft` / `published` / `archived`)
  - Campo de integração com tópico do fórum (`relatedForumTopicId`)
- Migration `20260316_wiki_schema.ts` criando a tabela `wiki_articles` com todos os campos
- **19 artigos** gerados automaticamente pelo seed (`src/seed/wiki-data.ts`):
  - 2 artigos de mecânicas: *Sistema de Dieta e Cadeia Alimentar* e *Sistema Prime e Dieta Perfeita*
  - 17 artigos de dinossauros cobrindo todo o roster confirmado do Evrima (patch 0.19):
    - **Carnívoros (C3):** Tyrannosaurus rex, Deinosuchus
    - **Carnívoros (C2):** Carnotaurus, Ceratosaurus
    - **Carnívoros (C1):** Dilophosaurus, Herrerasaurus
    - **Onívoros (OMN):** Omniraptor, Beipiaosaurus, Gallimimus, Pteranodon
    - **Herbívoros (S3):** Triceratops, Stegosaurus
    - **Herbívoros (S2):** Diabloceratops, Tenontosaurus
    - **Herbívoros (S1):** Pachycephalosaurus, Dryosaurus, Hypsilophodon
  - Cada artigo inclui: Visão Geral, Biologia Real, Habilidades no Jogo, Estilo de Jogo, Dicas de Sobrevivência e seção **Sistema Prime** com fontes de nutrientes e bônus da Dieta Perfeita
- Páginas de wiki: listagem em `/wiki` e artigo individual em `/wiki/[slug]`
- API `GET /api/wiki/mention?q=nome` para busca rápida por artigos (usada pelas menções no fórum)
- Variável de ambiente `FORCE_RESEED_WIKI=true` para apagar e re-popular os artigos da wiki

#### 💬 Fórum — Votação e Reputação
- **Sistema de votação** em tópicos e respostas do fórum:
  - Componente `VoteButton` com upvote/downvote, score em tempo real e destaque do voto ativo
  - API `POST /api/forum/[slug]/vote` que registra o voto e atribui pontos de reputação ao autor do conteúdo
  - Modelo Prisma `ForumVote` com constraint única `[voterId, postSlug, replyId]`
- **Sistema de reputação** por pontos:
  - Campos `reputationPoints` e `reputationBadge` adicionados ao modelo `User`
  - Componente `ReputationBadge` com 5 tiers: Juvenile (0–49) → Sub-Adult (50–199) → Adult (200–499) → Veteran (500–999) → Apex Elder (1000+)
  - Badge exibido ao lado do nome do usuário nos posts e respostas

#### 💬 Fórum — Menções à Wiki
- Suporte a **menções wiki** no Markdown do fórum via sintaxe `[[Nome do Dinossauro]]`
  - `preprocessWikiMentions()` converte menções para links `wiki://` no servidor
  - Componente `WikiMentionPreview` renderiza card flutuante com resumo do artigo ao passar o mouse
- Botão `SuggestWikiButton` nos tópicos — sugere link para o artigo da wiki relacionado ao tópico

#### 🔊 Feedback Sonoro
- Hook `useSoundFeedback` usando Web Audio API nativa (sem dependências externas):
  - Eventos suportados: `reply`, `vote`, `notify`
  - Preferência do usuário salva em `localStorage` (chave `isle_sound_enabled`)
- Botão `SoundToggle` no Header para ativar/desativar os sons globalmente

#### 🎮 Servidores — Integração gamemonitoring.net
- Suporte ao **gamemonitoring.net** como fonte alternativa/primária de status de servidores
  - Novo campo opcional `gamemonitoringId` na coleção de servidores (Payload CMS)
  - Novo módulo `src/lib/gamemonitoring.ts` com função `queryServerFromGameMonitoring(id)`
  - Quando `gamemonitoringId` está preenchido, o status é obtido via `https://api.gamemonitoring.net/servers/{id}` em vez do gamedig — retornando jogadores online, mapa, nome e status
  - Lógica de fallback: se `gamemonitoringId` não estiver definido, o sistema continua usando gamedig normalmente
  - Formulário `/cadastrar-servidor` atualizado com campo opcional de ID do gamemonitoring.net

#### 🎨 Painel Admin — Tema e Componentes Customizados
- Tema dark do painel Payload CMS agora injetado via `import '@/styles/payload-theme.css'` no `src/app/(payload)/layout.tsx` (removida a propriedade `admin.css` do `payload.config.ts`, que não é suportada pelo Payload 3)
- Logo e ícone customizados no painel via `admin.components.graphics` (componentes `Logo` e `Icon` em `src/app/(payload)/admin/components/Logo.tsx`)
- Dashboard customizado via `admin.components.views.Dashboard` (componente `DashboardView` em `src/app/(payload)/admin/views/DashboardView.tsx`) com cards glassmorphism e ícones lucide-react
- Grupos de coleções na barra lateral: **Conteúdo** (News), **Fórum** (Forum Posts + Forum Replies), **Servidores** (Servers), **Mídia** (Media), **Administração** (Payload Users)

### Corrigido

- **Wiki seed** — substituídas 4 referências a *Troodon* (dinossauro fora do roster do Evrima) por *Omniraptor* nos artigos de Triceratops, Stegosaurus e Tenontosaurus
- **Wiki seed — erro ao inserir tags/contributors** — colunas `id` das sub-tabelas `wiki_articles_tags` e `wiki_articles_contributors` foram definidas como `serial` (inteiro) na migration original, mas o Payload CMS gera IDs no formato hex string (ObjectID) para campos de array. Isso causava o erro `invalid input syntax for type integer` ao rodar o seed. Corrigido em `20260316_wiki_schema.ts` (colunas alteradas para `varchar PRIMARY KEY NOT NULL`) e migration corretiva `20260316_fix_wiki_subtable_ids.ts` adicionada para ambientes que já executaram a migration original.

---

## [0.1.0] — 2026-03-13

### Adicionado

#### 🎮 Servidores
- Listagem pública de servidores com filtro por região (BR, AR, CL, MX, LATAM)
- Status em tempo real via **gamedig** (online/offline, jogadores/max, mapa) cacheado no Redis
- Barra de ocupação visual por servidor
- Formulário de cadastro de servidor (`/cadastrar-servidor`) com revisão pela staff antes de publicar
- Painel "Meus Servidores" (`/meus-servidores`) para o owner acompanhar e editar seus servidores
- API REST `GET /api/servidores` e `GET /api/servidores/[id]/status` para consulta de status

#### 📰 Notícias & DevBlogs
- Sistema de publicação de artigos com **fluxo de aprovação** (`pending` → `published` / `rejected`)
- **Editor visual Lexical WYSIWYG** em `/noticias/submeter` — substituindo o antigo textarea de JSON bruto
  - Toolbar completa: Parágrafo, H1, H2, H3, Citação, Negrito, Itálico, Sublinhado, Tachado, Código inline, Lista com marcadores, Lista numerada
  - Estado ativo dos botões atualizado conforme a seleção do cursor
- **Slug auto-gerado** a partir do título ao enviar o formulário (sem necessidade de preenchimento manual)
- Categorias disponíveis: DevBlog, Patch Notes, Notícia da Comunidade, Aviso do Portal, Guia
- Publicação direta para usuários com papel `VERIFIED`, `MODERATOR` ou `ADMIN`; usuários `USER` aguardam moderação
- API `POST /api/noticias` para submissão de artigos
- API `POST /api/noticias/[id]/approve` para aprovação de artigos pendentes
- API `POST /api/noticias/[id]/reject` para rejeição com motivo
- ISR (Incremental Static Regeneration) nas páginas de notícias
- 7 artigos de exemplo (Nov 2025 – Mar 2026) carregados automaticamente na primeira execução (seed)

#### 💬 Fórum Comunitário
- Criação, listagem e leitura de tópicos do fórum (`/forum`, `/forum/novo`, `/forum/[slug]`)
- 5 categorias de tópicos: 💬 Discussão Geral, 📖 Dicas & Guias, 🐛 Bugs & Problemas, 🦕 Clãs & Grupos, 👋 Apresentações
- Sistema de respostas — qualquer usuário logado pode responder a tópicos abertos
- **MarkdownEditor** com abas Escrever / Pré-visualizar (react-markdown + remark-gfm)
- Contador de visualizações por tópico (tracked via `POST /api/forum/[slug]/view`)
- Tópicos fixados (📌) e bloqueados (🔒) pela moderação
- Paginação (20 tópicos por página)
- Avatares do Discord nos posts e respostas

#### 🛡️ Moderação do Fórum
- **ForumAdminBar** — barra de ações de moderação na página do tópico (`/forum/[slug]`)
  - Fechar / Abrir tópico (lock/unlock)
  - Fixar / Desafixar tópico (pin/unpin)
  - Mover tópico de categoria
  - Apagar tópico com confirmação e motivo (soft delete via `deletedAt`)
  - Suspender autor do fórum (temporário: 3/7/30/60/90 dias, ou permanente) com campo de motivo
- **ForumAdminActions** no painel admin (`/painel/forum`) com ações em lote
- Sistema de denúncias (`POST /api/forum/[slug]/report`) — moderadores revisam em `/painel/forum`
- API de ações em tópico (`PATCH /api/forum/[slug]`): lock, unlock, pin, unpin, move, delete
- Exclusão de respostas individuais (`DELETE /api/forum/[slug]/replies/[id]`)
- Rate limiting de criação de tópicos/respostas via Redis
- Modelos Prisma: `ForumReport`, `ModerationLog`, campo `bannedUntil` em `User`

#### 🔐 Autenticação & Papéis
- Login exclusivo via **Discord OAuth** — sem formulário de senha
- Sessão gerenciada pelo **NextAuth v4**
- Papéis de usuário: `USER`, `VERIFIED`, `EDITOR`, `MODERATOR`, `ADMIN`
  - `EDITOR`: papel focado em publicação de notícias sem poderes de moderação no fórum
- Acesso ao CMS Payload para `staff` e `admin`

#### 🖥️ Painel Admin (`/painel`)
- Gerenciamento de usuários: listagem com busca, atualização de papéis
- Gerenciamento do fórum: visualização de tópicos com ForumAdminActions
- Gestão de denúncias: listagem e ações sobre relatórios do fórum
- Componentes: `UserSearch`, `UserTable`, `ReportActionButtons`

#### 🏗️ Infraestrutura & Deploy
- **Next.js 15** (App Router) com Payload CMS 3 integrado num único processo Node.js
- **PostgreSQL 16** via Drizzle (Payload) e Prisma (sessões NextAuth)
- **Redis** (ioredis) para cache de status de servidores e rate limiting
- **MinIO** (S3-compatível) para armazenamento de imagens e uploads
- **Docker Compose** com serviços: `app`, `postgres`, `redis`, `minio`, `minio-init`
- Suporte a deploy com **Coolify** (docker-compose.yml otimizado para self-host)
- Dockerfile multi-stage e `entrypoint.sh` para execução de migrations na inicialização
- Suporte a nixpacks para builds alternativos (`nixpacks.toml`)

#### 🎨 Interface & Design
- Design dark-first com tema The Isle (verde floresta, âmbar, preto profundo)
- Fontes: Playfair Display (títulos) + Inter (corpo)
- Responsivo e mobile-first com **Tailwind CSS v4**
- Componentes: `Header`, `Footer`, `ServerCard`, `NewsCard`, `ServerLiveStatus`

#### 📚 Documentação
- `README.md` — visão geral, funcionalidades, stack, início rápido e estrutura do projeto
- `docs/01-inicio-rapido.md` — instalação local passo a passo
- `docs/02-autenticacao-discord.md` — configuração do Discord OAuth
- `docs/03-servidores.md` — gerenciamento de servidores
- `docs/04-noticias.md` — fluxo de publicação, editor visual Lexical, toolbar e slug auto-gerado
- `docs/05-forum.md` — criação de tópicos, moderação e ferramentas admin
- `docs/06-painel-admin.md` — interface do Payload CMS
- `docs/07-roles-permissoes.md` — tabela completa de papéis e permissões
- `docs/08-deploy-coolify.md` — deploy com Docker Compose + Coolify
- `docs/09-variaveis-ambiente.md` — referência completa de variáveis `.env`

---

[0.1.0]: https://github.com/TioMalandrex/Portal-The-Isle-Evrima/releases/tag/v0.1.0
