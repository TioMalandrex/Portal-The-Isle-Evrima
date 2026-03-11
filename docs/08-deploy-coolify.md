# 08 — Deploy com Coolify (Docker Compose Interno)

> Com a configuração atual, **um único recurso Docker Compose** no Coolify sobe todos os serviços juntos: a aplicação Next.js, PostgreSQL, Redis e MinIO — tudo em rede interna isolada.

---

## Arquitetura de Deploy

```
Coolify — Docker Compose (portal-isle-latam)
│
│  rede interna: portal-network
│
├── app (porta 3000) ──────────────────────────────────────────┐
│   Next.js 15 + Payload CMS 3                                 │
│   → aguarda: postgres ✅  redis ✅  minio-init ✅             │
│                                                               │
├── postgres (sem porta pública)                                │
│   PostgreSQL 16 · volume: postgres_data                       │
│                                                               │
├── redis (sem porta pública)                                   │
│   Redis 7 · volume: redis_data                                │
│                                                               │
├── minio (console: porta 9001 pública, API: interno)          │
│   MinIO · volume: minio_data                                  │
│                                                               │
└── minio-init (one-shot — sai após criar bucket)              │
    Cria bucket portal-isle + política public-read              │
                                                                │
Reverse Proxy Traefik → HTTPS → domínio ───────────────────────┘
```

---

## Pré-requisitos

- Servidor VPS/Dedicated com Coolify instalado ([guia oficial](https://coolify.io/docs/installation))
- Repositório conectado ao Coolify (GitHub, GitLab ou Gitea)
- Domínio com DNS apontando para o IP do servidor

---

## Passo 1 — Criar o Projeto no Coolify

1. Acesse o painel do Coolify → **Projects → New Project**
2. Dê um nome: `portal-isle-latam`
3. Clique em **Create**

> 📸 *Screenshot sugerido: `assets/08-coolify-new-project.png` — tela de criação de projeto no Coolify.*

---

## Passo 2 — Adicionar Recurso Docker Compose

1. Dentro do projeto, clique em **New Resource → Application**
2. Selecione o repositório Git conectado
3. Em **Build Pack**, escolha **Docker Compose**

```
┌──────────────────────────────────────────┐
│  Build Pack                              │
│                                          │
│  ○ Dockerfile                            │
│  ● Docker Compose   ← escolher este     │
│  ○ Nixpacks                              │
│  ○ Static                                │
└──────────────────────────────────────────┘
```

4. O Coolify detecta automaticamente o `docker-compose.yml` na raiz
5. Configure:
   - **Port**: `3000`
   - **Branch**: `main`
6. Ative **Auto Deploy** para deploys automáticos a cada push

> 📸 *Screenshot sugerido: `assets/08-coolify-build-pack.png` — seleção do Build Pack Docker Compose.*

---

## Passo 3 — Configurar Variáveis de Ambiente

Em **Environment Variables**, adicione **apenas** estas variáveis — as demais (URLs internas) já estão pré-configuradas no `docker-compose.yml`:

```dotenv
# Obrigatórias
NEXTAUTH_URL=https://portal.seudominio.com
NEXTAUTH_SECRET=          # openssl rand -base64 32
DISCORD_CLIENT_ID=        # ID do app Discord
DISCORD_CLIENT_SECRET=    # Secret do app Discord
PAYLOAD_SECRET=           # openssl rand -base64 32
POSTGRES_PASSWORD=        # openssl rand -base64 24

# MinIO
MINIO_ROOT_USER=admin
MINIO_ROOT_PASSWORD=      # openssl rand -base64 24
```

> ✅ **Não é necessário configurar:**  
> `DATABASE_URL`, `REDIS_URL`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET` — todos apontam para os serviços internos automaticamente.

> 📸 *Screenshot sugerido: `assets/08-coolify-env-vars.png` — painel de variáveis de ambiente no Coolify com as 8 variáveis configuradas.*

---

## Passo 4 — Configurar o Domínio

1. Em **Domains**, adicione: `portal.seudominio.com`
2. Ative **HTTPS** — Coolify provisiona Let's Encrypt automaticamente
3. Atualize o **Redirect URI** no Discord Developer Portal:

```
https://portal.seudominio.com/api/auth/callback/discord
```

> 📸 *Screenshot sugerido: `assets/08-coolify-domain.png` — configuração de domínio com HTTPS ativo.*

---

## Passo 5 — Fazer o Deploy

1. Clique em **Deploy** ou aguarde o deploy automático via push
2. Acompanhe os logs em tempo real em **Deployments**

**Ordem de inicialização:**
```
postgres     → healthcheck: pg_isready
redis        → healthcheck: redis-cli ping
minio        → healthcheck: curl /minio/health/live
minio-init   → cria bucket portal-isle (one-shot, sai com código 0)
app          → inicia após todos acima saudáveis
```

> 📸 *Screenshot sugerido: `assets/08-coolify-deploy-logs.png` — logs de deploy com todos os serviços iniciando com sucesso.*

---

## Passo 6 — Rodar as Migrations

Após o primeiro deploy, execute as migrations do Prisma:

**Via Terminal no Coolify** (aba "Terminal" do container `app`):
```bash
npx prisma migrate deploy
```

**Via SSH no servidor:**
```bash
docker exec -it <nome-do-container-app> npx prisma migrate deploy
```

> O Payload CMS cria suas tabelas automaticamente no primeiro boot — nenhuma ação necessária.

---

## Passo 7 — Criar o Primeiro Admin do CMS

1. Acesse `https://portal.seudominio.com/admin`
2. Na primeira visita, crie o usuário admin do Payload:

```
E-mail: admin@seudominio.com
Senha: (use uma senha forte)
```

3. Este usuário terá acesso total ao CMS

---

## Acesso ao Console MinIO

Para gerenciar buckets e arquivos, o console MinIO está disponível na porta 9001:

```
https://portal.seudominio.com:9001
```

> ⚠️ **Atenção:** Proteja o acesso ao console MinIO. Recomendamos configurar um domínio separado ou restringir por IP no Coolify.

Login com:
- **Usuário**: valor de `MINIO_ROOT_USER`
- **Senha**: valor de `MINIO_ROOT_PASSWORD`

> 📸 *Screenshot sugerido: `assets/08-minio-console.png` — console MinIO com bucket portal-isle criado.*

---

## Variáveis Internas Pré-configuradas

| Variável no App | Valor interno |
|-----------------|--------------|
| `DATABASE_URL` | `postgresql://postgres:${POSTGRES_PASSWORD}@postgres:5432/portal_isle` |
| `REDIS_URL` | `redis://redis:6379` |
| `S3_ENDPOINT` | `http://minio:9000` |
| `S3_BUCKET` | `portal-isle` |
| `S3_ACCESS_KEY_ID` | `${MINIO_ROOT_USER}` |
| `S3_SECRET_ACCESS_KEY` | `${MINIO_ROOT_PASSWORD}` |

---

## Verificação de Saúde dos Serviços

Após o deploy, verifique os serviços:

```bash
# Listar containers e status
docker compose ps

# Logs do app
docker compose logs app --tail=50

# Logs do minio-init (confirmar que o bucket foi criado)
docker compose logs minio-init

# Testar conexão PostgreSQL
docker compose exec postgres pg_isready -U postgres -d portal_isle

# Testar conexão Redis
docker compose exec redis redis-cli ping
# → PONG
```

---

## Solução de Problemas

### App não conecta ao banco
```bash
docker compose logs postgres
# Verifique se POSTGRES_PASSWORD está configurado no Coolify
# Aguarde o healthcheck passar (pode demorar até 50s)
```

### Bucket MinIO não foi criado
```bash
docker compose logs minio-init
# Se falhou, execute manualmente:
docker compose run --rm minio-init
```

### `NEXTAUTH_URL` inválido em produção
- Deve conter `https://` e ser exatamente o domínio configurado no Coolify
- Deve corresponder ao Redirect URI no Discord Developer Portal

### Rebuild após mudanças no `.env`
No Coolify, após alterar variáveis:
1. Salve as variáveis
2. Clique em **Redeploy** (ou force rebuild)

---

## Atualizar o Portal

A cada `git push` na branch `main`, o Coolify fará o deploy automaticamente (se **Auto Deploy** estiver ativo). O fluxo é:

```
git push → Coolify detecta → build nova imagem app → 
restart do container app → migrations automáticas (se configurado)
```

> 💡 PostgreSQL, Redis e MinIO **não são recriados** em atualizações — apenas o container `app` é substituído. Os dados persistem nos volumes Docker.
