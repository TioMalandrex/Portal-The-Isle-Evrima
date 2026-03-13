# 07 — Papéis e Permissões

> O portal usa um sistema de **5 papéis hierárquicos** para controlar o que cada usuário pode fazer. Os papéis são armazenados no modelo `User` do PostgreSQL (via Prisma) e verificados em cada endpoint da API.

---

## Hierarquia de Papéis

```
ADMIN
  └── MODERATOR
        └── EDITOR  (publicação de notícias, sem poder no fórum)
        └── VERIFIED
              └── USER
                    └── (visitante — sem login)
```

---

## Tabela Completa de Permissões

| Ação | Visitante | USER | VERIFIED | EDITOR | MODERATOR | ADMIN |
|------|:---------:|:----:|:--------:|:------:|:---------:|:-----:|
| **Geral** | | | | | | |
| Ver listagem de servidores | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver status de servidor | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver notícias publicadas | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver tópicos do fórum | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Autenticação** | | | | | | |
| Login com Discord | ✅ | — | — | — | — | — |
| **Servidores** | | | | | | |
| Cadastrar servidor | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| Editar/remover próprio servidor | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver painel "Meus Servidores" | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| Editar qualquer servidor (admin) | — | — | — | — | ✅ | ✅ |
| Banir servidor | — | — | — | — | ✅ | ✅ |
| Destacar servidor (isFeatured) | — | — | — | — | ✅ | ✅ |
| **Notícias** | | | | | | |
| Submeter artigo (como pendente) | — | ✅ | — | — | — | — |
| Submeter e publicar diretamente | — | — | ✅ | ✅ | ✅ | ✅ |
| Aprovar artigos pendentes | — | — | — | ✅ | ✅ | ✅ |
| Rejeitar artigos com motivo | — | — | — | ✅ | ✅ | ✅ |
| Editar qualquer artigo | — | — | — | ✅ | ✅ | ✅ |
| Excluir artigo | — | — | — | — | — | ✅ |
| **Fórum** | | | | | | |
| Criar tópico | — | ✅ | ✅ | ✅ | ✅ | ✅ |
| Fixar tópico (isPinned) | — | — | — | — | ✅ | ✅ |
| Bloquear tópico (isLocked) | — | — | — | — | ✅ | ✅ |
| Editar tópico alheio | — | — | — | — | ✅ | ✅ |
| Excluir tópico | — | — | — | — | ✅ | ✅ |
| Suspender usuário do fórum | — | — | — | — | ✅ | ✅ |
| **Admin CMS (/admin)** | | | | | | |
| Acessar painel Payload | — | — | — | — | — | ✅ |
| Gerenciar usuários Payload | — | — | — | — | — | ✅ |
| **Gerenciamento de Usuários** | | | | | | |
| Promover/rebaixar usuários | — | — | — | — | — | ✅ |

---

## Definição dos Papéis

### 🔵 USER (padrão)
Papel atribuído automaticamente após o primeiro login com Discord.

**Pode:**
- Cadastrar e gerenciar seus próprios servidores
- Submeter notícias (ficam pendentes até aprovação)
- Criar tópicos no fórum

### 🟢 VERIFIED
Usuários da comunidade com histórico positivo, promovidos pela Staff.

**Pode tudo que USER +:**
- Publicar notícias diretamente (sem aguardar aprovação)

### 🟠 EDITOR
Papel focado em publicação de conteúdo — sem poderes de moderação no fórum.

**Pode tudo que VERIFIED +:**
- Aprovar e rejeitar artigos pendentes
- Editar qualquer notícia

### 🟡 MODERATOR
Membros da Staff responsáveis pela moderação.

**Pode tudo que VERIFIED +:**
- Aprovar e rejeitar notícias pendentes
- Editar e excluir qualquer notícia ou tópico
- Banir servidores e gerenciar destaque (isFeatured)
- Fixar e bloquear tópicos do fórum

### 🔴 ADMIN
Nível máximo de acesso.

**Pode tudo que MODERATOR +:**
- Acesso completo ao Payload CMS (`/admin`)
- Excluir permanentemente qualquer conteúdo
- Promover/rebaixar outros usuários
- Gerenciar usuários do CMS

---

## Como Promover um Usuário

### Via Payload Admin (recomendado)

1. Acesse `/admin` com conta ADMIN
2. No menu lateral, clique em um campo de usuário (os usuários Discord ficam no banco PostgreSQL via Prisma — acesse diretamente via SQL ou via futuro painel)
3. Atualmente, altere o `role` diretamente no banco:

```sql
-- Promover para VERIFIED
UPDATE "User" SET role = 'VERIFIED' WHERE "discordId" = '123456789';

-- Promover para MODERATOR
UPDATE "User" SET role = 'MODERATOR' WHERE "discordId" = '123456789';

-- Promover para ADMIN
UPDATE "User" SET role = 'ADMIN' WHERE email = 'usuario@exemplo.com';
```

> 💡 O `discordId` pode ser encontrado no log de login ou diretamente no Discord (ativar Modo Desenvolvedor → clicar direito no usuário → Copiar ID).

---

## Enum no Banco de Dados

Os papéis são definidos no `prisma/schema.prisma`:

```prisma
enum Role {
  USER        // logado, pode postar e submeter notícias para aprovação
  VERIFIED    // usuário confiável, publica notícias diretamente
  EDITOR      // pode publicar/editar notícias; sem poder no fórum
  MODERATOR   // aprova notícias, modera fórum, suspende usuários
  ADMIN       // acesso completo
}

model User {
  id        String   @id @default(cuid())
  email     String?  @unique
  discordId String?  @unique
  username  String?
  role      Role     @default(USER)
  // ...
}
```

---

## Verificação de Papel nas APIs

As funções de verificação estão em `src/lib/session.ts`:

```typescript
// Requer qualquer usuário logado
await requireAuth()

// Requer MODERATOR ou ADMIN
await requireModerator()
```

Exemplo de uso em um endpoint:

```typescript
// src/app/api/noticias/[id]/approve/route.ts
export async function POST(req: Request, { params }) {
  const session = await requireModerator() // lança 401/403 se falhar
  // ...
}
```

---

## Papel nos Usuários do Payload CMS

Os usuários do Payload CMS (`/admin`) têm um papel próprio **separado** dos usuários Discord:

| Papel Payload | Descrição |
|---------------|-----------|
| `staff` | Acesso limitado ao CMS |
| `admin` | Acesso completo ao CMS |

> ⚠️ Esses papéis **não se misturam** com os papéis Discord (`USER`, `VERIFIED`, etc.). São sistemas independentes.
