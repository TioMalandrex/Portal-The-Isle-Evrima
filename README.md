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

---

## 🚀 Deploy via Coolify

[Coolify](https://coolify.io) é uma plataforma self-hosted de PaaS que permite fazer o deploy do portal com PostgreSQL, Redis e MinIO de forma simples.

### Pré-requisitos

- Servidor VPS/Dedicated com Coolify instalado ([guia de instalação](https://coolify.io/docs/installation))
- Repositório no GitHub / GitLab / Gitea conectado ao Coolify
- Domínio configurado apontando para o IP do servidor

---

### Passo 1 — Criar o projeto no Coolify

1. Acesse o painel do Coolify → **Projects → New Project**
2. Dê um nome ao projeto (ex: `portal-isle-latam`) e clique em **Create**

---

### Passo 2 — Adicionar os serviços de infraestrutura

Antes da aplicação, suba os serviços dependentes em **Resources → New Resource**.

#### PostgreSQL

1. Selecione **Database → PostgreSQL**
2. Escolha a versão **16**
3. Anote as credenciais geradas:
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
4. Clique em **Start**

#### Redis

1. Selecione **Database → Redis**
2. Escolha a versão **7**
3. Anote a URL de conexão interna (ex: `redis://redis:6379`)
4. Clique em **Start**

#### MinIO (armazenamento de imagens)

1. Selecione **Service → MinIO**
2. Configure usuário e senha do console
3. Anote o endpoint interno e as credenciais
4. Crie o bucket `portal-isle` no console MinIO (porta 9001)

---

### Passo 3 — Criar a aplicação

1. Clique em **New Resource → Application**
2. Selecione o repositório Git conectado
3. Em **Build Pack**, escolha **Dockerfile** (o `Dockerfile` já está na raiz do projeto)
4. Configure:
   - **Port**: `3000`
   - **Branch**: `main` (ou a branch desejada)
5. Ative **Auto Deploy** se quiser deploy automático a cada push

---

### Passo 4 — Configurar as variáveis de ambiente

Em **Environment Variables**, adicione todas as variáveis abaixo:

| Variável | Descrição | Exemplo |
|---|---|---|
| `DATABASE_URL` | URL do PostgreSQL interno | `postgresql://postgres:senha@postgres:5432/portal_isle` |
| `NEXTAUTH_URL` | URL pública do portal (com `https://`) | `https://portal.seudominio.com` |
| `NEXTAUTH_SECRET` | Secret aleatório para NextAuth | `openssl rand -base64 32` |
| `DISCORD_CLIENT_ID` | Client ID do app Discord | — |
| `DISCORD_CLIENT_SECRET` | Client Secret do app Discord | — |
| `PAYLOAD_SECRET` | Secret do Payload CMS | `openssl rand -base64 32` |
| `REDIS_URL` | URL do Redis interno | `redis://redis:6379` |
| `S3_ENDPOINT` | Endpoint interno do MinIO | `http://minio:9000` |
| `S3_ACCESS_KEY_ID` | Access key do MinIO | — |
| `S3_SECRET_ACCESS_KEY` | Secret key do MinIO | — |
| `S3_BUCKET` | Nome do bucket | `portal-isle` |

> 💡 **Dica:** Para gerar secrets seguros, execute `openssl rand -base64 32` no terminal.

---

### Passo 5 — Configurar o domínio

1. Em **Domains**, adicione seu domínio (ex: `portal.seudominio.com`)
2. Ative **HTTPS** — o Coolify provisiona certificado Let's Encrypt automaticamente
3. Atualize o **Redirect URI** no Discord Developer Portal:
   ```
   https://portal.seudominio.com/api/auth/callback/discord
   ```

---

### Passo 6 — Fazer o deploy

1. Clique em **Deploy** (ou aguarde o deploy automático via push)
2. Acompanhe os logs em tempo real na aba **Deployments**
3. Assim que o container subir, rode as migrations do banco:

   No painel do Coolify, acesse **Terminal** da aplicação ou execute via SSH:
   ```bash
   # Executar migrations do Prisma (NextAuth)
   npx prisma migrate deploy

   # Verificar se está tudo ok
   npx prisma db seed --preview-feature  # se houver seeds
   ```
   
   > O Payload CMS cria suas próprias tabelas automaticamente no primeiro boot.

---

### Passo 7 — Criar o primeiro usuário Admin no Payload CMS

1. Acesse `https://portal.seudominio.com/admin`
2. Na primeira visita, você será redirecionado para criar o usuário admin inicial
3. Preencha e-mail e senha — este usuário terá acesso total ao CMS

---

### Diagrama de serviços no Coolify

```
Coolify
├── portal-isle-latam (projeto)
│   ├── app            → Dockerfile → Next.js + Payload CMS (porta 3000)
│   ├── postgres       → PostgreSQL 16
│   ├── redis          → Redis 7
│   └── minio          → MinIO (porta 9000 + console 9001)
└── Reverse Proxy (Traefik) → HTTPS + domínio customizado
```

---

### Variáveis de rede interna

Quando todos os serviços estão no mesmo projeto Coolify, eles se comunicam pela **rede interna Docker**. Use os nomes dos serviços como hostname:

| Serviço | Hostname interno |
|---|---|
| PostgreSQL | `postgres` ou o nome definido no Coolify |
| Redis | `redis` |
| MinIO | `minio` |

> ⚠️ **Atenção:** Não exponha as portas do PostgreSQL, Redis e MinIO publicamente. Use apenas a rede interna do Coolify para comunicação entre os serviços.

---

### Solução de Problemas

**Build falha com erro de `prisma generate`**

O `Dockerfile` já executa `npx prisma generate` durante o build. Certifique-se de que a variável `DATABASE_URL` está configurada nas variáveis de ambiente do Coolify antes de fazer o deploy.

**Erro `NEXTAUTH_URL` inválido**

Deve conter `https://` e corresponder exatamente ao domínio configurado, incluindo o mesmo valor no Discord Developer Portal como Redirect URI.

**MinIO: upload de imagens não funciona**

Verifique se o bucket `portal-isle` foi criado no console MinIO (porta 9001) e se as variáveis `S3_*` estão corretas. O bucket deve ter política **Public Read** para que as imagens sejam acessíveis.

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
