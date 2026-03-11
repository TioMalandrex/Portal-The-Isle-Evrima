# 08 — Deploy com Coolify (Nixpacks)

> Com a configuração atual, o Coolify faz o build do app Next.js com **Nixpacks** e gerencia PostgreSQL e Redis como serviços de banco de dados nativos da plataforma — sem precisar de Docker Compose nem de imagem Docker customizada.

---

## Arquitetura de Deploy

```
Coolify — Projeto: portal-isle-latam
│
├── Application (Nixpacks) ── porta 3000 ─────────────────────────────────┐
│   Next.js 15 + Payload CMS 3                                             │
│   Build:  npm ci → prisma generate → next build                         │
│   Start:  prisma db push → node .next/standalone/server.js               │
│                                                                           │
├── Database: PostgreSQL 16 (recurso interno Coolify)                      │
│   → DATABASE_URL injetada automaticamente via variáveis de ambiente      │
│                                                                           │
├── Database: Redis 7 (recurso interno Coolify)                            │
│   → REDIS_URL injetada manualmente nas variáveis da Application          │
│                                                                           │
└── Storage: Cloudflare R2 / MinIO externo / MinIO como Docker service     │
    → S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET       │
                                                                            │
Reverse Proxy Traefik → HTTPS → domínio ────────────────────────────────── ┘
```

---

## Pré-requisitos

- Servidor com Coolify instalado ([guia oficial](https://coolify.io/docs/installation))
- Repositório conectado ao Coolify (GitHub, GitLab ou Gitea)
- Domínio com DNS apontando para o IP do servidor

---

## Passo 1 — Criar o Projeto no Coolify

1. Acesse o painel do Coolify → **Projects → New Project**
2. Dê um nome: `portal-isle-latam`
3. Clique em **Create**

---

## Passo 2 — Adicionar o Banco de Dados PostgreSQL

1. Dentro do projeto, clique em **New Resource → Database**
2. Selecione **PostgreSQL**
3. Configure:
   - **Name**: `portal-postgres`
   - **Version**: `16`
   - **Database name**: `portal_isle`
   - **Username**: `postgres`
   - **Password**: gere com `openssl rand -base64 24`
4. Clique em **Save** e aguarde o serviço iniciar

> 📋 Anote a **Internal URL** gerada pelo Coolify — ela será usada como `DATABASE_URL`.  
> Formato típico: `postgresql://postgres:<SENHA>@portal-postgres:5432/portal_isle`

---

## Passo 3 — Adicionar o Redis

1. Clique em **New Resource → Database**
2. Selecione **Redis**
3. Configure:
   - **Name**: `portal-redis`
   - **Version**: `7`
4. Clique em **Save** e aguarde o serviço iniciar

> 📋 Anote a **Internal URL** gerada: `redis://portal-redis:6379`

---

## Passo 4 — Adicionar a Application (Nixpacks)

1. Clique em **New Resource → Application**
2. Selecione o repositório Git conectado
3. Em **Build Pack**, escolha **Nixpacks**

```
┌──────────────────────────────────────────┐
│  Build Pack                              │
│                                          │
│  ○ Dockerfile                            │
│  ○ Docker Compose                        │
│  ● Nixpacks         ← escolher este     │
│  ○ Static                                │
└──────────────────────────────────────────┘
```

4. Configure:
   - **Port**: `3000`
   - **Branch**: `main`
5. Ative **Auto Deploy** para deploys automáticos a cada push

> O Coolify detecta automaticamente o `nixpacks.toml` na raiz do repositório,  
> que define o build (`prisma generate` + `next build`) e o start (`entrypoint.sh`).

---

## Passo 5 — Configurar Variáveis de Ambiente

Em **Environment Variables** da Application, adicione as seguintes variáveis:

```dotenv
# ── Aplicação ────────────────────────────────────────────────────────────
NEXTAUTH_URL=https://portal.seudominio.com
NEXTAUTH_SECRET=          # openssl rand -base64 32
DISCORD_CLIENT_ID=        # ID do app Discord Developer Portal
DISCORD_CLIENT_SECRET=    # Secret do app Discord Developer Portal
PAYLOAD_SECRET=           # openssl rand -base64 32

# ── Banco de dados (copie a Internal URL do Passo 2) ─────────────────────
DATABASE_URL=postgresql://postgres:<SENHA>@portal-postgres:5432/portal_isle

# ── Redis (copie a Internal URL do Passo 3) ──────────────────────────────
REDIS_URL=redis://portal-redis:6379

# ── Storage de imagens (escolha uma opção abaixo) ────────────────────────
# Cloudflare R2 (recomendado):
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=<r2-access-key>
S3_SECRET_ACCESS_KEY=<r2-secret-key>
S3_BUCKET=portal-isle

# MinIO self-hosted:
# S3_ENDPOINT=http://<ip-ou-dominio-do-minio>:9000
# S3_ACCESS_KEY_ID=admin
# S3_SECRET_ACCESS_KEY=<senha-minio>
# S3_BUCKET=portal-isle
```

> ✅ **Variáveis gerenciadas automaticamente pelo Coolify** (não é necessário configurar):  
> — Coolify injeta `PORT` e `HOSTNAME` automaticamente na Application Nixpacks.

> ⚠️ **Atenção:** O Coolify usa as variáveis tanto no build quanto no runtime.  
> Certifique-se de salvar as variáveis **antes** do primeiro deploy.

---

## Passo 6 — Configurar o Domínio

1. Em **Domains**, adicione: `portal.seudominio.com`
2. Ative **HTTPS** — Coolify provisiona Let's Encrypt automaticamente
3. Atualize o **Redirect URI** no Discord Developer Portal:

```
https://portal.seudominio.com/api/auth/callback/discord
```

---

## Passo 7 — Fazer o Deploy

1. Clique em **Deploy** (ou aguarde o deploy automático via push)
2. Acompanhe os logs em tempo real em **Deployments**

**O que acontece durante o build (Nixpacks):**
```
1. Setup:   instala Node.js 20 + OpenSSL via Nix
2. Install: npm ci --legacy-peer-deps
3. Build:   npx prisma generate → npm run build
4. Image:   Nixpacks empacota o resultado em uma imagem Docker
```

**O que acontece durante o start (entrypoint.sh):**
```
1. prisma db push   → cria/atualiza as tabelas Prisma no PostgreSQL
2. node server.js   → inicia o servidor Next.js na porta 3000
3. onInit (Payload) → cria tabelas do CMS e semeia notícias iniciais (se vazio)
```

---

## Passo 8 — Criar o Primeiro Admin do CMS

1. Acesse `https://portal.seudominio.com/admin`
2. Na primeira visita, crie o usuário admin do Payload CMS:

```
E-mail: admin@seudominio.com
Senha:  (use uma senha forte)
```

3. Este usuário terá acesso total ao CMS Payload (coleções news, fórum, servidores)

---

## Storage de Imagens

### Opção A — Cloudflare R2 (recomendado)

R2 é gratuito até 10 GB e não cobra por egress. Ideal para produção.

1. Acesse [dash.cloudflare.com](https://dash.cloudflare.com) → **R2**
2. Crie um bucket chamado `portal-isle`
3. Vá em **Manage R2 API Tokens** → crie um token com permissão Read & Write
4. Configure as variáveis `S3_*` no Coolify (veja Passo 5)
5. No `next.config.mjs`, o padrão `*.r2.cloudflarestorage.com` já está incluído

### Opção B — MinIO self-hosted no mesmo servidor

Se preferir hospedar o próprio storage no servidor Coolify:

1. No Coolify, crie um novo recurso **Docker Compose** com o seguinte conteúdo:

```yaml
services:
  minio:
    image: minio/minio:latest
    ports:
      - "9001:9001"       # Console (acesso externo)
    environment:
      MINIO_ROOT_USER: admin
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD}
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"

  minio-init:
    image: minio/mc:latest
    depends_on: [minio]
    entrypoint: >
      /bin/sh -c "
      sleep 5;
      mc alias set local http://minio:9000 admin ${MINIO_ROOT_PASSWORD};
      mc mb --ignore-existing local/portal-isle;
      mc anonymous set download local/portal-isle;
      "

volumes:
  minio_data:
```

2. Configure a variável `MINIO_ROOT_PASSWORD`
3. Use o IP interno do servidor para `S3_ENDPOINT` na Application:
   ```
   S3_ENDPOINT=http://<ip-interno>:9000
   ```

---

## Atualizar o Portal

A cada `git push` na branch `main`, o Coolify fará o deploy automaticamente  
(se **Auto Deploy** estiver ativo). O fluxo é:

```
git push → Coolify detecta → Nixpacks rebuild → restart da Application → 
entrypoint.sh roda prisma db push → servidor inicia
```

> 💡 PostgreSQL e Redis **não são reiniciados** em atualizações — apenas a Application é reconstruída. Os dados persistem nos volumes Docker dos serviços.

---

## Solução de Problemas

### Build falha: "peer dependencies"

Já tratado pelo `nixpacks.toml` com `npm ci --legacy-peer-deps`. Se ainda acontecer, verifique se o arquivo `nixpacks.toml` está na raiz do repositório.

### `prisma db push` falha no startup

```
# Verifique os logs da Application no Coolify → Deployments → Logs
# Causas comuns:
# 1. DATABASE_URL incorreta ou serviço PostgreSQL não iniciado
# 2. PostgreSQL ainda inicializando — aguarde e tente um Redeploy
```

### Notícias iniciais não aparecem (seed)

O seed é executado automaticamente no primeiro startup se o banco estiver vazio.  
Se falhar porque as tabelas ainda não existiam, um retry automático é agendado em 5 s.  
Você também pode forçar o seed manualmente pelo terminal do Coolify:

```bash
# No terminal da Application (Coolify → Application → Terminal)
node -e "
const { getPayload } = require('payload');
// O seed roda automaticamente via onInit ao iniciar o Payload
"
# Ou simplesmente faça um Redeploy — o seed tenta novamente em cada startup
```

### `NEXTAUTH_URL` inválido em produção

- Deve conter `https://` e ser exatamente o domínio configurado no Coolify
- Deve corresponder ao Redirect URI no Discord Developer Portal
- Sem barra final: `https://portal.seudominio.com` ✅ (não `https://portal.seudominio.com/`)

### Rebuild após mudanças no ambiente

No Coolify, após alterar variáveis de ambiente:
1. Salve as variáveis
2. Clique em **Redeploy** para aplicar as mudanças

### Imagens do Next.js não carregam (MinIO self-hosted)

O `next.config.mjs` usa `remotePatterns` para autorizar domínios de imagem.  
Se usar MinIO self-hosted, adicione o hostname em `next.config.mjs`:

```javascript
{
  protocol: 'http',
  hostname: '<ip-ou-dominio-do-minio>',
  port: '9000',
  pathname: '/**',
}
```

---

## Verificação de Saúde

```bash
# Endpoint de healthcheck da Application
curl https://portal.seudominio.com/api/health
# → {"ok":true}

# Logs da Application via Coolify CLI ou SSH
docker logs <container-id> --tail=50

# Status do PostgreSQL (via Coolify → Database → Logs)
# Status do Redis (via Coolify → Database → Logs)
```

