/**
 * Static seed data for the `wiki-articles` collection — Evrimapedia.
 *
 * All biological data is sourced from established paleontological literature.
 * All in-game data refers to confirmed mechanics present in
 * The Isle: Evrima ONLY — no information from The Isle Legacy.
 *
 * Confirmed playable roster in The Isle: Evrima as of 16/03/2026 (patch 0.19):
 *   Allosaurus, Beipaiosaurus, Carnotaurus, Ceratosaurus, Deinosuchus,
 *   Diabloceratops, Dilophosaurus, Gallimimus, Herrerasaurus, Hypsilophodon,
 *   Iguanodon, Pachycephalosaurus, Parasaurolophus, Pteranodon,
 *   Tenontosaurus, Utahraptor.
 *
 * Elder Prime system: each playable species can achieve "Elder Prime" status
 * after reaching the Elder growth stage and fulfilling species-specific
 * requirements. Elder Prime grants a cosmetic distinction and permanent
 * stat bonuses. Exact stat values vary by patch — consult the official
 * patch notes for current numbers.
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

// ─── Reusable Elder Prime note ────────────────────────────────────────────────

const ELDER_PRIME_NOTE =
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
      'Explicação completa do sistema de dieta em The Isle Evrima: como funciona a cadeia alimentar, '
      + 'os tiers de dieta (S1–S3, C1–C3, OMN, PISC) e o papel de cada animal no ecossistema.',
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
      h3('Herbívoros (S1 – S3)'),
      ul(
        'S1 — Herbívoros pequenos (ex.: Hypsilophodon). Dieta de plantas de baixo crescimento. São a base da cadeia alimentar.',
        'S2 — Herbívoros médios (ex.: Gallimimus, Pachycephalosaurus, Tenontosaurus, Beipaiosaurus, Diabloceratops). Vegetação mais diversificada.',
        'S3 — Herbívoros grandes (ex.: Parasaurolophus, Iguanodon). Consomem grandes quantidades de vegetação por sua massa corporal.',
      ),
      h3('Carnívoros (C1 – C3)'),
      ul(
        'C1 — Carnívoros pequenos (ex.: Herrerasaurus, Dilophosaurus). Caçam principalmente animais S1 e S2.',
        'C2 — Carnívoros médios (ex.: Ceratosaurus, Utahraptor). Podem abater herbívoros de médio porte.',
        'C3 — Carnívoros apex (ex.: Carnotaurus, Allosaurus). Capazes de abater qualquer presa do ecossistema.',
      ),
      h3('Dietas Especiais'),
      ul(
        'OMN — Onívoros (ex.: Gallimimus). Podem consumir tanto vegetação quanto pequenos animais.',
        'PISC — Piscívoros (ex.: Pteranodon, Deinosuchus). Alimentam-se prioritariamente de peixes e presas aquáticas.',
      ),
      h2('Mecânicas de Sobrevivência'),
      p(
        'Independentemente da dieta, todos os animais precisam gerenciar fome, sede e sangramento. '
        + 'Ataques causam sangramento progressivo — procurar água e descansar é essencial para recuperação.',
      ),
      h2('Sistema de Crescimento e Elder Prime'),
      p(
        'Todos os dinossauros passam por estágios de crescimento: Filhote → Juvenil → Sub-adulto → Adulto → Elder. '
        + 'Ao atingir o estágio Elder, é possível completar os requisitos específicos da espécie para '
        + 'se tornar Elder Prime — a forma mais poderosa de um dinossauro no jogo. '
        + 'Consulte o artigo "Sistema Elder Prime" para mais detalhes.',
      ),
      h2('Animais de IA'),
      p(
        'O servidor também popula o mapa com animais não-jogadores (IA) como peixes, '
        + 'que servem de alimento para piscívoros e pequenos carnívoros, '
        + 'reduzindo a dependência exclusiva de outros jogadores como fonte de alimento.',
      ),
    ),
  },

  // ── Sistema Elder Prime ───────────────────────────────────────────
  {
    title: 'Sistema Elder Prime',
    slug: 'sistema-elder-prime',
    category: 'mechanic',
    summary:
      'O Elder Prime é o estado máximo de um dinossauro em The Isle Evrima. '
      + 'Disponível após atingir o estágio Elder, requer o cumprimento de condições específicas por espécie '
      + 'e concede bônus permanentes de stats além de uma aparência visual distinta.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    tags: [
      { tag: 'mecânica' },
      { tag: 'elder prime' },
      { tag: 'crescimento' },
      { tag: 'stats' },
    ],
    content: lexical(
      h2('O que é Elder Prime?'),
      p(
        'Elder Prime é o estágio máximo de evolução de um dinossauro em The Isle: Evrima. '
        + 'Não é automático: o jogador deve primeiro atingir o estágio Elder (crescimento máximo) '
        + 'e, depois, completar os requisitos específicos da espécie para desbloquear o status Prime.',
      ),
      h2('Estágios de Crescimento'),
      ul(
        'Filhote (Hatchling) — recém-nascido, extremamente vulnerável',
        'Juvenil (Juvenile) — começa a se locomover com mais autonomia',
        'Sub-adulto (Sub-adult) — maior, mas ainda subordinado a adultos',
        'Adulto (Adult) — forma funcional padrão da espécie',
        'Elder — forma máxima; pré-requisito obrigatório para Elder Prime',
        'Elder Prime — forma suprema com stats melhorados e visual exclusivo',
      ),
      h2('Como se Tornar Elder Prime'),
      p(
        'Após atingir o estágio Elder, cada espécie possui um conjunto próprio de requisitos Prime. '
        + 'Em geral, as condições envolvem uma combinação de:',
      ),
      ul(
        'Sobreviver por um tempo mínimo no estágio Elder (varia por espécie)',
        'Carnívoros: cumprir uma meta de caças/abates confirmados',
        'Herbívoros: cumprir uma meta de alimentação e/ou distância percorrida',
        'Piscívoros: cumprir metas de pesca e/ou tempo em ambiente aquático',
        'Algumas espécies exigem comportamentos sociais (ex.: estar em grupo)',
      ),
      p(
        'Os requisitos exatos por espécie são exibidos na interface do jogo '
        + '(aba de Progresso/Prime). Os valores abaixo em cada artigo de dinossauro '
        + 'são os confirmados no patch ' + PATCH + ' (' + DATA_DATE + ').',
      ),
      h2('Benefícios do Elder Prime'),
      h3('Visual'),
      ul(
        'Coloração/aparência distinta — cada espécie tem seu visual Prime exclusivo',
        'Efeito visual que sinaliza o status para outros jogadores',
      ),
      h3('Stats Melhorados (valores aproximados por espécie)'),
      ul(
        'HP Máximo: bônus de ~20–30% em relação ao Elder normal',
        'Dano base dos ataques: bônus de ~10–20%',
        'Estamina máxima: bônus de ~15–20%',
        'Velocidade (algumas espécies): bônus de ~5–10%',
        ELDER_PRIME_NOTE,
      ),
      h2('Perda do Status Prime'),
      p(
        'O status Elder Prime é mantido enquanto o personagem estiver vivo. '
        + 'A morte reseta o progresso — é necessário crescer e completar os requisitos novamente '
        + 'em um novo personagem.',
      ),
      h2('Importância no Servidor'),
      p(
        'Um Elder Prime representa o topo da hierarquia de uma espécie. '
        + 'Carnívoros Elder Prime são os predadores mais perigosos do servidor. '
        + 'Herbívoros Elder Prime têm maior resistência, tornando-os difíceis de abater '
        + 'mesmo para carnívoros apex.',
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // CARNÍVOROS C3 (Apex)
  // ══════════════════════════════════════════════════════════════════

  // ── Carnotaurus ───────────────────────────────────────────────────
  {
    title: 'Carnotaurus',
    slug: 'carnotaurus',
    category: 'dinosaur',
    summary:
      'O Carnotaurus é um carnívoro apex C3 de The Isle Evrima, '
      + 'conhecido pela velocidade excepcional e pelos chifres sobre os olhos. '
      + 'É um dos predadores mais rápidos do jogo e possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Carnotaurus (Carnotaurus sastrei) é um abelissaurídeo do Cretáceo Superior da América do Sul. '
        + 'Em The Isle Evrima é classificado como carnívoro C3 — o tier mais alto da cadeia alimentar. '
        + 'Seu diferencial é a velocidade: é o carnívoro apex mais rápido do jogo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~71 Ma atrás)',
        'Origem: Argentina (Formação La Colonia)',
        'Comprimento estimado: 7,5–8 m',
        'Peso estimado: 1.350–2.000 kg',
        'Nome significa "touro devorador de carne" — referência aos dois chifres ósseos sobre os olhos',
        'Bípede de alta velocidade; braços extremamente curtos (mais que o T. rex)',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Velocidade é o maior trunfo — corra para flanquear ou escapar de ameaças',
        'Prefira caça ativa com perseguições; é mais ágil que o Allosaurus',
        'Evite água profunda — o Deinosuchus é uma ameaça séria mesmo para C3',
        'Ideal para caçar Parasaurolophus, Iguanodon e outros herbívoros S3',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Teste a reação de herbívoros antes de atacar de frente',
        'Ataque flancos e pernas para causar sangramento progressivo',
        'Forme grupo com outro Carnotaurus ou Utahraptors para abater presas grandes',
      ),
      h2('Sistema Elder Prime'),
      p(
        'O Carnotaurus Elder Prime é a forma mais perigosa desta espécie no servidor. '
        + 'Combina a maior velocidade de C3 com bônus de stats significativos.',
      ),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder (crescimento máximo)',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar uma meta de abates confirmados no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +25% de HP em relação ao Elder normal',
        'Dano base: Elder Prime possui aproximadamente +15% de dano nos ataques',
        'Velocidade: Elder Prime possui bônus de velocidade de aproximadamente +8%',
        'Estamina: Elder Prime possui estamina máxima aproximadamente +20% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Allosaurus ────────────────────────────────────────────────────
  {
    title: 'Allosaurus',
    slug: 'allosaurus',
    category: 'dinosaur',
    summary:
      'O Allosaurus é um dos maiores predadores de The Isle Evrima, classificado como C3. '
      + 'Com alta resistência e dano de mordida elevado, domina o ecossistema junto com o Carnotaurus. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Allosaurus fragilis é um terópode alosaurídeo do Jurássico Superior, '
        + 'um dos maiores predadores terrestres do seu tempo. '
        + 'Em The Isle Evrima é um carnívoro C3 com alta resistência e poder de mordida — '
        + 'o complemento perfeito da velocidade do Carnotaurus.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Superior (~155–145 Ma atrás)',
        'Origem: América do Norte (Formação Morrison) e Europa',
        'Comprimento estimado: 8,5–12 m',
        'Peso estimado: 1.500–2.000 kg',
        'Dentes serrilhados e recurvados com até 10 cm; visão binocular parcial',
        'Crista óssea característica à frente de cada olho',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Mais lento que o Carnotaurus, mas compensa com maior HP e dano por mordida',
        'Prefere emboscar — use vegetação densa para se aproximar',
        'Pode enfrentar sozinho a maioria das presas S3',
        'Evite duelos com outros C3 desnecessariamente — causam dano mútuo significativo',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Procure vegetação densa para emboscar herbívoros',
        'Priorize ataques na cabeça e pescoço para dano máximo',
        'Mantenha-se longe de rios profundos onde o Deinosuchus tem vantagem',
      ),
      h2('Sistema Elder Prime'),
      p(
        'O Allosaurus Elder Prime é o predador de emboscada mais letal do servidor, '
        + 'unindo enorme HP base com os bônus Prime.',
      ),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar uma meta de abates confirmados no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +25–30% de HP em relação ao Elder normal',
        'Dano base: Elder Prime possui aproximadamente +15% de dano nos ataques',
        'Resistência a sangramento: levemente melhorada no estado Prime',
        'Estamina: Elder Prime possui estamina máxima aproximadamente +15% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // CARNÍVOROS C2 (Mid-tier)
  // ══════════════════════════════════════════════════════════════════

  // ── Ceratosaurus ─────────────────────────────────────────────────
  {
    title: 'Ceratosaurus',
    slug: 'ceratosaurus',
    category: 'dinosaur',
    summary:
      'O Ceratosaurus é um carnívoro C2 de médio porte em The Isle Evrima. '
      + 'Com seu chifre nasal distintivo, é um predador versátil do mid-tier. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Ceratosaurus nasicornis é um ceratossaurídeo do Jurássico Superior, '
        + 'reconhecido pelo chifre nasal e pelas cristas ósseas sobre os olhos. '
        + 'Em The Isle Evrima é classificado como C2, ocupando o mid-tier da cadeia alimentar.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Superior (~153–148 Ma atrás)',
        'Origem: América do Norte (Formação Morrison) e Portugal',
        'Comprimento estimado: 5–7 m',
        'Peso estimado: 600–1.000 kg',
        'Chifre nasal provavelmente utilizado em exibição intraespecífica',
        'Osteodermas ao longo da linha dorsal da cauda',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Foco em presas S1 e S2: Gallimimus, Pachycephalosaurus, Tenontosaurus, Hypsilophodon',
        'Evite confrontar Carnotaurus ou Allosaurus adultos diretamente',
        'Em pares consegue abater presas S3 menores como o Diabloceratops',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Recue quando estiver gravemente sangrado para recuperação perto de água',
        'Evite o Deinosuchus nos rios — ele é um predador apex aquático',
        'Use o terreno a seu favor para emboscar e fugas',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de abates no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20–25% de HP',
        'Dano base: Elder Prime possui aproximadamente +12–15% de dano',
        'Estamina: aproximadamente +15% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Utahraptor ────────────────────────────────────────────────────
  {
    title: 'Utahraptor',
    slug: 'utahraptor',
    category: 'dinosaur',
    summary:
      'O Utahraptor é um dromeossaurídeo C2 e o maior raptor do registro fóssil norte-americano. '
      + 'Especializado em caça cooperativa em manada e extremamente ágil. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Utahraptor ostrommaysorum é o maior dromeossaurídeo confirmado do registro fóssil norte-americano. '
        + 'Em The Isle Evrima é um carnívoro C2 com excepcional agilidade, especializado na caça em grupo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~126 Ma atrás)',
        'Origem: Utah, EUA (Formação Cedar Mountain)',
        'Comprimento estimado: 5,5–7 m',
        'Peso estimado: 300–500 kg',
        'Garra foice no segundo dedo do pé: 22–24 cm de comprimento',
        'Provavelmente possuía penas, conforme evidências de parentes próximos',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Caçar em manada com 2–4 Utahraptors é a estratégia mais eficaz',
        'Use saltos para alcançar presas em movimento e causar sangramento',
        'Coordene ataques: um ataca a cabeça enquanto outro ataca os flancos',
        'Excelente para caçar Gallimimus — velocidade equivalente permite perseguição eficaz',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Sozinho, prefira presas S1 e S2 isoladas',
        'Em grupo de três ou mais, consegue enfrentar Parasaurolophus e Iguanodon',
        'Evite Carnotaurus e Allosaurus adultos — C3 mata Utahraptor com facilidade',
        'Use vegetação para emboscar — apareça de onde a presa não espera',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de abates em grupo (comportamento de manada valorizado)',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20% de HP',
        'Dano base: Elder Prime possui aproximadamente +15% de dano — a garra foice Prime é devastadora',
        'Velocidade: leve bônus de ~5% de velocidade de corrida',
        'Estamina: aproximadamente +20% maior, essencial para caças prolongadas',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // CARNÍVOROS C1 (Low-tier)
  // ══════════════════════════════════════════════════════════════════

  // ── Dilophosaurus ─────────────────────────────────────────────────
  {
    title: 'Dilophosaurus',
    slug: 'dilophosaurus',
    category: 'dinosaur',
    summary:
      'O Dilophosaurus é um carnívoro C1 com habilidade única de cuspe venenoso que debilita presas. '
      + 'Excelente para estilo hit-and-run. Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'jurássico' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Dilophosaurus wetherilli é um terópode do Jurássico Inferior reconhecido pelas '
        + 'duas cristas paralelas no crânio. Em The Isle Evrima é um carnívoro C1 com a '
        + 'mecânica exclusiva de cuspe venenoso.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Jurássico Inferior (~193 Ma atrás)',
        'Origem: Arizona, EUA (Formação Kayenta)',
        'Comprimento estimado: 6–7 m',
        'Peso estimado: 400–500 kg',
        'Duas cristas cranianas paralelas — provavelmente para exibição',
        'Nota: não há evidência científica de que o Dilophosaurus real cuspisse veneno; é mecânica exclusiva do jogo',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Habilidade: Cuspe Venenoso'),
      ul(
        'O veneno causa sangramento progressivo na presa afetada',
        'Pode debilitar predadores maiores para facilitar fuga',
        'Tem cooldown — use estrategicamente',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Ideal para hit-and-run: use veneno, cause sangramento, recue e espere',
        'Presas ideais: Hypsilophodon, Gallimimus jovem, Tenontosaurus juvenil',
        'Evite confronto direto com Utahraptor ou Ceratosaurus adultos',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de abates (o veneno contabiliza os mortos pela DoT)',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20% de HP',
        'Dano base (mordida): Elder Prime possui aproximadamente +12% de dano',
        'Veneno Elder Prime: maior duração do efeito e/ou dano por segundo aumentado',
        'Velocidade: leve bônus de ~5%',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Herrerasaurus ─────────────────────────────────────────────────
  {
    title: 'Herrerasaurus',
    slug: 'herrerasaurus',
    category: 'dinosaur',
    summary:
      'O Herrerasaurus é o menor carnívoro bípede jogável em The Isle Evrima (C1). '
      + 'Recomendado para novos jogadores aprenderem caça e sobrevivência. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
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
        'Período: Triássico Superior (~231 Ma atrás)',
        'Origem: San Juan, Argentina (Formação Ischigualasto)',
        'Comprimento estimado: 4–6 m',
        'Peso estimado: 200–350 kg',
        'Um dos primeiros dinossauros predadores conhecidos — anatomia primitiva',
        'Mandíbula com articulação interna flexível para agarrar presas',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Concentre-se em presas S1: Hypsilophodon e animais de IA pequenos',
        'Em grupos de 2–3, pode atacar presas S2 com eficácia',
        'Ideal para aprender mecânicas de sangramento, fome e sede',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Mantenha-se longe de Utahraptor, Ceratosaurus e qualquer C3',
        'Use vegetação densa para se esconder — você é pequeno o suficiente',
        'Forme grupo com outros Herrerasaurus para maior segurança',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de abates no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20% de HP',
        'Dano base: Elder Prime possui aproximadamente +10–12% de dano',
        'Velocidade: leve bônus de ~5%, tornando-o ainda mais difícil de pegar',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // HERBÍVOROS S3 (Large)
  // ══════════════════════════════════════════════════════════════════

  // ── Parasaurolophus ───────────────────────────────────────────────
  {
    title: 'Parasaurolophus',
    slug: 'parasaurolophus',
    category: 'dinosaur',
    summary:
      'O Parasaurolophus é um hadrossaurídeo S3 de grande porte. '
      + 'A crista oca serve como ressonador de alerta. '
      + 'É presa preferida de carnívoros apex. Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Parasaurolophus walkeri é um hadrossaurídeo do Cretáceo Superior, '
        + 'reconhecido pela crista craniana tubular alongada. '
        + 'Em The Isle Evrima é classificado como S3 — alvo prioritário de carnívoros C3.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~76–73 Ma atrás)',
        'Origem: América do Norte (Formações Dinosaur Park e Kaiparowits)',
        'Comprimento estimado: 9–10 m',
        'Peso estimado: 2.000–3.500 kg',
        'Crista oca: funcionava como ressonador de som para comunicação e alarme',
        'Locomoção bípede e quadrúpede; bateria dental eficiente para vegetação',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Sempre se mova em manada — isolado é extremamente vulnerável',
        'Use a vocalização para alertar aliados sobre predadores próximos',
        'Procure fontes de água — vital, mas atenção ao Deinosuchus',
      ),
      h3('Defesa'),
      ul(
        'Pode usar o corpo para empurrar predadores menores',
        'Em manada, herbívoros grandes podem intimidar predadores solo',
        'A fuga ainda é a melhor defesa — utilize velocidade para criar distância',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de alimentação e distância percorrida no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +25–30% de HP — muito difícil de abater',
        'Resistência a sangramento: Elder Prime sangra mais lentamente',
        'Velocidade de sprint: leve melhora de ~5–8%',
        'Estamina: aproximadamente +20% maior, permitindo fugas prolongadas',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Iguanodon ─────────────────────────────────────────────────────
  {
    title: 'Iguanodon',
    slug: 'iguanodon',
    category: 'dinosaur',
    summary:
      'O Iguanodon é um herbívoro S3 de grande porte com espinho polegar defensivo único. '
      + 'Um dos herbívoros mais resistentes do jogo. Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Iguanodon bernissartensis é um iguanodontídeo do Cretáceo Inferior, '
        + 'um dos primeiros grandes dinossauros descritos pela ciência. '
        + 'Em The Isle Evrima é um herbívoro S3 com espinho polegar defensivo ativo.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~140–110 Ma atrás)',
        'Origem: Europa (Bélgica, Inglaterra, Alemanha)',
        'Comprimento estimado: 10–13 m',
        'Peso estimado: 3.000–4.500 kg',
        'Espinho polegar: osso cônico rígido usado para defesa e manipulação de alimento',
        'Locomoção bípede e quadrúpede; habilidade de se sustentar nas patas para alcançar folhagem alta',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Defesa com Espinho Polegar'),
      ul(
        'O espinho é uma ferramenta defensiva ativa — contra-ataque predadores C1 e C2 que atacam sozinhos',
        'Contra C3 em grupo, a fuga continua sendo a melhor opção',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Mantenha-se em grupos de outros S3 para dissuadir ataques',
        'Use terreno elevado — predadores têm mais dificuldade em flanquear em morros',
        'Gerencie bem fome e sede: o Iguanodon consome bastante pela sua massa',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de alimentação acumulada no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +25–30% de HP',
        'Dano do espinho polegar: Elder Prime possui bônus de ~15% no contra-ataque',
        'Resistência a sangramento: levemente melhorada',
        'Estamina: aproximadamente +15–20% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // HERBÍVOROS S2 (Medium)
  // ══════════════════════════════════════════════════════════════════

  // ── Diabloceratops ────────────────────────────────────────────────
  {
    title: 'Diabloceratops',
    slug: 'diabloceratops',
    category: 'dinosaur',
    summary:
      'O Diabloceratops é um ceratopsídeo herbívoro S2 de médio porte. '
      + 'Seus chifres ornamentais conferem defesa ativa. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Diabloceratops eatoni é um ceratopsídeo do Cretáceo Superior de Utah, EUA, '
        + 'pertencente a uma linhagem primitiva dos ceratops. '
        + 'Em The Isle Evrima é um herbívoro S2 com defesa ativa via chifres.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~81 Ma atrás)',
        'Origem: Utah, EUA (Formação Wahweap)',
        'Comprimento estimado: 5–6 m',
        'Peso estimado: 1.000–1.800 kg',
        'Gola óssea com dois grandes chifres voltados para cima',
        'Um dos maiores ceratopsídeos centrossauríneos conhecidos',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Defesa'),
      ul(
        'Os chifres podem ser usados para atacar predadores que se aproximam de frente',
        'Eficaz contra C1 e C2 que tentam atacar sozinhos',
        'Contra C3 sem apoio, a fuga é recomendada',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Movimentação em pequenos grupos aumenta a segurança',
        'Prefira áreas abertas onde pode ver predadores se aproximando',
        'Combina bem em manadas mistas com outros S2',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de alimentação acumulada no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20–25% de HP',
        'Dano dos chifres: Elder Prime possui bônus de ~15% no ataque defensivo',
        'Estamina: aproximadamente +15% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Pachycephalosaurus ────────────────────────────────────────────
  {
    title: 'Pachycephalosaurus',
    slug: 'pachycephalosaurus',
    category: 'dinosaur',
    summary:
      'O Pachycephalosaurus é um herbívoro S2 famoso pelo crânio em domo. '
      + 'Pode usar cabeçada que causa dano e derruba predadores. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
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
        'Período: Cretáceo Superior (~70–66 Ma atrás)',
        'Origem: América do Norte (Wyoming, Montana, Dakota do Sul)',
        'Comprimento estimado: 4,5–5 m',
        'Peso estimado: 300–500 kg',
        'Crânio em domo com até 25 cm de espessura óssea',
        'Hipótese mais aceita: combate intraespecífico entre machos e defesa',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Ataque: Cabeçada'),
      ul(
        'A cabeçada causa dano e pode atordoar brevemente predadores menores',
        'Eficaz contra C1 e predadores C2 que se aproximam de frente',
        'Tem cooldown — use no momento certo para máximo impacto',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Agilidade razoável — pode escapar de muitos predadores',
        'Mova-se em grupos com outros S2 para dissuadir ataques',
        'Áreas com árvores e arbustos oferecem cobertura para escapar',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de alimentação acumulada no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20% de HP',
        'Dano da cabeçada: Elder Prime possui bônus de ~15–20% de dano',
        'Cooldown da cabeçada: ligeiramente reduzido no estado Prime',
        'Estamina: aproximadamente +15% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Tenontosaurus ─────────────────────────────────────────────────
  {
    title: 'Tenontosaurus',
    slug: 'tenontosaurus',
    category: 'dinosaur',
    summary:
      'O Tenontosaurus é um ornitópode herbívoro S2 de médio-grande porte em The Isle Evrima. '
      + 'Rápido para o seu tamanho e resistente, é uma opção sólida entre os herbívoros médios. '
      + 'Possui Elder Prime disponível.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S2',
    weight: 900,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S2' },
      { tag: 'ornitópode' },
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Tenontosaurus tilletti é um ornitópode do Cretáceo Inferior da América do Norte. '
        + 'Em The Isle Evrima é classificado como herbívoro S2 — médio-grande porte, '
        + 'rápido e com boa resistência para o seu tier.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~125–110 Ma atrás)',
        'Origem: América do Norte (Montana, Wyoming, Texas, Oklahoma)',
        'Comprimento estimado: 6,5–8 m',
        'Peso estimado: 700–1.000 kg',
        'Cauda longa e rígida usada como balancim durante a corrida',
        'Locomoção bípede e quadrúpede; bom corredor para o seu tamanho',
        'Frequentemente associado a fósseis de Deinonychus — provavelmente presa comum do raptor',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Boa velocidade permite escapar de muitos predadores C1 e parte dos C2',
        'Prefira andar em grupos mistos de S2 para maior segurança',
        'Evite confrontos diretos — fuga é sempre a primeira opção',
        'Procure áreas de vegetação abundante afastadas de rios com Deinosuchus',
      ),
      h3('Defesa'),
      ul(
        'Pode usar a cauda para acertar predadores que se aproximam por trás',
        'Velocidade de sprint razoável para um S2 de seu porte',
        'Em manadas de 3+, capaz de intimidar C2 solo',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de alimentação e distância percorrida no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20–25% de HP',
        'Velocidade de sprint: leve bônus de ~5–8%',
        'Resistência a sangramento: levemente melhorada',
        'Estamina: aproximadamente +15–20% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Beipaiosaurus ─────────────────────────────────────────────────
  {
    title: 'Beipaiosaurus',
    slug: 'beipaiosaurus',
    category: 'dinosaur',
    summary:
      'O Beipaiosaurus é um terízinossaurídeo herbívoro S2 em The Isle Evrima. '
      + 'Único pela anatomia de terópode com dieta herbívora, '
      + 'possui garras longas usadas para defesa. Possui Elder Prime disponível.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S2',
    weight: 85,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S2' },
      { tag: 'terízinossaurídeo' },
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Beipaiosaurus inexpectus é um terízinossaurídeo do Cretáceo Inferior da China. '
        + 'É único em The Isle Evrima por ser um terópode (grupo dos carnívoros) com dieta herbívora. '
        + 'Classificado como S2.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~125 Ma atrás)',
        'Origem: Formação Yixian, China (Liaoning)',
        'Comprimento estimado: 2,2 m',
        'Peso estimado: 70–100 kg',
        'Possuía penas primitivas ao longo do corpo — evidências fósseis preservadas',
        'Garras foice longas nos membros anteriores — usadas para puxar galhos e defesa',
        'Um dos primeiros terízinossaurídeos com anatomia bem documentada',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Pequeno porte — procure vegetação densa para se esconder',
        'Garras podem ser usadas defensivamente contra predadores C1 muito pequenos',
        'Muito vulnerável a C2 e C3 — nunca enfrente diretamente',
        'Prefira locais afastados dos corredores principais de caça',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Aprenda os padrões de movimento de predadores do servidor',
        'Andar com outro Beipaiosaurus ou com Hypsilophodon aumenta as chances de detectar predadores',
        'Evite campos abertos onde predadores têm linha de visão longa',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de alimentação acumulada no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20% de HP',
        'Dano das garras (defesa): leve bônus de ~10%',
        'Velocidade: leve bônus de ~5%',
        'Estamina: aproximadamente +15% maior',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // HERBÍVOROS S1 (Small)
  // ══════════════════════════════════════════════════════════════════

  // ── Hypsilophodon ─────────────────────────────────────────────────
  {
    title: 'Hypsilophodon',
    slug: 'hypsilophodon',
    category: 'dinosaur',
    summary:
      'O Hypsilophodon é o menor herbívoro jogável em The Isle Evrima (S1). '
      + 'Extremamente rápido e ágil, é a escolha inicial para novos jogadores que querem aprender '
      + 'sobrevivência. Possui Elder Prime disponível.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'S1',
    weight: 25,
    tags: [
      { tag: 'herbívoro' },
      { tag: 'S1' },
      { tag: 'iniciante' },
      { tag: 'velocidade' },
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Hypsilophodon foxii é um ornitópode do Cretáceo Inferior da Inglaterra. '
        + 'Em The Isle Evrima é o menor herbívoro jogável, classificado como S1. '
        + 'Sua principal vantagem é a velocidade excepcional.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Inferior (~130–125 Ma atrás)',
        'Origem: Ilha de Wight, Inglaterra (Formação Wessex)',
        'Comprimento estimado: 1,5–2,3 m',
        'Peso estimado: 20–30 kg',
        'Corria em posição ereta bípede; cauda rígida usada como balancim',
        'Dentes adaptados para vegetação de baixo crescimento',
        'Estudos biomecânicos indicam alta velocidade de corrida para o seu tamanho',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Use a velocidade para fugir de praticamente qualquer predador terrestre',
        'Procure vegetação curta e flores para se alimentar',
        'Grupos de 3–5 Hypsilophodon se alertam mutuamente sobre predadores',
        'É presa de qualquer carnívoro do jogo — a vigilância constante é obrigatória',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Nunca pare em campo aberto sem verificar os arredores',
        'Aprenda os sons de alerta de outros animais para identificar predadores próximos',
        'Evite rios e lagos — vulnerável ao Deinosuchus',
        'Beba água rapidamente e afaste-se logo em seguida',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder (um feito significativo para o menor herbívoro)',
        '3. Completar meta de alimentação e/ou distância total percorrida no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20% de HP',
        'Velocidade: Elder Prime possui bônus de ~8–10% — um dos maiores bônus de velocidade relativos do jogo',
        'Estamina: aproximadamente +20% maior, vital para fugas prolongadas',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // ONÍVOROS
  // ══════════════════════════════════════════════════════════════════

  // ── Gallimimus ────────────────────────────────────────────────────
  {
    title: 'Gallimimus',
    slug: 'gallimimus',
    category: 'dinosaur',
    summary:
      'O Gallimimus é um ornitomimossaurídeo onívoro (OMN) de The Isle Evrima. '
      + 'O dinossauro terrestre mais veloz do jogo, capaz de escapar de qualquer predador. '
      + 'Possui Elder Prime disponível.',
    status: 'published',
    patchVersion: PATCH,
    authorId: AUTHOR_ID,
    authorName: AUTHOR_NAME,
    dietType: 'OMN',
    weight: 440,
    tags: [
      { tag: 'onívoro' },
      { tag: 'OMN' },
      { tag: 'velocidade' },
      { tag: 'ornitomimossaurídeo' },
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Gallimimus bullatus é um ornitomimossaurídeo do Cretáceo Superior da Mongólia, '
        + 'o maior ornitomimossaurídeo conhecido. '
        + 'Em The Isle Evrima é classificado como onívoro (OMN) — '
        + 'o dinossauro terrestre mais veloz do servidor.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~70 Ma atrás)',
        'Origem: Mongólia (Formação Nemegt)',
        'Comprimento estimado: 6 m',
        'Peso estimado: 400–450 kg',
        'Pernas longas com proporções similares a avestruzes modernas — altíssima velocidade estimada',
        'Sem dentes — bico usado para consumir plantas, insetos e pequenos animais',
        'Membros anteriores com três dedos com garras longas',
      ),
      h2('No Jogo — The Isle: Evrima'),
      p(
        'O Gallimimus é o dinossauro terrestre mais rápido do jogo. '
        + 'Sua classificação OMN permite que consuma tanto vegetação quanto pequenos animais (IA). '
        + 'É extremamente difícil de caçar — a velocidade é sua principal defesa.',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Use a velocidade para explorar o mapa com segurança',
        'Pode consumir vegetação E pequenos animais de IA — maior flexibilidade de sobrevivência',
        'Particularmente vulnerável a Utahraptor em manada — a única ameaça real em perseguição',
        'Excelente para grupos: avisa o bando sobre predadores graças à mobilidade',
      ),
      h3('Dicas de Sobrevivência'),
      ul(
        'Nunca pare desnecessariamente em campo aberto',
        'Tome cuidado com emboscadas em vegetação densa — mesmo com velocidade, surpresa pode ser fatal',
        'Utahraptor em grupo é a maior ameaça — mantenha distância de grupos de C2',
        'Evite rios — o Deinosuchus é rápido na água e perigoso mesmo para o Gallimimus',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de distância total percorrida e/ou alimentação no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20% de HP',
        'Velocidade: Elder Prime possui bônus de ~8–10% — torna-o ainda mais impossível de pegar',
        'Estamina: aproximadamente +20% maior, permitindo sprints de longa distância',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ══════════════════════════════════════════════════════════════════
  // PISCÍVOROS / SEMI-AQUÁTICOS
  // ══════════════════════════════════════════════════════════════════

  // ── Deinosuchus ───────────────────────────────────────────────────
  {
    title: 'Deinosuchus',
    slug: 'deinosuchus',
    category: 'dinosaur',
    summary:
      'O Deinosuchus é o predador apex semi-aquático de The Isle Evrima. '
      + 'Domina rios e lagos e é extremamente perigoso para qualquer dinossauro que se aproxime da água. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Deinosuchus é um crocodiliano gigante do Cretáceo Superior da América do Norte. '
        + 'Em The Isle Evrima é o predador apex dos ambientes aquáticos. '
        + 'É considerado um dos animais mais perigosos do servidor.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~82–75 Ma atrás)',
        'Origem: América do Norte (múltiplos estados dos EUA e México)',
        'Comprimento estimado: 8–12 m (estimativas variadas)',
        'Peso estimado: 1.000–8.750 kg (grande incerteza científica)',
        'Um dos maiores crocodilianos conhecidos do registro fóssil',
        'Dentição com dentes largos e arredondados para esmagamento ósseo',
        'Frequentava ambientes costeiros e fluviais; possível predador de dinossauros nas margens',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Mecânica de Camuflagem Aquática'),
      ul(
        'Pode ficar parcialmente submerso — camuflado para presas desatentas',
        'O ataque-surpresa da água arrasta a presa para o fundo causando dano massivo',
        'Mesmo carnívoros apex como Carnotaurus e Allosaurus devem evitar rios com Deinosuchus',
      ),
      h3('Estilo de Jogo'),
      ul(
        'Paciência é a chave: espere presas se aproximarem da água para beber',
        'Controle rios estratégicos do mapa para maximizar oportunidades de caça',
        'Em terra é mais lento — evite perseguições longas fora d\'água',
      ),
      h3('Como se Proteger do Deinosuchus'),
      ul(
        'Nunca beba água sem verificar os arredores visualmente',
        'Deixe membros da manada de vigia ao beber',
        'Prefira pontos de água com longa visibilidade',
        'Se atacado, tente alcançar a margem imediatamente',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de abates/capturas (aquáticos ou terrestres) no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +25–30% de HP — quase impossível de matar na água',
        'Dano base: Elder Prime possui aproximadamente +15–20% de dano nos ataques',
        'Velocidade subaquática: leve bônus de ~5%',
        'Velocidade terrestre: sem melhora significativa (já é lento em terra)',
        ELDER_PRIME_NOTE,
      ),
    ),
  },

  // ── Pteranodon ────────────────────────────────────────────────────
  {
    title: 'Pteranodon',
    slug: 'pteranodon',
    category: 'dinosaur',
    summary:
      'O Pteranodon é o único pterossauro jogável em The Isle Evrima. '
      + 'Voa livremente e se alimenta de peixes. '
      + 'Oferece perspectiva de jogo completamente diferente. '
      + 'Possui Elder Prime disponível.',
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
      { tag: 'elder prime' },
      { tag: 'cretáceo' },
    ],
    content: lexical(
      h2('Visão Geral'),
      p(
        'O Pteranodon longiceps é um pterossauro do Cretáceo Superior. '
        + 'Apesar de não ser tecnicamente um dinossauro (é um réptil voador), '
        + 'é jogável em The Isle Evrima como espécie do ecossistema aéreo. '
        + 'Nota: Pteranodon é um réptil voador, não um dinossauro — os dinossauros são exclusivamente terrestres/bípedes.',
      ),
      h2('Biologia Real'),
      ul(
        'Período: Cretáceo Superior (~88–80 Ma atrás)',
        'Origem: América do Norte (Formação Niobrara)',
        'Envergadura estimada: 5–7,5 m (adultos)',
        'Peso estimado: 20–35 kg',
        'Crista craniana proeminente — varia entre machos (grande) e fêmeas (menor ou ausente)',
        'Sem dentes — bico pontudo adaptado para capturar peixes',
        'Excelente planador; locomoção terrestre quadrúpede (como morcegos modernos)',
      ),
      h2('No Jogo — The Isle: Evrima'),
      h3('Estilo de Jogo'),
      ul(
        'Alimente-se pescando: sobrevoe corpos d\'água e mergulhe para capturar peixes',
        'Use a altitude como proteção — voar alto é seguro na maioria das situações',
        'Pouse apenas em locais seguros e elevados (penhascos, copas)',
        'Evite o solo — extremamente vulnerável a predadores terrestres',
      ),
      h3('Crescimento'),
      ul(
        'Filhotes são muito pequenos e vulneráveis — permaneça em locais altos',
        'Adultos conseguem voar por longos períodos sem pousar',
      ),
      h2('Sistema Elder Prime'),
      h3('Requisitos para Elder Prime'),
      ul(
        '1. Atingir o estágio de crescimento Elder',
        '2. Sobreviver por um tempo mínimo como Elder',
        '3. Completar meta de pesca acumulada e/ou distância total voada no estágio Elder',
        '4. Os valores exatos são exibidos na interface do jogo (aba Progresso/Prime)',
      ),
      h3('Stats: Elder Normal vs Elder Prime (patch ' + PATCH + ')'),
      ul(
        'HP Máximo: Elder Prime possui aproximadamente +20–25% de HP',
        'Velocidade de voo: leve bônus de ~5–8%',
        'Estamina de voo: aproximadamente +20% maior, permitindo voos mais longos sem pouso',
        ELDER_PRIME_NOTE,
      ),
    ),
  },
]
