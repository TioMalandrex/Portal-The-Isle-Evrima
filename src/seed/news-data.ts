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

// ─── seed articles (novembro 2025 – março 2026) ──────────────────────────────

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
    publishedAt: '2026-03-01T12:00:00.000Z',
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

  // ─── 2. DevBlog #22 (fev 2026) ────────────────────────────────────────────
  {
    title: 'DevBlog #22: Giganotosaurus, Sistema de Sobrevivência 2.0 e Novo Motor de IA',
    slug: 'devblog-22-giganotosaurus-sobrevivencia-2-ia',
    category: 'devblog',
    summary:
      'O DevBlog #22 revela o progresso do Giganotosaurus, a reformulação completa do sistema de sobrevivência e a migração para um novo motor de comportamento de IA baseado em Utility AI.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2026-02-18T18:00:00.000Z',
    tags: [{ tag: 'devblog' }, { tag: 'giganotosaurus' }, { tag: 'sobrevivencia' }, { tag: 'ia' }],
    content: lexical(
      p(
        'Olá, sobreviventes! O DevBlog #22 é um dos mais densos que já publicamos — há muito ' +
        'para compartilhar sobre os grandes pilares do Evrima que estamos reformulando este ano.',
      ),
      h2('Giganotosaurus — Estado Atual'),
      p(
        'O Giganotosaurus está em fase avançada de desenvolvimento. O modelo, as animações ' +
        'de locomotiva e os sons de presença já estão implementados no branch de desenvolvimento. ' +
        'O foco atual é calibrar o sistema de crescimento e as interações ecológicas — ele precisa ' +
        'ser o ápice do servidor sem tornar o jogo trivial para os demais.',
      ),
      ul(
        'Modelo HD com 87 ossos de animação — o mais detalhado do Evrima até o momento.',
        'Quatro estágios de crescimento: filhote, juvenil (predador de médio porte), subadulto e adulto.',
        'Adulto compete diretamente com Tyrannosaurus e Spinosaurus pelo domínio do mapa.',
        'Sistema de território exclusivo: Giganotosaurus adultos expulsam rivais de zona de 600 m.',
        'ETA de lançamento: Q2 2026 (sujeito a mudanças).',
      ),
      h2('Sistema de Sobrevivência 2.0'),
      p(
        'O sistema legado de fome/sede está sendo substituído por um modelo de necessidades ' +
        'ponderadas. Em vez de barras planas, cada necessidade afeta o desempenho de forma ' +
        'gradual e contextual — criaturas com fome ficam lentas antes de morrer, não apenas ' +
        'perdem HP em linha reta.',
      ),
      ul(
        'Fome: penalidade progressiva de stamina e velocidade de ataque abaixo de 40% de saciedade.',
        'Sede: visão levemente distorcida abaixo de 30%; tontura abaixo de 15%.',
        'Temperatura: novo medidor — exposição prolongada ao sol eleva consumo de água em até 2×.',
        'Lesões persistentes: ossos quebrados reduzem velocidade até cura natural ou descanso.',
        'Criaturas sociais recuperam stamina 20% mais rápido quando próximas à manada.',
      ),
      h2('Novo Motor de IA — Utility AI'),
      p(
        'Estamos migrando as criaturas controladas por IA de um sistema de árvores de comportamento ' +
        'simples para um modelo de Utility AI. Cada ação tem um peso calculado dinamicamente com base ' +
        'em contexto (fome, presença de predadores, distância de água, etc.), resultando em criaturas ' +
        'significativamente mais imprevisíveis e realistas.',
      ),
      ul(
        'Herbívoros de IA agora equilibram alimentação, hidratação e segurança de forma autônoma.',
        'Predadores de IA escolhem presas com base em relação custo/benefício energético.',
        'Criaturas de IA em bandos tomam decisões coletivas por votação ponderada de estados.',
        'Performance: Utility AI consome 12% menos CPU que o sistema anterior em testes de carga.',
      ),
      p('— Equipe The Isle'),
    ),
  },

  // ─── 3. Patch Notes 0.1.65 (jan 2026) ────────────────────────────────────
  {
    title: 'Patch Notes — Build 0.1.65: Expansão do Mapa Norte e Balanceamento Geral',
    slug: 'patch-notes-build-0-1-65-mapa-norte-balanceamento',
    category: 'patch-notes',
    summary:
      'Build 0.1.65 abre a região norte do mapa com novos biomas de pântano e planície, reequilibra Carnotaurus, Ceratosaurus e Omeiasaurus e corrige crashes em servidores dedicados.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2026-01-28T20:00:00.000Z',
    tags: [{ tag: 'patch-notes' }, { tag: '0.1.65' }, { tag: 'mapa' }, { tag: 'balanceamento' }],
    content: lexical(
      p(
        'A build 0.1.65 é uma das maiores atualizações de conteúdo do Evrima em 2026. ' +
        'Confira todos os detalhes abaixo.',
      ),
      h2('Nova Região: Norte do Mapa'),
      p(
        'A região norte foi desbloqueada e traz dois novos biomas distintos. O bioma de ' +
        'pântano costeiro oferece alta disponibilidade de água mas visibilidade reduzida pela ' +
        'névoa constante. A planície semi-árida é escassa em recursos, mas permite avistamento ' +
        'a grande distância — ideal para emboscadas e fuga.',
      ),
      ul(
        'Bioma de pântano: lama reduz velocidade de movimento em 18%; fonte de água permanente.',
        'Bioma de planície: temperatura diurna elevada aumenta consumo de água em 1,5×.',
        'Novos pontos de spawn: 14 posições na região norte adicionadas ao pool de respawn.',
        'Fauna de NPC exclusiva: cegonhas pré-históricas, tartarugas e cardumes de Lepidotes.',
        'Vegetação exclusiva: samambaias gigantes e ciprestes de pântano com cobertura real de LoS.',
      ),
      h2('Balanceamento de Criaturas'),
      h3('Carnotaurus'),
      ul(
        'Velocidade de corrida aumentada em 3% — compensação pela redução anterior.',
        'Stamina de sprint reduzida de 90 s para 70 s para evitar perseguições infinitas.',
        'Novo ataque: investida lateral (tecla alt + ataque) com 1,5 s de recarga.',
      ),
      h3('Ceratosaurus'),
      ul(
        'Dano de mordida primária aumentado em 10%.',
        'Regeneração de saúde em repouso aumentada de 0,8 HP/s para 1,2 HP/s.',
        'Hitbox da cauda corrigida — dano agora corresponde à animação visível.',
      ),
      h3('Omeiasaurus'),
      ul(
        'Velocidade base reduzida em 5% para diferenciar melhor de carnívoros de médio porte.',
        'Raio de detecção de vocalizações aumentado em 20% — facilita a comunicação entre jogadores.',
        'Animação de alimentação em copa alta corrigida em servidores com alta latência.',
      ),
      h2('Correções de Servidor'),
      ul(
        'Corrigido crash ao remover criatura com buff ativo de temperatura.',
        'Corrigido leak de memória em lobbies com mais de 80 jogadores conectados.',
        'Tempo de geração de mapa reduzido em 18% em servidores com SSD NVMe.',
      ),
      h2('Outros'),
      ul(
        'HUD: novo ícone de temperatura adicionado ao painel de status.',
        'Opções de servidor: novo parâmetro MaxNPCDensity para controle de fauna de IA.',
        'Corrigida localização PT-BR de "Território" no painel de mapa.',
      ),
    ),
  },

  // ─── 4. DevBlog #21 (dez 2025) ────────────────────────────────────────────
  {
    title: 'DevBlog #21: Expansão do Mapa, Clima Dinâmico e Planos para 2026',
    slug: 'devblog-21-mapa-clima-planos-2026',
    category: 'devblog',
    summary:
      'O DevBlog #21 apresenta a expansão planejada do mapa para o norte, o novo sistema de clima dinâmico com ciclones sazonais e os grandes objetivos da equipe para 2026.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2025-12-10T18:00:00.000Z',
    tags: [{ tag: 'devblog' }, { tag: 'mapa' }, { tag: 'clima' }, { tag: '2026' }],
    content: lexical(
      p(
        'Terminamos 2025 com este DevBlog especial! Queremos compartilhar o que foi feito ' +
        'nos últimos meses e revelar o que está por vir em 2026.',
      ),
      h2('Expansão do Mapa — Região Norte'),
      p(
        'A expansão para o norte do mapa está em fase final de polimento. Construímos dois ' +
        'biomas distintos — pântano costeiro e planície semi-árida — que oferecem experiências ' +
        'de gameplay completamente diferentes. O pântano favorece espécies anfíbias e semi-aquáticas, ' +
        'enquanto a planície favorece predadores rápidos de campo aberto.',
      ),
      ul(
        'Área total da expansão: ~35% maior que a região leste atual.',
        'Novos pontos de interesse: ruínas de estruturas pré-históricas com loot de alta raridade.',
        'Fronteiras do mapa refeitas com penhascos naturais — sem mais "parede invisível".',
      ),
      h2('Sistema de Clima Dinâmico'),
      p(
        'O sistema de clima do Evrima foi completamente reescrito. Em vez de ciclos fixos, ' +
        'o clima agora é simulado como um sistema de pressão atmosférica — as chuvas ocorrem ' +
        'quando frentes de ar úmido colidem com regiões mais frias do mapa.',
      ),
      ul(
        'Ciclones tropicais sazonais: ocorrem 1–2 vezes por semana de servidor; reduzem visibilidade e aumentam velocidade do vento.',
        'Neblina matinal: cobre vales baixos por 15–20 min após o nascer do sol.',
        'Trovadas: relâmpagos causam pequenos incêndios em vegetação seca da planície.',
        'Temperatura ambiente afeta taxa de desidratação de todas as espécies.',
        'Administradores de servidor podem configurar frequência de eventos climáticos.',
      ),
      h2('Planos para 2026'),
      ul(
        'Q1 2026: Expansão Norte (build 0.1.65) + correções de balanceamento.',
        'Q2 2026: Giganotosaurus (jogável) + Sistema de Sobrevivência 2.0.',
        'Q3 2026: Novo modo de jogo cooperativo PvE + fauna de IA revisada.',
        'Q4 2026: Megapatch de polimento + roadmap rumo ao Early Access completo.',
      ),
      p('Feliz Natal e Ano Novo para toda a comunidade! — Equipe The Isle'),
    ),
  },

  // ─── 5. Patch Notes 0.1.63 (nov 2025) ────────────────────────────────────
  {
    title: 'Patch Notes — Build 0.1.63: Troodon Reworkado e Melhorias de Performance',
    slug: 'patch-notes-build-0-1-63-troodon-performance',
    category: 'patch-notes',
    summary:
      'A build 0.1.63 traz o rework completo do Troodon com novo sistema de veneno e furtividade aprimorada, além de ganhos expressivos de desempenho em servidores de alta população.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2025-11-25T20:00:00.000Z',
    tags: [{ tag: 'patch-notes' }, { tag: '0.1.63' }, { tag: 'troodon' }, { tag: 'performance' }],
    content: lexical(
      p(
        'A build 0.1.63 chega com uma das mudanças mais aguardadas pela comunidade: ' +
        'o rework completo do Troodon. Além disso, trouxemos ganhos significativos de desempenho. Confira!',
      ),
      h2('Troodon — Rework Completo'),
      p(
        'O Troodon foi completamente revisado para ocupar um nicho único no ecossistema do Evrima: ' +
        'o predador furtivo de bando especializado em desgaste. Seu novo kit de habilidades o torna ' +
        'uma ameaça real mesmo para dinossauros muito maiores quando em grupo.',
      ),
      ul(
        'Novo ataque: Mordida Envenenada — aplica DoT de 4 HP/s por 20 s (não acumula, mas renova duração).',
        'Nova habilidade: Camuflagem Noturna — à noite, o Troodon fica 70% menos visível para IA e jogadores sem tocha.',
        'Velocidade de corrida reduzida em 8% — compensada pela furtividade e veneno.',
        'Salto aprimorado: alcance horizontal aumentado em 40%; novo ataque de salto causa atordoamento de 1,2 s.',
        'Sons completamente re-gravados: trinados mais baixos e orgânicos para coordenação de bando sem alertar presas.',
        'Crescimento mais rápido: adulto pleno atingido ~15% mais cedo que antes.',
      ),
      h2('Balanceamento Geral'),
      ul(
        'Stegosaurus: dano da cauda (thagomizer) aumentado em 12%; raio da hitbox aumentado em 8%.',
        'Diabloceratops: velocidade de carga reduzida em 5%; stamina de carga aumentada em 15%.',
        'Herrerasaurus: recuperação de stamina após pesca aumentada em 25%.',
      ),
      h2('Performance'),
      ul(
        'Otimização de sync de entidades: em servidores com 100+ jogadores, tick rate agora se mantém estável em 60 Hz.',
        'Streaming de vegetação reescrito — tempo de carregamento de chunks reduzido em 30%.',
        'Corrigido gargalo de CPU em servidores com mais de 200 criaturas de IA ativas simultaneamente.',
        'Uso de VRAM reduzido em ~18% com o novo sistema de atlases de textura.',
      ),
      h2('Correções de Bug'),
      ul(
        'Corrigido: vocalizações de filhotes continuavam tocando após a morte da criatura.',
        'Corrigido: temperatura do ovo não atualizava corretamente após mudança climática.',
        'Corrigido: Spinosaurus travava ao tentar nadar para fora do mapa na borda leste.',
        'Corrigido: texto de "Veneno" no HUD aparecia em inglês independentemente do idioma selecionado.',
      ),
    ),
  },

  // ─── 6. DevBlog #20 (nov 2025) ────────────────────────────────────────────
  {
    title: 'DevBlog #20: Rework do Troodon, Otimizações de Servidor e Revisão de Progressão',
    slug: 'devblog-20-troodon-servidor-progressao',
    category: 'devblog',
    summary:
      'O DevBlog #20 detalha o rework completo do Troodon que está chegando, as novas ferramentas de diagnóstico para servidores dedicados e uma revisão profunda do sistema de progressão de crescimento.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2025-11-05T18:00:00.000Z',
    tags: [{ tag: 'devblog' }, { tag: 'troodon' }, { tag: 'servidor' }, { tag: 'progressao' }],
    content: lexical(
      p(
        'Bem-vindos ao DevBlog #20! Novembro promete ser um mês movimentado — ' +
        'estamos finalizando várias frentes de trabalho que vão mudar bastante a experiência do Evrima.',
      ),
      h2('Rework do Troodon'),
      p(
        'O Troodon nunca teve um nicho claro no meta do Evrima — era rápido, mas não rápido ' +
        'o suficiente, e seu dano era insuficiente para ameaçar qualquer criatura de médio porte. ' +
        'Decidimos resolver isso de forma definitiva reimaginando o Troodon como predador noturno ' +
        'especializado em veneno e coordenação de bando.',
      ),
      ul(
        'Sistema de veneno totalmente novo — DoT com duração renovável ao invés de dano instantâneo.',
        'Camuflagem noturna passiva: reduz visibilidade em 70% à noite para jogadores e IA.',
        'Ataques de salto aprimorados com novo atordoamento.',
        'Sons completamente re-gravados para comunicação de bando mais sutil.',
      ),
      h2('Ferramentas de Diagnóstico para Servidores'),
      p(
        'Atendendo a pedidos da comunidade de administradores, adicionamos um painel de diagnóstico ' +
        'integrado que pode ser ativado via variável de ambiente. Ele exibe tick rate, uso de CPU/RAM, ' +
        'contagem de criaturas ativas e histórico de eventos de crash diretamente no console.',
      ),
      ul(
        'Novo comando de console: /diag — exibe snapshot de performance em tempo real.',
        'Logs de crash agora incluem stacktrace completo e estado do servidor no momento do crash.',
        'Suporte a webhook para notificações de queda de tick rate abaixo de threshold configurável.',
        'Exportação de logs em formato JSON para integração com ferramentas de monitoramento externas.',
      ),
      h2('Revisão do Sistema de Progressão'),
      p(
        'Revisamos as curvas de crescimento de todas as criaturas do Evrima para tornar ' +
        'a progressão mais satisfatória. O principal problema identificado foi o "vale da morte" ' +
        'na fase juvenil — o tamanho era grande o suficiente para ser atacado por adultos, mas ' +
        'pequeno o suficiente para não conseguir se defender.',
      ),
      ul(
        'Fase juvenil: velocidade aumentada em 12% para melhorar capacidade de fuga.',
        'Subadultos: dano de ataque aumentado em 8% — mais competitivos antes do estado adulto.',
        'Crescimento agora é ligeiramente mais rápido em grupo (buff de 5% por membro da manada próximo, máximo 3 membros).',
        'Novo indicador visual de estágio de crescimento no HUD — porcentagem e ícone de fase.',
      ),
      p('Até a próxima! — Equipe The Isle'),
    ),
  },

  // ─── 7. Patch Notes 0.1.62 (nov 2025) ────────────────────────────────────
  {
    title: 'Patch Notes — Build 0.1.62: Estabilidade, Novos Sons e Correções de IA',
    slug: 'patch-notes-build-0-1-62-estabilidade-sons-ia',
    category: 'patch-notes',
    summary:
      'Build 0.1.62 foca em estabilidade de servidor, sons completamente novos para Omeiasaurus e Ceratosaurus, e uma rodada extensa de correções no comportamento de IA de criaturas NPC.',
    authorName: 'Equipe The Isle (tradução: Portal LATAM)',
    approvalStatus: 'published',
    publishedAt: '2025-11-01T17:00:00.000Z',
    tags: [{ tag: 'patch-notes' }, { tag: '0.1.62' }, { tag: 'sons' }, { tag: 'ia' }, { tag: 'estabilidade' }],
    content: lexical(
      p(
        'Olá, sobreviventes! A build 0.1.62 é uma atualização de consolidação focada em ' +
        'estabilidade, qualidade de audio e comportamento de IA. Menos conteúdo novo, ' +
        'mais polimento — exatamente o que pedem antes de grandes lançamentos.',
      ),
      h2('Novos Sons'),
      h3('Omeiasaurus'),
      ul(
        'Biblioteca de vocalizações completamente re-gravada com gravações de campo.',
        'Novo som de passos de adulto — ressonância grave propagada por até 300 m no servidor.',
        'Som de splash ao entrar na água completamente refeito com atenuação de distância correta.',
      ),
      h3('Ceratosaurus'),
      ul(
        'Rugido de dominância: novo som exclusivo ativado ao entrar em território de rival.',
        'Sons de perseguição (passos rápidos) diferenciados dos de caminhada normal.',
        'Vocalização de dor re-gravada — mais visceral e proporcional ao dano recebido.',
      ),
      h2('Comportamento de IA — Criaturas NPC'),
      ul(
        'Herbívoros NPC agora formam grupos coesos e mantêm distância mínima entre si.',
        'Predadores NPC não mais perseguem jogadores através de corpos d\'água profundos.',
        'Criaturas NPC próximas a carcaças agora disputam acesso em vez de ignorar umas às outras.',
        'NPC juvenis agora seguem adultos da mesma espécie quando presentes no raio de 100 m.',
        'Corrigido: criaturas NPC ficavam paradas indefinidamente ao detectar obstáculo em rampa > 45°.',
      ),
      h2('Estabilidade de Servidor'),
      ul(
        'Corrigido crash crítico ao recarregar chunk com ninho ativo durante mudança climática.',
        'Corrigido crash em servidores com uptime superior a 72 horas causado por overflow de ID de entidade.',
        'Corrigido: jogadores desconectados abruptamente deixavam ghost entities que bloqueavam spawns.',
        'Timeout de conexão aumentado de 30 s para 45 s — reduz kicks em conexões instáveis LATAM.',
      ),
      h2('Outras Melhorias'),
      ul(
        'Mapa: fronteiras redesenhadas na borda leste para remoção da parede invisível.',
        'Opções de acessibilidade: novo modo de alto contraste para HUD (daltonismo).',
        'Corrigida tradução PT-BR de "Descanso" e "Ferimento" no painel de status.',
        'Versão mínima do servidor atualizada para 0.1.62 — servidores desatualizados não aceitam jogadores da 0.1.62+.',
      ),
    ),
  },
]
