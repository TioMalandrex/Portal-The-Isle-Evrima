/**
 * Static seed data for the `wiki-articles` collection — Evrimapedia.
 *
 * All biological data is sourced from established paleontological literature.
 * All in-game data refers to confirmed mechanics present in
 * The Isle: Evrima ONLY — no information from The Isle Legacy.
 *
 * Confirmed playable roster in The Isle: Evrima as of 16/03/2026 (patch 0.19):
 *   Beipiaosaurus, Carcharodontosaurus, Carnotaurus, Ceratosaurus,
 *   Diabloceratops, Herrerasaurus, Stegosaurus, Tenontosaurus,
 *   Triceratops, Troodon, Tyrannosaurus rex.
 *
 * NOTE: Roster corrected 16/03/2026 — removed Legacy-only species.
 * Prime system = Dieta Perfeita (3 nutrients), not tied to growth stage.
 *
 * Reference patch: 0.19.0.0  |  Data date: 16/03/2026
 */

// ─── Lexical JSON helpers ─────────────────────────────────────────────────────

type TextNode = { type: 'text'; text: string; version: 1; format?: number }
type ParagraphNode = {
  type: 'paragraph'; version: 1; direction: 'ltr'; format: ''; indent: 0
  children: TextNode[]
}
type HeadingNode = {
  type: 'heading'; tag: 'h2' | 'h3'; version: 1; direction: 'ltr'; format: ''; indent: 0
  children: TextNode[]
}
type ListItemNode = {
  type: 'listitem'; version: 1; value: number; direction: 'ltr'; format: ''; indent: 0
  children: TextNode[]
}
type ListNode = {
  type: 'list'; listType: 'bullet'; version: 1; direction: 'ltr'
  format: ''; indent: 0; start: 1; tag: 'ul'
  children: ListItemNode[]
}
type LexicalChild = ParagraphNode | HeadingNode | ListNode

function t(text: string): TextNode {
  return { type: 'text', text, version: 1 }
}
function p(text: string): ParagraphNode {
  return { type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, children: [t(text)] }
}
function h2(text: string): HeadingNode {
  return { type: 'heading', tag: 'h2', version: 1, direction: 'ltr', format: '', indent: 0, children: [t(text)] }
}
function h3(text: string): HeadingNode {
  return { type: 'heading', tag: 'h3', version: 1, direction: 'ltr', format: '', indent: 0, children: [t(text)] }
}
function ul(...items: string[]): ListNode {
  return {
    type: 'list', listType: 'bullet', version: 1,
    direction: 'ltr', format: '', indent: 0, start: 1, tag: 'ul',
    children: items.map((text, i) => ({
      type: 'listitem' as const, version: 1 as const, value: i + 1,
      direction: 'ltr' as const, format: '' as const, indent: 0 as const,
      children: [t(text)],
    })),
  }
}
function lexical(...nodes: LexicalChild[]) {
  return {
    root: {
      type: 'root', version: 1, direction: 'ltr', format: '', indent: 0,
      children: nodes,
    },
  }
}

// ─── Seed item type ───────────────────────────────────────────────────────────

export type WikiSeedItem = {
  title: string
  slug: string
  category: 'dinosaur' | 'plant' | 'mechanic' | 'location' | 'guide'
  summary: string
  content: ReturnType<typeof lexical>
  status: 'published'
  patchVersion: string
  authorId: string
  authorName: string
  tags: { tag: string }[]
  dietType?: 'S1' | 'S2' | 'S3' | 'C1' | 'C2' | 'C3' | 'OMN' | 'PISC'
  weight?: number
}

// ─── Shared constants ─────────────────────────────────────────────────────────

const PATCH       = '0.19.0.0'
const DATA_DATE   = '16/03/2026'
const AUTHOR_ID   = 'system'
const AUTHOR_NAME = 'Evrimapedia Staff'

// ─── Reusable Prime note ──────────────────────────────────────────────────────

const PRIME_NOTE =
  'Valores exatos de stats variam conforme o patch atual. '
  + 'Consulte os patch notes oficiais do jogo para os números mais recentes.'

// ─── Wiki seed articles ───────────────────────────────────────────────────────

export const WIKI_SEED: WikiSeedItem[] = [

  // ══════════════════════════════════════════════════════════════════
  // MECÂNICAS
  // ══════════════════════════════════════════════════════════════════

  // ── Sistema de Dieta ─────────────────────────────────────────────
  {
    title: 'Sistema de Dieta e Cadeia Alimentar',
    slug: 'sistema-dieta-cadeia-alimentar',
    category: 'mechanic',
    summary:
      'Explicação completa do sistema de dieta em The Isle Evrima: como funcionam os tiers de dieta '
      + '(C1–C3, S2–S3, OMN), os três nutrientes do sistema Prime e o papel de cada animal no ecossistema.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    tags: [
      { tag: 'mecânica' },
      { tag: 'dieta' },
      { tag: 'cadeia alimentar' },
      { tag: 'iniciante' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'The Isle: Evrima utiliza um sistema de dieta que define as relações predador–presa entre todos os '
        + 'dinossauros jogáveis. Cada espécie possui um "tipo de dieta" que determina o que ela pode comer '
        + 'e quem pode comê-la. O sistema também recompensa o jogador que mantém uma dieta variada '
        + 'através do sistema Prime (Dieta Perfeita).',
      ),
      h2('Tipos de Dieta'),
      h3('Herbívoros'),
      ul(
        'S2 — Herbívoros médios (ex.: Diabloceratops, Tenontosaurus, Beipiaosaurus). Pastam vegetação variada de campos e florestas.',
        'S3 — Herbívoros grandes (ex.: Triceratops, Stegosaurus). Precisam de grande quantidade de biomassa vegetal diária; são as principais presas de carnívoros C3.',
      ),
      h3('Carnívoros'),
      ul(
        'C1 — Carnívoros pequenos (ex.: Herrerasaurus, Troodon). Caçam principalmente animais S1 e S2 de pequeno porte.',
        'C2 — Carnívoros médios (ex.: Carnotaurus, Ceratosaurus). Podem abater herbívoros S2 com eficiência e atacar S3 em grupo.',
        'C3 — Carnívoros apex (ex.: Tyrannosaurus rex, Carcharodontosaurus). Capazes de abater qualquer presa do ecossistema, incluindo S3.',
      ),
      h3('Dietas Especiais'),
      ul(
        'OMN — Onívoros (ex.: Beipiaosaurus). Podem consumir tanto vegetação quanto insetos e pequenos animais, obtendo nutrientes de múltiplas fontes.',
      ),
      h2('Sistema de Três Nutrientes (Prime)'),
      p(
        'A partir do patch ' + PATCH + ', o jogo introduziu o sistema de três nutrientes. '
        + 'Cada espécie possui três slots de nutrientes representados pelos ícones '
        + 'Hexágono, Triângulo e Círculo, visíveis na aba Status da interface.',
      ),
      ul(
        'Hexágono — nutriente obtido de fontes primárias da espécie (ex.: presa S2 para C2)',
        'Triângulo — nutriente de fontes secundárias (ex.: órgãos internos de presas diferentes)',
        'Círculo — nutriente de fontes terciárias (ex.: presa de tier diferente ou planta de bioma distinto)',
        'Quando os três slots estão preenchidos simultaneamente, a espécie entra no estado "Dieta Perfeita" (Prime)',
        'Os nutrientes decaem ao longo do tempo e precisam ser reabastecidos regularmente',
      ),
      h2('Mecânicas de Sobrevivência'),
      p(
        'Independentemente da dieta, todos os animais precisam gerenciar fome, sede e sangramento. '
        + 'Ataques causam sangramento progressivo — procurar água e descansar é essencial para recuperação. '
        + 'Comer demais quando a barra de fome já está cheia causa o status "Dor de Barriga" (Stomach Ache), '
        + 'que reduz a mobilidade temporariamente e suspende parcialmente os bônus Prime.',
      ),
      h2('Cadeia Alimentar no Servidor'),
      p(
        'O equilíbrio do ecossistema depende da diversidade de espécies ativas. '
        + 'Carnívoros apex (C3) controlam a população de herbívoros grandes (S3), '
        + 'enquanto carnívoros C1 e C2 regulam os herbívoros menores. '
        + 'Onívoros ocupam um nicho flexível, competindo por recursos com ambos os grupos.',
      ),
    ),
  },

  // ── Sistema Prime e Dieta Perfeita ────────────────────────────────
  {
    title: 'Sistema Prime e Dieta Perfeita',
    slug: 'sistema-prime-dieta-perfeita',
    category: 'mechanic',
    summary:
      'O sistema Prime de The Isle Evrima recompensa jogadores que mantêm uma dieta variada e equilibrada. '
      + 'Com os três nutrientes (Hexágono, Triângulo, Círculo) preenchidos, a espécie entra no estado '
      + '"Dieta Perfeita", recebendo bônus significativos de stamina, saúde e resistência.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    tags: [
      { tag: 'mecânica' },
      { tag: 'prime' },
      { tag: 'dieta perfeita' },
      { tag: 'nutrientes' },
      { tag: 'stats' },
    ],
    content: lexical(
      h2('O que é o Sistema Prime?'),
      p(
        'O Sistema Prime é o mecanismo de recompensa dietética de The Isle: Evrima. '
        + 'Ao contrário de sistemas de crescimento anteriores, o Prime não está vinculado a um estágio de '
        + 'vida específico — qualquer dinossauro adulto pode atingir a "Dieta Perfeita" desde que mantenha '
        + 'os três nutrientes simultaneamente preenchidos.',
      ),
      h2('Os Três Nutrientes'),
      p(
        'Na aba Status da interface do jogo, três ícones geométricos indicam o estado nutricional atual:',
      ),
      ul(
        'Hexágono — nutriente primário da espécie; obtido da fonte alimentar mais comum',
        'Triângulo — nutriente secundário; requer variedade na fonte (tipo de presa ou órgão diferente)',
        'Círculo — nutriente terciário; exige esforço maior, como caçar em bioma diferente ou consumir alimento de tier distinto',
        'Cada ícone exibe uma barra de preenchimento que decai ao longo do tempo',
        'Quando todos os três estão completamente preenchidos, o status "Dieta Perfeita" é ativado',
      ),
      h2('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — recuperação de estamina muito mais rápida, essencial para combates prolongados',
        '+15% Health Regen — regeneração passiva de saúde acelerada após lutas',
        '+20% Fracture Resist — menor probabilidade de sofrer fraturas ósseas em combate',
        'Bônus de Olfato — detecta rastros de comida, água e outros animais a distâncias maiores',
        'Crescimento 1,4× mais rápido — filhotes e juvenis crescem significativamente mais depressa em estado Prime',
        PRIME_NOTE,
      ),
      h2('Como Manter a Dieta Perfeita'),
      h3('Estratégia para Carnívoros'),
      ul(
        'Diversifique as presas: não caça sempre a mesma espécie — alterne entre tipos disponíveis',
        'Consuma órgãos internos (fígado, vísceras) para obter o nutriente Triângulo com mais eficiência',
        'Explore diferentes zonas do mapa para encontrar presas de biomas distintos e obter o nutriente Círculo',
        'Mantenha um ciclo de caça regular — os nutrientes decaem em tempo real mesmo sem comer',
      ),
      h3('Estratégia para Herbívoros'),
      ul(
        'Migre entre biomas: pastagem aberta, floresta densa e margem de rios fornecem plantas com nutrientes diferentes',
        'Não fique restrito a um único bioma — a variedade geográfica é fundamental para preencher os três slots',
        'Plantas de subbiomas específicos (pântanos, savanas, zonas costeiras) tendem a fornecer o nutriente Círculo',
        'Mantenha movimento constante para acessar fontes alimentares variadas',
      ),
      h3('Estratégia para Onívoros'),
      ul(
        'Onívoros têm acesso a fontes de todas as categorias — aproveite essa flexibilidade',
        'Misture plantas e pequenos animais/insetos para preencher os três nutrientes com mais facilidade',
        'Beipiaosaurus pode usar habilidades aquáticas para acessar fontes alimentares únicas em áreas de água',
      ),
      h2('Aviso: Dor de Barriga (Stomach Ache)'),
      p(
        'Comer excessivamente quando a barra de fome já está próxima do máximo causa o status "Dor de Barriga". '
        + 'Este status reduz a velocidade de movimento e suspende parcialmente os bônus Prime '
        + 'até que a digestão seja concluída. Evite comer de forma compulsiva — '
        + 'prefira refeições regulares e moderadas para manter o Prime ativo com consistência.',
      ),
      h2('Prime e Crescimento'),
      p(
        'Dinossauros em estado Prime crescem 1,4 vezes mais rápido do que fora do estado Prime. '
        + 'Isso significa que filhotes bem alimentados com dieta variada chegam ao estágio adulto '
        + 'consideravelmente mais rápido. A manutenção do Prime é, portanto, prioridade máxima '
        + 'durante as fases iniciais de crescimento.',
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // CARNÍVOROS C3 (Apex)
  // ══════════════════════════════════════════════════════════════════

  // ── Tyrannosaurus rex ─────────────────────────────────────────────
  {
    title: 'Tyrannosaurus rex',
    slug: 'tyrannosaurus-rex',
    category: 'dinosaur',
    summary:
      'O Tyrannosaurus rex é o maior predador apex C3 de The Isle Evrima, '
      + 'com a mordida mais poderosa do jogo, altíssimo HP e olfato aguçado. '
      + 'Sua habilidade especial Bone Break pode quebrar ossos de qualquer presa.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C3',
    weight: 8000,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C3' },
      { tag: 'apex' },
      { tag: 'tiranossaurídeo' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Tyrannosaurus rex é um tiranossaurídeo do Cretáceo Superior, '
        + 'amplamente considerado o maior predador terrestre bípede já descoberto. '
        + 'Em The Isle Evrima é o carnívoro C3 de maior porte — o apex incontestável do servidor, '
        + 'com dano base de 1200 e 8.000 kg de massa corporal.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~68–66 Ma atrás)',
        'Origem: América do Norte (Formação Hell Creek e equivalentes)',
        'Comprimento estimado: 12–13 m',
        'Peso estimado: 8.000–14.000 kg',
        'Mordida: a mais poderosa de qualquer animal terrestre conhecido (~57.000 N)',
        'Braços reduzidos mas funcionais; possivelmente coberto parcialmente por penas proto-filamentosas',
        'Olfato e visão binocular altamente desenvolvidos para caça ativa e rastreamento de carniça',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Bone Break (Crush) — mordida que esmaga ossos da presa',
        'Causa fratura óssea que reduz drasticamente a velocidade de movimento da vítima',
        'Aplicado após sequência de mordidas acumuladas; difícil de resistir sem Prime ativo',
        'Presas com +20% Fracture Resist (Prime) têm menor chance de sofrer o efeito',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Como filhote, mantenha-se escondido e próximo a adultos da espécie',
        'Adulto: embosque presas a partir de cobertura vegetal densa usando o olfato aprimorado',
        'Utilize o olfato para rastrear presas feridas, isoladas ou carniças distantes',
        'Evite confrontos diretos com grupos numerosos de S3 — um Triceratops pode impalar',
        'Velocidade máxima de 33 km/h — não é o C3 mais rápido, mas compensa com HP e dano',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Priorize comer até saciar — o T-Rex tem consumo energético alto pelo seu tamanho',
        'Evite Stegosaurus de costas — o Tail Swing em AOE pode causar dano massivo',
        'Elder T-Rex domina qualquer confronto 1v1 — use isso para controlar território',
        'Carcharodontosaurus é o único rival C3 de tamanho comparável — evite confrontos desnecessários',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: comer Triceratops, Stegosaurus ou outros S3 regularmente',
        'Triângulo: consumir órgãos internos (vísceras) de presas abatidas',
        'Círculo: caçar presas de bioma diferente (floresta vs. campo aberto vs. margem de rio)',
        'Mantenha ciclo de caça variado — alterne entre presas S2 e S3 para manter os três nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para perseguições longas e combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de ter ossos quebrados por Triceratops ou Stegosaurus',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Carcharodontosaurus ───────────────────────────────────────────
  {
    title: 'Carcharodontosaurus',
    slug: 'carcharodontosaurus',
    category: 'dinosaur',
    summary:
      'O Carcharodontosaurus é um carnívoro apex C3 de The Isle Evrima, '
      + 'rival do T-Rex em tamanho e o mais rápido entre os C3. '
      + 'Sua habilidade Deep Wound causa sangramento profundo e devastador.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C3',
    weight: 7500,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'apex' },
      { tag: 'C3' },
      { tag: 'carcharodontosaurídeo' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Carcharodontosaurus saharicus é um dos maiores terópodes já descobertos, '
        + 'vivendo no Cretáceo Superior do norte da África. '
        + 'Em The Isle Evrima é um carnívoro C3 com 7.500 kg, dano base de 850 e velocidade de 36 km/h — '
        + 'o C3 mais veloz do jogo, especializado em causar sangramento profundo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~99–94 Ma atrás)',
        'Origem: Norte da África (Formação Kem Kem — Marrocos e Argélia)',
        'Comprimento estimado: 12–13 m',
        'Peso estimado: 6.000–15.000 kg',
        'Nome significa "lagarto com dentes de tubarão" — dentes serrilhados em forma de folha, altamente eficientes para cortar carne',
        'Contemporâneo do Spinosaurus; ambos habitavam o mesmo ecossistema fluvial',
        'Crânio maior que o do T-Rex, mas mordida menos poderosa em termos de força de esmagamento',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Deep Wound (Sangramento Profundo) — ataque que provoca hemorragia interna na presa',
        'Causa uma pilha de sangramento que drena HP ao longo do tempo de forma mais intensa que o sangramento comum',
        'Especialmente eficaz contra herbívoros grandes (S3) que demoram a encontrar água para se curar',
        'Estratégia de caça: aplique Deep Wound e acompanhe a presa à distância até o enfraquecimento',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Velocidade de 36 km/h é o maior trunfo — superior a todos os outros C3',
        'Ideal para perseguições abertas em campo; menos eficaz em terreno fechado',
        'Prefira presa isolada: aplique sangramento e persiga até o abate seguro',
        'Pode superar o T-Rex em manobra graças à velocidade — use flanqueamento',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Evite confronto direto com Tyrannosaurus rex — o T-Rex causa mais dano por mordida e tem Bone Break',
        'Aproveite a velocidade superior para desengajar de confrontos desfavoráveis',
        'Grupos de Triceratops são perigosos — o Impale pode ser fatal mesmo para C3',
        'Explore regiões abertas onde sua velocidade é vantagem máxima',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar Triceratops ou Stegosaurus (presas S3 principais)',
        'Triângulo: consumir órgãos específicos (vísceras) de presas abatidas em campo aberto',
        'Círculo: caçar em bioma de floresta ou margem de rios, alternando com savana',
        'A velocidade facilita a obtenção do Círculo por permitir explorar múltiplos biomas rapidamente',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para perseguições longas de presas com Deep Wound aplicado',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de sofrer Bone Break em confronto com T-Rex',
        'Bônus de Olfato — rastreia presas sangrando a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // CARNÍVOROS C2 (Médios)
  // ══════════════════════════════════════════════════════════════════

  // ── Carnotaurus ───────────────────────────────────────────────────
  {
    title: 'Carnotaurus',
    slug: 'carnotaurus',
    category: 'dinosaur',
    summary:
      'O Carnotaurus é um carnívoro C2 de The Isle Evrima, '
      + 'o mais veloz do seu tier com 52 km/h. '
      + 'Sua habilidade Charge causa nocaute na presa e é ideal para caça ativa em campo aberto.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C2',
    weight: 2100,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C2' },
      { tag: 'abelissaurídeo' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Carnotaurus (Carnotaurus sastrei) é um abelissaurídeo do Cretáceo Superior da América do Sul. '
        + 'Em The Isle Evrima é classificado como carnívoro C2, com peso de 2.100 kg, dano base de 300 '
        + 'e velocidade excepcional de 52 km/h — o C2 mais rápido do jogo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~71 Ma atrás)',
        'Origem: Argentina (Formação La Colonia)',
        'Comprimento estimado: 7,5–8 m',
        'Peso estimado: 1.350–2.100 kg',
        'Nome significa "touro devorador de carne" — referência aos dois chifres ósseos sobre os olhos',
        'Bípede de alta velocidade; braços extremamente curtos (mais que o T-Rex)',
        'Escamas grandes e cônicas ao longo do corpo, evidenciadas por impressões de pele fossilizadas',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Charge (Nocaute) — corrida de alta velocidade com impacto que atordoa a presa',
        'O nocaute imobiliza brevemente a vítima, permitindo mordidas de seguimento sem resposta',
        'Altamente eficaz contra presas S2 que tentam fugir',
        'Requer espaço aberto para tomar impulso — menos eficaz em floresta densa',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Velocidade é o maior trunfo — corra para flanquear, atacar e escapar',
        'Use o Charge para iniciar combates e atordoar a presa antes das mordidas',
        'Ideal para caçar Tenontosaurus, Diabloceratops e outros S2 em campo aberto',
        'Evite confrontos prolongados com S3 — você pode ser flanqueado ou atropelado',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Teste a reação de herbívoros antes de atacar de frente',
        'Ataque flancos e pernas para causar sangramento progressivo',
        'Forme grupo com outro Carnotaurus para abater presas maiores com mais segurança',
        'Use a velocidade para escapar de carnívoros C3 se necessário',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar Tenontosaurus ou Diabloceratops (presas S2 regulares)',
        'Triângulo: consumir vísceras de presas abatidas, especialmente órgãos internos',
        'Círculo: caçar presas em bioma diferente do habitual (ex.: floresta se normalmente caça em savana)',
        'A velocidade facilita a migração entre biomas para obter o nutriente Círculo',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados e uso repetido do Charge',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos ao colidir durante o Charge',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Ceratosaurus ─────────────────────────────────────────────────
  {
    title: 'Ceratosaurus',
    slug: 'ceratosaurus',
    category: 'dinosaur',
    summary:
      'O Ceratosaurus é um carnívoro C2 de The Isle Evrima com o chifre nasal característico. '
      + 'Sua habilidade Chuff concede um buff de stats temporário ao se alimentar de carniça, '
      + 'tornando-o eficaz como carniceiro oportunista.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C2',
    weight: 2600,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C2' },
      { tag: 'ceratossaurídeo' },
      { tag: 'prime' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Ceratosaurus nasicornis é um ceratossaurídeo do Jurássico Superior da América do Norte. '
        + 'Em The Isle Evrima é um carnívoro C2 com peso de 2.600 kg, dano base de 350 e velocidade de 38 km/h. '
        + 'É o C2 mais pesado do jogo e possui a habilidade única de se beneficiar da carniça.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Superior (~153–148 Ma atrás)',
        'Origem: América do Norte (Formação Morrison); registros também na Europa e África',
        'Comprimento estimado: 5–7 m',
        'Peso estimado: 500–2.600 kg (estimativas variam amplamente)',
        'Chifre nasal distintivo; duas protuberâncias ósseas sobre os olhos',
        'Dentes mais longos e curvados que outros terópodes da época',
        'Osteodermos (escudos ósseos) ao longo do dorso — raro entre os terópodes',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Chuff (Buff por Cadáver) — vocalização ao se alimentar de carniça que ativa um buff temporário',
        'O buff concede bônus de velocidade e dano por um período limitado após alimentação em carniça',
        'Incentiva comportamento de carniceiro oportunista: siga outros predadores e aproveite os restos',
        'O buff expira após alguns minutos ou ao sofrer dano significativo',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Combine caça ativa e carniça — use o Chuff para maximizar períodos de alto desempenho',
        'Rastreie combates de outros predadores e espere para coletar o Chuff na carcaça',
        'Velocidade de 38 km/h permite fuga de C3 e perseguição de S2',
        'Mais resistente que Carnotaurus pelo maior peso — pode absorver mais dano em combate',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Monitore áreas de conflito frequente para encontrar carniça e ativar Chuff',
        'Com Chuff ativo, enfrente presas maiores que o normal com mais segurança',
        'Evite confrontos com C3 mesmo com Chuff — a diferença de massa ainda é grande demais',
        'Use o chifre e maior massa para intimidar C1 que tentem roubar sua carniça',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar presas S2 vivas (Tenontosaurus, Diabloceratops)',
        'Triângulo: consumir carniça de presas mortas por outros predadores (aproveite o Chuff)',
        'Círculo: explorar biomas variados — floresta densa, margem de rios e savana',
        'O Chuff facilita o acesso a carniças variadas, auxiliando na obtenção do Triângulo',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos em combate',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // CARNÍVOROS C1 (Pequenos)
  // ══════════════════════════════════════════════════════════════════

  // ── Herrerasaurus ─────────────────────────────────────────────────
  {
    title: 'Herrerasaurus',
    slug: 'herrerasaurus',
    category: 'dinosaur',
    summary:
      'O Herrerasaurus é um carnívoro C1 de The Isle Evrima, um dos primeiros dinossauros predadores. '
      + 'Sua habilidade Arborícola permite emboscadas de cima para baixo com o Drop Attack, '
      + 'surpreendendo presas desprevenidas.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C1',
    weight: 250,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C1' },
      { tag: 'herrerassaurídeo' },
      { tag: 'prime' },
      { tag: 'triássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Herrerasaurus ischigualastensis é um dos mais antigos dinossauros predadores conhecidos, '
        + 'do Triássico Superior da América do Sul. '
        + 'Em The Isle Evrima é um carnívoro C1 com 250 kg, dano base de 80 e velocidade de 42 km/h. '
        + 'É ágil, escalador e especializado em emboscadas verticais.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Triássico Superior (~231 Ma atrás)',
        'Origem: Argentina (Formação Ischigualasto)',
        'Comprimento estimado: 3–6 m',
        'Peso estimado: 200–300 kg',
        'Um dos primeiros dinossauros carnívoros — ancestral próximo dos grandes terópodes posteriores',
        'Mandíbula com articulação adicional permitia segurar presas que se debatiam',
        'Braços proporcionalmente longos com garras curvas para agarrar',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Arborícola (Drop Attack) — capacidade de escalar rochas e árvores para emboscar de cima',
        'O Drop Attack causa dano aumentado ao cair sobre a presa, com chance de atordoamento',
        'Extremamente eficaz contra presas S1 e S2 que não monitoram ameaças verticais',
        'Requer posicionamento cuidadoso — a janela de oportunidade é breve',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use elevações, rochas e galhos para posicionar emboscadas aéreas',
        'Velocidade de 42 km/h permite perseguição de presas após o Drop Attack',
        'Priorize presas isoladas e distraídas',
        'Em grupo, Herrerasaurus pode derrubar presas S2 com ataques coordenados',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Mantenha-se em terreno elevado para ter vantagem de emboscada e visibilidade',
        'Fuja de C2 e C3 — você não tem HP para absorver ataques de predadores maiores',
        'Grupos de Troodon são rivais C1 que podem roubar presas — defenda seu território',
        'Use arbustos e sombras para esconder o approach antes do Drop Attack',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar pequenos herbívoros S1/S2 de baixo porte regularmente',
        'Triângulo: consumir órgãos internos de presas (especialmente fígado)',
        'Círculo: explorar biomas verticalmente variados — falésia, floresta e margem de rios',
        'O Drop Attack facilita o acesso a presas em biomas de altura (penhascos, copas)',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos ao aterrissar no Drop Attack',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Troodon ───────────────────────────────────────────────────────
  {
    title: 'Troodon',
    slug: 'troodon',
    category: 'dinosaur',
    summary:
      'O Troodon é um carnívoro C1 de The Isle Evrima, considerado o dinossauro com maior '
      + 'proporção cérebro/corpo. Possui Pounce e veneno, além de bônus de manada (Pack) '
      + 'que o torna devastador em grupo.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C1',
    weight: 50,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C1' },
      { tag: 'troodontídeo' },
      { tag: 'pack' },
      { tag: 'veneno' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Troodon formosus é um troodontídeo do Cretáceo Superior da América do Norte. '
        + 'Com apenas 50 kg e dano base de 20, parece insignificante — mas em The Isle Evrima '
        + 'é um predador formidável graças ao Pounce, ao veneno e ao sistema de Pack, '
        + 'que amplifica stats quando em grupo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~77–66 Ma atrás)',
        'Origem: América do Norte (Formação Judith River e equivalentes)',
        'Comprimento estimado: 2–2,4 m',
        'Peso estimado: 40–60 kg',
        'Maior proporção cérebro/corpo de qualquer dinossauro não-aviário conhecido',
        'Olhos grandes com visão noturna — possível caçador crepuscular/noturno',
        'Dente do sickle claw menor que em deinonychossauros, mas garras manuais longas e hábeis',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Pounce — salto de alta velocidade que prende a presa brevemente ao chão',
        'Veneno — ataques acumulam efeito de veneno que drena saúde ao longo do tempo',
        'Pack (Bônus de Manada) — quando em grupo de 3+ Troodons, todos recebem bônus de dano e velocidade',
        'Com Pack ativo, o grupo pode derrubar presas muito maiores como Tenontosaurus S2',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Sempre jogue em grupo — o bônus Pack transforma o Troodon de fraco em perigoso',
        'Velocidade de 45 km/h é uma das maiores do jogo — use para kiting e flanqueamento',
        'Aplique veneno primeiro e aguarde o enfraquecimento da presa antes de atacar de frente',
        'Pounce para imobilizar presas que tentam fugir enquanto o veneno drena HP',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Solo é extremamente vulnerável — nunca se afaste do grupo',
        'Ataques noturnos são mais eficazes devido à visão superior do Troodon',
        'Mantenha-se fora do alcance de C2 e C3 — você morre em poucos ataques',
        'Use o veneno para enfraquecer antes do Pounce final; conserve estamina para fuga',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar insetos e pequenos animais S1 regularmente como suplemento',
        'Triângulo: consumir órgãos e vísceras de presas maiores abatidas em grupo',
        'Círculo: explorar diferentes biomas em bando — floresta, campo e vegetação rasteira',
        'O Pack facilita derrubar presas S2 maiores, dando acesso a nutrientes de presas grandes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos em combate',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // HERBÍVOROS S3 (Grandes)
  // ══════════════════════════════════════════════════════════════════

  // ── Triceratops ───────────────────────────────────────────────────
  {
    title: 'Triceratops',
    slug: 'triceratops',
    category: 'dinosaur',
    summary:
      'O Triceratops é o maior herbívoro apex S3 de The Isle Evrima, com 8.200 kg e 900 de dano base. '
      + 'Sua habilidade Impale causa sangramento alto, tornando-o extremamente perigoso '
      + 'para qualquer predador que tente um confronto direto.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S3',
    weight: 8200,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S3' },
      { tag: 'ceratopsídeo' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Triceratops horridus é um ceratopsídeo do Cretáceo Superior da América do Norte, '
        + 'contemporâneo do Tyrannosaurus rex. '
        + 'Em The Isle Evrima é o herbívoro S3 com maior peso (8.200 kg) e o maior dano base entre os herbívoros (900), '
        + 'tornando-o uma presa extremamente perigosa mesmo para carnívoros apex.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~68–66 Ma atrás)',
        'Origem: América do Norte (Formação Hell Creek)',
        'Comprimento estimado: 8–9 m',
        'Peso estimado: 6.000–12.000 kg',
        'Três chifres faciais: dois supraorbitais (sobre os olhos) longos e um nasal menor',
        'Volante (frill) ósseo na nuca — possivelmente usado para comunicação e termorregulação',
        'Contemporâneo e possível presa do T-Rex — sinais de mordida de T-Rex em fósseis de Triceratops',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Impale (Sangramento Alto) — investida com os chifres que empala e lança a presa',
        'Causa sangramento de alta intensidade que pode ser fatal sem tratamento (água)',
        'Pode ser usado tanto ofensivamente quanto como defesa contra predadores',
        'O dano de Impale é suficiente para matar ou afugentar a maioria dos C2',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use manadas para aumentar a segurança — Triceratops em grupo é praticamente invulnerável',
        'Velocidade de 28 km/h é moderada — prefira terreno aberto onde pode manobrar bem',
        'Posicione-se com os chifres voltados ao predador ao ser ameaçado',
        'Em grupo, forme linha defensiva com chifres para frente — predadores C3 hesitam em atacar',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Nunca vire as costas para um C3 — um mordida no flanco pode ser devastadora',
        'Fique perto de fontes de água para curar sangramento rapidamente',
        'Cuide de filhotes — Troodon e Herrerasaurus podem ser uma ameaça para os menores',
        'Stegosaurus S3 pode ser aliado natural — formem grupos mistos para maior defesa',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar gramíneas e plantas de campo aberto regularmente',
        'Triângulo: consumir plantas de borda de floresta (samambaias, arbustos)',
        'Círculo: migrar para bioma de floresta fechada ou margem de rio em busca de plantas distintas',
        'Mantenha migração regular entre campo aberto e floresta para manter os três nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para cargas repetidas com Impale em combate prolongado',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de ter ossos quebrados pelo Bone Break do T-Rex',
        'Bônus de Olfato — detecta predadores e fontes de água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Stegosaurus ───────────────────────────────────────────────────
  {
    title: 'Stegosaurus',
    slug: 'stegosaurus',
    category: 'dinosaur',
    summary:
      'O Stegosaurus é um herbívoro apex S3 de The Isle Evrima com placas dorsais icônicas '
      + 'e o maior dano base entre os herbívoros (1100). '
      + 'Sua habilidade Tail Swing é um ataque AOE que pode atingir múltiplos inimigos simultaneamente.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S3',
    weight: 6000,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S3' },
      { tag: 'estegossaurídeo' },
      { tag: 'prime' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Stegosaurus stenops é um estegossaurídeo do Jurássico Superior da América do Norte. '
        + 'Em The Isle Evrima é um herbívoro S3 com 6.000 kg e o surpreendente dano base de 1100 — '
        + 'o maior entre todos os herbívoros do jogo. '
        + 'Suas placas dorsais e o Tail Swing AOE o tornam um adversário terrível para qualquer predador.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Superior (~155–150 Ma atrás)',
        'Origem: América do Norte (Formação Morrison); registros também em Portugal',
        'Comprimento estimado: 7–9 m',
        'Peso estimado: 3.500–7.000 kg',
        'Placas dorsais em forma de diamante — possivelmente para termorregulação e display visual',
        'Cauda com quatro espinhos ósseos (thagomizer) — arma defensiva eficaz',
        'Cérebro pequeno em relação ao corpo; gânglio sacral na região da bacia amplificava respostas motoras traseiras',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Tail Swing (AOE) — chicotada de cauda que atinge múltiplos alvos em arco',
        'Dano base de 1100 aplicado a todos os inimigos dentro do cone traseiro',
        'Especialmente devastador contra grupos de C1 (Troodon, Herrerasaurus) que atacam em bando',
        'Precisa de espaço livre atrás para ativar — predadores que apertam contra obstáculos reduzem a eficácia',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Posicione sempre a parte traseira virada para predadores — o Tail Swing é sua principal defesa',
        'Velocidade de 25 km/h é a mais baixa entre os S3 — evite terreno sem saída',
        'Em grupo, cubra os flancos dos outros Stegosaurus para proteção mútua',
        'As placas dorsais servem de indicador visual de saúde para aliados observadores',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Nunca deixe predadores ficarem atrás — posicione-se contra parede ou árvore se necessário',
        'Fique perto de fontes de água para curar sangramento',
        'Grupos de Troodon são a maior ameaça — o Tail Swing AOE é perfeito para dispersar bandos',
        'Triceratops S3 pode ser aliado natural — formem grupos para cobertura mútua',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar vegetação densa de floresta (samambaias, arbustos de médio porte)',
        'Triângulo: consumir plantas de campo aberto (gramíneas, plantas rasteiras)',
        'Círculo: migrar para margem de rio ou pântano em busca de plantas aquáticas e semi-aquáticas',
        'Mantenha rotina de pastagem em três tipos de bioma para manter todos os nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para Tail Swings repetidos em combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de ter ossos quebrados pelo Bone Break do T-Rex',
        'Bônus de Olfato — detecta predadores e fontes de água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // HERBÍVOROS S2 (Médios)
  // ══════════════════════════════════════════════════════════════════

  // ── Diabloceratops ────────────────────────────────────────────────
  {
    title: 'Diabloceratops',
    slug: 'diabloceratops',
    category: 'dinosaur',
    summary:
      'O Diabloceratops é um herbívoro S2 de The Isle Evrima com os chifres curvados distintos. '
      + 'Sua habilidade Sparring & Stun permite atordoar predadores e rivais, '
      + 'tornando-o um dos S2 mais capazes de se defender sozinho.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S2',
    weight: 3500,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S2' },
      { tag: 'ceratopsídeo' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Diabloceratops eatoni é um ceratopsídeo do Cretáceo Superior da América do Norte. '
        + 'Em The Isle Evrima é um herbívoro S2 com 3.500 kg, dano base de 450 e velocidade de 35 km/h. '
        + 'Menor que o Triceratops, mas com um kit defensivo poderoso graças ao Sparring & Stun.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~80–77 Ma atrás)',
        'Origem: América do Norte (Formação Wahweap — Utah, EUA)',
        'Comprimento estimado: 5–6 m',
        'Peso estimado: 2.000–4.000 kg',
        'Volante (frill) com dois grandes chifres curvados para cima na parte posterior',
        'Chifre nasal curto; ancestral mais primitivo dos grandes ceratopsídeos como Triceratops',
        'Nome significa "rosto de chifres do diabo" — referência aos chifres proeminentes do volante',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Sparring & Stun — combate de cabeças que atordoa o oponente',
        'O atordoamento interrompe ataques em andamento e abre janela de fuga ou contra-ataque',
        'Pode ser usado contra predadores C1 e C2 para garantir escape',
        'Em confrontos com rivais da mesma espécie, o Sparring determina hierarquia social',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Um dos S2 mais capazes de se defender — não fuja sempre, use o Stun estrategicamente',
        'Velocidade de 35 km/h permite escapar de C2 se o Stun falhar',
        'Em grupo, o Stun pode ser encadeado entre múltiplos Diabloceratops contra um predador',
        'Bom equilíbrio entre ofensa e defesa para um herbívoro S2',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Reserve o Stun para momentos críticos — tem cooldown e requer posicionamento frontal',
        'Mantenha-se em campo semi-aberto onde pode ver predadores se aproximando',
        'Carnívoros C3 são muito grandes — o Stun ajuda a escapar, mas não garante vitória',
        'Manadas pequenas de Diabloceratops são seguras contra qualquer C2 individual',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar gramíneas e plantas rasteiras de campos abertos',
        'Triângulo: consumir vegetação de borda de floresta e arbustos médios',
        'Círculo: migrar para zonas de pântano ou margem de rio para plantas úmidas distintas',
        'Rotina: manhã em campo aberto, tarde em floresta, noite próximo à água',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos ao usar Sparring',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Tenontosaurus ─────────────────────────────────────────────────
  {
    title: 'Tenontosaurus',
    slug: 'tenontosaurus',
    category: 'dinosaur',
    summary:
      'O Tenontosaurus é um herbívoro S2 de The Isle Evrima, conhecido pela cauda longa e resistente. '
      + 'Sua habilidade Tail Slam causa atordoamento na presa, '
      + 'tornando-o surpreendentemente capaz de se defender de predadores menores.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S2',
    weight: 1200,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S2' },
      { tag: 'ornitópodo' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Tenontosaurus tilletti é um ornitópodo do Cretáceo Inferior da América do Norte. '
        + 'Em The Isle Evrima é um herbívoro S2 com 1.200 kg, dano base de 220 e velocidade de 40 km/h. '
        + 'Apesar do menor peso no tier S2, sua cauda poderosa e o Tail Slam com stun '
        + 'o tornam mais resiliente do que aparenta.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~125–99 Ma atrás)',
        'Origem: América do Norte (Formação Cloverly e equivalentes)',
        'Comprimento estimado: 6,5–8 m',
        'Peso estimado: 1.000–2.000 kg',
        'Cauda excepcionalmente longa — composta por tendões ossificados que a tornavam rígida e forte',
        'Bípede facultativo — podia se locomover tanto em duas quanto em quatro patas',
        'Presa frequente do Deinonychus (conforme evidências de ossos com marcas de dentes)',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Tail Slam (Stun) — golpe forte de cauda que atordoa a presa',
        'O stun interrompe ataques em andamento e abre janela de fuga',
        'Mais eficaz contra C1 (Troodon, Herrerasaurus) que tendem a atacar de trás',
        'A cauda rígida tem maior alcance que a maioria dos ataques defensivos de S2',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Velocidade de 40 km/h é uma das melhores do tier S2 — use para escapar de C2',
        'Use o Tail Slam para dissuadir C1 que tentem atacar de trás',
        'Manadas oferecem boa proteção — junte-se a outros Tenontosaurus ou herbívoros S2',
        'Relativamente ágil para um S2 — pode esquivar-se de ataques em espaços mais abertos',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Priorize sempre a fuga contra C2 e C3 — você não tem HP para absorver muitos ataques',
        'Use o Tail Slam para atordoar e ganhar distância antes de fugir',
        'Explore áreas com muita cobertura vegetal — dificulta emboscadas de predadores',
        'Mantenha-se próximo a outros herbívoros S2 para benefícios mútuos de vigilância',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar plantas de campo aberto e gramíneas regularmente',
        'Triângulo: consumir samambaias e plantas de borda de floresta',
        'Círculo: migrar para margem de rios ou zonas pantanosas em busca de vegetação aquática',
        'Velocidade facilita migração entre biomas para manter o Círculo ativo',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos em combate',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // ONÍVOROS (OMN)
  // ══════════════════════════════════════════════════════════════════

  // ── Beipiaosaurus ─────────────────────────────────────────────────
  {
    title: 'Beipiaosaurus',
    slug: 'beipiaosaurus',
    category: 'dinosaur',
    summary:
      'O Beipiaosaurus é o único onívoro (OMN) de The Isle Evrima, com habilidades aquáticas únicas. '
      + 'Possui duas velocidades (30 km/h em terra, 50 km/h na água) e a habilidade Aquático/Nado Rápido '
      + 'que o torna excepcional em exploração de rios e zonas costeiras.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'OMN',
    weight: 350,
    tags: [
      { tag: 'onívoro' },
      { tag: 'OMN' },
      { tag: 'tericinosaurídeo' },
      { tag: 'aquático' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Beipiaosaurus inexpectus é um tericinosaurídeo do Cretáceo Inferior da China. '
        + 'Em The Isle Evrima é o único onívoro (OMN) do roster, com 350 kg, dano base de 60 '
        + 'e velocidade dual: 30 km/h em terra e 50 km/h na água — tornando-o excepcional em rios e zonas costeiras.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~125 Ma atrás)',
        'Origem: China (Formação Yixian — Liaoning)',
        'Comprimento estimado: 2–2,2 m',
        'Peso estimado: 80–350 kg',
        'Coberto por penas proto-filamentosas (EBFFs — Elongated Broad Feather-like Filaments)',
        'Garras dianteiras longas e curvas — usadas para arranhar galhos e trazer folhas',
        'Um dos primeiros tericinosaurídeos confirmados; família evoluiu de ancestrais carnívoros para dieta mista/herbívora',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade Especial'),
      ul(
        'Aquático/Nado Rápido — velocidade de 50 km/h na água, muito superior à maioria dos dinossauros',
        'Pode submergir parcialmente para se esconder de predadores terrestres',
        'Velocidade aquática permite cruzar rios amplos rapidamente, acessando biomas isolados',
        'Combinação de mobilidade terrestre e aquática torna sua rota de fuga imprevisível',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use rios e lagos como autoestradas — 50 km/h na água é maior que a maioria dos predadores',
        'Como onívoro, diversifique a dieta facilmente: plantas, insetos, pequenos animais e peixes',
        'Explore zonas costeiras e ribeirinhas que outros dinossauros visitam menos',
        'Relativamente vulnerável em terra — prefira fugir a enfrentar qualquer C1+',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Mantenha sempre uma rota de fuga aquática — nunca se afaste muito de corpos d\'água',
        'A velocidade aquática é superior à de qualquer predador, exceto piscívoros especializados',
        'Use as garras para arranhar predadores que se aproximem, mas não para combate prolongado',
        'Filhotes são extremamente vulneráveis — mantenha-se em grupo ou próximo à água',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: consumir plantas variadas (folhas, frutos, raízes) em terra',
        'Triângulo: caçar insetos, vermes e pequenos animais terrestres',
        'Círculo: pescar ou consumir animais aquáticos em rios e zonas costeiras',
        'Como onívoro, a maior flexibilidade dietária facilita manter os três nutrientes simultaneamente',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos em combate',
        'Bônus de Olfato — detecta comida e água a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

]
