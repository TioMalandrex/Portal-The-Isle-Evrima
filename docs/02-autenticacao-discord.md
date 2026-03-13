# 02 — Autenticação com Discord (OAuth)

> O portal usa **100% OAuth via Discord** — sem senhas, sem cadastro manual. O usuário clica em "Entrar com Discord", autoriza o app e é redirecionado de volta ao portal com sessão ativa.

---

## Como funciona

```mermaid
sequenceDiagram
    participant U as Usuário
    participant P as Portal (Next.js)
    participant D as Discord OAuth
    participant DB as PostgreSQL

    U->>P: Clica em "Entrar com Discord"
    P->>D: Redireciona para discord.com/oauth2/authorize
    U->>D: Autoriza o app Discord
    D->>P: Retorna code (callback /api/auth/callback/discord)
    P->>D: Troca code por access_token
    D->>P: Retorna perfil (id, username, avatar)
    P->>DB: Cria/atualiza User + Account (Prisma)
    P->>U: Sessão criada — redireciona para /
```

---

## Passo 1 — Criar o App no Discord

1. Acesse https://discord.com/developers/applications
2. Clique em **New Application**

```
┌─────────────────────────────────────────┐
│        New Application                  │
│                                         │
│  Name: [Portal The Isle LATAM_______]   │
│                                         │
│            [ Create ]                   │
└─────────────────────────────────────────┘
```

3. Dê um nome ao app (ex: `Portal The Isle LATAM`)
4. Aceite os termos e clique em **Create**

> 📸 *Screenshot sugerido: `assets/02-discord-new-app.png` — tela de criação do app no Discord Developer Portal.*

---

## Passo 2 — Configurar OAuth2

1. No menu lateral, clique em **OAuth2**
2. Anote o **Client ID** (visível na tela)
3. Em **Client Secret**, clique em **Reset Secret** e copie o valor gerado

> ⚠️ O Client Secret só é exibido uma vez — salve imediatamente.

> 📸 *Screenshot sugerido: `assets/02-discord-oauth2-page.png` — seção OAuth2 com Client ID e Reset Secret.*

---

## Passo 3 — Adicionar Redirect URIs

Ainda na seção **OAuth2**, role até **Redirects** e clique em **Add Redirect**:

| Ambiente | URL |
|---------|-----|
| Desenvolvimento | `http://localhost:3000/api/auth/callback/discord` |
| Produção | `https://portal.seudominio.com/api/auth/callback/discord` |

```
┌──────────────────────────────────────────────────────────┐
│  Redirects                                               │
│                                                          │
│  http://localhost:3000/api/auth/callback/discord   [×]   │
│  https://portal.seudominio.com/api/auth/callback/  [×]   │
│                                                          │
│  [ Add Another ]                                         │
└──────────────────────────────────────────────────────────┘
```

4. Clique em **Save Changes**

> 📸 *Screenshot sugerido: `assets/02-discord-redirects.png` — lista de Redirect URIs configurados.*

---

## Passo 4 — Configurar o `.env`

```dotenv
DISCORD_CLIENT_ID="000000000000000000"
DISCORD_CLIENT_SECRET="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"

NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="gere-com-openssl-rand-base64-32"
```

---

## Passo 5 — Testar o Login

1. Acesse http://localhost:3000/entrar
2. A tela de login exibe o botão Discord:

```
┌─────────────────────────────────────┐
│                                     │
│   🦖 Portal The Isle LATAM          │
│                                     │
│   ┌──────────────────────────────┐  │
│   │  🎮  Entrar com Discord      │  │
│   └──────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

3. Clique e autorize no Discord
4. Você será redirecionado de volta com sessão ativa

> 📸 *Screenshot sugerido: `assets/02-login-page.png` — página `/entrar` com botão Discord.*
> 📸 *Screenshot sugerido: `assets/02-discord-authorize.png` — tela de autorização do Discord.*

---

## Papéis de Usuário

Após o primeiro login, o usuário recebe o papel padrão `USER`. Os papéis são gerenciados pela Staff diretamente no banco ou pelo Payload Admin:

| Papel | Como atribuir |
|-------|--------------|
| `USER` | Padrão após login com Discord |
| `VERIFIED` | Staff promove via `/admin` → Users |
| `MODERATOR` | Staff promove via `/admin` → Users |
| `ADMIN` | Promovido por outro ADMIN |

> Veja o guia completo em [07 — Papéis e Permissões](./07-roles-permissoes.md).

---

## Sessão e Segurança

- Sessões são armazenadas no **PostgreSQL** via Prisma adapter
- Duração padrão: 30 dias (renovada a cada visita)
- O `NEXTAUTH_SECRET` criptografa os tokens JWT intermediários
- Nenhuma senha é armazenada — autenticação é 100% delegada ao Discord

---

## Configuração para Produção

Em produção, atualize:

1. O **Redirect URI** no Discord Developer Portal para o domínio de produção
2. `NEXTAUTH_URL` no `.env` para `https://portal.seudominio.com`
3. O `NEXTAUTH_SECRET` deve ser um valor diferente do de desenvolvimento

```bash
# Gerar secret seguro para produção
openssl rand -base64 32
```
