# 08 — Deploy com Coolify (Nixpacks)

> Com a configuração atual, o Coolify faz o build do app Next.js com **Nixpacks** e gerencia PostgreSQL e Redis como serviços de banco de dados nativos da plataforma — sem precisar de Docker Compose nem de imagem Docker customizada.

---

## Arquitetura de Deploy

```
Coolify — Projeto: portal-isle-latam
│
├── Application (Nixpacks) ── porta 3000 ─────────────────────────────────────┐
│   Next.js 15 + Payload CMS 3                                                 │
│   Build:  npm ci --legacy-peer-deps → prisma generate → npm run build       │
│   Start:  entrypoint.sh                                                      │
│             ├─ 1. prisma db push  (tabelas NextAuth)                         │
│             ├─ 2. payload migrate (tabelas Payload CMS)                      │
│             └─ 3. node .next/standalone/server.js                            │
│                                                                               │
├── Database: PostgreSQL 16 (recurso interno Coolify)                          │
│   → DATABASE_URL injetada automaticamente via variáveis de ambiente          │
│                                                                               │
├── Database: Redis 7 (recurso interno Coolify)                                │
│   → REDIS_URL injetada manualmente nas variáveis da Application              │
│                                                                               │
└── Storage: Cloudflare R2 / MinIO externo / MinIO como Docker service         │
    → S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET           │
                                                                                │
Reverse Proxy Traefik → HTTPS → domínio ──────────────────────────────────────┘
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
3. Preencha cada campo conforme abaixo:

```
┌─────────────────────────────────────────────────────────────┐
│  New Database — PostgreSQL                                   │
│                                                              │
│  Name *              portal-postgres                         │
│  Description         Banco de dados principal do portal      │
│  Version             16   ← usar 16 LTS                      │
│  ─────────────────────────────────────────────────────────── │
│  Database name *     portal_isle                             │
│  Username *          postgres                                │
│  Password *          <openssl rand -base64 24>               │
│  ─────────────────────────────────────────────────────────── │
│  Port (host)         5432  (padrão — pode deixar vazio)      │
└─────────────────────────────────────────────────────────────┘
```

4. Clique em **Save** e aguarde o serviço iniciar (ícone verde "Running")

> 📋 Após criar, vá em **portal-postgres → Connection** e copie a **Internal URL**.  
> Formato: `postgresql://postgres:<SENHA>@portal-postgres:5432/portal_isle`  
> Use este valor como `DATABASE_URL` na Application (Passo 5).

> ⚠️ Use a **Internal URL** (hostname interno da rede Docker do Coolify), não a External URL, pois a Application roda na mesma rede que o banco.

---

## Passo 3 — Adicionar o Redis

1. Clique em **New Resource → Database**
2. Selecione **Redis**
3. Preencha:

```
┌─────────────────────────────────────────────────────────────┐
│  New Database — Redis                                        │
│                                                              │
│  Name *              portal-redis                            │
│  Description         Cache e sessões                         │
│  Version             7   ← usar 7                            │
│  ─────────────────────────────────────────────────────────── │
│  Password            (deixar vazio para rede interna)        │
│  Port (host)         6379  (padrão — pode deixar vazio)      │
└─────────────────────────────────────────────────────────────┘
```

4. Clique em **Save** e aguarde o serviço iniciar

> 📋 A Internal URL do Redis será: `redis://portal-redis:6379`  
> Use este valor como `REDIS_URL` na Application (Passo 5).

---

## Passo 4 — Adicionar a Application (Nixpacks)

### 4.1 — Selecionar repositório e build pack

1. Dentro do projeto, clique em **New Resource → Application**
2. Selecione o repositório Git (GitHub/GitLab/Gitea) conectado ao Coolify
3. Em **Build Pack**, escolha **Nixpacks**:

```
┌──────────────────────────────────────────────┐
│  Build Pack                                  │
│                                              │
│  ○ Dockerfile                                │
│  ○ Docker Compose                            │
│  ● Nixpacks          ← escolher este        │
│  ○ Static                                    │
└──────────────────────────────────────────────┘
```

4. Clique em **Continue**

---

### 4.2 — Configuração geral da Application

Na aba **General** da Application, preencha cada campo:

```
┌──────────────────────────────────────────────────────────────────────────┐
│  Application Settings — General                                          │
│                                                                          │
│  Name *                 portal-isle-app                                  │
│  Description            Portal The Isle LATAM — Next.js + Payload CMS   │
│  ──────────────────────────────────────────────────────────────────────  │
│  Repository             TioMalandrex/Portal-The-Isle-Evrima              │
│  Branch *               main        ← branch de produção                 │
│  ──────────────────────────────────────────────────────────────────────  │
│  Port *                 3000        ← porta onde o Next.js escuta        │
│  ──────────────────────────────────────────────────────────────────────  │
│  Build Command          (deixar VAZIO — controlado pelo nixpacks.toml)   │
│  Start Command          (deixar VAZIO — controlado pelo nixpacks.toml)   │
│  Install Command        (deixar VAZIO — controlado pelo nixpacks.toml)   │
│  ──────────────────────────────────────────────────────────────────────  │
│  Base Directory         /           ← raiz do repositório                │
│  Publish Directory      (deixar vazio)                                   │
│  ──────────────────────────────────────────────────────────────────────  │
│  Auto Deploy            ✅ ativado  ← deploy automático a cada push      │
│  Preview Deployments    ○ opcional                                       │
└──────────────────────────────────────────────────────────────────────────┘
```

> **Por que deixar Build/Start/Install Command vazios?**  
> O repositório tem um `nixpacks.toml` na raiz que já define tudo:  
> — **Fase install:** `npm ci --legacy-peer-deps`  
> — **Fase build:** `npx prisma generate` + `npm run build`  
> — **Fase start:** `sh entrypoint.sh`  
> Preencher esses campos no Coolify **sobrescreveria** o `nixpacks.toml` e quebraria o deploy.

> Se por algum motivo quiser preencher manualmente (ex.: override pontual), use:
> ```
> Install Command:  npm ci --legacy-peer-deps
> Build Command:    npx prisma generate && npm run build
> Start Command:    sh entrypoint.sh
> ```

---

### 4.3 — Health Check

Na aba **Advanced** ou **Health Check**, configure:

```
┌───────────────────────────────────────────────────────────────┐
│  Health Check                                                 │
│                                                               │
│  Path               /api/health                               │
│  Port               3000                                      │
│  Interval           30s                                       │
│  Timeout            10s                                       │
│  Retries            3                                         │
│  Start Period       60s   ← aguarda a app inicializar         │
└───────────────────────────────────────────────────────────────┘
```

> O endpoint `/api/health` retorna `{"ok":true}` quando o servidor está pronto.  
> O **Start Period** de 60 s é importante porque o `entrypoint.sh` roda migrações  
> antes de iniciar o servidor (pode levar 10–30 s dependendo do tamanho do banco).

---

### 4.4 — Resources (opcional)

Na aba **Resources**, defina limites mínimos recomendados para produção:

```
┌─────────────────────────────────────────┐
│  Resources                              │
│                                         │
│  CPU Limit      2 vCPU  (mínimo: 0.5)  │
│  Memory Limit   1024 MB (mínimo: 512)  │
└─────────────────────────────────────────┘
```

---

## Passo 5 — Configurar Variáveis de Ambiente

Em **Environment Variables** da Application, adicione as variáveis abaixo.  
**Importante:** salve as variáveis **antes** do primeiro deploy.

```
┌──────────────────────────────────────────────────────────────────────────┐
│  Environment Variables                          ☑ Build  ☑ Runtime       │
│  ─────────────────────────────────────────────────────────────────────── │
│  Variável                      Valor                                     │
│  ─────────────────────────────────────────────────────────────────────── │
│  NEXTAUTH_URL                  https://portal.seudominio.com             │
│  NEXTAUTH_SECRET               <openssl rand -base64 32>                 │
│  DISCORD_CLIENT_ID             <ID do app no Discord Developer Portal>   │
│  DISCORD_CLIENT_SECRET         <Secret do app Discord>                   │
│  PAYLOAD_SECRET                <openssl rand -base64 32>                 │
│  DATABASE_URL                  postgresql://postgres:<SENHA>@            │
│                                portal-postgres:5432/portal_isle          │
│  REDIS_URL                     redis://portal-redis:6379                 │
│  NODE_ENV                      production                                │
│  ─────────────────────────────────────────────────────────────────────── │
│  (Storage — escolha R2 ou MinIO abaixo)                                  │
│  S3_ENDPOINT                   https://<id>.r2.cloudflarestorage.com     │
│  S3_ACCESS_KEY_ID              <r2-access-key>                           │
│  S3_SECRET_ACCESS_KEY          <r2-secret-key>                           │
│  S3_BUCKET                     portal-isle                               │
└──────────────────────────────────────────────────────────────────────────┘
```

**Detalhes de cada variável:**

| Variável | Como obter o valor |
|---|---|
| `NEXTAUTH_URL` | URL pública do portal, ex.: `https://portal.seudominio.com`. Sem barra final. Deve ser igual ao Redirect URI no Discord. |
| `NEXTAUTH_SECRET` | Execute: `openssl rand -base64 32` — valor único por ambiente |
| `DISCORD_CLIENT_ID` | [discord.com/developers](https://discord.com/developers/applications) → seu app → OAuth2 → Client ID |
| `DISCORD_CLIENT_SECRET` | Mesmo lugar → Client Secret (clique em "Reset Secret" se necessário) |
| `PAYLOAD_SECRET` | Execute: `openssl rand -base64 32` — diferente do `NEXTAUTH_SECRET` |
| `DATABASE_URL` | Copie a **Internal URL** de portal-postgres (Passo 2) |
| `REDIS_URL` | Copie a **Internal URL** de portal-redis (Passo 3): `redis://portal-redis:6379` |
| `NODE_ENV` | Sempre `production` — **obrigatório** para ativar as migrações do Payload CMS |
| `S3_ENDPOINT` | URL do bucket R2/MinIO/S3 (ver seção [Storage de Imagens](#storage-de-imagens)) |
| `S3_ACCESS_KEY_ID` | Chave de acesso do bucket |
| `S3_SECRET_ACCESS_KEY` | Chave secreta do bucket |
| `S3_BUCKET` | Nome do bucket: `portal-isle` |

> ✅ O Coolify injeta `PORT` e `HOSTNAME` automaticamente — não é necessário configurar.

> ⚠️ Marque as variáveis sensíveis (`NEXTAUTH_SECRET`, `DISCORD_CLIENT_SECRET`, `PAYLOAD_SECRET`, `S3_SECRET_ACCESS_KEY`) como **Secret** no Coolify para que não apareçam nos logs de deploy.

---

## Passo 6 — Configurar o Domínio

Na aba **Domains** da Application:

```
┌──────────────────────────────────────────────────────────────────────────┐
│  Domains                                                                 │
│                                                                          │
│  Domain *     portal.seudominio.com                                      │
│  HTTPS        ✅  (Let's Encrypt provisionado automaticamente)           │
│  www redirect ✅  (opcional — redireciona www → sem www)                 │
└──────────────────────────────────────────────────────────────────────────┘
```

Após salvar o domínio, atualize o **Redirect URI** no Discord Developer Portal:

```
https://portal.seudominio.com/api/auth/callback/discord
```

E atualize também a variável `NEXTAUTH_URL` para o domínio correto (caso ainda não tenha feito).

---

## Passo 7 — O que o nixpacks.toml faz durante o build

O arquivo `nixpacks.toml` na raiz do repositório define todas as fases de build.  
O Coolify o detecta automaticamente — **não é necessário nenhuma configuração extra**.

```toml
# nixpacks.toml

[phases.setup]
# Instala Node.js 20 LTS + OpenSSL (necessário pelos binários nativos do Prisma)
nixPkgs = ["nodejs_20", "openssl"]

[phases.install]
# --legacy-peer-deps é necessário por conflito next-auth v4 ↔ React 19
cmds = ["npm ci --legacy-peer-deps"]

[phases.build]
cmds = [
  # 1. Gera o Prisma Client (antes do next build)
  "npx prisma generate",
  # 2. Compila o Next.js e gera .next/standalone/
  "npm run build",
  # 3. Copia os bundles CSS/JS para dentro do diretório standalone.
  #    O next build com output:'standalone' coloca os assets em .next/static/
  #    mas o servidor standalone (server.js) serve de .next/standalone/.next/static/.
  #    Sem esta cópia, toda requisição /_next/static/… retorna 404 → página sem CSS.
  "cp -r .next/static .next/standalone/.next/static",
  # 4. Copia public/ para que o servidor standalone sirva favicon, robots.txt, etc.
  "cp -r public .next/standalone/public",
]

[start]
# O entrypoint.sh roda as migrações e inicia o servidor
cmd = "sh entrypoint.sh"
```

> ⚠️ **Os passos 3 e 4 do build são obrigatórios.** Sem eles, o servidor standalone não consegue servir os arquivos CSS/JS e a página fica completamente sem estilo.


**Resumo das fases:**

```
Phase 1 — setup    Node.js 20 + OpenSSL instalados via Nix
Phase 2 — install  npm ci --legacy-peer-deps
Phase 3 — build    npx prisma generate
                   npm run build
                   cp -r .next/static .next/standalone/.next/static   ← CSS/JS
                   cp -r public .next/standalone/public               ← arquivos públicos
Phase 4 — image    Nixpacks empacota em imagem Docker (automático)
Phase 5 — start    sh entrypoint.sh  (na hora de iniciar o container)
```

---

## Passo 8 — O que o entrypoint.sh faz durante o startup

O `entrypoint.sh` é executado toda vez que o container inicia.  
Ele garante que o banco de dados esteja atualizado antes de subir o servidor:

```sh
#!/bin/sh
set -e

# ── Passo 1: Sincroniza schema Prisma ────────────────────────────────────────
# Cria/atualiza as tabelas do NextAuth (User, Account, Session, VerificationToken)
# Usa prisma db push (não migrations — idempotente e seguro para produção aqui)
node ./node_modules/prisma/build/index.js db push --skip-generate

# ── Passo 2: Roda as migrations do Payload CMS ────────────────────────────────
# Cria/atualiza as tabelas do CMS: news, forum_posts, servers, media, etc.
# IMPORTANTE: em produção, o @payloadcms/db-postgres IGNORA o push:true e só
# cria tabelas via migrations. Por isso este passo é obrigatório.
PAYLOAD_CONFIG_PATH=src/payload.config.ts npx payload migrate

# ── Passo 3: Inicia o servidor Next.js ───────────────────────────────────────
# Detecta o caminho correto do server.js:
#   server.js              → quando Dockerfile copia standalone/ para a raiz
#   .next/standalone/server.js → quando Nixpacks mantém a estrutura original
if [ -f "server.js" ]; then
  exec node server.js
else
  exec node .next/standalone/server.js
fi
```

> **Por que o Passo 2 é necessário?**  
> O `@payloadcms/db-postgres` tem um guard interno:  
> ```js
> // Nunca roda push em produção:
> if (process.env.NODE_ENV !== 'production') { await pushDevSchema() }
> // Só aplica migrations se prodMigrations estiver configurado:
> if (process.env.NODE_ENV === 'production' && this.prodMigrations) { await migrate() }
> ```  
> Sem rodar `payload migrate` antes do server, as tabelas do CMS nunca existiriam no primeiro deploy, causando o erro `relation "news" does not exist` no seed.

---

## Passo 9 — Fazer o Deploy

1. Certifique-se de que o PostgreSQL e o Redis estão com status **Running**
2. Certifique-se de que todas as variáveis do Passo 5 estão salvas
3. Clique em **Deploy** na Application

**Acompanhe os logs em tempo real em Deployments → (último deploy) → Logs:**

```
[Coolify] Cloning repository...
[Nixpacks] Detecting...
[Nixpacks] Phase: setup    → Installing nodejs_20, openssl...
[Nixpacks] Phase: install  → npm ci --legacy-peer-deps...
[Nixpacks] Phase: build    → npx prisma generate...
[Nixpacks] Phase: build    → npm run build...
[Nixpacks] Building image...
[Coolify] Starting container...

⏳  Syncing Prisma schema with the database…
✅  Prisma schema is up to date.
⏳  Running Payload migrations…
✅  Payload migrations complete.
🚀  Starting Next.js server…
▲ Next.js 15.x
✓ Ready in 700ms
INFO: Payload inicializado com sucesso e banco sincronizado.
✅  Seeded 5 news articles successfully.
```

**Tempo esperado:**  
- Build: 3–8 minutos (primeira vez, cache depois)  
- Startup: 30–60 segundos (inclui migrações)

---

## Passo 10 — Criar o Primeiro Admin do CMS

1. Acesse `https://portal.seudominio.com/admin`
2. Na primeira visita, o Payload CMS exibe a tela de criação do primeiro usuário:

```
┌────────────────────────────────────────┐
│  Create first user                     │
│                                        │
│  Email:    admin@seudominio.com        │
│  Password: ••••••••••••••••••          │
│  Confirm:  ••••••••••••••••••          │
│                                        │
│  [ Create ]                            │
└────────────────────────────────────────┘
```

3. Este usuário terá acesso total ao CMS Payload (coleções news, fórum, servidores)

---

## Storage de Imagens

### Opção A — Cloudflare R2 (recomendado)

R2 é gratuito até 10 GB e não cobra por egress. Ideal para produção.

1. Acesse [dash.cloudflare.com](https://dash.cloudflare.com) → **R2**
2. Crie um bucket chamado `portal-isle`
3. Vá em **Manage R2 API Tokens** → crie um token com permissão Read & Write
4. Configure as variáveis `S3_*` no Coolify:

```
S3_ENDPOINT       = https://<account-id>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID  = <R2 Access Key ID>
S3_SECRET_ACCESS_KEY = <R2 Secret Access Key>
S3_BUCKET         = portal-isle
```

5. O `next.config.mjs` já inclui o padrão `*.r2.cloudflarestorage.com` em `remotePatterns`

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

2. Configure a variável `MINIO_ROOT_PASSWORD` no Coolify
3. Use o IP interno do servidor para `S3_ENDPOINT` na Application:
   ```
   S3_ENDPOINT=http://<ip-interno>:9000
   ```

---

## Atualizar o Portal

A cada `git push` na branch `main`, o Coolify fará o deploy automaticamente  
(se **Auto Deploy** estiver ativo). O fluxo completo é:

```
git push
  → Coolify detecta via webhook
  → Nixpacks: npm ci → prisma generate → npm run build → build da imagem
  → Container reinicia
  → entrypoint.sh:
      ├─ prisma db push        (atualiza tabelas NextAuth se houver mudanças)
      ├─ payload migrate       (aplica migrations novas do CMS)
      └─ node server.js        (servidor inicia na porta 3000)
  → Health check /api/health responde 200
  → Traefik redireciona tráfego para o novo container
```

> 💡 PostgreSQL e Redis **não são reiniciados** em atualizações — apenas a Application é reconstruída. Os dados persistem nos volumes Docker dos serviços.

---

## Solução de Problemas

### Build falha: "peer dependencies"

```
npm ERR! ERESOLVE unable to resolve dependency tree
```

Já tratado pelo `nixpacks.toml` com `npm ci --legacy-peer-deps`.  
Se ainda acontecer, verifique se o arquivo `nixpacks.toml` está na raiz do repositório e se o campo **Install Command** da Application no Coolify está **vazio** (não sobrescreva o nixpacks.toml).

---

### Página fica sem estilo (só texto, fundo branco)

**Sintoma:** O portal carrega com fundo branco, fontes padrão do navegador e sem nenhuma cor — como se o CSS não existisse.

**Causa:** O `next build` com `output: 'standalone'` coloca os bundles CSS/JS em `.next/static/`, mas o servidor standalone (`node .next/standalone/server.js`) procura esses arquivos em `.next/standalone/.next/static/`. Como a cópia não acontece automaticamente, todas as requisições `/_next/static/…` retornam 404 e o navegador não carrega o CSS.

**Solução:** Verifique se o `nixpacks.toml` contém as linhas de cópia após o `npm run build`:

```toml
[phases.build]
cmds = [
  "npx prisma generate",
  "npm run build",
  "cp -r .next/static .next/standalone/.next/static",   ← obrigatório
  "cp -r public .next/standalone/public",               ← obrigatório
]
```

Se o `nixpacks.toml` estiver correto e o problema persistir, verifique os logs do build no Coolify — procure por erros no `cp` ou no `npm run build`. Depois faça um **Redeploy**.

---

### `prisma db push` falha no startup

```
Error: P1001: Can't reach database server at `portal-postgres`
```

**Causas e soluções:**
1. `DATABASE_URL` incorreta → verifique se usa a **Internal URL** (não a External)
2. Serviço PostgreSQL não iniciado → vá em portal-postgres no Coolify e verifique o status
3. PostgreSQL ainda inicializando → aguarde 30 s e clique em **Redeploy**

---

### Seed de notícias não funciona / retries infinitos

**Sintoma nos logs:**
```
WARN: ⏳  News seed deferred: database tables not ready yet. Retrying in 5 s…
WARN: ⏳  News seed deferred (attempt 1 of 3): database tables not ready. Retrying in 5 s…
WARN: ⏳  News seed deferred (attempt 2 of 3): ...
```

**Causa:** A variável `NODE_ENV` não está definida como `production`, ou o `payload migrate` no `entrypoint.sh` falhou silenciosamente.

**Solução:**
1. Verifique se `NODE_ENV=production` está nas variáveis de ambiente da Application
2. Verifique os logs de startup para a linha `✅  Payload migrations complete.`
3. Se a linha aparecer como `⚠️  Payload migrate failed`, verifique a `DATABASE_URL`
4. Faça um **Redeploy** após corrigir

O seed para automaticamente após 3 retries — ele **não** fica em loop infinito.

---

### Notícias iniciais não aparecem após deploy bem-sucedido

O seed roda automaticamente no `onInit` do Payload (após as migrações).  
Para verificar se o seed foi executado, procure nos logs:
```
INFO: ✅  Seeded 5 news articles successfully.
```

Se não aparecer e não houver erros, faça um **Redeploy** — o seed só roda quando o banco está vazio, então é seguro reiniciar.

---

### `NEXTAUTH_URL` inválido em produção

**Sintoma:** login com Discord redireciona para URL errada ou retorna erro 400.

- Deve conter `https://` e ser exatamente o domínio configurado no Coolify
- Deve ser **idêntico** ao Redirect URI no Discord Developer Portal
- Sem barra final: `https://portal.seudominio.com` ✅  
  (não `https://portal.seudominio.com/`)

---

### Rebuild após mudanças nas variáveis de ambiente

No Coolify, variáveis de ambiente que estejam marcadas como **Build** precisam de rebuild completo:
1. Salve as variáveis
2. Clique em **Redeploy** para aplicar as mudanças

Variáveis apenas de **Runtime** (como `REDIS_URL`) podem ser aplicadas com um **Restart** (sem rebuild).

---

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

### Como ver os logs do startup no Coolify

```
Application → Deployments → (último deployment) → View Logs
```

Para logs em tempo real do container em execução:
```
Application → Logs
```

Você também pode usar o terminal do Coolify:
```bash
# Application → Terminal
cat /proc/1/fd/1   # stdout do processo principal
```

---

## Verificação de Saúde

```bash
# Endpoint de healthcheck da Application
curl https://portal.seudominio.com/api/health
# → {"ok":true}

# Logs da Application (via Coolify → Application → Logs)
# Ou via SSH no servidor:
docker logs <container-id> --tail=50 -f

# Status do PostgreSQL (via Coolify → portal-postgres → Logs)
# Status do Redis (via Coolify → portal-redis → Logs)
```

