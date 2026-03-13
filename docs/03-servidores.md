# 03 — Servidores de The Isle: Evrima

> Esta seção cobre a **listagem pública**, o **cadastro de servidores** e o **painel do dono** para gerenciar os próprios servidores.

---

## Visão Geral da Funcionalidade

```mermaid
flowchart TD
    A[Visitante] -->|Acessa /servidores| B[Lista de Servidores]
    B -->|Filtra por região| C{BR / AR / CL / MX / LATAM}
    C --> D[Card do Servidor]
    D -->|Clica| E[Detalhe do Servidor]
    E -->|GET /api/servidores/:id/status| F{Redis Cache?}
    F -->|HIT 60s| G[Status em cache]
    F -->|MISS| H{gamemonitoringId?}
    H -->|Sim| I[gamemonitoring.net API]
    H -->|Não| J[gamedig query]
    I --> G
    J --> G

    U[Usuário logado] -->|Acessa /cadastrar-servidor| I[Formulário de Cadastro]
    I -->|POST /api/servidores| J{Servidor online?}
    J -->|Sim| K[status: active]
    J -->|Não| L[status: pending]

    U2[Dono do Servidor] -->|Acessa /meus-servidores| M[Painel do Dono]
    M --> N[Ver / Editar / Excluir]
```

---

## Listagem de Servidores (`/servidores`)

A página principal exibe todos os servidores com status `active` ou `pending`, ordenados com servidores **destacados (isFeatured)** no topo.

### Interface

```
┌─────────────────────────────────────────────────────────────┐
│  🦖 Servidores de The Isle: Evrima                         │
│                                                             │
│  Filtrar por região:                                        │
│  [ Todos ] [ 🇧🇷 BR ] [ 🇦🇷 AR ] [ 🇨🇱 CL ] [ 🇲🇽 MX ] [ 🌎 LATAM ] │
│                                                             │
│  ┌────────────────────────┐  ┌────────────────────────┐    │
│  │ ⭐ Servidor Destaque    │  │   Servidor Normal       │    │
│  │ 🟢 Online              │  │ 🔴 Offline              │    │
│  │ Players: 45/100        │  │ Players: 0/80           │    │
│  │ Mapa: V3               │  │ Mapa: —                 │    │
│  │ Região: 🇧🇷 BR          │  │ Região: 🇦🇷 AR           │    │
│  │ Ping: 32ms             │  │ Ping: —                 │    │
│  └────────────────────────┘  └────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/03-servidores-lista.png` — página `/servidores` com cards e filtro de região.*

### Status em Tempo Real

O status de cada servidor é consultado via:

```
GET /api/servidores/{id}/status
```

**Fluxo de cache:**
1. Verifica Redis com chave `server:status:{id}` (TTL: 60 segundos)
2. Se cache válido → retorna imediatamente (campo `cached: true`)
3. Se expirado → consulta servidor via **gamemonitoring.net** (quando `gamemonitoringId` está definido) ou **gamedig**, atualiza PostgreSQL e Redis

**Resposta:**
```json
{
  "online": true,
  "players": 45,
  "maxPlayers": 100,
  "ping": 32,
  "map": "V3",
  "cached": false
}
```

---

## Cadastrar Servidor (`/cadastrar-servidor`)

> Requer login com Discord.

### Formulário de Cadastro

```
┌──────────────────────────────────────────────────────┐
│  Cadastrar Servidor                                  │
│                                                      │
│  Nome do Servidor *                                  │
│  [_____________________________________________]     │
│                                                      │
│  IP do Servidor *        Porta *                     │
│  [___________________]   [7777___]                   │
│                                                      │
│  Região *                                            │
│  [ 🇧🇷 Brasil ▼ ]                                    │
│                                                      │
│  Máximo de Jogadores                                 │
│  [100_]                                              │
│                                                      │
│  Descrição                                           │
│  [_____________________________________________]     │
│  [_____________________________________________]     │
│                                                      │
│  Regras do Servidor                                  │
│  [_____________________________________________]     │
│                                                      │
│  Link do Discord (convite)                           │
│  [https://discord.gg/___________________________]    │
│                                                      │
│  Site / Fórum                                        │
│  [https://______________________________________]    │
│                                                      │
│  [ Cadastrar Servidor ]                              │
└──────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/03-cadastrar-servidor.png` — formulário preenchido de cadastro.*

### Campos Obrigatórios

| Campo | Validação |
|-------|-----------|
| `name` | Texto, não vazio |
| `ip` | IP ou hostname do servidor |
| `port` | Número entre 1 e 65535 (padrão: 7777) |
| `region` | Um de: `BR`, `AR`, `CL`, `MX`, `LATAM` |

### Campo Opcional — gamemonitoring.net

| Campo | Validação |
|-------|-----------|
| `gamemonitoringId` | ID numérico do servidor em [gamemonitoring.net](https://gamemonitoring.net) |

Quando informado, o sistema usa a API `https://api.gamemonitoring.net/servers/{id}` como **fonte primária de status** (jogadores online, mapa, versão) em vez do gamedig. Útil para servidores que já estejam cadastrados no gamemonitoring.net.

### O que acontece após o cadastro

```mermaid
flowchart LR
    A[Formulário enviado] --> B[Valida campos]
    B --> C{gamemonitoringId?}
    C -->|Sim| D[gamemonitoring.net API]
    C -->|Não| E[Consulta via gamedig]
    D --> F{Online?}
    E --> F
    F -->|Sim| G[status: active\nCache criado]
    F -->|Não| H[status: pending\nAguarda verificação]
    G --> I[Redireciona para /meus-servidores]
    H --> I
```

---

## Painel do Dono (`/meus-servidores`)

> Requer login com Discord. Exibe apenas os servidores do usuário logado.

```
┌───────────────────────────────────────────────────────────┐
│  Meus Servidores                                         │
│                                                           │
│  ┌───────────────────────────────────────────────────┐   │
│  │  Servidor Dino LATAM               🟢 active      │   │
│  │  🇧🇷 BR · 192.168.1.100:7777                       │   │
│  │  Jogadores: 45/100 · Mapa: V3                     │   │
│  │                                                   │   │
│  │  [ ✏️ Editar ]  [ 🗑️ Excluir ]                    │   │
│  └───────────────────────────────────────────────────┘   │
│                                                           │
│  ┌───────────────────────────────────────────────────┐   │
│  │  Servidor Teste                    ⏳ pending     │   │
│  │  🇦🇷 AR · 10.0.0.1:7777                           │   │
│  │                                                   │   │
│  │  [ ✏️ Editar ]  [ 🗑️ Excluir ]                    │   │
│  └───────────────────────────────────────────────────┘   │
│                                                           │
│  [ + Cadastrar Novo Servidor ]                            │
└───────────────────────────────────────────────────────────┘
```

> 📸 *Screenshot sugerido: `assets/03-meus-servidores.png` — painel do dono com lista de servidores.*

---

## Status dos Servidores

| Status | Descrição | Visível na lista pública? |
|--------|-----------|--------------------------|
| `active` | Online e verificado | ✅ Sim |
| `pending` | Cadastrado mas não verificado / offline | ✅ Sim (aparece sem status online) |
| `offline` | Verificado como offline pela última consulta | ✅ Sim |
| `banned` | Removido pela moderação | ❌ Não |

---

## Regiões Disponíveis

| Código | País/Região |
|--------|-------------|
| `BR` | 🇧🇷 Brasil |
| `AR` | 🇦🇷 Argentina |
| `CL` | 🇨🇱 Chile |
| `MX` | 🇲🇽 México |
| `LATAM` | 🌎 América Latina (geral) |

---

## API de Servidores (Referência)

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| `GET` | `/api/servidores` | — | Lista servidores ativos/pendentes |
| `POST` | `/api/servidores` | Login | Cadastra novo servidor |
| `GET` | `/api/servidores/{id}/status` | — | Status em tempo real (com cache) |
