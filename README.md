# Portal The Isle LATAM 🦖

Hub centralizado da comunidade latino-americana de **The Isle: Evrima**. Descubra servidores com baixo ping, leia notícias traduzidas e participe do fórum.

## 📚 Documentação

Consulte a pasta [`docs/`](./docs/README.md) para guias detalhados de cada funcionalidade:

| Guia | Descrição |
|------|-----------|
| [Início Rápido](./docs/01-inicio-rapido.md) | Instalação e configuração local |
| [Autenticação Discord](./docs/02-autenticacao-discord.md) | Configurar OAuth Discord |
| [Servidores](./docs/03-servidores.md) | Cadastrar e gerenciar servidores |
| [Notícias](./docs/04-noticias.md) | Publicar e moderar artigos |
| [Fórum](./docs/05-forum.md) | Criar e moderar tópicos |
| [Admin CMS](./docs/06-painel-admin.md) | Painel Payload CMS |
| [Papéis e Permissões](./docs/07-roles-permissoes.md) | Controle de acesso |
| [Deploy Coolify](./docs/08-deploy-coolify.md) | Deploy com Docker Compose |
| [Variáveis de Ambiente](./docs/09-variaveis-ambiente.md) | Referência completa `.env` |

---

## Funcionalidades

- 🎮 **Listagem de Servidores** — Filtro por região (🇧🇷 BR, 🇦🇷 AR, 🇨🇱 CL...), status em tempo real via gamedig, barra de ocupação
- 📰 **Notícias / DevBlogs** — Publicadas pela Staff via Payload CMS com ISR (revalidação automática)
- 💬 **Fórum** — Tópicos por categoria (Discussão Geral, Dicas & Guias)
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
# e populará a coleção de notícias com 7 artigos de exemplo (Nov 2025–Mar 2026)
# via o hook onInit configurado em src/payload.config.ts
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

[Coolify](https://coolify.io) é uma plataforma self-hosted de PaaS. Com o tipo de deploy **Docker Compose**, todos os serviços (PostgreSQL, Redis e MinIO) sobem juntos em uma rede interna isolada — sem necessidade de configurar recursos externos separados.

### Pré-requisitos

- Servidor VPS/Dedicated com Coolify instalado ([guia de instalação](https://coolify.io/docs/installation))
- Repositório no GitHub / GitLab / Gitea conectado ao Coolify
- Domínio configurado apontando para o IP do servidor

---

### Passo 1 — Criar o projeto no Coolify

1. Acesse o painel do Coolify → **Projects → New Project**
2. Dê um nome ao projeto (ex: `portal-isle-latam`) e clique em **Create**

---

### Passo 2 — Criar a aplicação via Docker Compose

1. Clique em **New Resource → Application**
2. Selecione o repositório Git conectado
3. Em **Build Pack**, escolha **Docker Compose**
4. Coolify detectará o `docker-compose.yml` automaticamente
5. Configure:
   - **Port**: `3000`
   - **Branch**: `main` (ou a branch desejada)
6. Ative **Auto Deploy** se quiser deploy automático a cada push

> ✅ Com Docker Compose, o Coolify sobe **todos os serviços em uma única rede interna**: `app`, `postgres`, `redis`, `minio` e `minio-init` (que cria o bucket automaticamente). Nenhum deles precisa ser adicionado como recurso separado.

---

### Passo 3 — Configurar as variáveis de ambiente

Em **Environment Variables**, adicione apenas as variáveis que precisam ser personalizadas. As URLs internas (banco, Redis, MinIO) já estão pré-configuradas no `docker-compose.yml`.

| Variável | Descrição | Como gerar |
|---|---|---|
| `NEXTAUTH_URL` | URL pública do portal com `https://` | Ex: `https://portal.seudominio.com` |
| `NEXTAUTH_SECRET` | Secret aleatório para NextAuth | `openssl rand -base64 32` |
| `DISCORD_CLIENT_ID` | Client ID do app Discord | [discord.com/developers](https://discord.com/developers) |
| `DISCORD_CLIENT_SECRET` | Client Secret do app Discord | [discord.com/developers](https://discord.com/developers) |
| `PAYLOAD_SECRET` | Secret do Payload CMS | `openssl rand -base64 32` |
| `POSTGRES_PASSWORD` | Senha do PostgreSQL | `openssl rand -base64 24` |
| `MINIO_ROOT_USER` | Usuário admin do MinIO | Ex: `admin` |
| `MINIO_ROOT_PASSWORD` | Senha admin do MinIO | `openssl rand -base64 24` |

> 💡 As variáveis `DATABASE_URL`, `REDIS_URL` e `S3_*` **não precisam ser configuradas** — elas são montadas automaticamente pelo `docker-compose.yml` apontando para os serviços internos.

---

### Passo 4 — Configurar o domínio

1. Em **Domains**, adicione seu domínio (ex: `portal.seudominio.com`)
2. Ative **HTTPS** — o Coolify provisiona certificado Let's Encrypt automaticamente
3. Atualize o **Redirect URI** no Discord Developer Portal:
   ```
   https://portal.seudominio.com/api/auth/callback/discord
   ```

---

### Passo 5 — Fazer o deploy

1. Clique em **Deploy** (ou aguarde o deploy automático via push)
2. Acompanhe os logs em tempo real na aba **Deployments**
3. O `minio-init` cria o bucket `portal-isle` e configura acesso público de leitura automaticamente no primeiro boot
4. Assim que o container `app` subir, rode as migrations do banco:

   No painel do Coolify, acesse **Terminal** da aplicação ou execute via SSH:
   ```bash
   # Executar migrations do Prisma (NextAuth)
   npx prisma migrate deploy
   ```

   > O Payload CMS cria suas próprias tabelas automaticamente no primeiro boot.

---

### Passo 6 — Criar o primeiro usuário Admin no Payload CMS

1. Acesse `https://portal.seudominio.com/admin`
2. Na primeira visita, você será redirecionado para criar o usuário admin inicial
3. Preencha e-mail e senha — este usuário terá acesso total ao CMS

---

### Arquitetura interna

Todos os serviços comunicam-se pela rede Docker `portal-network`, sem expor portas para a internet (exceto o `app` na porta 3000 e o console MinIO na 9001 para administração inicial):

```
Coolify — Docker Compose (portal-isle-latam)
│
├── app (porta 3000) ──────────────────────────────────────────────────────────────────────┐
│   Next.js 15 + Payload CMS 3                                                             │
│                                                                                           │
├── postgres (interno, sem porta exposta)                                                   │
│   PostgreSQL 16 · volume: postgres_data                                                   │
│                                                                                           │
├── redis (interno, sem porta exposta)                                                      │
│   Redis 7 · volume: redis_data                                                            │
│                                                                                           │
├── minio (API: interno · console: porta 9001)                                             │
│   MinIO · volume: minio_data                                                              │
│                                                                                           │
└── minio-init (one-shot, cria bucket portal-isle com política public-read)                │
                                                                                            │
Reverse Proxy (Traefik) → HTTPS + domínio ─────────────────────────────────────────────────┘
```

---

### Variáveis internas pré-configuradas

| Variável | Valor no compose |
|---|---|
| `DATABASE_URL` | `postgresql://postgres:...@postgres:5432/portal_isle` |
| `REDIS_URL` | `redis://redis:6379` |
| `S3_ENDPOINT` | `http://minio:9000` |
| `S3_BUCKET` | `portal-isle` |
| `S3_ACCESS_KEY_ID` | valor de `MINIO_ROOT_USER` |
| `S3_SECRET_ACCESS_KEY` | valor de `MINIO_ROOT_PASSWORD` |

> ⚠️ **Atenção:** PostgreSQL, Redis e a API do MinIO (porta 9000) nunca ficam expostos na internet. Toda comunicação é interna à rede Docker.

---

### Solução de Problemas

**Build falha com erro de `prisma generate`**

O `Dockerfile` já executa `npx prisma generate` durante o build. Certifique-se de que a variável `POSTGRES_PASSWORD` está configurada antes de fazer o deploy.

**Erro `NEXTAUTH_URL` inválido**

Deve conter `https://` e corresponder exatamente ao domínio configurado, incluindo o mesmo valor no Discord Developer Portal como Redirect URI.

**MinIO: upload de imagens não funciona**

Verifique nos logs do container `minio-init` se o bucket foi criado com sucesso. Se necessário, acesse o console MinIO (`https://seudominio.com:9001`) e crie o bucket `portal-isle` manualmente com política **Public Read**.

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
├── seed/
│   ├── index.ts             # Seed runner (idempotente)
│   └── news-data.ts         # 7 artigos PT-BR (Nov 2025–Mar 2026)
└── payload.config.ts        # Config do Payload CMS
```

## Discord OAuth Setup

1. Acesse https://discord.com/developers/applications
2. Crie um novo app → "OAuth2"
3. Adicione Redirect URI: `http://localhost:3000/api/auth/callback/discord`
4. Copie Client ID e Client Secret para `.env`

## Licença

MIT — Projeto da comunidade. Não afiliado com Afterthought LLC.
