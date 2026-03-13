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
│  Categoria *                                             │
│  [ Notícia da Comunidade ▼ ]                             │
│                                                          │
│  Título *                                                │
│  [_________________________________________________]     │
│                                                          │
│  Resumo * (máximo 200 caracteres)                        │
│  [_________________________________________________]     │
│  [_________________________________________________]     │
│                                                          │
│  Conteúdo *  (Editor Visual Lexical — WYSIWYG)           │
│  ┌────────────────────────────────────────────────┐      │
│  │ ¶  H1  H2  H3  "  │  B  I  U  S  </>  │  •  1.│      │
│  │                                                │      │
│  │  Escreva o artigo aqui...                      │      │
│  └────────────────────────────────────────────────┘      │
│                                                          │
│  [ Enviar para Revisão ]  ou  [ Publicar Notícia ]       │
└──────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/04-submeter-noticia.png` — formulário de submissão preenchido.*

### Barra de ferramentas do editor

| Botão | Função |
|-------|--------|
| `¶` | Parágrafo (bloco padrão) |
| `H1` / `H2` / `H3` | Títulos de nível 1, 2 e 3 |
| `"` | Citação em bloco |
| `B` / `I` / `U` | Negrito / Itálico / Sublinhado |
| `S` | Tachado |
| `</>` | Código inline |
| `•` | Lista com marcadores |
| `1.` | Lista numerada |

### Slug (URL amigável)

O slug é **gerado automaticamente** a partir do título ao enviar o formulário. Não é necessário preencher manualmente. A URL final do artigo seguirá o padrão `/noticias/{slug}`.

Exemplo: título `Patch Notes 0.19.3` → slug `patch-notes-0-19-3-{hash}` → URL `/noticias/patch-notes-0-19-3-{hash}`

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
