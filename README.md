# Portal The Isle LATAM 🦖

Hub centralizado da comunidade latino-americana de **The Isle: Evrima**. Descubra servidores com baixo ping, leia notícias traduzidas e participe do fórum.

## Funcionalidades

- 🎮 **Listagem de Servidores** — Filtro por região (🇧🇷 BR, 🇦🇷 AR, 🇨🇱 CL...), status em tempo real via gamedig, barra de ocupação
- 📰 **Notícias / DevBlogs** — Publicadas pela Staff via Payload CMS com ISR (revalidação automática)
- 💬 **Fórum** — Tópicos por categoria (Geral, Suporte, Denúncias...)
- 🔐 **Login via Discord** — 100% via OAuth, sem senhas
- 📱 **Mobile-First** — Responsivo com tema dark obrigatório

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend/API | Next.js 15 (App Router) |
| CMS/Admin | Payload CMS 3 |
| Banco de dados | PostgreSQL (via Prisma + Payload) |
| Cache/Status | Redis (ioredis) |
| Auth | NextAuth v4 + Discord OAuth |
| Server Query | gamedig |
| Imagens | MinIO / S3 |
| Deploy | Docker + Coolify |

## Início Rápido

### 1. Clone e instale as dependências

```bash
git clone https://github.com/TioMalandrex/Portal-The-Isle-Evrima.git
cd Portal-The-Isle-Evrima
npm install --legacy-peer-deps
```

### 2. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite `.env` com suas credenciais:
- `DISCORD_CLIENT_ID` e `DISCORD_CLIENT_SECRET` — Crie um app em https://discord.com/developers
- `NEXTAUTH_SECRET` — Gere com `openssl rand -base64 32`
- `PAYLOAD_SECRET` — Gere com `openssl rand -base64 32`
- `DATABASE_URL` — Conexão PostgreSQL

### 3. Configure o banco de dados

```bash
# Rodar migrations do Prisma (NextAuth)
npx prisma migrate dev --name init

# O Payload CMS criará suas próprias tabelas automaticamente no primeiro boot
```

### 4. Desenvolvimento

```bash
npm run dev
```

Acesse:
- **Portal**: http://localhost:3000
- **Admin CMS**: http://localhost:3000/admin

### 5. Deploy com Docker

```bash
# Copie e edite as variáveis de ambiente
cp .env.example .env

# Suba os containers
docker compose up -d

# Rode as migrations
docker compose exec app npx prisma migrate deploy
```

## Estrutura do Projeto

```
src/
├── app/
│   ├── (frontend)/          # Páginas públicas
│   │   ├── servidores/      # Lista e detalhe de servidores
│   │   ├── noticias/        # News listing + artigo
│   │   ├── forum/           # Fórum com categorias
│   │   ├── cadastrar-servidor/  # Formulário de cadastro
│   │   └── meus-servidores/ # Gerenciamento do owner
│   ├── (payload)/           # Admin CMS (Payload)
│   │   ├── admin/           # Interface admin
│   │   └── api/             # API do Payload
│   └── api/                 # API Routes (Next.js)
│       ├── auth/            # NextAuth
│       ├── servidores/      # CRUD + status em tempo real
│       └── forum/           # Criação de tópicos
├── components/
│   ├── layout/              # Header, Footer
│   └── ui/                  # ServerCard, NewsCard
├── lib/
│   ├── auth.ts              # NextAuth config
│   ├── redis.ts             # Cache Redis
│   └── gamedig.ts           # Server query
├── payload/
│   └── collections/         # Payload CMS schemas
└── payload.config.ts        # Config do Payload CMS
```

## Discord OAuth Setup

1. Acesse https://discord.com/developers/applications
2. Crie um novo app → "OAuth2"
3. Adicione Redirect URI: `http://localhost:3000/api/auth/callback/discord`
4. Copie Client ID e Client Secret para `.env`

## Licença

MIT — Projeto da comunidade. Não afiliado com Afterthought LLC.
