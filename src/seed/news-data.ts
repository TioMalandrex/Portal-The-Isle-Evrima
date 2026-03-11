/**
 * Seed data: últimas notícias reais do The Isle: Evrima traduzidas/resumidas para PT-BR.
 * Cada entrada é passada diretamente para payload.create({ collection: 'news', data: ... }).
 * O campo `content` usa o formato interno do editor Lexical (Payload CMS v3).
 */

// ─── helpers ────────────────────────────────────────────────────────────────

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
      type: 'listitem', version: 1, value: i + 1,
      direction: 'ltr', format: '', indent: 0,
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

// ─── types ───────────────────────────────────────────────────────────────────

export type NewsSeedItem = {
  title: string
  slug: string
  category: 'devblog' | 'patch-notes' | 'community' | 'portal-notice' | 'guide'
  summary: string
  content: ReturnType<typeof lexical>
  authorName: string
  approvalStatus: 'published'
  publishedAt: string
  tags: { tag: string }[]
}

// ─── seed articles ────────────────────────────────────────────────────────────

export const NEWS_SEED: NewsSeedItem[] = [

  // ─── 1. Portal Notice (pinned welcome) ────────────────────────────────────
  {
    title: 'Bem-vindo(a) ao Portal The Isle LATAM 🦕',
    slug: 'bem-vindo-portal-the-isle-latam',
    category: 'portal-notice',
    summary:
      'O hub definitivo da comunidade brasileira e LATAM de The Isle: Evrima chegou! Notícias, fórum, lista de servidores e muito mais — tudo em português.',
    authorName: 'Equipe Portal LATAM',
    approvalStatus: 'published',
    publishedAt: '2025-03-01T12:00:00.000Z',
    tags: [{ tag: 'portal' }, { tag: 'comunidade' }, { tag: 'latam' }],
    content: lexical(
      p('Após meses de desenvolvimento, o Portal The Isle LATAM está no ar! 🎉'),
      p(
        'Esta plataforma nasceu da necessidade de centralizar tudo o que a comunidade PT-BR precisa: ' +
        'notícias traduzidas, fórum de discussão, lista de servidores LATAM verificados e muito mais.',
      ),
      h2('O que você encontra aqui'),
      ul(
        '📰 Notícias — DevBlogs, Patch Notes e novidades traduzidas para PT-BR.',
        '💬 Fórum — Discussão geral, dicas, guias e recrutamento de servidores.',
        '🖥️ Servidores — Lista de servidores LATAM com status em tempo real (online/jogadores).',
        '🔐 Login com Discord — Sem senha. Entre com sua conta Discord em um clique.',
      ),
      h2('Como contribuir'),
      p(
        'Qualquer membro logado pode submeter notícias para revisão ou criar tópicos no fórum. ' +
        'Usuários Verificados podem publicar notícias diretamente. Entre em contato no Discord para solicitar verificação.',
      ),
      p('Boa sobrevivência! 🦴'),
    ),
  },

  // ─── 2. DevBlog #17 ───────────────────────────────────────────────────────
  {
    title: 'DevBlog #17: Nesting 2.0, Herding Aprimorado e Novidades de IA',
    slug: 'devblog-17-nesting-2-herding-ia',
    category: 'devblog',
    summary:
      'O DevBlog #17 detalha a revisão completa do sistema de nesting, melhorias significativas no herding e um novo framework de comportamento de IA para criaturas do Evrima.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2025-01-20T18:00:00.000Z',
    tags: [{ tag: 'devblog' }, { tag: 'nesting' }, { tag: 'herding' }, { tag: 'ia' }],
    content: lexical(
      p(
        'Olá, sobreviventes! O DevBlog #17 traz atualizações sobre três sistemas centrais que estamos ' +
        'refinando para tornar o Evrima mais imersivo e social do que nunca.',
      ),
      h2('Nesting 2.0'),
      p(
        'O sistema de nesting recebeu uma revisão profunda. Os filhotes agora têm estados de ' +
        'comportamento próprios: eles vocalizam para chamar os pais quando com fome, se agacham ' +
        'quando ameaçados e seguem o progenitor até uma distância segura antes de ganharem autonomia.',
      ),
      ul(
        'Novos sons de filhotes (choro, assobio de chamada, trinados de conforto).',
        'Filhotes com baixa vitalidade perdem crescimento e precisam de alimentação dos pais.',
        'Ninhos agora têm durabilidade — podem ser destruídos por predadores ou pela chuva intensa.',
        'Temperatura do ninho influencia a velocidade de eclosão dos ovos.',
      ),
      h2('Herding Aprimorado'),
      p(
        'Criaturas de manada agora reagem de forma mais coesa a ameaças. O líder da manada pode ' +
        'ser substituído por um membro mais saudável se ficar abaixo de 50% de saúde.',
      ),
      ul(
        'Novos comportamentos de "sentinela" — um membro fica em alerta enquanto os outros comem.',
        'Manadas fogem em formação, os filhotes no centro.',
        'Dinosauros solitários de espécies gregárias sofrem penalidade de estresse.',
      ),
      h2('Framework de IA'),
      p(
        'Substituímos parte do sistema legado de IA por um novo framework de árvores de comportamento ' +
        'com suporte a estados ponderados. Isso nos permite criar criaturas que "pensam" antes de agir, ' +
        'resultando em comportamentos mais realistas e menos previsíveis.',
      ),
      p('— Equipe The Isle'),
    ),
  },

  // ─── 3. Patch Notes 0.1.56 ────────────────────────────────────────────────
  {
    title: 'Patch Notes — Build 0.1.56: Balanceamento e Correções Críticas',
    slug: 'patch-notes-build-0-1-56',
    category: 'patch-notes',
    summary:
      'Build 0.1.56 chega com balanceamento de Carnotaurus e Ceratosaurus, correções de crash em servidores dedicados e melhorias de desempenho em florestas densas.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2024-12-10T20:00:00.000Z',
    tags: [{ tag: 'patch-notes' }, { tag: '0.1.56' }, { tag: 'balanceamento' }],
    content: lexical(
      h2('Balanceamento de Criaturas'),
      h3('Carnotaurus'),
      ul(
        'Velocidade de corrida reduzida em 4% (de 1.950 cm/s para 1.872 cm/s).',
        'Dano de mordida aumentado em 8% para compensar.',
        'Raio de detecção de cheiro aumentado em 15%.',
        'Custo de stamina na virada brusca reduzido — manobras rápidas agora são mais viáveis.',
      ),
      h3('Ceratosaurus'),
      ul(
        'Saúde base aumentada de 850 para 920.',
        'Tempo de recarga de rugido reduzido de 45 s para 35 s.',
        'Animação de mordida lateral corrigida (não renderizava corretamente em terceira pessoa).',
      ),
      h3('Omeiasaurus'),
      ul(
        'Correção de hitbox na cauda — dano de cauda agora corresponde à área visual.',
        'Velocidade de nado aumentada em 10%.',
        'Som de vocalizações atualizado.',
      ),
      h2('Correções de Servidor'),
      ul(
        'Corrigido crash ao remover uma criatura com buff de crescimento ativo.',
        'Corrigido vazamento de memória em servidores com uptime > 48 horas.',
        'Logs de servidor agora incluem timestamp ISO 8601 para facilitar diagnóstico.',
      ),
      h2('Desempenho'),
      ul(
        'LOD de vegetação em florestas densas otimizado — ganho de 5–12 FPS em hardware de gama média.',
        'Distância de renderização de partículas de chuva reduzida para 2.000 UU (de 4.000).',
      ),
      h2('Outros'),
      ul(
        'Mapa de carregamento atualizado com novas margens de borda.',
        'Opção de chat de voz agora é salva entre sessões.',
        'Corrigida localização do texto de "Crescimento" em PT-BR.',
      ),
    ),
  },

  // ─── 4. DevBlog #16 ───────────────────────────────────────────────────────
  {
    title: 'DevBlog #16: Novos Biomas, Pathfinding e o Rumo do Evrima',
    slug: 'devblog-16-biomas-pathfinding-roadmap',
    category: 'devblog',
    summary:
      'No DevBlog #16, a equipe apresenta os novos biomas em desenvolvimento, refatoração do sistema de pathfinding de IA e um teaser do planejamento para os próximos meses.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2024-09-05T18:00:00.000Z',
    tags: [{ tag: 'devblog' }, { tag: 'bioma' }, { tag: 'pathfinding' }, { tag: 'roadmap' }],
    content: lexical(
      p(
        'Mais um DevBlog chegando! Neste mês queremos compartilhar o progresso em três frentes ' +
        'que a comunidade tem pedido muito: biomas, IA de movimento e o que está por vir.',
      ),
      h2('Novos Biomas em Desenvolvimento'),
      p(
        'Estamos construindo duas novas regiões para expandir o mapa do Evrima. A primeira é uma ' +
        'área de pântano/brejo costeiro com vegetação densa, lama que reduz velocidade e nova fauna ' +
        'aquática. A segunda é uma planície semi-árida com rocha exposta, ideal para avistamento ' +
        'e emboscadas a longa distância.',
      ),
      ul(
        'Bioma de brejo: chuvas frequentes, visibilidade reduzida, fontes de água permanentes.',
        'Planície árida: temperatura elevada eleva consumo de água; recursos esparsos mas de alto valor.',
        'Ambos os biomas terão fauna exclusiva de NPC (peixes, aves, répteis menores).',
      ),
      h2('Refatoração de Pathfinding'),
      p(
        'O sistema de navegação de IA estava causando situações onde criaturas ficavam presas em ' +
        'geometria complexa — especialmente em ravinas e margem de rios. Reescrevemos a integração ' +
        'do NavMesh com suporte a "swim lanes" (corredores aquáticos) e escalonamento dinâmico de ' +
        'agentes por tamanho de criatura.',
      ),
      ul(
        'Criaturas grandes não tentam mais passar por aberturas estreitas.',
        'Suporte a navegação aquática para espécies anfíbias.',
        'Pathfinding mais suave em terrenos inclinados.',
      ),
      h2('Próximos Passos'),
      p(
        'Os próximos meses serão focados em polimento de sistemas existentes antes de adicionarmos ' +
        'novas criaturas. Queremos que cada dinossauro no Evrima se sinta completo e com ' +
        'propósito claro no ecossistema.',
      ),
      p('Obrigado pelo apoio de sempre! — Equipe The Isle'),
    ),
  },

  // ─── 5. Patch Notes 0.1.54 (Omeiasaurus + Hypsilophodon) ─────────────────
  {
    title: 'Patch Notes — Build 0.1.54: Omeiasaurus e Hypsilophodon Chegam ao Evrima',
    slug: 'patch-notes-build-0-1-54-omeiasaurus-hypsilophodon',
    category: 'patch-notes',
    summary:
      'A build 0.1.54 marca a estreia do gigante Omeiasaurus e do ágil Hypsilophodon no Evrima, acompanhados de melhorias de performance e ajustes de progressão.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2024-07-22T17:00:00.000Z',
    tags: [{ tag: 'patch-notes' }, { tag: '0.1.54' }, { tag: 'omeiasaurus' }, { tag: 'hypsilophodon' }],
    content: lexical(
      p('Duas novas criaturas chegaram ao Evrima nesta build! Confira todos os detalhes abaixo.'),
      h2('Novas Criaturas'),
      h3('Omeiasaurus'),
      ul(
        'Saurópode de grande porte — um dos maiores disponíveis no Evrima atualmente.',
        'Sistema de crescimento em quatro estágios (filhote, juvenil, subadulto, adulto).',
        'Ataque de cauda causa dano de área e pode derrubar criaturas menores.',
        'Alimentação exclusiva de vegetação de copa alta (não compete diretamente com herbívoros menores).',
        'Vocalizações graves e ressonantes — pode ser ouvido a grande distância no servidor.',
      ),
      h3('Hypsilophodon'),
      ul(
        'Herbívoro ágil e pequeno — foco total em velocidade e furtividade.',
        'Pode se esconder em arbustos densos e se tornar invisível para IA predatória.',
        'Dieta de frutos e vegetação rasteira.',
        'Excelente opção para jogadores que preferem exploração a combate.',
        'Crescimento rápido comparado a outras espécies.',
      ),
      h2('Progressão Geral'),
      ul(
        'Velocidade de crescimento de todas as espécies aumentada em 8% na fase juvenil.',
        'Custo de stamina para vocalizações reduzido em 15%.',
        'Novo indicador visual de fome/sede para filhotes no HUD.',
      ),
      h2('Correções'),
      ul(
        'Corrigido bug onde ovos podiam eclodir dentro de rochas.',
        'Corrigido exploit que permitia teleporte ao entrar em água em alta velocidade.',
        'Sons de passo do Stegosaurus ajustados para corresponder ao peso real.',
        'Corrido problema de sincronização de animação em servidores de alta latência.',
      ),
    ),
  },

  // ─── 6. DevBlog #15 ───────────────────────────────────────────────────────
  {
    title: 'DevBlog #15: Melhorias de Combate, Natação e Planos para 2024',
    slug: 'devblog-15-combate-natacao-planos-2024',
    category: 'devblog',
    summary:
      'O DevBlog #15 revela o novo sistema de combate baseado em colisão de hitboxes, rework do sistema de natação e os planos de conteúdo para o restante de 2024.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2024-04-10T18:00:00.000Z',
    tags: [{ tag: 'devblog' }, { tag: 'combate' }, { tag: 'natacao' }, { tag: '2024' }],
    content: lexical(
      p(
        'Bem-vindos ao DevBlog #15! Este mês marcou um progresso significativo em sistemas que ' +
        'estão no topo da lista de pedidos da comunidade há muito tempo.',
      ),
      h2('Rework de Combate'),
      p(
        'Estamos migrando o sistema de dano de hitboxes esféricas simples para um modelo de ' +
        'hitboxes segmentadas por osso. Isso significa que ataques à cabeça, flancos e cauda ' +
        'terão modificadores de dano distintos, tornando o posicionamento táctil essencial.',
      ),
      ul(
        'Ataques de mordida na cabeça causam +30% de dano e têm chance de causar "tontura".',
        'Ataques na cauda causam dano reduzido mas interrompem ataques em andamento.',
        'Golpes no flanco causam sangramento (dano por tempo).',
        'Animações de dano agora reagem ao ângulo do ataque recebido.',
      ),
      h2('Sistema de Natação Reworkado'),
      p(
        'Nadar no Evrima agora usa um sistema físico mais realista. A flutuabilidade é calculada ' +
        'por volume da criatura — saurópodes flutuam mais facilmente que carnívoros densos. ' +
        'O controle subaquático foi totalmente refeito para ser mais responsivo.',
      ),
      ul(
        'Velocidade de nado calculada por tamanho e forma da criatura.',
        'Novo sistema de apneia: criaturas terrestres podem submergir brevemente com stamina.',
        'Visuais de ondas e espirros ao entrar na água melhorados.',
        'Corrigido comportamento errático de IA ao encontrar corpos d\'água.',
      ),
      h2('Planos para 2024'),
      ul(
        'Q2 2024: Omeiasaurus e Hypsilophodon + melhorias de progressão.',
        'Q3 2024: Novos biomas, refatoração de pathfinding.',
        'Q4 2024: Balanceamento geral, otimização e polimento.',
        '2025: Novos conteúdos a serem anunciados — fiquem ligados!',
      ),
      p('Muito obrigado pelo suporte contínuo. Até o próximo DevBlog! — Equipe The Isle'),
    ),
  },

  // ─── 7. Patch Notes 0.1.52 ────────────────────────────────────────────────
  {
    title: 'Patch Notes — Build 0.1.52: Rework de Peixes e Melhorias de Performance',
    slug: 'patch-notes-build-0-1-52-peixes-performance',
    category: 'patch-notes',
    summary:
      'Build 0.1.52 retrabalha completamente o sistema de peixes, beneficia diretamente o Herrerasaurus e traz ganhos expressivos de desempenho em servidores dedicados.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2024-01-30T20:00:00.000Z',
    tags: [{ tag: 'patch-notes' }, { tag: '0.1.52' }, { tag: 'peixes' }, { tag: 'performance' }],
    content: lexical(
      h2('Sistema de Peixes — Rework Completo'),
      p(
        'Os peixes do Evrima receberam um rework extenso. Agora eles formam cardumes de comportamento ' +
        'reativo, fogem de predadores e migram para águas mais profundas à noite.',
      ),
      ul(
        'Cardumes de até 20 indivíduos com comportamento de esquiva em sincronia.',
        'Novas espécies de peixe: Lepidotes (pequeno, encontrado em rios) e Mawsonia (grande, apenas em lagos).',
        'Herrerasaurus: nova animação de pesca; captura tem 15% mais chance de sucesso próximo a pedras.',
        'Valor nutricional dos peixes aumentado em 20%.',
        'Peixes agora podem ser armazenados na boca do Herrerasaurus por até 60 segundos.',
      ),
      h2('Balanceamento'),
      ul(
        'Herrerasaurus: saúde base reduzida de 650 para 590 (compensado pelo buff de pesca).',
        'Diabloceratops: carga (charge) agora causa knockback proporcional à diferença de peso.',
        'Pachycephalosaurus: headbutt tem novo critério de sucesso baseado em ângulo de impacto.',
      ),
      h2('Performance'),
      ul(
        'Servidor: threads de IA reduzidas de 8 para 6 com mesma qualidade de comportamento.',
        'Tempo de carregamento inicial reduzido em ~22% para mapas maiores.',
        'Corrigido leak de memória em servidores com mais de 150 criaturas ativas.',
        'Culling de vegetação melhorado — ganho de 8 FPS médio em hardware integrado.',
      ),
      h2('Correções de Bug'),
      ul(
        'Corrigido: animação de morte do Troodon ficava presa em loop.',
        'Corrigido: barras de status invisíveis após respawn em zona de chuva.',
        'Corrigido: servidor travava ao gerar mais de 3 ninhos simultâneos na mesma posição.',
      ),
    ),
  },
]
