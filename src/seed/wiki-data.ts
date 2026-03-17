/**
 * Static seed data for the `wiki-articles` collection — Evrimapedia.
 *
 * All biological data is sourced from established paleontological literature.
 * All in-game data refers to confirmed mechanics present in
 * The Isle: Evrima ONLY — no information from The Isle Legacy.
 *
 * Confirmed playable roster in The Isle: Evrima as of 16/03/2026 (patch 0.19):
 *   Deinosuchus, Tyrannosaurus rex, Triceratops, Stegosaurus,
 *   Ceratosaurus, Carnotaurus, Diabloceratops, Tenontosaurus,
 *   Dilophosaurus, Omniraptor, Pteranodon, Herrerasaurus,
 *   Gallimimus, Beipiaosaurus, Pachycephalosaurus, Dryosaurus,
 *   Hypsilophodon, Troodon.
 *
 * NOTE: Roster updated 16/03/2026 — corrected to match authoritative game data.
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
        'S1 — Herbívoros pequenos (ex.: Gallimimus, Dryosaurus, Hypsilophodon). Pastam vegetação rasteira e são a base da cadeia alimentar terrestre.',
        'S2 — Herbívoros médios (ex.: Diabloceratops, Tenontosaurus, Pachycephalosaurus). Pastam vegetação variada de campos e florestas.',
        'S3 — Herbívoros grandes (ex.: Triceratops, Stegosaurus). Precisam de grande quantidade de biomassa vegetal diária; são as principais presas de carnívoros C3.',
      ),
      h3('Carnívoros'),
      ul(
        'C1 — Carnívoros pequenos (ex.: Herrerasaurus, Omniraptor). Caçam principalmente animais S1 e S2 de pequeno porte.',
        'C2 — Carnívoros médios (ex.: Carnotaurus, Ceratosaurus, Dilophosaurus). Podem abater herbívoros S2 com eficiência e atacar S3 em grupo.',
        'C3 — Carnívoros apex (ex.: Tyrannosaurus rex, Deinosuchus). Capazes de abater qualquer presa do ecossistema, incluindo S3.',
        'PISC — Piscívoros (ex.: Pteranodon). Especializados em caçar peixes; voam ou nadam para capturar presas aquáticas.',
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
        'Adulto: embosque presas a partir de cobertura vegetal densa usando o olfato aprimorado (Deep Scent)',
        'Utilize o olfato para rastrear presas feridas, isoladas ou carniças distantes',
        'Evite confrontos diretos com grupos numerosos de S3 — um Triceratops pode impalar',
        'Velocidade máxima de 33 km/h — não é o C3 mais rápido, mas compensa com HP e dano',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Priorize comer até saciar — o T-Rex tem consumo energético alto pelo seu tamanho',
        'Evite Stegosaurus de costas — o Tail Swing em AOE pode causar dano massivo',
        'Elder T-Rex domina qualquer confronto 1v1 — use isso para controlar território',
        'Deinosuchus em rios é uma ameaça real — evite águas fundas com Deino à espreita',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: comer Triceratops, Stegosaurus ou outros S3 (presas apex principais)',
        'Triângulo: matar e consumir Ceratosaurus ou Carnotaurus (carnívoros C2)',
        'Círculo: consumir órgãos internos (vísceras) de presas abatidas',
        'Mantenha ciclo de caça variado — alterne entre presas S3 e carnívoros C2 para manter os três nutrientes',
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

  // ══════════════════════════════════════════════════════════════════
  // CARNÍVOROS C3 — APEX AQUÁTICO
  // ══════════════════════════════════════════════════════════════════

  // ── Deinosuchus ───────────────────────────────────────────────────
  {
    title: 'Deinosuchus',
    slug: 'deinosuchus',
    category: 'dinosaur',
    summary:
      'O Deinosuchus é o carnívoro apex aquático de The Isle Evrima, '
      + 'um crocodiliano gigante capaz de emboscar presas terrestres na beira da água. '
      + 'Sua habilidade Water Lunge agarra e afoga qualquer presa que se aventure em rios e lagos.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C3',
    weight: 4000,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'apex' },
      { tag: 'C3' },
      { tag: 'aquático' },
      { tag: 'crocodiliano' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Deinosuchus é um crocodiliano gigante do Cretáceo Superior da América do Norte, '
        + 'estimado em 8–10 m de comprimento com uma das mordidas mais poderosas de qualquer animal da época. '
        + 'Em The Isle Evrima é o apex predatório dos corpos d\'água — capaz de emboscar e matar qualquer '
        + 'dinossauro que se aproxime demais de rios, lagos ou zonas pantanosas.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~82–73 Ma atrás)',
        'Origem: América do Norte (Formação Aguja e equivalentes — Texas, Montana)',
        'Comprimento estimado: 8–10 m',
        'Peso estimado: 2.500–8.500 kg',
        'Nome significa "crocodilo terrível" — um dos maiores crocodilianos já descobertos',
        'Dentes cônicos e robustos — especializados em esmagamento em vez de corte',
        'Evidências de marcas de dentes em ossos de dinossauros sugerem predação ativa de grandes terópodes',
        'Possivelmente anfíbio como os crocodilos modernos — caçava na beira da água',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Water Lunge (Grab & Drown) — lunada explosiva da água que agarra a presa e a puxa para submergir',
        'A presa imobilizada perde HP rapidamente pelo afogamento; difícil escapar sem ajuda',
        'Water Sense (Vibração) — detecta vibrações na superfície da água de longe, revelando presas próximas',
        'Crushing Bite — mordida de esmagamento que causa fratura óssea similar ao Bone Break do T-Rex',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Mantenha-se submerso ou parcialmente oculto próximo às margens — a emboscada é sua principal arma',
        'Use o Water Sense para identificar presas que se aproximam sem precisar de linha de visão',
        'Força maior ao combater na água — em terra é mais lento e vulnerável',
        'Priorize presas isoladas: Carnotaurus, Tenontosaurus e Stegosaurus juvenis são alvos ideais',
        'Pteranodon que pousa na água é uma presa fácil e fornece nutriente específico',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Nunca persiga presas por terra por longa distância — sua velocidade terrestre é limitada',
        'Outros Deinosuchus são a principal ameaça (canibalismo) — evite encontros com exemplares maiores',
        'Controle as principais travessias de rios do mapa — é onde sua emboscada é mais eficaz',
        'Em água rasa Deinosuchus perde parte da vantagem; prefira profundidade maior',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pescar Elite Fish (peixes de elite em zonas ribeirinhas profundas)',
        'Triângulo: matar e consumir carnívoros terrestres (Carnotaurus, Ceratosaurus)',
        'Círculo: caçar Boar (AI) ou Pteranodon que pousem na margem da água',
        'Combine pesca regular com emboscadas ocasionais de carnívoros para manter os três nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para lutas prolongadas de afogamento',
        '+15% Health Regen — recuperação pós-combate acelerada',
        '+20% Fracture Resist — menor chance de sofrer fraturas em confrontos com outros C3',
        'Bônus de Olfato/Sentidos — Water Sense aprimorado, detecta vibrações a maior distância',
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
        'Hexágono: caçar Dryosaurus (herbívoro S1 pequeno e veloz — treino de caça)',
        'Triângulo: matar e consumir Tenontosaurus (presa S2 principal)',
        'Círculo: caçar Deer (IA) — animais de inteligência artificial presentes em várias zonas do mapa',
        'A velocidade facilita encontrar presas variadas em múltiplos biomas para manter os três nutrientes',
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
        'Hexágono: consumir carne podre (Rotten Meat) — carniças envelhecidas de presas mortas',
        'Triângulo: comer carne fresca de carnívoros (Carni Meat) — abater C1/C2 menores',
        'Círculo: caçar Small Prey — pequenas presas de IA (lagartos, anfíbios) em zonas de floresta',
        'O Chuff facilita acesso a carniças variadas — combine caça ativa com oportunismo para manter os três nutrientes',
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

  // ── Dilophosaurus ─────────────────────────────────────────────────
  {
    title: 'Dilophosaurus',
    slug: 'dilophosaurus',
    category: 'dinosaur',
    summary:
      'O Dilophosaurus é um carnívoro C2 de The Isle Evrima com dupla crista craniana icônica. '
      + 'Seu veneno de alucinação confunde as presas e sua visão noturna superior o torna '
      + 'um predador devastador durante a noite.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C2',
    weight: 400,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C2' },
      { tag: 'dilofossaurídeo' },
      { tag: 'veneno' },
      { tag: 'noturno' },
      { tag: 'prime' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Dilophosaurus wetherilli é um terópode do Jurássico Inferior da América do Norte, '
        + 'famoso pelas duas cristas paralelas no crânio. '
        + 'Em The Isle Evrima é um carnívoro C2 de médio porte com veneno alucinógeno único '
        + 'e visão noturna superior, tornando-o especialmente ameaçador à noite.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Inferior (~193 Ma atrás)',
        'Origem: América do Norte (Formação Kayenta — Arizona, EUA)',
        'Comprimento estimado: 5–6 m',
        'Peso estimado: 300–450 kg',
        'Duas cristas ósseas paralelas no topo do crânio — função possivelmente de display sexual ou social',
        'Dentes serrilhados com uma entalhe (notch) atrás dos dentes frontais — morfologia incomum entre terópodes',
        'Sem evidência fóssil de cuspir veneno — essa representação popularizada pelo cinema não é aceita pela ciência',
        'Provavelmente caçava presas de médio porte e carniças; possivelmente fazia emboscadas',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Hallucination Venom — ataque que aplica veneno de alucinação, distorcendo a visão e orientação da presa',
        'O efeito de alucinação dificulta o controle da presa, tornando-a vulnerável a ataques de seguimento',
        'Superior Night Vision — visão noturna excepcional; detecta presas na escuridão com muito mais eficiência',
        'Combinação veneno + noite torna o Dilophosaurus formidável em raids noturnos contra acampamentos de herbívoros',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Prefira atacar de noite — sua visão noturna superior dá grande vantagem sobre presas desorientadas',
        'Aplique o veneno de alucinação antes de atacar diretamente — espere o efeito desorientar a presa',
        'Caça preferencial: Tenontosaurus S2 e Gallimimus S1 — tamanho ideal e comportamento previsível',
        'Pode cooperar com aliados: enquanto veneno ativo, outro Dilophosaurus finaliza a presa',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Evite confrontos diretos prolongados com C3 — seu HP é menor que outros C2',
        'Use a cobertura de vegetação densa à noite para se aproximar sem ser detectado',
        'Contra Carnotaurus (predador mais veloz), mantenha distância e use o veneno para desorientar',
        'Fique atento a Ceratosaurus — ambos competem pelo mesmo nicho C2',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: matar e consumir Tenontosaurus (presa S2 principal)',
        'Triângulo: caçar Boar (IA) — javalis de inteligência artificial presentes em zonas de floresta',
        'Círculo: consumir Beipiaosaurus (presa OMN em zonas ribeirinhas e costeiras)',
        'Explore floresta e margens de rios à noite para acessar todas as fontes de nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para emboscadas prolongadas e fuga de C3',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos em combate',
        'Bônus de Olfato — detecta comida e água a distâncias maiores; aprimora busca noturna',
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
        'Grupos de Omniraptor são rivais C1 que podem roubar presas — defenda seu território',
        'Use arbustos e sombras para esconder o approach antes do Drop Attack',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar pequenos animais de IA (Small AI) — lagartos, mamíferos pequenos nas florestas',
        'Triângulo: abater e consumir Pteranodon que pousem em locais acessíveis',
        'Círculo: pescar — buscar peixes em córregos e margens de rios rasas',
        'O Drop Attack de altura facilita emboscadas sobre Pteranodon que pousam em penhascos',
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

  // ── Omniraptor ────────────────────────────────────────────────────
  {
    title: 'Omniraptor',
    slug: 'omniraptor',
    category: 'dinosaur',
    summary:
      'O Omniraptor é um carnívoro C1 de The Isle Evrima, especializado em caça em bando. '
      + 'Possui Pounce, Latch & Bleed e um Coordinated Call que sincroniza ataques do grupo, '
      + 'tornando-o devastador em manada mesmo contra presas maiores.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C1',
    weight: 100,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C1' },
      { tag: 'raptor' },
      { tag: 'pack' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Omniraptor é um dromeossaurídeo de médio porte que habita The Isle: Evrima como predador C1 de bando. '
        + 'Com 100 kg e altíssima agilidade, é fraco sozinho mas se torna extremamente perigoso em grupo '
        + 'graças ao Coordinated Call, que sincroniza os ataques de toda a matilha.',
      ),
      h2('Biologia Real'),
      ul(
        'Clado: Dromaeossauridae — os famosos "raptores" com sickle claw curvado',
        'Tamanho estimado: 2–3 m de comprimento, porte médio entre os dromeossaurídeos',
        'Peso estimado: 80–120 kg',
        'A garra em foice (sickle claw) no segundo dedo era provavelmente usada para fixar na presa, não para cortar',
        'Evidências sugerem comportamento social em alguns dromeossaurídeos — possível caça cooperativa',
        'Penas confirmadas em múltiplos espécimes do grupo; provavelmente emplumados',
        'Alta velocidade e agilidade compensavam o menor tamanho em relação a carnívoros maiores',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Pounce — salto rápido que prende a presa ao chão brevemente, impedindo fuga',
        'Latch & Bleed — após o Pounce, o Omniraptor se agarra à presa causando sangramento contínuo enquanto preso',
        'Coordinated Call — chamado que sinaliza ao bando o momento de atacar simultaneamente, amplificando o dano total',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Nunca ataque sozinho — forme grupo de pelo menos 3 Omniraptor para máxima eficácia',
        'Use o Coordinated Call para sincronizar Pounces simultâneos — imobiliza a presa completamente',
        'Caça preferencial: Dryosaurus (S1) solo e Tenontosaurus (S2) em grupo',
        'Alta velocidade permite perseguições longas — esgote a stamina da presa antes de prender',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Isolado, fuja de tudo que seja C2 ou maior — você não sobrevive a poucos ataques',
        'Mantenha comunicação com o grupo — o Coordinated Call exige posicionamento coordenado',
        'Evite Deinosuchus perto da água — o Water Lunge mata Omniraptor instantaneamente',
        'Carnotaurus e Ceratosaurus são ameaças terrestres sérias — fuja se vir um sem grupo',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar Boar (IA) — javalis de inteligência artificial frequentes em zonas de floresta',
        'Triângulo: matar e consumir Tenontosaurus (presa S2 principal do bando)',
        'Círculo: caçar Gallimimus (presa S1 veloz — desafiadora mas recompensadora)',
        'Explore floresta e campos com o bando para acessar as três fontes de nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para perseguições longas com o bando',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar ossos ao pousar o Pounce',
        'Bônus de Olfato — detecta rastros de presas a distâncias maiores; facilita caça em grupo',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Pteranodon ────────────────────────────────────────────────────
  {
    title: 'Pteranodon',
    slug: 'pteranodon',
    category: 'dinosaur',
    summary:
      'O Pteranodon é o único dinossauro aéreo de The Isle Evrima, piscívoro especializado em pesca. '
      + 'Possui voo, Skimming (pesca em voo rasante) e stamina de voo limitada, '
      + 'tornando o gerenciamento de energia o maior desafio da espécie.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'PISC',
    weight: 20,
    tags: [
      { tag: 'piscívoro' },
      { tag: 'PISC' },
      { tag: 'aéreo' },
      { tag: 'pterossauro' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Pteranodon é um pterossauro do Cretáceo Superior da América do Norte — tecnicamente não é um dinossauro, '
        + 'mas um réptil voador do grupo Pterosauria. '
        + 'Em The Isle Evrima é o único animal com voo verdadeiro do roster, com 20 kg e especialização total em pesca, '
        + 'tendo que gerenciar cuidadosamente sua stamina de voo para sobreviver.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~86–84 Ma atrás)',
        'Origem: América do Norte (Formação Niobrara — Kansas, EUA)',
        'Envergadura estimada: 4,5–7 m — entre os maiores pterossauros conhecidos',
        'Peso estimado: 15–25 kg — surpreendentemente leve para a envergadura',
        'Crista craniana óssea usada possivelmente para estabilização em voo e display visual',
        'Sem dentes — bico longo e pontiagudo especializado para capturar peixes na superfície da água',
        'Hábitos piscívoros confirmados — similar ao atual Pelicano no comportamento de pesca',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Flight — voo verdadeiro; o único animal do roster com mobilidade aérea completa',
        'Skimming (Fishing) — voo rasante sobre a superfície da água para capturar peixes sem pousar',
        'Low Stamina Flight — stamina de voo é um recurso limitado crítico; pousar regularmente é obrigatório',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use o voo para cruzar grandes distâncias rapidamente e fugir de predadores terrestres',
        'Pesque usando o Skimming sobre rios, lagos e zonas costeiras — fonte primária de nutrição',
        'Pouste em penhascos e árvores altas para recuperar stamina de voo — não voe até esgotar',
        'Frogs (rãs) em zonas úmidas são fonte alimentar alternativa acessível em terra ou água rasa',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Deinosuchus é seu maior inimigo — NUNCA pouse ou pesque perto de rios que possam ter Deino',
        'Herrerasaurus pode surpreender com Drop Attack quando você está pousado — escolha locais elevados',
        'Gerenciar stamina de voo é a prioridade máxima — pouso forçado em terreno inimigo é fatal',
        'Em bando, Pteranodons podem usar altitude para fugir de qualquer predador terrestre',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pescar River Fish (peixes de rio) — fonte primária; use o Skimming em rios',
        'Triângulo: pescar Ocean Fish (peixes de mar/costa) — requer voar até zonas costeiras',
        'Círculo: caçar Frogs (rãs) em pântanos e margens de rios — presa terrestre secundária',
        'Alterne entre rios internos e zonas costeiras para manter os três nutrientes ativos',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+30% Stamina Regen — o maior bônus de stamina entre todas as espécies; crítico para o voo',
        '+15% Health Regen — recuperação pós-luta acelerada',
        '+20% Fracture Resist — menor chance de quebrar asas ao pousar em terreno irregular',
        'Bônus de Sentidos — detecta cardumes e rãs a distâncias maiores durante o Skimming',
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
        'Cuide de filhotes — Omniraptor e Herrerasaurus podem ser uma ameaça para os menores',
        'Stegosaurus S3 pode ser aliado natural — formem grupos mistos para maior defesa',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar Mountain Ash (freixo-da-montanha) — planta de campos abertos e encostas',
        'Triângulo: consumir Radish (rabanete) — raízes e plantas rasteiras de campo e borda de floresta',
        'Círculo: buscar Wild Ginger (gengibre selvagem) — planta de sub-bosque em florestas fechadas',
        'Mantenha migração regular entre campo aberto, borda de floresta e floresta densa',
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
        'Especialmente devastador contra grupos de C1 (Omniraptor, Herrerasaurus) que atacam em bando',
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
        'Grupos de Omniraptor são a maior ameaça — o Tail Swing AOE é perfeito para dispersar bandos',
        'Triceratops S3 pode ser aliado natural — formem grupos para cobertura mútua',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar Pumpkin (abóbora) — vegetação de zonas abertas e bordas de floresta',
        'Triângulo: consumir Radish (rabanete) — raízes rasteiras de campo e borda de floresta',
        'Círculo: buscar Agave — planta de zonas áridas, encostas rochosas e campos secos',
        'Rotacione entre campos, bordas de floresta e encostas rochosas para manter os três nutrientes',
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
        'Hexágono: pastar Marigold (calêndula) — flores de campo aberto e margem de floresta',
        'Triângulo: consumir Sumac (sumaque) — arbustos de borda de floresta e encostas',
        'Círculo: buscar Watermelon (melancia) — frutos em zonas úmidas e margens de rios',
        'Rotina: campos abertos (calêndula), bordas (sumaque) e zonas úmidas (melancia)',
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
        'Mais eficaz contra C1 (Omniraptor, Herrerasaurus) que tendem a atacar de trás',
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
        'Hexágono: pastar Mountain Ash (freixo-da-montanha) — campos abertos e encostas',
        'Triângulo: consumir Potato (batata) — tubérculos de zonas de floresta e campos úmidos',
        'Círculo: buscar Wild Ginger (gengibre selvagem) — sub-bosque de florestas fechadas',
        'Velocidade facilita migração entre campos, florestas e zonas úmidas',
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
        'Hexágono: caçar Crabs (caranguejos) — em zonas costeiras e margens de rios',
        'Triângulo: consumir Seaweed (algas marinhas) — em zonas costeiras e fundos rasos',
        'Círculo: pescar Fish (peixes) — em rios, lagos e zonas costeiras com o nado rápido',
        'Como onívoro com habilidades aquáticas, acesse as três fontes de nutrientes facilmente via água',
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
  // HERBÍVOROS S1 / PEQUENOS
  // ══════════════════════════════════════════════════════════════════

  // ── Gallimimus ────────────────────────────────────────────────────
  {
    title: 'Gallimimus',
    slug: 'gallimimus',
    category: 'dinosaur',
    summary:
      'O Gallimimus é um herbívoro S1 de The Isle Evrima, o mais veloz do seu tier. '
      + 'Seu Group Speed Buff amplifica a velocidade do bando inteiro, '
      + 'tornando-o quase intocável quando em grupo.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S1',
    weight: 450,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S1' },
      { tag: 'ornitomimossaurídeo' },
      { tag: 'velocidade' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Gallimimus bullatus é um ornitomimossaurídeo do Cretáceo Superior da Mongólia. '
        + 'Em The Isle Evrima é o herbívoro S1 de maior porte e velocidade, '
        + 'com Group Speed Buff que amplifica toda a manada, tornando o bando quase impossível de alcançar.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~70 Ma atrás)',
        'Origem: Mongólia (Formação Nemegt)',
        'Comprimento estimado: 5–6 m',
        'Peso estimado: 400–500 kg',
        'Nome significa "imitador de galinhas" — morfologia convergente com aves corredoras modernas',
        'Sem dentes — bico córneo especializado para forragear insetos, plantas e pequenos animais',
        'Pernas longas e membros dianteiros curtos; locomoção bípede de alta velocidade',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Group Speed Buff — quando em bando, todos os Gallimimus recebem bônus de velocidade acumulativo',
        'Foraging (Small AI) — capacidade de se alimentar de pequenos animais de IA além de plantas',
        'High Speed — uma das velocidades base mais altas do tier S1',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Mantenha-se em grupo — o Group Speed Buff torna a manada praticamente inalcançável',
        'Use a velocidade para escapar de qualquer C2 — só Carnotaurus e Dilophosaurus ameaçam perseguir',
        'Forageie em campos abertos onde a visibilidade permite ver predadores com antecedência',
        'Rãs (Frogs) em zonas úmidas são fonte alimentar acessível além das plantas',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Solo você é vulnerável — nunca se separe do bando por muito tempo',
        'Dilophosaurus usa veneno de alucinação — se ficar desorientado, pare e espere o efeito passar antes de correr',
        'Evite zonas de floresta densa onde a velocidade perde eficácia',
        'Gallimimus juvenis são alvo fácil de C1 — mantenha os filhotes no centro da manada',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar Marigold (calêndula) — flores de campo aberto',
        'Triângulo: consumir Sumac (sumaque) — arbustos de borda de floresta',
        'Círculo: caçar Frogs (rãs) — pequenos animais em zonas úmidas e margens de rios',
        'Migre entre campos e margens de rios para acessar as três fontes de nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — mantém o Group Speed Buff ativo por mais tempo',
        '+15% Health Regen — recuperação pós-ataque acelerada',
        '+20% Fracture Resist — menor chance de quebrar pernas em colisões durante a fuga',
        'Bônus de Olfato — detecta predadores e fontes de comida a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Pachycephalosaurus ────────────────────────────────────────────
  {
    title: 'Pachycephalosaurus',
    slug: 'pachycephalosaurus',
    category: 'dinosaur',
    summary:
      'O Pachycephalosaurus é um herbívoro S2 de The Isle Evrima com a cúpula craniana icônica. '
      + 'Sua habilidade Bone-breaking Ram pode quebrar ossos de predadores, '
      + 'tornando-o surpreendentemente perigoso para um herbívoro de médio porte.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S2',
    weight: 450,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S2' },
      { tag: 'paquicefalossaurídeo' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Pachycephalosaurus wyomingensis é um paquicefalossaurídeo do Cretáceo Superior da América do Norte. '
        + 'Em The Isle Evrima é um herbívoro S2 com cúpula craniana espessa que pode quebrar ossos de predadores — '
        + 'um dos herbívoros mais capazes de se defender individualmente.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~70–66 Ma atrás)',
        'Origem: América do Norte (Formação Hell Creek)',
        'Comprimento estimado: 4,5–5 m',
        'Peso estimado: 350–500 kg',
        'Cúpula craniana de osso maciço com até 25 cm de espessura — única entre dinossauros',
        'Debate paleontológico: se a cúpula era usada para disputas intraespecíficas (chifradas) ou display',
        'Bípede de locomoção moderada; cauda rígida estabilizava o corpo durante corridas e investidas',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Bone-breaking Ram — investida com a cúpula craniana que pode causar fratura óssea no alvo',
        'Jump Kick — chute saltado que causa knockback em predadores que se aproximam',
        'Fracture Resistance — resistência natural a fraturas ósseas graças à cúpula espessa',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use o Bone-breaking Ram para dissuadir predadores C1 e C2 com ameaça de fratura',
        'O Jump Kick cria distância quando predadores chegam muito perto',
        'Velocidade moderada — prefira terreno semi-aberto onde pode ver ameaças chegando',
        'Em grupo, a resistência a fraturas do bando dificulta muito a estratégia de C2',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Reserve o Ram para momentos críticos — tem cooldown e exige espaço de aceleração',
        'Omniraptor em bando é a maior ameaça — o grupo pode imobilizar com Pounce antes do Ram',
        'C3 como Deinosuchus e T-Rex devem ser evitados — o Ram não compensa a diferença de tamanho',
        'Mantenha saúde alta antes de usar o Ram — a colisão também causa dano ao Pachy',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: consumir Nuts (nozes/sementes) — em zonas de floresta e sub-bosque',
        'Triângulo: pastar Sunchoke (tupinambô/alcachofra-de-Jerusalém) — tubérculos de campo e borda de floresta',
        'Círculo: buscar Agave — planta de encostas rochosas e zonas áridas',
        'Explore floresta, campos e encostas rochosas para acessar as três fontes de nutrientes',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para combates prolongados com Ram e Jump Kick',
        '+15% Health Regen — recuperação pós-luta acelerada',
        'Fracture Resist aprimorado (High) — chance ainda menor de sofrer fraturas em combate',
        'Bônus de Olfato — detecta predadores e fontes de comida a distâncias maiores',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Dryosaurus ────────────────────────────────────────────────────
  {
    title: 'Dryosaurus',
    slug: 'dryosaurus',
    category: 'dinosaur',
    summary:
      'O Dryosaurus é um herbívoro S1 de The Isle Evrima especializado em evasão. '
      + 'Com alta agilidade, Dodge e digestão rápida, é a presa mais difícil de capturar '
      + 'de seu tier — mas precisa se alimentar constantemente.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S1',
    weight: 80,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S1' },
      { tag: 'ornitópodo' },
      { tag: 'evasão' },
      { tag: 'prime' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Dryosaurus altus é um ornitópodo do Jurássico Superior da América do Norte. '
        + 'Em The Isle Evrima é um herbívoro S1 de baixo peso (80 kg) especializado em evasão — '
        + 'alta agilidade, Dodge e digestão acelerada tornam-no o animal mais difícil de capturar do seu tier.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Superior (~155–148 Ma atrás)',
        'Origem: América do Norte (Formação Morrison)',
        'Comprimento estimado: 3–4 m',
        'Peso estimado: 70–100 kg',
        'Ornitópodo bípede de locomoção ágil; membros traseiros longos para corrida',
        'Sem defesas ativas — sobrevivia por velocidade e agilidade',
        'Dentes autoafiáveis especializados para processar vegetação dura',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Dodge — esquiva lateral rápida que evita ataques corpo a corpo',
        'High Agility — mudanças de direção abruptas que confundem predadores durante perseguições',
        'Fast Digestion — digere alimentos muito mais rápido, permitindo alimentar-se em movimentos curtos',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use o Dodge para desviar de ataques de C1 como Omniraptor e Herrerasaurus',
        'A Fast Digestion permite comer e recuperar stamina rapidamente — mantenha sempre a fome gerenciada',
        'Prefira zonas abertas onde pode usar a agilidade ao máximo',
        'Em grupo, o comportamento errático de múltiplos Dryosaurus confunde predadores',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Literalmente toda criatura maior pode caçar você — vigilância constante é obrigatória',
        'O Dodge tem cooldown — não desperdice em situações de baixo risco',
        'Mantenha sempre uma rota de fuga planejada antes de se alimentar',
        'Carnotaurus é seu maior pesadelo — 52 km/h supera sua velocidade base; use o Dodge para ganhar ângulo',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: pastar Sunchoke (tupinambô) — tubérculos de campos abertos e borda de floresta',
        'Triângulo: consumir Radish (rabanete) — raízes rasteiras de campos e clareiras',
        'Círculo: buscar Wild Ginger (gengibre selvagem) — sub-bosque de florestas fechadas',
        'A Fast Digestion facilita coletar os três nutrientes rapidamente durante rotas de pastagem',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para manter Dodge e velocidade de fuga contínuos',
        '+15% Health Regen — recuperação pós-ataque acelerada',
        '+20% Fracture Resist — menor chance de quebrar pernas durante esquivas',
        'Bônus de Olfato — detecta predadores a distâncias maiores para fugir com antecedência',
        PRIME_NOTE,
      ),
    ),
  },

  // ── Hypsilophodon ─────────────────────────────────────────────────
  {
    title: 'Hypsilophodon',
    slug: 'hypsilophodon',
    category: 'dinosaur',
    summary:
      'O Hypsilophodon é o menor herbívoro de The Isle Evrima, com apenas 50 HP. '
      + 'Sua habilidade Blinding Spit cega temporariamente predadores, '
      + 'e seu tamanho diminuto o torna extremamente difícil de localizar na vegetação.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S1',
    weight: 25,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S1' },
      { tag: 'ornitópodo' },
      { tag: 'suporte' },
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Hypsilophodon foxii é um pequeno ornitópodo do Cretáceo Inferior da Europa. '
        + 'Em The Isle Evrima é o animal de menor peso do roster (25 kg, 50 HP), '
        + 'mas compensa com o Blinding Spit e um tamanho tão diminuto que se torna invisível na vegetação densa.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~130–125 Ma atrás)',
        'Origem: Europa (Formação Wessex — Ilha de Wight, Reino Unido)',
        'Comprimento estimado: 1,5–2,3 m',
        'Peso estimado: 20–30 kg',
        'Um dos mais bem preservados ornitópodos primitivos; anatômia bem conhecida por múltiplos espécimes',
        'Ágil bípede com membros traseiros longos; provavelmente corredor de alta velocidade para seu tamanho',
        'Dentes autoafiáveis para processamento de vegetação variada',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Blinding Spit — cusparada que aplica cegueira temporária no predador, reduzindo drasticamente sua visão',
        'Climb-ish (Jump to low branches) — saltos curtos para galhos baixos, fora do alcance de muitos predadores terrestres',
        'Small Size — tamanho mínimo torna o Hypsilophodon quase invisível em vegetação densa',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use o Blinding Spit para criar janela de fuga quando um predador se aproxima',
        'Esconda-se em vegetação densa — sua escala torna difícil de localizar mesmo de perto',
        'Use Climb-ish para subir a galhos fora do alcance de Omniraptor e Herrerasaurus',
        'Em grupo, múltiplos Hypsilophodon podem encadear Blinding Spits para desorientar predadores maiores',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Com apenas 50 HP, um único ataque de qualquer predador é potencialmente fatal',
        'Herrerasaurus e Omniraptor são os maiores predadores C1 que caçam você — use o Blinding Spit imediatamente',
        'Nunca se aventure em campo aberto sem rota de fuga para vegetação densa',
        'O Climb-ish não é escalada completa — fique atento a predadores que também podem pular',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: consumir Berries (bagas) — frutas de arbustos e bordas de floresta',
        'Triângulo: pastar Marigold (calêndula) — flores de campo aberto',
        'Círculo: buscar Flowers (flores diversas) — flores silvestres de biomas variados',
        'Alimentação rápida e constante em locais cobertos — nunca fique exposto por muito tempo',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — essencial para manter ritmo de fuga e Blinding Spit',
        '+15% Health Regen — recuperação mais rápida mesmo com HP base baixíssimo',
        '+20% Fracture Resist — menor chance de fraturas ao pular para galhos ou cair',
        'Bônus de Olfato — detecta predadores a distâncias maiores para fugir com antecedência',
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
      'O Troodon é um carnívoro C1 de The Isle Evrima, famoso por sua inteligência excepcional '
      + 'e visão noturna aprimorada. Especializado em caça noturna e veneno, é um dos predadores '
      + 'C1 mais perigosos para presas desprevenidas.',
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
      { tag: 'prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Troodon formosus é um dos dinossauros mais inteligentes conhecidos da ciência, '
        + 'do Cretáceo Superior da América do Norte. '
        + 'Em The Isle Evrima é um carnívoro C1 com aproximadamente 50 kg, '
        + 'dotado de visão noturna aprimorada e veneno, tornando-o letal em emboscadas noturnas.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~75 Ma atrás)',
        'Origem: América do Norte (Formação Judith River e Hell Creek)',
        'Comprimento estimado: 2–3,5 m',
        'Peso estimado: 40–60 kg',
        'Cérebro proporcionalmente grande — um dos dinossauros mais inteligentes conhecidos',
        'Olhos grandes e voltados para frente conferiam excelente visão noturna e estereoscópica',
        'Dentes serrilhados com leve curvatura, possivelmente inoculando substâncias tóxicas',
        'Pertence à família Troodontidae, parentes próximos dos dromaeossaurídeos (raptores)',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidades Especiais'),
      ul(
        'Veneno — ataques injetam toxina que causa dano contínuo e reduz a mobilidade da presa',
        'Visão Noturna — enxerga com clareza em condições de baixa luminosidade, vantagem enorme à noite',
        'Furtividade aprimorada — silhueta reduzida e menor ruído de passos ao se mover agachado',
        'Caça em bando — comunicação vocal permite coordenar ataques com outros Troodon',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Prefira caçar à noite ou em áreas de pouca luz — a visão noturna é sua maior vantagem',
        'Use o veneno para enfraquecer a presa antes do ataque decisivo',
        'Ataque presas S1 isoladas; em bando, podem derrubar presas S2 pequenas',
        'Evite confrontos diretos com predadores C2 e C3 — seu HP base é baixo',
        'Mantenha-se em vegetação densa para ocultar a aproximação',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'A noite é sua aliada — evite áreas abertas durante o dia onde predadores maiores têm visibilidade plena',
        'Herrerasaurus e Omniraptor competem pelo mesmo nicho C1 — evite conflito desnecessário',
        'Use o veneno em presas grandes para desgastá-las antes de arriscar mordidas diretas',
        'Mantenha distância de C3 como Tyrannosaurus rex e Deinosuchus — um único ataque pode ser fatal',
      ),
      h2('Sistema Prime'),
      h3('Como Obter Prime'),
      ul(
        'Hexágono: caçar pequenos animais de IA (Small AI) — lagartos e mamíferos noturnos',
        'Triângulo: abater aves ou consumir ovos encontrados em ninhos pelo mapa',
        'Círculo: pescar em córregos rasos à noite — aproveite a visão noturna para vantagem',
        'Alterne entre caça ativa e pesca para preencher os três nutrientes de forma eficiente',
      ),
      h3('Bônus com Dieta Perfeita (patch ' + PATCH + ')'),
      ul(
        '+25% Stamina Regen — mantém o ritmo de perseguição noturna por mais tempo',
        '+15% Health Regen — recuperação pós-combate acelerada, crucial com HP base reduzido',
        '+20% Fracture Resist — menor chance de fraturas em ataques de presas que se defendem',
        'Bônus de Olfato — detecta rastros e presas a distâncias maiores no escuro',
        PRIME_NOTE,
      ),
    ),
  },

]
