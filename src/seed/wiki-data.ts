/**
 * Static seed data for the `wiki-articles` collection — Evrimapedia.
 *
 * All biological data is sourced from established paleontological literature.
 * All in-game data refers to confirmed mechanics present in
 * The Isle: Evrima ONLY — no information from The Isle Legacy.
 *
 * Reference patch: 0.19.0.0
 * Numerical combat stats (damage, bleed, HP) are intentionally omitted because
 * they change frequently between patches. Consult the official patch notes for
 * current values.
 */

// ─── Lexical JSON helpers ─────────────────────────────────────────────────────
// (same shape as in news-data.ts so the Payload richText editor can parse them)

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
const AUTHOR_ID   = 'system'
const AUTHOR_NAME = 'Evrimapedia Staff'

// ─── Wiki seed articles ───────────────────────────────────────────────────────

export const WIKI_SEED: WikiSeedItem[] = [

  // ── Mechanics ───────────────────────────────────────────────────────────────
  {
    title: 'Sistema de Dieta e Cadeia Alimentar',
    slug: 'sistema-dieta-cadeia-alimentar',
    category: 'mechanic',
    summary:
      'Explicação completa do sistema de dieta em The Isle Evrima: como funciona a cadeia alimentar, '
      + 'os tiers de dieta (S1–S3 para herbívoros, C1–C3 para carnívoros) e o papel de cada animal no ecossistema.',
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
        + 'e quem pode comê-la.',
      ),
      h2('Tipos de Dieta'),
      p(
        'Herbívoros (S1–S3) se alimentam de vegetação e são a base da cadeia alimentar. '
        + 'Carnívoros (C1–C3) precisam caçar outros jogadores ou animais de IA. '
        + 'Quanto maior o número do tier, maior e mais poderoso é o animal.',
      ),
      h3('Herbívoros'),
      ul(
        'S1 — Herbívoros pequenos (ex.: Hypsilophodon). Dieta de plantas de baixo crescimento.',
        'S2 — Herbívoros médios (ex.: Gallimimus, Pachycephalosaurus, Tenontosaurus, Beipaosaurus, Diabloceratops). Vegetação mais diversificada.',
        'S3 — Herbívoros grandes (ex.: Parasaurolophus, Iguanodon). Consomem grandes quantidades de vegetação.',
      ),
      h3('Carnívoros'),
      ul(
        'C1 — Carnívoros pequenos (ex.: Herrerasaurus, Dilophosaurus). Caçam principalmente animais S1 e S2.',
        'C2 — Carnívoros médios (ex.: Ceratosaurus, Utahraptor). Podem abater herbívoros de médio porte.',
        'C3 — Carnívoros apex (ex.: Carnotaurus, Allosaurus). Capazes de abater qualquer presa do ecossistema.',
      ),
      h3('Piscívoros e Onívoros'),
      ul(
        'PISC — Piscívoros como Pteranodon e Deinosuchus alimentam-se prioritariamente de peixes e presas aquáticas.',
        'OMN — Onívoros como Gallimimus podem consumir tanto vegetação quanto pequenos animais.',
      ),
      h2('Mecânicas de Sobrevivência'),
      p(
        'Independentemente da dieta, todos os animais precisam gerenciar fome, sede e sangramento. '
        + 'Ataques causam sangramento progressivo — procurar água e descansar é essencial para se recuperar.',
      ),
      h2('Animais de IA'),
      p(
        'O servidor também popula o mapa com animais não-jogadores (IA) como peixes, '
        + 'que servem de alimento para piscívoros e pequenos carnívoros, '
        + 'reduzindo a dependência exclusiva de outros jogadores como fonte de alimento.',
      ),
    ),
  },

  // ── Carnotaurus ─────────────────────────────────────────────────────────────
  {
    title: 'Carnotaurus',
    slug: 'carnotaurus',
    category: 'dinosaur',
    summary:
      'O Carnotaurus (Carnotaurus sastrei) é um carnívoro apex C3 de The Isle Evrima, '
      + 'conhecido pela velocidade excepcional e pelos pequenos chifres sobre os olhos. '
      + 'É um dos predadores mais rápidos do jogo.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C3',
    weight: 1500,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'apex' },
      { tag: 'C3' },
      { tag: 'bípede' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Carnotaurus (Carnotaurus sastrei) é um abelissaurídeo do Cretáceo Superior da América do Sul. '
        + 'Em The Isle Evrima é classificado como carnívoro C3 — o tier mais alto da cadeia alimentar — '
        + 'tornando-o um predador apex capaz de abater qualquer presa do servidor.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~71 milhões de anos atrás)',
        'Origem: Argentina (Formação La Colonia)',
        'Comprimento estimado: 7,5 a 8 metros',
        'Peso estimado: 1.350 a 2.000 kg',
        'Dois chifres ósseos sobre as órbitas oculares — o nome significa "touro devorador de carne"',
        'Bípede; estudos de pegadas indicam alta velocidade de corrida para o seu tamanho',
        'Braços extremamente curtos, mais reduzidos que os do T. rex',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Carnotaurus é um dos carnívoros apex mais populares do jogo. '
        + 'Seu principal diferencial em relação ao Allosaurus é a velocidade — corre mais rápido e é mais ágil na caça, '
        + 'mas possui menos resistência. Recomendado para jogadores que preferem caça ativa com perseguições.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Velocidade é o maior trunfo: use para flanquear presas ou escapar de ameaças',
        'Prefira caçar sozinho ou em duplas — poderoso, mas com menos HP que o Allosaurus',
        'Evite entrar em água profunda; o Deinosuchus é uma ameaça séria',
        'Ideal para caçar Parasaurolophus, Iguanodon e outros herbívoros S3',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Use velocidade para testar a reação de herbívoros antes de atacar de frente',
        'Ataque flancos e pernas para causar sangramento e enfraquecer a presa',
        'Forme grupo com outros Carnotaurus ou Utahraptors para abater presas grandes',
        'Mantenha-se hidratado — o sangramento drena a vida rapidamente',
      ),
    ),
  },

  // ── Allosaurus ──────────────────────────────────────────────────────────────
  {
    title: 'Allosaurus',
    slug: 'allosaurus',
    category: 'dinosaur',
    summary:
      'O Allosaurus é um dos maiores predadores de The Isle Evrima, classificado como C3. '
      + 'Com alta resistência e dano de mordida elevado, domina o ecossistema junto com o Carnotaurus.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C3',
    weight: 1800,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'apex' },
      { tag: 'C3' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Allosaurus fragilis é um terópode alosaurídeo do Jurássico Superior, '
        + 'um dos maiores predadores terrestres do seu tempo. '
        + 'Em The Isle Evrima é um carnívoro C3 reconhecido por sua alta resistência e poder de mordida.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Superior (~155–145 milhões de anos atrás)',
        'Origem: América do Norte (Formação Morrison) e Europa',
        'Comprimento estimado: 8,5 a 12 metros',
        'Peso estimado: 1.500 a 2.000 kg',
        'Dentes serrilhados e recurvados com até 10 cm de comprimento',
        'Visão binocular parcial — predador ativo e emboscador',
        'Crista óssea característica à frente de cada olho',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Allosaurus compete pelo topo da cadeia alimentar junto com o Carnotaurus. '
        + 'É mais lento que o Carnotaurus, mas compensa com maior HP e dano por mordida. '
        + 'É a escolha ideal para jogadores que preferem um estilo de jogo resistente e direto.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Alta resistência permite sustentar confrontos prolongados',
        'Prefere emboscar presas em vez de perseguir — aproveite vegetação densa para se aproximar',
        'Pode enfrentar sozinho a maioria das presas S3',
        'Evite duelos com outros C3 desnecessariamente — lutas apex causam muito dano mútuo',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Procure vegetação densa para emboscar herbívoros',
        'Priorize ataques na cabeça e pescoço para dano máximo',
        'Mantenha-se longe de rios profundos onde o Deinosuchus tem vantagem',
        'Em grupo com outro Allosaurus ou Carnotaurus é possível abater quase qualquer alvo',
      ),
    ),
  },

  // ── Ceratosaurus ────────────────────────────────────────────────────────────
  {
    title: 'Ceratosaurus',
    slug: 'ceratosaurus',
    category: 'dinosaur',
    summary:
      'O Ceratosaurus é um carnívoro C2 de médio porte em The Isle Evrima. '
      + 'Com seu chifre nasal distintivo, é um predador versátil que ocupa o mid-tier da cadeia alimentar.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C2',
    weight: 900,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C2' },
      { tag: 'mid-tier' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Ceratosaurus nasicornis é um ceratossaurídeo do Jurássico Superior, '
        + 'conhecido pelo chifre nasal e pelas pequenas cristas ósseas sobre os olhos. '
        + 'Em The Isle Evrima é classificado como C2, ocupando o mid-tier da cadeia alimentar.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Superior (~153–148 milhões de anos atrás)',
        'Origem: América do Norte (Formação Morrison) e Portugal',
        'Comprimento estimado: 5 a 7 metros',
        'Peso estimado: 600 a 1.000 kg',
        'Chifre nasal característico — provavelmente utilizado em exibição intraespecífica',
        'Corpo relativamente gracioso e ágil para o tamanho',
        'Osteodermas (escudos ósseos) ao longo da linha dorsal da cauda',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Ceratosaurus é um predador mid-tier capaz de caçar herbívoros S1 e S2 com facilidade. '
        + 'Enfrenta herbívoros S3 com dificuldade sem apoio. '
        + 'É uma excelente opção para jogadores intermediários.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Foco em presas S1 e S2: Gallimimus, Pachycephalosaurus, Tenontosaurus',
        'Evite confrontar Carnotaurus ou Allosaurus adultos diretamente',
        'Pode competir com Utahraptor por alimento — conflitos são comuns entre C2',
        'Bom posicionamento é fundamental — use o terreno a seu favor',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Ataque herbívoros S2 isolados preferencialmente',
        'Recue quando estiver gravemente sangrado para recuperação perto de água',
        'Em pares, consegue abater presas S3 menores como o Diabloceratops',
        'Evite o Deinosuchus nos rios — ele é um predador apex aquático',
      ),
    ),
  },

  // ── Utahraptor ──────────────────────────────────────────────────────────────
  {
    title: 'Utahraptor',
    slug: 'utahraptor',
    category: 'dinosaur',
    summary:
      'O Utahraptor é um dromeossaurídeo C2 e um dos maiores raptores do registro fóssil. '
      + 'Em The Isle Evrima é um predador de manada extremamente ágil, especializado em caça cooperativa.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C2',
    weight: 500,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C2' },
      { tag: 'raptor' },
      { tag: 'manada' },
      { tag: 'ágil' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Utahraptor ostrommaysorum é o maior dromeossaurídeo confirmado do registro fóssil norte-americano. '
        + 'Em The Isle Evrima é um carnívoro C2 com excepcional agilidade, especializado na caça em grupo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~126 milhões de anos atrás)',
        'Origem: Utah, EUA (Formação Cedar Mountain)',
        'Comprimento estimado: 5,5 a 7 metros',
        'Peso estimado: 300 a 500 kg',
        'Garra foice no segundo dedo do pé: 22–24 cm de comprimento',
        'Provavelmente possuía penas, conforme evidências de parentes próximos',
        'Inteligência social elevada sugerida pela anatomia craniana',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Utahraptor é o predador de manada por excelência em Evrima. '
        + 'Individualmente enfrenta presas S1 e S2. Em grupos de dois ou mais, '
        + 'pode derrubar herbívoros S3. '
        + 'Sua velocidade e agilidade compensam o menor HP comparado aos C3.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Caçar em manada com 2–4 Utahraptors é a estratégia mais eficaz',
        'Use saltos para alcançar presas em movimento e causar sangramento',
        'Coordene ataques: um ataca a cabeça enquanto outro ataca os flancos',
        'Excelente para caçar Gallimimus — velocidade equivalente permite perseguição eficaz',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Sozinho, prefira presas S1 e S2 isoladas',
        'Em grupo de três ou mais, conseguem enfrentar Parasaurolophus e Iguanodon',
        'Evite Carnotaurus e Allosaurus adultos — C3 mata Utahraptor facilmente',
        'Use vegetação para emboscar — apareça de onde a presa não espera',
        'Mantenha comunicação constante com membros da manada',
      ),
    ),
  },

  // ── Dilophosaurus ────────────────────────────────────────────────────────────
  {
    title: 'Dilophosaurus',
    slug: 'dilophosaurus',
    category: 'dinosaur',
    summary:
      'O Dilophosaurus é um carnívoro C1 de The Isle Evrima com uma habilidade única: '
      + 'o cuspe venenoso que causa sangramento e debilita presas. '
      + 'Excelente para caçadores solitários experientes.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C1',
    weight: 450,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C1' },
      { tag: 'veneno' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Dilophosaurus wetherilli é um terópode do Jurássico Inferior, '
        + 'reconhecido pelas duas cristas paralelas no topo do crânio. '
        + 'Em The Isle Evrima é classificado como C1 com a mecânica única de cuspe venenoso.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Inferior (~193 milhões de anos atrás)',
        'Origem: Arizona, EUA (Formação Kayenta)',
        'Comprimento estimado: 6 a 7 metros',
        'Peso estimado: 400 a 500 kg',
        'Duas cristas cranianas paralelas — provavelmente para exibição ou reconhecimento de espécie',
        'Nota: não há evidência científica de que o Dilophosaurus real cuspisse veneno; esta é uma mecânica de jogo',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Dilophosaurus possui a capacidade de cuspir uma secreção venenosa que causa '
        + 'sangramento e debilita presas. Isso o torna único entre os carnívoros — '
        + 'pode enfraquecer alvos maiores antes de se aproximar para o ataque final.',
      ),
      h3('Habilidade: Cuspe Venenoso'),
      ul(
        'O veneno causa sangramento progressivo na presa afetada',
        'Útil para fugir de predadores maiores: cuspe para debilitar, depois recue',
        'Permite engajar presas ligeiramente acima do esperado para o seu tier',
        'Tem recarga — use estrategicamente',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Ideal para estilo hit-and-run (acerta e recua)',
        'Use veneno para abrir distância de predadores C2 e C3',
        'Presas ideais: Hypsilophodon, Gallimimus jovem, Tenontosaurus juvenil',
        'Evite confronto direto com Utahraptor ou Ceratosaurus adultos',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Treine a pontaria do cuspe — alcance e precisão são essenciais',
        'Nunca entre em confronto direto se puder debilitar a presa primeiro',
        'Boa velocidade — fuja quando a situação ficar desfavorável',
        'Use vegetação densa como cobertura contra predadores maiores',
      ),
    ),
  },

  // ── Herrerasaurus ────────────────────────────────────────────────────────────
  {
    title: 'Herrerasaurus',
    slug: 'herrerasaurus',
    category: 'dinosaur',
    summary:
      'O Herrerasaurus é o menor carnívoro bípede jogável em The Isle Evrima, classificado como C1. '
      + 'Recomendado para jogadores novos aprenderem as mecânicas de caça e sobrevivência.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'C1',
    weight: 250,
    tags: [
      { tag: 'carnívoro' },
      { tag: 'C1' },
      { tag: 'iniciante' },
      { tag: 'triássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Herrerasaurus ischigualastensis é um dos dinossauros carnívoros mais primitivos do registro fóssil, '
        + 'do Triássico Superior da Argentina. '
        + 'Em The Isle Evrima é o menor carnívoro bípede jogável, classificado como C1.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Triássico Superior (~231 milhões de anos atrás)',
        'Origem: San Juan, Argentina (Formação Ischigualasto)',
        'Comprimento estimado: 4 a 6 metros',
        'Peso estimado: 200 a 350 kg',
        'Considerado um dos primeiros dinossauros predadores — anatomia primitiva',
        'Mandíbula com articulação interna flexível para agarrar presas',
        'Classificação taxonômica ainda debatida; provavelmente basal em relação aos Theropoda',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Herrerasaurus é o ponto de entrada para jogadores que querem experimentar o lado predador do jogo. '
        + 'Menor porte significa menor HP e dano, mas também menor tempo de crescimento. '
        + 'Excelente para aprender as mecânicas de caça e sobrevivência.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Concentre-se em presas S1: Hypsilophodon e animais de IA pequenos',
        'Em grupos de 2–3, pode atacar presas S2 com eficácia',
        'Ideal para aprender as mecânicas de sangramento, fome e sede',
        'Observe carnívoros maiores para aprender comportamento de caça',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Mantenha-se longe de Utahraptor, Ceratosaurus e qualquer carnívoro C3',
        'Use vegetação densa para se esconder — você é pequeno o suficiente',
        'Filhotes são presas fáceis para qualquer predador — seja extremamente cauteloso',
        'Forme grupo com outros Herrerasaurus para aumentar as chances de sobrevivência',
      ),
    ),
  },

  // ── Parasaurolophus ──────────────────────────────────────────────────────────
  {
    title: 'Parasaurolophus',
    slug: 'parasaurolophus',
    category: 'dinosaur',
    summary:
      'O Parasaurolophus é um hadrossaurídeo S3 de grande porte em The Isle Evrima. '
      + 'Possui crista oca que pode ser usada para vocalização e alerta da manada. '
      + 'É uma das presas favoritas dos carnívoros apex.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S3',
    weight: 2500,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S3' },
      { tag: 'hadrossaurídeo' },
      { tag: 'manada' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Parasaurolophus walkeri é um hadrossaurídeo do Cretáceo Superior, '
        + 'reconhecido pela sua crista craniana tubular alongada. '
        + 'Em The Isle Evrima é classificado como herbívoro S3 — '
        + 'tornando-o alvo prioritário de predadores C3.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~76–73 milhões de anos atrás)',
        'Origem: América do Norte (Formações Dinosaur Park e Kaiparowits)',
        'Comprimento estimado: 9 a 10 metros',
        'Peso estimado: 2.000 a 3.500 kg',
        'Crista craniana oca: funcionava como ressonador de som para comunicação e reconhecimento de espécie',
        'Locomoção: bípede e quadrúpede — podia alternar entre os dois',
        'Centenas de dentes compactados formando bateria dental eficiente para triturar vegetação',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Parasaurolophus é uma das presas de maior porte disponíveis. '
        + 'A vocalização pode alertar aliados sobre predadores próximos. '
        + 'Viver em manada é essencial para a sobrevivência.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Sempre se mova em manada — isolado é extremamente vulnerável a carnívoros apex',
        'Use a vocalização para alertar o grupo sobre predadores próximos',
        'Procure fontes de água — vital para herbívoros grandes, mas atenção ao Deinosuchus',
        'Aprenda rotas seguras do mapa — evite caminhos estreitos onde predadores emboscam',
      ),
      h3('Defesa'),
      ul(
        'Pode usar o corpo para empurrar predadores menores',
        'Em manada, herbívoros grandes podem intimidar ou ferir predadores solo',
        'A fuga ainda é a melhor defesa — utilize velocidade para criar distância',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Nunca se afaste da manada sozinho, especialmente perto de água',
        'Observe o comportamento dos carnívoros antes de se expor',
        'Procure servidores com populações equilibradas de herbívoros e carnívoros',
      ),
    ),
  },

  // ── Iguanodon ────────────────────────────────────────────────────────────────
  {
    title: 'Iguanodon',
    slug: 'iguanodon',
    category: 'dinosaur',
    summary:
      'O Iguanodon é um herbívoro S3 de grande porte em The Isle Evrima, '
      + 'notável pelo espinho polegar que pode ser usado como defesa. '
      + 'É uma das espécies mais resistentes entre os herbívoros jogáveis.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S3',
    weight: 3500,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S3' },
      { tag: 'iguanodontídeo' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Iguanodon bernissartensis é um iguanodontídeo do Cretáceo Inferior, '
        + 'um dos primeiros grandes dinossauros descobertos pela ciência. '
        + 'Em The Isle Evrima é um herbívoro S3 de grande porte com espinhos polegares '
        + 'que conferem capacidade defensiva única.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~140–110 milhões de anos atrás)',
        'Origem: Europa (Bélgica, Inglaterra, Alemanha) e possivelmente América do Norte',
        'Comprimento estimado: 10 a 13 metros',
        'Peso estimado: 3.000 a 4.500 kg',
        'Espinho polegar: osso cônico rígido — provavelmente usado para defesa e manipulação de alimento',
        'Locomoção: bípede e quadrúpede — frequentemente em quatro patas no deslocamento',
        'Habilidade de se sustentar nas patas traseiras para alcançar folhagem alta',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Iguanodon é um dos herbívoros S3 mais resistentes. '
        + 'O espinho polegar pode ser usado ativamente para ferir predadores em confronto. '
        + 'Apesar de ser presa de tier alto, pode se defender razoavelmente quando necessário.',
      ),
      h3('Defesa com Espinho Polegar'),
      ul(
        'O espinho é uma ferramenta defensiva real no jogo — contra-ataque predadores',
        'Funciona melhor contra C1 e C2 que tentam caçar sozinhos',
        'Contra C3 em grupo, a fuga continua sendo a melhor opção',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Mantenha-se em grupos de outros herbívoros S3 para dissuadir ataques',
        'Use terreno elevado — predadores têm mais dificuldade em flanquear em morros',
        'Gerencie bem fome e sede: o Iguanodon consome bastante recursos pela sua massa',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Não confronte Carnotaurus ou Allosaurus adultos sem apoio',
        'Procure áreas com vegetação abundante e fontes de água próximas',
        'Em manadas mistas com Parasaurolophus a proteção coletiva é muito maior',
      ),
    ),
  },

  // ── Diabloceratops ───────────────────────────────────────────────────────────
  {
    title: 'Diabloceratops',
    slug: 'diabloceratops',
    category: 'dinosaur',
    summary:
      'O Diabloceratops é um ceratopsídeo herbívoro S2 de médio porte em The Isle Evrima. '
      + 'Seus chifres ornamentais conferem capacidade defensiva ativa contra predadores.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S2',
    weight: 1000,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S2' },
      { tag: 'ceratopsídeo' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Diabloceratops eatoni é um ceratopsídeo do Cretáceo Superior de Utah, EUA, '
        + 'pertencente a uma linhagem primitiva antes dos gigantes como Triceratops. '
        + 'Em The Isle Evrima é classificado como herbívoro S2.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~81 milhões de anos atrás)',
        'Origem: Utah, EUA (Formação Wahweap)',
        'Comprimento estimado: 5 a 6 metros',
        'Peso estimado: 1.000 a 1.800 kg',
        'Gola óssea com dois grandes chifres voltados para cima — provavelmente em exibição e combate intraespecífico',
        'Pequeno chifre nasal característico',
        'Um dos maiores ceratopsídeos centrossauríneos conhecidos',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Diabloceratops é um herbívoro S2 de médio porte. '
        + 'Seus chifres conferem defesa ativa contra predadores. '
        + 'É uma escolha sólida para quem quer jogar como herbívoro sem a vulnerabilidade de animais menores.',
      ),
      h3('Defesa'),
      ul(
        'Os chifres podem ser usados para atacar predadores que se aproximam de frente',
        'Eficaz contra C1 (Herrerasaurus, Dilophosaurus) que tentam atacar sozinhos',
        'Contra C3 (Carnotaurus, Allosaurus) sem apoio, a fuga é recomendada',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Movimentação em pequenos grupos aumenta a segurança',
        'Prefira áreas abertas onde pode ver predadores se aproximando',
        'Combina bem em manadas mistas com outros S2 como Gallimimus',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Aprenda a usar o ataque de chifre no momento certo — fora de tempo deixa você exposto',
        'Mantenha distância de rios — o Deinosuchus é perigoso mesmo para herbívoros médios',
        'Áreas abertas favorecem sua visão periférica contra emboscadas',
      ),
    ),
  },

  // ── Pachycephalosaurus ───────────────────────────────────────────────────────
  {
    title: 'Pachycephalosaurus',
    slug: 'pachycephalosaurus',
    category: 'dinosaur',
    summary:
      'O Pachycephalosaurus é um herbívoro S2 famoso pelo crânio em domo. '
      + 'Em The Isle Evrima pode usar um ataque de cabeçada que causa dano e derruba predadores.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S2',
    weight: 450,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S2' },
      { tag: 'marginocéfalo' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Pachycephalosaurus wyomingensis é um marginocéfalo do Cretáceo Superior, '
        + 'famoso pelo crânio em forma de domo com até 25 cm de espessura. '
        + 'Em The Isle Evrima é um herbívoro S2 com mecânica de cabeçada única.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~70–66 milhões de anos atrás)',
        'Origem: América do Norte (Wyoming, Montana, Dakota do Sul)',
        'Comprimento estimado: 4,5 a 5 metros',
        'Peso estimado: 300 a 500 kg',
        'Crânio em domo: osso craniano com até 25 cm de espessura',
        'Hipótese mais aceita: combate intraespecífico entre machos e possivelmente defesa',
        'Pequenas espinhas ao redor do domo e nas bochechas',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Pachycephalosaurus possui um ataque de cabeçada que causa dano significativo '
        + 'e pode fazer predadores recuar. '
        + 'É uma escolha divertida para jogadores que querem mecânica de combate ativa como herbívoro.',
      ),
      h3('Ataque: Cabeçada'),
      ul(
        'A cabeçada causa dano e pode atordoar brevemente predadores menores',
        'Eficaz contra C1 e predadores solitários de C2 que se aproximam de frente',
        'Tem cooldown — use no momento certo para máximo impacto',
        'Contra C3 ou grupos de predadores, a fuga é sempre preferível',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Bom para jogadores intermediários que querem aprender mecânicas de defesa',
        'Agilidade razoável — pode escapar de muitos predadores com manobras rápidas',
        'Procure fontes de vegetação abundante e mantenha a saúde sempre alta',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Nunca use a cabeçada precipitadamente — o cooldown pode deixar você vulnerável',
        'Mova-se em grupos com outros herbívoros S2 para dissuadir ataques',
        'Áreas com muitas árvores e arbustos oferecem cobertura para escapar de perseguições',
      ),
    ),
  },

  // ── Deinosuchus ──────────────────────────────────────────────────────────────
  {
    title: 'Deinosuchus',
    slug: 'deinosuchus',
    category: 'dinosaur',
    summary:
      'O Deinosuchus é o predador apex semi-aquático de The Isle Evrima — um crocodiliano gigante do Cretáceo. '
      + 'Domina rios e lagos e é extremamente perigoso para qualquer dinossauro que se aproxime da água.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'PISC',
    weight: 2500,
    tags: [
      { tag: 'apex' },
      { tag: 'aquático' },
      { tag: 'PISC' },
      { tag: 'crocodiliano' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Deinosuchus é um crocodiliano gigante do Cretáceo Superior da América do Norte. '
        + 'Em The Isle Evrima é o predador apex dos ambientes aquáticos — '
        + 'controlando rios, lagos e zonas ribeirinhas. '
        + 'É considerado um dos animais mais perigosos do servidor.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~82–75 milhões de anos atrás)',
        'Origem: América do Norte (vários estados dos EUA e México)',
        'Comprimento estimado: 8 a 12 metros (estimativas variam)',
        'Peso estimado: 1.000 a 8.750 kg (grande incerteza nas estimativas)',
        'Um dos maiores crocodilianos conhecidos do registro fóssil',
        'Dentição com dentes largos e arredondados para esmagamento ósseo',
        'Frequentava ambientes costeiros e fluviais; possível predador de dinossauros nas margens',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Deinosuchus é o mestre dos ambientes aquáticos. '
        + 'Sua mecânica de imersão permite que fique submerso esperando presas. '
        + 'É um dos predadores mais temidos pois qualquer espécie precisa beber água.',
      ),
      h3('Mecânica de Camuflagem Aquática'),
      ul(
        'Pode ficar parcialmente submerso — camuflado para presas desatentas',
        'O ataque-surpresa da água é devastador: arrastar a presa para o fundo causa dano massivo',
        'Mesmo carnívoros apex como Carnotaurus e Allosaurus devem evitar rios com Deinosuchus',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Paciência é a chave: espere presas se aproximarem da água para beber',
        'Controle rios estratégicos do mapa para maximizar oportunidades de caça',
        'Em terra é mais lento — evite perseguições longas fora d\'água',
      ),
      h2('Como se Proteger do Deinosuchus'),
      ul(
        'Nunca beba água sem verificar os arredores visualmente',
        'Deixe membros da manada de vigia ao beber',
        'Prefira pontos de água com longa visibilidade e sem vegetação submersa',
        'Se atacado, tente alcançar a margem imediatamente — o Deino perde vantagem em terra',
      ),
    ),
  },

  // ── Pteranodon ───────────────────────────────────────────────────────────────
  {
    title: 'Pteranodon',
    slug: 'pteranodon',
    category: 'dinosaur',
    summary:
      'O Pteranodon é o único pterossauro jogável confirmado em The Isle Evrima. '
      + 'Voa livremente pelo mapa e alimenta-se de peixes. '
      + 'Oferece uma perspectiva completamente diferente de jogo.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'PISC',
    weight: 25,
    tags: [
      { tag: 'pterossauro' },
      { tag: 'PISC' },
      { tag: 'voador' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Pteranodon longiceps é um pterossauro do Cretáceo Superior que habita os céus de The Isle Evrima. '
        + 'Apesar de não ser um dinossauro tecnicamente (é um réptil voador), '
        + 'é jogável como espécie do ecossistema aéreo do jogo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~88–80 milhões de anos atrás)',
        'Origem: América do Norte (Formação Niobrara)',
        'Envergadura estimada: 5 a 7,5 metros (adultos)',
        'Peso estimado: 20 a 35 kg',
        'Crista craniana proeminente — varia entre machos (grande) e fêmeas (menor)',
        'Sem dentes — bico pontudo adaptado para capturar peixes',
        'Excelente planador com alto índice de eficiência no ar',
        'Locomoção terrestre: quadrúpede ao pousar (similar a morcegos modernos)',
      ),
      h2('No Jogo (The Isle: Evrima)'),
      p(
        'O Pteranodon oferece experiência de jogo única: voo livre, perspectiva aérea e dieta de peixes. '
        + 'É extremamente vulnerável em terra, mas no ar tem mobilidade incomparável.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Alimente-se pescando: sobrevoe corpos d\'água e mergulhe para capturar peixes',
        'Use a altitude como proteção — voar alto é seguro na maioria das situações',
        'Pouse apenas em locais seguros e elevados (penhascos, copas de árvores)',
        'Evite o solo — é extremamente vulnerável a predadores terrestres',
      ),
      h3('Crescimento'),
      ul(
        'Filhotes são muito pequenos e vulneráveis — permaneça em locais altos',
        'O crescimento aumenta envergadura e eficiência no voo',
        'Adultos conseguem voar por longos períodos sem pousar',
      ),
      h2('Dicas de Sobrevivência'),
      ul(
        'Nunca pouse perto de carnívoros ativos — um Carnotaurus pode alcançar você rapidamente',
        'Pescar em grupos aumenta a segurança perto de corpos d\'água com Deinosuchus',
        'Use a perspectiva aérea para informar sua manada terrestre sobre posições de predadores',
      ),
    ),
  },
]
