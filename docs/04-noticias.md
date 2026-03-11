# 04 — Notícias e DevBlogs

> O portal tem um sistema completo de publicação de notícias com **fluxo de aprovação** e categorias para organizar o conteúdo da comunidade.

---

## Fluxo de Aprovação

```mermaid
flowchart TD
    A[Usuário logado] -->|Acessa /noticias/submeter| B[Preenche formulário]
    B -->|POST /api/noticias| C{Qual papel?}
    C -->|VERIFIED / MODERATOR / ADMIN| D[approvalStatus: published\nPublicado imediatamente]
    C -->|USER comum| E[approvalStatus: pending\nAguarda moderação]
    E -->|Moderador revisa| F{Decisão}
    F -->|Aprovar| G[POST /api/noticias/:id/approve\nstatus: published]
    F -->|Rejeitar| H[POST /api/noticias/:id/reject\nstatus: rejected + motivo]
    D --> I[Visível em /noticias]
    G --> I
```

---

## Listagem de Notícias (`/noticias`)

```
┌───────────────────────────────────────────────────────────┐
│  📰 Notícias & DevBlogs                                  │
│                                                           │
│  Filtrar:  [ Todos ▼ ]  [ DevBlog ] [ Patch Notes ]      │
│            [ Comunidade ] [ Guias ]                       │
│                                                           │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  [Imagem de capa]                                   │  │
│  │  🏷️ DevBlog                                         │  │
│  │  Atualização de Março — O que vem por aí           │  │
│  │  por StaffMember · 10 de março de 2026              │  │
│  │  Lorem ipsum resumo do artigo...                    │  │
│  │  [ Ler mais → ]                                     │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                           │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  [Imagem de capa]                                   │  │
│  │  🏷️ Patch Notes                                     │  │
│  │  Patch 0.19.x — Notas completas traduzidas          │  │
│  └─────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/04-noticias-lista.png` — página `/noticias` com cards de artigos.*

---

## Submeter Artigo (`/noticias/submeter`)

> Requer login com Discord.

```
┌──────────────────────────────────────────────────────────┐
│  Submeter Notícia / Artigo                               │
│                                                          │
│  Título *                                                │
│  [_________________________________________________]     │
│                                                          │
│  Slug (URL amigável) *                                   │
│  [atualizacao-marco-2026_____________________________]   │
│                                                          │
│  Categoria *                                             │
│  [ DevBlog ▼ ]                                           │
│                                                          │
│  Resumo * (máximo 200 caracteres)                        │
│  [_________________________________________________]     │
│  [_________________________________________________]     │
│                                                          │
│  Conteúdo *  (Editor Lexical — suporte a markdown)       │
│  ┌────────────────────────────────────────────────┐      │
│  │ B  I  U  [H1] [H2] [•] [1.] ["] [🔗] [img]   │      │
│  │                                                │      │
│  │  Escreva o artigo aqui...                      │      │
│  └────────────────────────────────────────────────┘      │
│                                                          │
│  [ Submeter Artigo ]                                     │
└──────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/04-submeter-noticia.png` — formulário de submissão preenchido.*

### Dicas para o Slug

- Use apenas letras minúsculas, números e hífens
- Sem espaços, sem acentos
- Deve ser único — o sistema valida automaticamente
- Exemplo: `patch-notes-0-19-3` → URL: `/noticias/patch-notes-0-19-3`

---

## Categorias de Notícias

| Valor | Rótulo | Uso |
|-------|--------|-----|
| `devblog` | DevBlog | Postagens originais dos devs (traduzidas) |
| `patch-notes` | Patch Notes | Notas de atualização do jogo |
| `community` | Comunidade | Eventos, torneios, notícias da comunidade LATAM |
| `portal-notice` | Aviso do Portal | Comunicados da Staff do portal |
| `guide` | Guia | Guias de jogo escritos pela comunidade |

---

## Artigo Individual (`/noticias/[slug]`)

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  [Imagem de capa do artigo]                             │
│                                                          │
│  🏷️ DevBlog                    📅 10 de março de 2026   │
│                                                          │
│  Atualização de Março — O que vem por aí               │
│                                                          │
│  por [Avatar] StaffMember                               │
│                                                          │
│  ─────────────────────────────────────────────────────  │
│                                                          │
│  [Conteúdo rico do artigo com imagens, títulos,        │
│   listas e outros elementos formatados]                 │
│                                                          │
│  Tags: #evrima #update #latam                           │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/04-artigo-detalhe.png` — página de artigo com conteúdo rico.*

---

## Moderação de Notícias

> Requer papel `MODERATOR` ou `ADMIN`.

Os moderadores têm acesso via Payload Admin (`/admin`) para visualizar artigos pendentes e aprovados.

### Aprovar Artigo

```http
POST /api/noticias/{id}/approve
Authorization: [sessão de moderador]
```

Resposta:
```json
{ "id": "abc123", "status": "published" }
```

### Rejeitar Artigo

```http
POST /api/noticias/{id}/reject
Content-Type: application/json

{ "rejectionReason": "Conteúdo não relacionado ao jogo" }
```

Resposta:
```json
{ "id": "abc123", "status": "rejected" }
```

> 📸 *Screenshot sugerido: `assets/04-admin-noticias-pendentes.png` — lista de notícias pendentes no Payload Admin.*

---

## Quem Pode Fazer o Quê

| Ação | USER | VERIFIED | MODERATOR | ADMIN |
|------|:----:|:--------:|:---------:|:-----:|
| Ler notícias publicadas | ✅ | ✅ | ✅ | ✅ |
| Submeter artigo (como pendente) | ✅ | — | — | — |
| Submeter e publicar diretamente | — | ✅ | ✅ | ✅ |
| Aprovar / Rejeitar | — | — | ✅ | ✅ |
| Editar qualquer artigo | — | — | ✅ | ✅ |
| Excluir artigo | — | — | — | ✅ |

---

## API de Notícias (Referência)

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| `POST` | `/api/noticias` | Login | Submete artigo |
| `POST` | `/api/noticias/{id}/approve` | MODERATOR+ | Aprova artigo pendente |
| `POST` | `/api/noticias/{id}/reject` | MODERATOR+ | Rejeita com motivo opcional |
