# 09 — Variáveis de Ambiente

> Referência completa de todas as variáveis de ambiente do portal. Copie o `.env.example` e preencha conforme este guia.

---

## Arquivo `.env.example`

```bash
cp .env.example .env
```

---

## Tabela Completa

| Variável | Obrigatória | Padrão | Descrição |
|----------|:-----------:|--------|-----------|
| `DATABASE_URL` | ✅ | — | String de conexão PostgreSQL |
| `NEXTAUTH_SECRET` | ✅ | — | Secret de criptografia das sessões NextAuth |
| `NEXTAUTH_URL` | ✅ | `http://localhost:3000` | URL pública do portal (com protocolo) |
| `DISCORD_CLIENT_ID` | ✅ | — | Client ID do app Discord |
| `DISCORD_CLIENT_SECRET` | ✅ | — | Client Secret do app Discord |
| `PAYLOAD_SECRET` | ✅ | — | Secret de criptografia do Payload CMS |
| `REDIS_URL` | ✅ | `redis://localhost:6379` | URL de conexão Redis |
| `S3_ENDPOINT` | ⚠️ | — | Endpoint MinIO/S3 (necessário para uploads) |
| `S3_ACCESS_KEY_ID` | ⚠️ | — | Access Key MinIO/S3 |
| `S3_SECRET_ACCESS_KEY` | ⚠️ | — | Secret Key MinIO/S3 |
| `S3_BUCKET` | ⚠️ | `portal-isle` | Nome do bucket de imagens |
| `POSTGRES_PASSWORD` | 🐳 | `changeme` | Senha do PostgreSQL (apenas Docker Compose) |
| `MINIO_ROOT_USER` | 🐳 | `admin` | Usuário admin MinIO (apenas Docker Compose) |
| `MINIO_ROOT_PASSWORD` | 🐳 | `changeme123` | Senha admin MinIO (apenas Docker Compose) |

**Legenda:**  
✅ Obrigatória em qualquer ambiente  
⚠️ Opcional para desenvolvimento local, obrigatória para uploads em produção  
🐳 Usada apenas pelo Docker Compose (não precisa configurar se usa compose)

---

## Detalhes por Variável

### `DATABASE_URL`

String de conexão PostgreSQL no formato:
```
postgresql://USUARIO:SENHA@HOST:PORTA/BANCO
```

**Exemplos:**
```dotenv
# Desenvolvimento local com Docker
DATABASE_URL="postgresql://postgres:changeme@localhost:5432/portal_isle"

# Docker Compose (interno — gerado automaticamente pelo compose)
DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD}@postgres:5432/portal_isle"

# Produção (Neon, Supabase, RDS, etc.)
DATABASE_URL="postgresql://user:password@db.host.com:5432/portal_isle?sslmode=require"
```

---

### `NEXTAUTH_SECRET`

Chave secreta usada para criptografar cookies e tokens JWT do NextAuth.

```bash
# Gerar valor seguro
openssl rand -base64 32
```

> ⚠️ Nunca use o mesmo valor em desenvolvimento e produção. Se este valor vazar, todas as sessões ativas ficam comprometidas.

---

### `NEXTAUTH_URL`

URL base do portal, usada pelo NextAuth para construir as URLs de callback OAuth.

```dotenv
# Desenvolvimento
NEXTAUTH_URL="http://localhost:3000"

# Produção
NEXTAUTH_URL="https://portal.seudominio.com"
```

> ⚠️ Deve ser **exatamente igual** ao Redirect URI configurado no Discord Developer Portal. Sem barra final.

---

### `DISCORD_CLIENT_ID` e `DISCORD_CLIENT_SECRET`

Credenciais do app Discord para autenticação OAuth2.

**Como obter:**
1. Acesse https://discord.com/developers/applications
2. Crie ou selecione seu app
3. Vá em **OAuth2**
4. Copie o **Client ID** e gere/copie o **Client Secret**

> Veja o [guia completo de configuração Discord](./02-autenticacao-discord.md).

---

### `PAYLOAD_SECRET`

Chave secreta do Payload CMS para criptografia interna.

```bash
# Gerar valor seguro
openssl rand -base64 32
```

---

### `REDIS_URL`

URL de conexão com o servidor Redis.

```dotenv
# Sem autenticação (padrão local)
REDIS_URL="redis://localhost:6379"

# Com senha
REDIS_URL="redis://:SENHA@localhost:6379"

# Com TLS (produção gerenciada)
REDIS_URL="rediss://user:senha@redis-host.com:6380"

# Docker Compose (interno)
REDIS_URL="redis://redis:6379"
```

---

### `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET`

Configurações do armazenamento de imagens. Compatível com MinIO (self-hosted) e qualquer provedor S3-compatible (AWS, Cloudflare R2, Backblaze B2).

```dotenv
# MinIO local via Docker
S3_ENDPOINT="http://localhost:9000"
S3_ACCESS_KEY_ID="admin"
S3_SECRET_ACCESS_KEY="changeme123"
S3_BUCKET="portal-isle"

# MinIO no Docker Compose (interno)
S3_ENDPOINT="http://minio:9000"    # definido automaticamente pelo compose
S3_ACCESS_KEY_ID="admin"           # = MINIO_ROOT_USER
S3_SECRET_ACCESS_KEY="changeme123" # = MINIO_ROOT_PASSWORD
S3_BUCKET="portal-isle"

# AWS S3
S3_ENDPOINT="https://s3.amazonaws.com"
S3_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
S3_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
S3_BUCKET="portal-isle-prod"

# Cloudflare R2
S3_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
S3_ACCESS_KEY_ID="<r2-access-key-id>"
S3_SECRET_ACCESS_KEY="<r2-secret-access-key>"
S3_BUCKET="portal-isle"
```

> ⚠️ O bucket `S3_BUCKET` precisa existir antes do primeiro upload. Com o `minio-init` do Docker Compose, ele é criado automaticamente.

---

### `POSTGRES_PASSWORD`

Senha do PostgreSQL usada **apenas** pelo `docker-compose.yml`. Não precisa ser configurada se você gerencia o banco externamente.

```dotenv
# Gerar senha segura
POSTGRES_PASSWORD="$(openssl rand -base64 24)"
```

---

### `MINIO_ROOT_USER` e `MINIO_ROOT_PASSWORD`

Credenciais do MinIO usadas **apenas** pelo `docker-compose.yml`. O `minio-init` usa estes valores para criar o bucket automaticamente.

```dotenv
MINIO_ROOT_USER="admin"
MINIO_ROOT_PASSWORD="$(openssl rand -base64 24)"
```

---

## Configuração por Ambiente

### Desenvolvimento Local (sem Docker)

```dotenv
DATABASE_URL="postgresql://postgres:changeme@localhost:5432/portal_isle"
NEXTAUTH_SECRET="dev-secret-qualquer-string-longa"
NEXTAUTH_URL="http://localhost:3000"
DISCORD_CLIENT_ID="seu-client-id"
DISCORD_CLIENT_SECRET="seu-client-secret"
PAYLOAD_SECRET="outro-dev-secret-longo"
REDIS_URL="redis://localhost:6379"
# S3 opcional — sem configurar, uploads ficam em /public/uploads
```

### Desenvolvimento Local (com Docker Compose)

```dotenv
# Tudo é gerenciado pelo compose
NEXTAUTH_SECRET="dev-secret-qualquer-string-longa"
NEXTAUTH_URL="http://localhost:3000"
DISCORD_CLIENT_ID="seu-client-id"
DISCORD_CLIENT_SECRET="seu-client-secret"
PAYLOAD_SECRET="outro-dev-secret-longo"
POSTGRES_PASSWORD="changeme"
MINIO_ROOT_USER="admin"
MINIO_ROOT_PASSWORD="changeme123"
# DATABASE_URL, REDIS_URL, S3_* são injetados automaticamente pelo compose
```

### Produção (Coolify)

```dotenv
NEXTAUTH_URL="https://portal.seudominio.com"
NEXTAUTH_SECRET="<openssl rand -base64 32>"
DISCORD_CLIENT_ID="<id do app discord de produção>"
DISCORD_CLIENT_SECRET="<secret do app discord de produção>"
PAYLOAD_SECRET="<openssl rand -base64 32>"
POSTGRES_PASSWORD="<openssl rand -base64 24>"
MINIO_ROOT_USER="admin"
MINIO_ROOT_PASSWORD="<openssl rand -base64 24>"
# DATABASE_URL, REDIS_URL, S3_* são injetados automaticamente pelo compose
```

---

## Verificar Variáveis em Runtime

Para confirmar que as variáveis estão sendo lidas corretamente:

```bash
# No container app
docker compose exec app printenv | grep -E "DATABASE|REDIS|S3|NEXTAUTH|DISCORD|PAYLOAD"
```

---

## Segurança

- Nunca faça commit do arquivo `.env` (está no `.gitignore`)
- Use valores diferentes de desenvolvimento e produção para `NEXTAUTH_SECRET` e `PAYLOAD_SECRET`
- Rotacione `DISCORD_CLIENT_SECRET` periodicamente pelo Discord Developer Portal
- Use senhas com no mínimo 32 caracteres para `POSTGRES_PASSWORD` e `MINIO_ROOT_PASSWORD` em produção
- Nunca exponha `POSTGRES_PASSWORD` ou credenciais S3 em logs públicos
