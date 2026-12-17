export type Screenshot = {
  src: string;
  title: string;
  caption: string;
};

export type Story = {
  eyebrow: string;
  headline: string;
  intro: string;
  outcome: string;
  steps: { title: string; description: string }[];
  useCases: string[];
  setup: string[];
  limitation: string;
};

export const MODULE_SCREENSHOTS: Record<string, Screenshot[]> = {
  cardapio: [
    {
      src: '/apresentacao/cardapio.webp',
      title: 'Painel administrativo do cardápio',
      caption: 'Organize categorias, subcategorias, descrições, preços, fotos e pause itens esgotados em um clique.',
    },
    {
      src: '/apresentacao/webapp-mobile.webp',
      title: 'Experiência do cliente no celular',
      caption: 'Seu cliente acessa o cardápio pelo link ou QR Code na mesa, com carregamento rápido e visual moderno.',
    },
    {
      src: '/apresentacao/galeria.webp',
      title: 'Galeria de fotos dos pratos e bebidas',
      caption: 'Centralize as imagens dos produtos para atualizar o cardápio sem depender de PDF ou designer.',
    },
  ],
  reservas: [
    {
      src: '/apresentacao/reservas.webp',
      title: 'Painel completo de reservas',
      caption: 'Acompanhe todas as reservas por data, área, mesa, número de pessoas, status e fila de espera.',
    },
    {
      src: '/apresentacao/funcionamento.webp',
      title: 'Regras de horários e bloqueios',
      caption: 'Configure horários de funcionamento, capacidade por área (salão, VIP, camarotes, rooftop) e bloqueios.',
    },
    {
      src: '/apresentacao/dashboard.webp',
      title: 'Visão operacional do salão',
      caption: 'Tenha clareza da ocupação prevista, chegadas confirmadas e volume de clientes em tempo real.',
    },
  ],
  eventos: [
    {
      src: '/apresentacao/eventos-lista.webp',
      title: 'Gestão de eventos e listas',
      caption: 'Crie eventos recorrentes ou especiais e acompanhe todas as listas de convidados em um único painel.',
    },
    {
      src: '/apresentacao/listas.webp',
      title: 'Controle de convidados por lista',
      caption: 'Visualize nomes, responsáveis e status de entrada de forma organizada para a recepção.',
    },
  ],
  checkin: [
    {
      src: '/apresentacao/checkins.webp',
      title: 'Recepção e conferência de presença',
      caption: 'Valide convidados rapidamente na porta e acompanhe quem já entrou em tempo real.',
    },
    {
      src: '/apresentacao/qrcode.webp',
      title: 'Leitura ágil por QR Code',
      caption: 'Reduza filas na entrada usando validação digital integrada à lista do evento ou reserva.',
    },
  ],
  promoters: [
    {
      src: '/apresentacao/promoters.webp',
      title: 'Gestão de promoters por evento',
      caption: 'Acompanhe links, convidados trazidos e desempenho de cada promoter vinculado à casa.',
    },
    {
      src: '/apresentacao/brindes.webp',
      title: 'Cortesias e benefícios controlados',
      caption: 'Organize regras de cortesias e brindes com rastreabilidade completa.',
    },
  ],
  whatsapp: [
    {
      src: '/apresentacao/whatsapp.webp',
      title: 'Caixa de entrada WhatsApp da casa',
      caption: 'Atenda clientes em uma inbox organizada por estabelecimento, com histórico e transição para humano.',
    },
    {
      src: '/apresentacao/dashboard.webp',
      title: 'Acompanhamento de atendimento',
      caption: 'Combine atendimento via WhatsApp com a visão operacional da casa.',
    },
  ],
  sol: [
    {
      src: '/apresentacao/whatsapp.webp',
      title: 'Atendimento assistido pela IA SOL',
      caption: 'Responda dúvidas frequentes e conduza pré-reservas usando a base de conhecimento da sua casa.',
    },
  ],
  campanhas: [
    {
      src: '/apresentacao/whatsapp.webp',
      title: 'Comunicação organizada no WhatsApp',
      caption: 'Envie campanhas para contatos com opt-in usando templates aprovados.',
    },
  ],
};

export const STORIES: Record<string, Story> = {
  cardapio: {
    eyebrow: 'Cardápio digital',
    headline: 'Seu cardápio sempre atualizado, em um link fácil de compartilhar.',
    intro: 'Organize categorias, produtos, descrições, preços e imagens em uma experiência digital que o cliente acessa pelo celular ou QR Code na mesa.',
    outcome: 'Menos retrabalho com PDFs e alterações manuais. Sua equipe atualiza pratos, bebidas e preços no painel e o cliente vê tudo instantaneamente.',
    steps: [
      { title: 'Organize', description: 'Crie categorias e subcategorias para separar comidas, drinks, cartas de vinho e sobremesas.' },
      { title: 'Cadastre', description: 'Inclua nome, descrição, preço, foto, complementos e destaques dos itens.' },
      { title: 'Controle', description: 'Oculte itens esgotados em 1 clique ou programe pausas por dia e horário.' },
      { title: 'Compartilhe', description: 'Publique o link ou QR Code do cardápio da casa para seus clientes acessarem no celular.' },
    ],
    useCases: ['Atualizar preço em segundos sem refazer PDF ou pagar arte', 'Pausar rapidamente um prato ou bebida esgotada', 'Destacar itens de maior margem e novidades da casa', 'Manter cardápio bonito e leve no celular do cliente'],
    setup: ['Cadastro do estabelecimento e endereço público', 'Categorias e itens do cardápio', 'Fotos e identidade visual da casa'],
    limitation: 'Contratação mensal com ativação automática do painel após pagamento confirmado. Integrações de pedido/delivery e PDV não estão incluídas nesta oferta.',
  },
  reservas: {
    eyebrow: 'Reservas de mesas',
    headline: 'Tenha toda a operação de reservas organizada em uma única agenda.',
    intro: 'Gerencie reservas, áreas, mesas, capacidade e horários. A equipe acompanha a ocupação em tempo real e aplica as regras de atendimento da sua casa.',
    outcome: 'Mais controle sobre a lotação de cada ambiente (salão, VIP, camarotes, rooftop), menos overbooking e recepção muito mais ágil.',
    steps: [
      { title: 'Configure a casa', description: 'Cadastre áreas, mesas, capacidade máxima e horários de funcionamento.' },
      { title: 'Defina as regras', description: 'Ajuste políticas de reserva, bloqueios por data/horário e limites por período.' },
      { title: 'Acompanhe', description: 'Consulte a agenda do dia, confirme chegadas e gerencie a fila de espera.' },
      { title: 'Atenda na porta', description: 'Registre walk-ins (clientes sem reserva) e monitore a ocupação ao vivo.' },
    ],
    useCases: ['Organizar reservas por área, mesa e horário', 'Bloquear mesas, áreas ou datas especiais com 1 clique', 'Registrar clientes que chegam sem reserva (walk-in)', 'Gerenciar lista de espera e reservas de grupos/aniversários'],
    setup: ['Áreas e mesas da casa', 'Horários e capacidade por período', 'Políticas e regras de atendimento'],
    limitation: 'Contratação mensal com ativação automática do painel após pagamento confirmado. Cada conta inicia limpa para você configurar áreas e horários próprios.',
  },
  eventos: {
    eyebrow: 'Eventos e listas',
    headline: 'Organize os eventos e acompanhe suas listas de convidados.',
    intro: 'Centralize informações do evento e a gestão da lista para que a equipe saiba quem está relacionado a cada ocasião.',
    outcome: 'Informações do evento e convidados ficam organizados em um fluxo operacional, em vez de espalhados em planilhas e conversas.',
    steps: [
      { title: 'Cadastre o evento', description: 'Organize os dados e a identificação de cada evento.' },
      { title: 'Monte a lista', description: 'Gerencie os convidados vinculados à ocasião.' },
      { title: 'Prepare a operação', description: 'Deixe a equipe consultar as informações necessárias para receber o público.' },
    ],
    useCases: ['Festas e eventos recorrentes', 'Listas de convidados', 'Organização da equipe de recepção'],
    setup: ['Dados e calendário dos eventos', 'Regras de acesso e equipe responsável'],
    limitation: 'Disponibilidade sob consulta. Bilheteria, venda de ingressos e checkout de ingressos não fazem parte deste módulo.',
  },
  checkin: {
    eyebrow: 'Check-in',
    headline: 'Agilize a conferência de presença na entrada.',
    intro: 'Apoie a equipe na validação de convidados e no controle de chegada usando os fluxos de check-in e QR Code.',
    outcome: 'A recepção consegue conferir presenças de forma mais organizada e acompanhar a entrada do público.',
    steps: [
      { title: 'Prepare a lista', description: 'O check-in utiliza uma lista de convidados ou operação compatível.' },
      { title: 'Localize o convite', description: 'A equipe consulta o convidado ou utiliza o fluxo de QR Code disponível.' },
      { title: 'Valide a chegada', description: 'Registre a presença e mantenha o controle da entrada.' },
    ],
    useCases: ['Recepção de eventos', 'Conferência de convidados', 'Controle de chegada'],
    setup: ['Módulo de eventos ou reservas compatível', 'Lista e equipe de recepção'],
    limitation: 'É um módulo dependente de Eventos ou Reservas. A disponibilidade é sob consulta.',
  },
  promoters: {
    eyebrow: 'Promoters',
    headline: 'Acompanhe a operação de promoters vinculada aos eventos.',
    intro: 'Organize os vínculos entre promoters e eventos e acompanhe a operação relacionada a cada divulgação.',
    outcome: 'A equipe mantém a operação de promoters associada ao evento correto e consulta as informações em um só fluxo.',
    steps: [
      { title: 'Cadastre o evento', description: 'O módulo utiliza um evento como base da operação.' },
      { title: 'Vincule promoters', description: 'Organize os responsáveis associados à ocasião.' },
      { title: 'Acompanhe', description: 'Consulte os vínculos e a operação relacionada ao evento.' },
    ],
    useCases: ['Eventos com diferentes promoters', 'Organização de responsáveis', 'Acompanhamento de listas associadas'],
    setup: ['Módulo Eventos', 'Cadastro e regras da operação'],
    limitation: 'Depende do módulo Eventos e está disponível sob consulta.',
  },
  cortesias: {
    eyebrow: 'Cortesias',
    headline: 'Organize regras de cortesia ligadas à operação de promoters.',
    intro: 'Estruture regras de cortesia relacionadas aos promoters e à operação do evento.',
    outcome: 'As regras ficam associadas à operação que as utiliza, com menos controles paralelos.',
    steps: [
      { title: 'Prepare a operação', description: 'Tenha Eventos e Promoters configurados.' },
      { title: 'Defina regras', description: 'Organize as condições de cortesia aplicáveis.' },
      { title: 'Acompanhe', description: 'Consulte as regras durante a operação.' },
    ],
    useCases: ['Regras de cortesia por operação', 'Apoio à organização de promoters'],
    setup: ['Eventos e Promoters contratados e configurados'],
    limitation: 'Add-on dependente de Promoters. Não está disponível para contratação independente.',
  },
  whatsapp: {
    eyebrow: 'Canal WhatsApp',
    headline: 'Centralize o atendimento da casa em um canal conectado.',
    intro: 'Organize as conversas recebidas pelo WhatsApp em uma caixa de entrada vinculada ao estabelecimento.',
    outcome: 'A equipe tem um ponto de acompanhamento para as conversas e o histórico do atendimento.',
    steps: [
      { title: 'Conecte o canal', description: 'Configure o número e a integração compatível com a operação.' },
      { title: 'Receba conversas', description: 'Acompanhe as mensagens no fluxo de atendimento.' },
      { title: 'Atenda em equipe', description: 'Organize a continuidade das conversas e o contexto do cliente.' },
    ],
    useCases: ['Atendimento e dúvidas de clientes', 'Conversas relacionadas a reservas', 'Acompanhamento de contatos da casa'],
    setup: ['Número e conta compatíveis', 'Configuração e validação do provedor', 'Aprovações externas quando exigidas'],
    limitation: 'Contratação assistida e sob consulta. Custos de mensagens, templates e provedores podem variar. A ativação depende de aprovações externas.',
  },
  sol: {
    eyebrow: 'Agente SOL',
    headline: 'Apoie o atendimento com respostas automatizadas e contexto da casa.',
    intro: 'A SOL atua no canal conectado, utilizando informações e orientações configuradas para responder aos clientes.',
    outcome: 'Ajuda a equipe a lidar com perguntas recorrentes e manter o atendimento disponível dentro das regras configuradas.',
    steps: [
      { title: 'Conecte o WhatsApp', description: 'A SOL depende de um canal WhatsApp ativo e configurado.' },
      { title: 'Prepare a base', description: 'Cadastre informações, regras e respostas relevantes da casa.' },
      { title: 'Acompanhe', description: 'Revise as conversas e ajuste a base conforme a operação evolui.' },
    ],
    useCases: ['Dúvidas frequentes', 'Informações sobre funcionamento e reservas', 'Apoio ao primeiro atendimento'],
    setup: ['Canal WhatsApp ativo', 'Base de conhecimento revisada', 'Regras de atendimento e supervisão'],
    limitation: 'Depende do Canal WhatsApp. Não substitui a supervisão da equipe e não está disponível para contratação independente.',
  },
  campanhas: {
    eyebrow: 'Campanhas WhatsApp',
    headline: 'Organize comunicações para os contatos da sua operação.',
    intro: 'Estruture campanhas a partir do canal WhatsApp, com modelos de mensagem e regras do provedor.',
    outcome: 'A equipe consegue planejar comunicações sem misturar o fluxo de campanha com o atendimento individual.',
    steps: [
      { title: 'Prepare os contatos', description: 'Utilize uma base com origem e permissão adequadas.' },
      { title: 'Configure o modelo', description: 'Use templates aprovados quando exigidos pelo canal.' },
      { title: 'Planeje o envio', description: 'Organize a comunicação conforme as regras da plataforma.' },
    ],
    useCases: ['Comunicados da casa', 'Campanhas para contatos com permissão', 'Mensagens com templates aprovados'],
    setup: ['Canal WhatsApp ativo', 'Opt-in e base regularizada', 'Templates aprovados pela Meta quando necessários'],
    limitation: 'Depende do Canal WhatsApp e das políticas da Meta. Custos variáveis e aprovação de templates são externos.',
  },
};
