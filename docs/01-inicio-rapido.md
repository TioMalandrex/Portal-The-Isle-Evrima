# 01 — Início Rápido (Desenvolvimento Local)

> **Objetivo:** Ter o portal rodando em `http://localhost:3000` em menos de 10 minutos.

---

## Pré-requisitos

| Ferramenta | Versão mínima | Verificar |
|------------|--------------|-----------|
| Node.js | 20 LTS | `node -v` |
| npm | 10+ | `npm -v` |
| Docker | 24+ | `docker -v` |
| Git | qualquer | `git --version` |

---

## 1. Clonar o repositório

```bash
git clone https://github.com/TioMalandrex/Portal-The-Isle-Evrima.git
cd Portal-The-Isle-Evrima
```

---

## 2. Instalar dependências

```bash
npm install --legacy-peer-deps
```

> ⚠️ A flag `--legacy-peer-deps` é necessária pela compatibilidade do Payload CMS 3 com algumas dependências transitivas.

---

## 3. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Abra `.env` e preencha os valores mínimos para desenvolvimento:

```dotenv
# Banco de dados (PostgreSQL local via Docker)
DATABASE_URL="postgresql://postgres:changeme@localhost:5432/portal_isle"

# NextAuth
NEXTAUTH_SECRET="qualquer-string-aleatoria-longa"
NEXTAUTH_URL="http://localhost:3000"

# Discord OAuth (veja guia 02)
DISCORD_CLIENT_ID="seu-client-id"
DISCORD_CLIENT_SECRET="seu-client-secret"

# Payload CMS
PAYLOAD_SECRET="outra-string-aleatoria-longa"

# Redis local via Docker
REDIS_URL="redis://localhost:6379"

# MinIO local via Docker (opcional)
S3_ENDPOINT="http://localhost:9000"
S3_ACCESS_KEY_ID="admin"
S3_SECRET_ACCESS_KEY="changeme123"
S3_BUCKET="portal-isle"
```

> 💡 Para gerar secrets seguros: `openssl rand -base64 32`

---

## 4. Subir os serviços de infraestrutura localmente

Com Docker Compose, todos os serviços sobem de uma vez:

```bash
# Sobe PostgreSQL, Redis e MinIO em background
docker compose up postgres redis minio minio-init -d
```

Aguarde o MinIO inicializar (cerca de 10 segundos) e então verifique:

```bash
docker compose ps
```

A saída esperada:

```
NAME         STATUS          PORTS
postgres     running (healthy)   —
redis        running (healthy)   —
minio        running (healthy)   9001/tcp
minio-init   exited (0)          —   ← sucesso: bucket criado
```

> 📸 *Screenshot sugerido: `assets/01-docker-compose-ps.png` — saída do `docker compose ps` com todos os serviços saudáveis.*

---

## 5. Rodar as migrations do banco

```bash
# Migrations do Prisma (tabelas NextAuth + User)
npx prisma migrate dev --name init

# O Payload CMS cria suas tabelas automaticamente no primeiro start
```

---

## 6. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Você verá no terminal:

```
▲ Next.js 15.x
- Local:   http://localhost:3000
- Network: http://192.168.x.x:3000
```

> 📸 *Screenshot sugerido: `assets/01-terminal-dev.png` — saída do `npm run dev` no terminal.*

---

## 7. Verificar as páginas

| URL | O que esperar |
|-----|--------------|
| http://localhost:3000 | Página inicial com listagem de servidores |
| http://localhost:3000/servidores | Lista de servidores com filtro de região |
| http://localhost:3000/noticias | Listagem de notícias/devblogs |
| http://localhost:3000/forum | Fórum com categorias |
| http://localhost:3000/admin | Painel Payload CMS (cria admin na primeira visita) |

> 📸 *Screenshot sugerido: `assets/01-home.png` — página inicial do portal.*

---

## 8. Criar o primeiro usuário Admin do CMS

1. Acesse http://localhost:3000/admin
2. Na primeira visita, o Payload exibe formulário de criação de admin:

```
┌──────────────────────────────────┐
│   Criar Usuário Administrador    │
│                                  │
│  E-mail: [________________]      │
│  Senha:  [________________]      │
│  Confirmar: [_____________]      │
│                                  │
│         [ Criar Admin ]          │
└──────────────────────────────────┘
```

3. Preencha e-mail e senha — guarde em local seguro
4. Você será redirecionado para o painel

> 📸 *Screenshot sugerido: `assets/01-payload-first-login.png` — tela de criação do primeiro admin.*

---

## Scripts disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento com hot-reload |
| `npm run build` | Build de produção |
| `npm run start` | Inicia o build de produção |
| `npm run lint` | Verifica código com ESLint |
| `npm run payload` | CLI do Payload CMS |

---

## Resolução de Problemas Comuns

### `Cannot find module '@prisma/client'`
```bash
npx prisma generate
```

### Erro de conexão com o banco
Verifique se o container PostgreSQL está rodando:
```bash
docker compose ps postgres
docker compose logs postgres
```

### `NEXTAUTH_URL` inválido
Deve ser exatamente `http://localhost:3000` durante o desenvolvimento (sem barra final).

### Porta 3000 já em uso
```bash
# Encontre o processo usando a porta
lsof -i :3000
# Mude a porta no next.config ou use:
PORT=3001 npm run dev
```
