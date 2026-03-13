# 📚 Documentação — Portal The Isle LATAM

Bem-vindo à documentação técnica e de uso do **Portal The Isle LATAM**.  
Cada guia abaixo cobre uma funcionalidade específica com instruções passo a passo e diagramas.

> 💡 **Screenshots** — As imagens de referência ficam na pasta [`docs/assets/`](./assets/). Adicione capturas de tela do ambiente real conforme o portal for sendo usado.

---

## Índice

| # | Guia | O que cobre |
|---|------|-------------|
| 01 | [Início Rápido](./01-inicio-rapido.md) | Clonar, instalar, configurar `.env` e rodar localmente |
| 02 | [Autenticação Discord](./02-autenticacao-discord.md) | Criar app Discord, configurar OAuth, papéis de usuário |
| 03 | [Servidores](./03-servidores.md) | Listar, cadastrar, gerenciar e monitorar servidores |
| 04 | [Notícias / DevBlogs](./04-noticias.md) | Submeter, aprovar, rejeitar e publicar artigos |
| 05 | [Fórum](./05-forum.md) | Criar tópicos, moderar, fixar e bloquear posts |
| 06 | [Painel Admin (CMS)](./06-painel-admin.md) | Interface Payload CMS, coleções, mídia e upload |
| 07 | [Papéis e Permissões](./07-roles-permissoes.md) | Tabela completa de papéis vs. ações permitidas |
| 08 | [Deploy com Coolify](./08-deploy-coolify.md) | Docker Compose com PostgreSQL, Redis e MinIO internos |
| 09 | [Variáveis de Ambiente](./09-variaveis-ambiente.md) | Referência completa de todas as variáveis `.env` |

---

## Arquitetura Resumida

```
┌─────────────────────────────────────────────────────┐
│                  Usuário / Browser                  │
└────────────────────────┬────────────────────────────┘
                         │ HTTPS
          ┌──────────────▼──────────────┐
          │  Next.js 15 — porta 3000    │
          │  ├── (frontend) — páginas   │
          │  ├── (payload) — /admin     │
          │  └── /api — REST endpoints  │
          └──────┬───────────┬──────────┘
                 │           │
    ┌────────────▼──┐  ┌─────▼──────────┐
    │  PostgreSQL   │  │     Redis       │
    │  (Prisma +    │  │  (cache status  │
    │   Payload)    │  │   servidores)   │
    └───────────────┘  └────────────────┘
                 │
    ┌────────────▼──────────────┐
    │   MinIO / S3              │
    │  (imagens, uploads CMS)   │
    └───────────────────────────┘
```

---

## Fluxo de Papéis

```mermaid
graph LR
    A[Visitante] -->|Faz login com Discord| B[USER]
    B -->|Promovido pela Staff| C[VERIFIED]
    C -->|Promovido pela Staff| D[MODERATOR]
    D -->|Promovido pelo ADMIN| E[ADMIN]
```

---

## Links Rápidos

- **Portal local**: http://localhost:3000  
- **Admin CMS local**: http://localhost:3000/admin  
- **Discord Developers**: https://discord.com/developers/applications  
- **Coolify Docs**: https://coolify.io/docs  
