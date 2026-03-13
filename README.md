# Portal The Isle LATAM 🦖

> Hub centralizado da comunidade latino-americana de **The Isle: Evrima** — o game de sobrevivência de dinossauros da Afterthought LLC.

---

## O que é?

**Portal The Isle LATAM** é uma plataforma web comunitária voltada exclusivamente para os jogadores de **The Isle: Evrima** da América Latina. O objetivo é reunir em um único lugar tudo o que a comunidade precisa:

- **Encontrar servidores** com ping baixo e status em tempo real
- **Ler notícias e DevBlogs** traduzidos ou escritos pela staff da comunidade
- **Participar do fórum** — tirar dúvidas, compartilhar guias, anunciar clãs, reportar bugs, e muito mais
- **Cadastrar e gerenciar** o próprio servidor na listagem pública

Não é uma ferramenta oficial da Afterthought LLC. É feita pela comunidade, para a comunidade.

---

## Para quem é?

| Perfil | O que encontra aqui |
|---|---|
| 🦕 **Jogador casual** | Servidores com vagas, regras traduzidas, dicas de sobrevivência |
| 🏆 **Jogador competitivo / clã** | Servidores dedicados, fórum de clãs, notícias de patches |
| 🖥️ **Owner de servidor** | Ferramenta para cadastrar e divulgar o servidor para toda a comunidade LATAM |
| ✍️ **Criador de conteúdo** | Espaço para publicar guias, tutoriais e artigos no fórum |
| 🛡️ **Staff / moderador** | Painel CMS para publicar notícias, moderar o fórum e gerenciar servidores |

---

## Como funciona?

O portal é uma aplicação **Next.js 15** com **Payload CMS 3** integrado — tudo em um único processo Node.js. O banco de dados é PostgreSQL. O status de servidores é consultado em tempo real via **gamedig** ou **gamemonitoring.net** e cacheado no **Redis**. Imagens são armazenadas no **MinIO** (S3-compatível). O login é 100% via **Discord OAuth** — sem senhas.

```
Usuário (browser)
     │
     ▼
Next.js 15 (App Router)
     ├── Páginas públicas: /servidores · /noticias · /forum
     ├── /noticias/submeter  ← Editor visual Lexical (WYSIWYG)
     ├── Payload CMS Admin: /admin
     └── API Routes
          ├── /api/auth          ← NextAuth + Discord OAuth
          ├── /api/noticias      ← Submissão e moderação de artigos
          ├── /api/servidores    ← CRUD + gamedig / gamemonitoring.net (status em tempo real)
          └── /api/forum         ← Tópicos + Respostas
                │
                ▼
          PostgreSQL ← Payload CMS (notícias, fórum, servidores)
          PostgreSQL ← Prisma (sessões NextAuth)
          Redis      ← Cache de status dos servidores
          MinIO      ← Upload de imagens
```

---

## Funcionalidades

### 🎮 Servidores
- Listagem pública com filtro por região (🇧🇷 BR, 🇦🇷 AR, 🇨🇱 CL, 🇲🇽 MX, 🌎 LATAM)
- Status em tempo real via gamedig ou gamemonitoring.net (online/offline, jogadores/max, mapa) — cacheado no Redis
- Campo `gamemonitoringId` opcional: quando preenchido, usa a API do gamemonitoring.net como fonte primária de status
- Barra de ocupação visual
- Cadastro de servidor via formulário — revisão pela staff antes de publicar
- Painel "Meus Servidores" para o owner acompanhar e editar

### 📰 Notícias & DevBlogs
- Publicadas pela staff via Payload CMS
- Submissão pela comunidade via editor visual Lexical (WYSIWYG) — com toolbar para títulos, negrito, itálico, listas e citações
- Slug auto-gerado a partir do título ao submeter
- Categorias: DevBlog, Patch Notes, Comunidade, Portal Notice, Guia
- ISR (Incremental Static Regeneration) — páginas rápidas sem abrir mão de dados frescos
- 7 artigos de exemplo (Nov 2025 – Mar 2026) carregados automaticamente na primeira execução

### 💬 Fórum Comunitário
- Tópicos organizados por categoria:
  - 💬 Discussão Geral
  - 📖 Dicas & Guias
  - 🐛 Bugs & Problemas
  - 🦕 Clãs & Grupos
  - 👋 Apresentações
- Sistema de respostas — qualquer usuário logado pode responder a tópicos
- Editor **Markdown** com abas Escrever / Pré-visualizar (react-markdown + remark-gfm)
- Contador de visualizações e de respostas por tópico
- Tópicos fixados (📌) e bloqueados (🔒) pela moderação
- Paginação (20 tópicos por página)
- Avatares do Discord nos posts e respostas

### 🛡️ Moderação do Fórum
- **ForumAdminBar** na página do tópico — fechar, fixar, mover, excluir (soft delete via `deletedAt`)
- Suspensão temporária de usuários com campo de motivo e duração (3/7/30/60/90 dias ou permanente)
- Sistema de denúncias por tópico/resposta — moderadores revisam em `/painel/forum`
- Rate limiting de criação de tópicos/respostas via Redis

### 🔐 Autenticação
- Login exclusivo via Discord OAuth — sem formulário de senha
- Sessão gerenciada pelo NextAuth v4
- Papéis: `USER`, `VERIFIED`, `EDITOR`, `MODERATOR`, `ADMIN` — `EDITOR` pode publicar notícias, `MODERATOR`/`ADMIN` moderam o fórum e servidores

### 📱 Interface
- Design dark-first com tema The Isle (verde floresta, âmbar, preto profundo)
- Responsivo e mobile-first
- Fonte Playfair Display (títulos) + Inter (corpo)

---

## Stack Técnica

| Camada | Tecnologia | Versão |
|---|---|---|
| Framework | Next.js (App Router) | 15 |
| CMS / Admin | Payload CMS | 3 |
| Banco de dados | PostgreSQL | 16 |
| ORM (CMS) | Drizzle (via Payload) | — |
| ORM (Auth) | Prisma | 6 |
| Cache / Status | Redis (ioredis) | 7 |
| Autenticação | NextAuth | v4 |
| OAuth | Discord | — |
| Query de Servidores | gamedig + gamemonitoring.net | — |
| Upload / Imagens | MinIO (S3-compatível) | — |
| Estilo | Tailwind CSS | v4 |
| Deploy | Docker + Coolify | — |
| Runtime | Node.js | 20 LTS |

---

## Início Rápido (desenvolvimento local)

### Pré-requisitos

- Node.js 20 LTS
- Docker 24+
- Uma aplicação criada no [Discord Developer Portal](https://discord.com/developers)

### 1. Clone e instale

```bash
git clone https://github.com/TioMalandrex/Portal-The-Isle-Evrima.git
cd Portal-The-Isle-Evrima
npm install --legacy-peer-deps
```

> A flag `--legacy-peer-deps` é necessária por compatibilidade do Payload CMS 3 com algumas dependências transitivas.

### 2. Suba os serviços de suporte com Docker

```bash
docker compose up -d postgres redis minio minio-init
```

### 3. Configure o ambiente

```bash
cp .env.example .env
```

Preencha no `.env`:

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | `postgresql://postgres:changeme@localhost:5432/portal_isle` |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` |
| `DISCORD_CLIENT_ID` | Client ID do seu app Discord |
| `DISCORD_CLIENT_SECRET` | Client Secret do seu app Discord |
| `PAYLOAD_SECRET` | `openssl rand -base64 32` |

### 4. Configure o banco de dados

```bash
# Migrations do Prisma (tabelas de sessão NextAuth)
npx prisma migrate dev --name init
```

> O Payload CMS cria suas próprias tabelas automaticamente no primeiro boot.

### 5. Rode em modo desenvolvimento

```bash
npm run dev
```

Acesse:
- **Portal**: [http://localhost:3000](http://localhost:3000)
- **Admin CMS**: [http://localhost:3000/admin](http://localhost:3000/admin)

Na primeira execução, o CMS popula automaticamente 7 artigos de notícias de exemplo.

### 6. Configure o Discord OAuth

1. Acesse [discord.com/developers](https://discord.com/developers/applications)
2. Crie um app → **OAuth2 → Redirects**
3. Adicione: `http://localhost:3000/api/auth/callback/discord`
4. Copie Client ID e Client Secret para o `.env`

---

## Deploy com Coolify

[Coolify](https://coolify.io) é a plataforma self-hosted recomendada para o deploy. Com o tipo **Docker Compose**, todos os serviços sobem juntos em rede interna isolada.

### Variáveis obrigatórias no Coolify

| Variável | Descrição |
|---|---|
| `NEXTAUTH_URL` | `https://portal.seudominio.com` |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `DISCORD_CLIENT_ID` | Client ID do app Discord |
| `DISCORD_CLIENT_SECRET` | Client Secret do app Discord |
| `PAYLOAD_SECRET` | `openssl rand -base64 32` |
| `POSTGRES_PASSWORD` | `openssl rand -base64 24` |
| `MINIO_ROOT_USER` | Ex: `admin` |
| `MINIO_ROOT_PASSWORD` | `openssl rand -base64 24` |

> As variáveis `DATABASE_URL`, `REDIS_URL` e `S3_*` são configuradas automaticamente pelo `docker-compose.yml`.

Após o deploy, rode as migrations e crie o primeiro usuário admin em `/admin`.

Consulte o guia detalhado: [`docs/08-deploy-coolify.md`](./docs/08-deploy-coolify.md)

---

## Estrutura do Projeto

```
src/
├── app/
│   ├── (frontend)/              # Páginas públicas
│   │   ├── servidores/          # Listagem e detalhe de servidores
│   │   ├── noticias/            # Feed de notícias e artigos
│   │   ├── forum/               # Fórum comunitário
│   │   │   ├── [slug]/          # Tópico com respostas
│   │   │   └── novo/            # Criar novo tópico
│   │   ├── cadastrar-servidor/  # Formulário de cadastro de servidor
│   │   └── meus-servidores/     # Painel do owner
│   ├── (payload)/               # Admin CMS (Payload CMS 3)
│   └── api/                     # API Routes (Next.js)
│       ├── auth/                # NextAuth (Discord OAuth)
│       ├── servidores/          # CRUD + status em tempo real
│       └── forum/               # Criação de tópicos e respostas
├── components/
│   ├── forum/                   # ReplyForm, ForumAdminBar, MarkdownEditor
│   ├── news/                    # LexicalEditor (editor visual WYSIWYG)
│   ├── layout/                  # Header, Footer
│   └── ui/                      # ServerCard, NewsCard
├── lib/
│   ├── auth.ts                  # Configuração NextAuth
│   ├── redis.ts                 # Cliente Redis
│   ├── gamedig.ts               # Query de servidores via gamedig
│   ├── gamemonitoring.ts        # Query de servidores via gamemonitoring.net
│   ├── moderation.ts            # Lógica de moderação do fórum
│   ├── sanitize.ts              # Sanitização de HTML
│   └── session.ts               # Helpers de sessão
├── migrations/                  # Migrações de banco (Payload)
├── payload/
│   └── collections/             # Schemas do Payload CMS
│       ├── ForumPosts.ts
│       ├── ForumReplies.ts
│       ├── News.ts
│       ├── Servers.ts
│       ├── Media.ts
│       └── Users.ts
├── seed/                        # Dados iniciais de notícias
└── payload.config.ts            # Configuração do Payload CMS
```

---

## 📚 Documentação

| Guia | Descrição |
|---|---|
| [Início Rápido](./docs/01-inicio-rapido.md) | Instalação e configuração local |
| [Autenticação Discord](./docs/02-autenticacao-discord.md) | Configurar OAuth Discord |
| [Servidores](./docs/03-servidores.md) | Cadastrar e gerenciar servidores |
| [Notícias](./docs/04-noticias.md) | Publicar e moderar artigos |
| [Fórum](./docs/05-forum.md) | Criar tópicos, responder e moderar |
| [Admin CMS](./docs/06-painel-admin.md) | Painel Payload CMS |
| [Papéis e Permissões](./docs/07-roles-permissoes.md) | Controle de acesso |
| [Deploy Coolify](./docs/08-deploy-coolify.md) | Deploy com Docker Compose |
| [Variáveis de Ambiente](./docs/09-variaveis-ambiente.md) | Referência completa `.env` |

---

## 📋 Changelog

Consulte [CHANGELOG.md](./CHANGELOG.md) para o histórico completo de versões e mudanças.

---

## Licença

MIT — Projeto da comunidade. Não afiliado com Afterthought LLC.
