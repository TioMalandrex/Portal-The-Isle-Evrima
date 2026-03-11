# 05 — Fórum

> O fórum permite que a comunidade crie tópicos de discussão organizados por categoria. Qualquer usuário logado pode criar tópicos; moderadores gerenciam o conteúdo.

---

## Listagem do Fórum (`/forum`)

```
┌──────────────────────────────────────────────────────────┐
│  💬 Fórum da Comunidade                                  │
│                                                          │
│  Categorias:  [ Todos ] [ 💬 Geral ] [ 📖 Guias ]       │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 📌 [FIXO] Regras do Fórum                         │  │
│  │    por Staff · 📅 01/01/2026 · 👁️ 1250 · 💬 5     │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 💬 Melhor dinossauro para iniciantes?              │  │
│  │    por JogadorX · 📅 10/03/2026 · 👁️ 320 · 💬 12  │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 📖 Guia completo de sobrevivência — Patch 0.19    │  │
│  │    por GuiaWriter · 📅 09/03/2026 · 👁️ 780 · 💬 3  │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  [ + Criar Novo Tópico ]                                 │
└──────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/05-forum-lista.png` — listagem do fórum com tópicos fixos e recentes.*

---

## Criar Novo Tópico (`/forum/novo`)

> Requer login com Discord.

```
┌──────────────────────────────────────────────────────────┐
│  Criar Novo Tópico                                       │
│                                                          │
│  Título *                                                │
│  [_________________________________________________]     │
│                                                          │
│  Slug (URL amigável) *                                   │
│  [guia-sobrevivencia-iniciantes_____________________]    │
│                                                          │
│  Categoria *                                             │
│  [ 💬 Geral ▼ ]                                          │
│                                                          │
│  Conteúdo * (Editor Lexical)                             │
│  ┌────────────────────────────────────────────────┐      │
│  │ B  I  U  [H1] [H2] [•] [1.] ["] [🔗] [img]   │      │
│  │                                                │      │
│  │  Escreva o tópico aqui...                      │      │
│  └────────────────────────────────────────────────┘      │
│                                                          │
│  [ Publicar Tópico ]                                     │
└──────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/05-forum-novo-topico.png` — formulário de criação de tópico.*

---

## Tópico Individual (`/forum/[slug]`)

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  📖 Guia completo de sobrevivência — Patch 0.19          │
│                                                          │
│  por [Avatar] GuiaWriter · 📅 09/03/2026                 │
│  Categoria: 📖 Guias · 👁️ 780 visualizações             │
│                                                          │
│  ─────────────────────────────────────────────────────  │
│                                                          │
│  [Conteúdo do tópico com formatação rica]               │
│                                                          │
│  ─────────────────────────────────────────────────────  │
│                                                          │
│  💬 12 Respostas                                         │
│                                                          │
│  [Avatar] Usuário1 · há 2 horas                         │
│  Muito bom guia! Ajudou bastante.                        │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/05-forum-topico.png` — página de tópico com respostas.*

---

## Categorias do Fórum

| Valor | Rótulo | Uso sugerido |
|-------|--------|-------------|
| `geral` | 💬 Geral | Discussões livres, perguntas, off-topic |
| `guias` | 📖 Guias | Guias de jogo, dicas, tutoriais |

---

## Moderação do Fórum

> Requer papel `MODERATOR` ou `ADMIN`. Feita via Payload Admin (`/admin → Forum Posts`).

### Fixar Tópico

Tópicos fixados aparecem no topo da listagem com ícone 📌.

1. Acesse `/admin`
2. Menu lateral → **Forum Posts**
3. Clique no tópico desejado
4. Marque o campo **isPinned** como `true`
5. Salve

### Bloquear Tópico

Tópicos bloqueados não aceitam novas respostas.

1. Acesse `/admin`
2. Menu lateral → **Forum Posts**
3. Clique no tópico desejado
4. Marque o campo **isLocked** como `true`
5. Salve

> 📸 *Screenshot sugerido: `assets/05-admin-forum-posts.png` — lista de forum posts no Payload Admin com campos isPinned/isLocked.*

---

## Quem Pode Fazer o Quê

| Ação | Visitante | USER | MODERATOR | ADMIN |
|------|:---------:|:----:|:---------:|:-----:|
| Ler tópicos | ✅ | ✅ | ✅ | ✅ |
| Criar tópico | — | ✅ | ✅ | ✅ |
| Fixar tópico | — | — | ✅ | ✅ |
| Bloquear tópico | — | — | ✅ | ✅ |
| Editar tópico alheio | — | — | ✅ | ✅ |
| Excluir tópico | — | — | ✅ | ✅ |

---

## API do Fórum (Referência)

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| `POST` | `/api/forum` | Login | Cria novo tópico |

### Body da requisição

```json
{
  "title": "Melhor dino para iniciantes?",
  "slug": "melhor-dino-iniciantes",
  "category": "geral",
  "content": "..."
}
```

### Resposta de sucesso

```json
{
  "id": "xyz789",
  "title": "Melhor dino para iniciantes?",
  "slug": "melhor-dino-iniciantes",
  "category": "geral",
  "authorName": "JogadorX",
  "viewCount": 0,
  "replyCount": 0
}
```
