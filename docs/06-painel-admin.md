# 06 — Painel Admin (Payload CMS)

> O painel administrativo é fornecido pelo **Payload CMS 3** e acessível em `/admin`. É usado pela Staff para gerenciar todo o conteúdo do portal: notícias, servidores, fórum, usuários e mídia.

---

## Acessar o Painel

| Ambiente | URL |
|---------|-----|
| Desenvolvimento | http://localhost:3000/admin |
| Produção | https://portal.seudominio.com/admin |

> ⚠️ O painel **não** usa autenticação Discord. Tem usuários próprios criados diretamente no Payload (ver Passo 8 do [Início Rápido](./01-inicio-rapido.md)).

---

## Tela de Login

```
┌──────────────────────────────────────┐
│                                      │
│   — Portal The Isle LATAM            │
│                                      │
│   E-mail                             │
│   [admin@exemplo.com______________]  │
│                                      │
│   Senha                              │
│   [•••••••••••••••••••••••••••••••]  │
│                                      │
│          [ Entrar ]                  │
│                                      │
└──────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/06-admin-login.png` — tela de login do Payload CMS.*

---

## Dashboard Principal

Após o login, você vê o painel com as coleções disponíveis. O dashboard é totalmente personalizado com cards glassmorphism e ícones do **lucide-react**:

```
┌─────────────────────────────────────────────────────────────┐
│  🦖  Portal The Isle  LATAM       [Avatar] admin@...        │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Conteúdo   │  │    Fórum    │  │  Servidores │         │
│  │  • News     │  │  • Forum    │  │  • Servers  │         │
│  └─────────────┘  │    Posts    │  └─────────────┘         │
│                   │  • Forum    │                           │
│  ┌─────────────┐  │    Replies  │  ┌─────────────┐         │
│  │    Mídia    │  └─────────────┘  │Administração│         │
│  │  • Media    │                   │  • Payload  │         │
│  └─────────────┘                   │    Users    │         │
│                                    └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

As coleções são organizadas em grupos na barra lateral:

| Grupo | Coleções |
|-------|---------|
| **Conteúdo** | News |
| **Fórum** | Forum Posts, Forum Replies |
| **Servidores** | Servers |
| **Mídia** | Media |
| **Administração** | Payload Users |

> 📸 *Screenshot sugerido: `assets/06-admin-dashboard.png` — dashboard do Payload CMS com todas as coleções.*

---

## Coleções Disponíveis

### 📰 News (Notícias)

Caminho: **Admin → News**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `title` | Texto | Título do artigo |
| `slug` | Texto único | URL amigável (`/noticias/{slug}`) |
| `category` | Seleção | devblog / patch-notes / community / portal-notice / guide |
| `summary` | Textarea | Resumo curto (máx. 200 chars) |
| `content` | Rich Text | Conteúdo completo (editor Lexical) |
| `coverImage` | Upload | Imagem de capa (via Media) |
| `approvalStatus` | Seleção | pending / published / rejected |
| `rejectionReason` | Textarea | Motivo da rejeição (se aplicável) |
| `publishedAt` | Data | Data/hora de publicação |
| `tags` | Array | Tags para categorização |

> 📸 *Screenshot sugerido: `assets/06-admin-news-list.png` — lista de notícias com filtro de approvalStatus.*
> 📸 *Screenshot sugerido: `assets/06-admin-news-edit.png` — formulário de edição de notícia com editor Lexical.*

### 🎮 Servers (Servidores)

Caminho: **Admin → Servers**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `name` | Texto | Nome do servidor |
| `ip` | Texto | IP ou hostname |
| `port` | Número | Porta (1-65535, padrão 7777) |
| `region` | Seleção | BR / AR / CL / MX / LATAM |
| `status` | Seleção | pending / active / offline / banned |
| `isFeatured` | Checkbox | Destaca o servidor no topo da lista |
| `maxPlayers` | Número | Capacidade máxima |
| `currentPlayers` | Número | Jogadores atuais (atualizado pelo gamedig/gamemonitoring.net) |
| `map` | Texto | Mapa atual (preenchido automaticamente) |
| `gamemonitoringId` | Número | ID no [gamemonitoring.net](https://gamemonitoring.net) (substitui gamedig quando preenchido) |
| `lastCheckedAt` | Data | Última verificação de status |
| `ownerId` | Texto | ID do dono (Prisma User) |
| `bannerImage` | Upload | Banner do servidor |
| `discordUrl` | Texto | Link de convite Discord |
| `website` | Texto | Site oficial |
| `rules` | Textarea | Regras do servidor |

> 📸 *Screenshot sugerido: `assets/06-admin-servers-list.png` — lista de servidores com status e região.*
> 📸 *Screenshot sugerido: `assets/06-admin-server-featured.png` — campo isFeatured marcado para destacar servidor.*

### 💬 Forum Posts

Caminho: **Admin → Forum Posts**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `title` | Texto | Título do tópico |
| `slug` | Texto único | URL amigável (`/forum/{slug}`) |
| `category` | Seleção | geral / guias / bugs / clans / apresentações |
| `content` | Textarea | Conteúdo em **Markdown** |
| `authorId` | Texto | ID do autor (Prisma User) |
| `isPinned` | Checkbox | Fixa o tópico no topo |
| `isLocked` | Checkbox | Bloqueia novas respostas |
| `deletedAt` | Data | Soft delete — preenchido pela moderação |
| `viewCount` | Número | Contagem de visualizações |
| `replyCount` | Número | Contagem de respostas |

> 📸 *Screenshot sugerido: `assets/06-admin-forum-edit.png` — formulário de tópico com campos isPinned e isLocked.*

### 💬 Forum Replies

Caminho: **Admin → Forum Replies**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `content` | Textarea | Resposta em **Markdown** |
| `authorId` | Texto | ID do autor (Prisma User) |
| `postId` | Texto | ID do tópico pai |
| `deletedAt` | Data | Soft delete — preenchido pela moderação |

### 🖼️ Media (Mídia)

Caminho: **Admin → Media**

Gerencia todas as imagens do portal (capas de notícias, banners de servidores).

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `alt` | Texto | Texto alternativo (acessibilidade) |
| Arquivo | Upload | Imagem (apenas `image/*`, máx. 5MB) |

**Tamanhos gerados automaticamente:**
- `thumbnail`: 400×300px (crop centralizado)
- `card`: 768×432px (crop centralizado)
- `adminThumbnail`: usa o thumbnail

> 📸 *Screenshot sugerido: `assets/06-admin-media-grid.png` — galeria de mídia no Payload CMS.*

### 👤 Payload Users (Usuários Admin)

Caminho: **Admin → Payload Users**

> ⚠️ Esta coleção é **separada** dos usuários Discord. Ela gerencia quem tem acesso ao `/admin` do Payload.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `name` | Texto | Nome do administrador |
| `email` | E-mail | Login no painel |
| `role` | Seleção | `staff` / `admin` |
| `password` | Senha | Gerenciada pelo Payload |

---

## Editor de Texto Rico (Lexical)

O editor Lexical suporta:

```
┌──────────────────────────────────────────────────────┐
│  Barra de ferramentas:                               │
│  [B] [I] [U] [H1] [H2] [H3]                         │
│  [Lista •] [Lista 1.] [Citação "]                    │
│  [🔗 Link] [🖼️ Imagem] [📄 Embed]                    │
│                                                      │
│  Área de edição                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │                                                │  │
│  │  # Título                                      │  │
│  │                                                │  │
│  │  Parágrafo com **negrito** e *itálico*         │  │
│  │                                                │  │
│  │  - Item de lista                               │  │
│  │  - Outro item                                  │  │
│  │                                                │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/06-admin-lexical-editor.png` — editor Lexical com formatação aplicada.*

---

## Upload de Imagens

1. Acesse **Admin → Media → Create New**
2. Arraste a imagem ou clique em **Choose File**
3. Preencha o campo **Alt Text**
4. Clique em **Save**

O Payload redimensiona automaticamente para os tamanhos definidos.

**Formatos aceitos:** `image/jpeg`, `image/png`, `image/webp`, `image/gif`  
**Tamanho máximo:** 5MB

---

## Configurações do CMS

O arquivo de configuração está em `src/payload.config.ts`. O trecho abaixo mostra a estrutura atual:

```typescript
export default buildConfig({
  sharp,
  admin: {
    user: PayloadUsers.slug,  // 'payload-users'
    meta: { titleSuffix: '— Portal The Isle LATAM' },
    components: {
      graphics: {
        // Logo e ícone customizados (PNG + texto "Portal The Isle / LATAM")
        Logo: '@/app/(payload)/admin/components/Logo#Logo',
        Icon: '@/app/(payload)/admin/components/Logo#Icon',
      },
      views: {
        // Dashboard customizado com cards glassmorphism e ícones lucide-react
        Dashboard: {
          Component: '@/app/(payload)/admin/views/DashboardView#DashboardView',
        },
      },
    },
  },
  editor: lexicalEditor({}),
  collections: [PayloadUsers, News, Servers, ForumPosts, ForumReplies, Media],
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    push: true,               // só ativo em desenvolvimento
    prodMigrations: migrations, // aplicadas automaticamente em produção
  }),
  secret: process.env.PAYLOAD_SECRET ?? 'payload-secret-change-me',
  upload: { limits: { fileSize: 5_000_000 } }, // 5 MB
})
```

### Tema do painel

O tema dark personalizado (verde floresta #2d5a3d / preto profundo #0a0a0a) é aplicado via CSS importado no layout do Payload:

```
src/app/(payload)/layout.tsx  →  import '@/styles/payload-theme.css'
```

Não é necessário nenhum ajuste adicional — as variáveis CSS do Payload são sobrescritas globalmente pelo arquivo `payload-theme.css`.

---

## Dicas de Uso

1. **Moderar notícias pendentes:** Vá em News → filtre por `approvalStatus: pending` → aprove ou adicione `rejectionReason` e rejeite
2. **Banir servidor:** Vá em Servers → encontre o servidor → mude `status` para `banned`  
3. **Destacar servidor:** Vá em Servers → marque `isFeatured` → o servidor aparece no topo
4. **Fixar tópico do fórum:** Vá em Forum Posts → marque `isPinned`
5. **Criar backup:** Exporte via Payload CLI ou dump direto do PostgreSQL
