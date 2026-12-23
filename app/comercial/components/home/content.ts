export const JOURNEY_TABS = [
  { key: 'reserve', label: 'Reserve' },
  { key: 'receba', label: 'Receba' },
  { key: 'atenda', label: 'Atenda' },
  { key: 'gerencie', label: 'Gerencie' },
] as const;

export type JourneyKey = (typeof JOURNEY_TABS)[number]['key'];

export const CLIENT_LOGOS: { name: string; src?: string; height: string }[] = [
  { name: 'Highline', src: '/comercial/logos/highline.png', height: 'h-9' },
  { name: 'Seu Justino', src: '/comercial/logos/justino.png', height: 'h-12' },
  { name: 'Reserva Rooftop', height: 'h-9' },
  { name: 'Pracinha do Seu Justino', src: '/comercial/logos/pracinha.png', height: 'h-7' },
  { name: 'Oh Freguês', src: '/comercial/logos/fregues.png', height: 'h-11' },
];

export type PlanSegment = 'restaurantes' | 'noturnas' | 'eventos';

export const SEGMENTS: { key: PlanSegment; label: string; tagline: string }[] = [
  { key: 'restaurantes', label: 'Bares e restaurantes', tagline: 'Para salões, varandas e rooftops' },
  { key: 'noturnas', label: 'Casas noturnas', tagline: 'Para pista, camarotes e listas' },
  { key: 'eventos', label: 'Espaços de eventos', tagline: 'Para festas, datas e recepção' },
];

export type PlanGroup = { label: string; items: string[] };

export type Plan = {
  key: string;
  name: string;
  badge: string;
  description: string;
  highlight?: boolean;
  modules: string[];
  groups: PlanGroup[];
};

const ESSENTIAL_GROUPS: PlanGroup[] = [
  { label: 'Reservas', items: ['Agenda por data, horário e área', 'Capacidade por ambiente', 'Bloqueio de datas e mesas'] },
  { label: 'Cardápio digital', items: ['Categorias, fotos e preços', 'Link e QR Code na mesa', 'Pausa de itens esgotados'] },
  { label: 'Equipe', items: ['Painel web para gerentes', 'Permissões por função'] },
];

const GROW_GROUPS: PlanGroup[] = [
  { label: 'Tudo do Essencial, mais', items: ['Lista de espera e walk-in', 'Aniversários e grupos'] },
  { label: 'WhatsApp da casa', items: ['Inbox com histórico de cada cliente', 'Atendimento em equipe', 'Número oficial na Meta'] },
  { label: 'Eventos e recepção', items: ['Listas de convidados por evento', 'Check-in com QR Code', 'Quem já entrou, em tempo real'] },
];

const SCALE_GROUPS: PlanGroup[] = [
  { label: 'Tudo do Completo, mais', items: ['Várias casas no mesmo painel', 'Dashboard consolidado'] },
  { label: 'Agente SOL com IA', items: ['Responde 24h no WhatsApp', 'Cria pré-reservas sozinha', 'Aprende com a base da sua casa'] },
  { label: 'Crescimento', items: ['Campanhas no WhatsApp com opt-in', 'Promoters e cortesias', 'Ativação acompanhada pelo time'] },
];

export const PLANS: Record<PlanSegment, Plan[]> = {
  restaurantes: [
    { key: 'essencial', name: 'Essencial', badge: 'Para começar', description: 'Reservas e cardápio para organizar o salão desde o primeiro dia.', modules: ['reservas', 'cardapio'], groups: ESSENTIAL_GROUPS },
    { key: 'completo', name: 'Completo', badge: 'Recomendado', highlight: true, description: 'Reserve, atenda e receba: a operação inteira conectada.', modules: ['reservas', 'cardapio', 'whatsapp', 'eventos', 'checkin'], groups: GROW_GROUPS },
    { key: 'premium', name: 'Premium', badge: 'Com IA', description: 'Para grupos e casas com alto volume que querem atender 24h.', modules: ['reservas', 'cardapio', 'whatsapp', 'eventos', 'checkin', 'sol', 'campanhas', 'promoters'], groups: SCALE_GROUPS },
  ],
  noturnas: [
    { key: 'essencial', name: 'Essencial', badge: 'Para começar', description: 'Eventos e listas para organizar a noite e a porta.', modules: ['eventos', 'checkin'], groups: [
      { label: 'Eventos', items: ['Agenda de festas e datas', 'Listas por evento', 'Consulta rápida de nomes'] },
      { label: 'Recepção', items: ['Check-in com QR Code', 'Controle de entrada'] },
      { label: 'Equipe', items: ['Painel web para gerentes', 'Permissões por função'] },
    ] },
    { key: 'completo', name: 'Completo', badge: 'Recomendado', highlight: true, description: 'Camarotes, promoters e WhatsApp num fluxo só.', modules: ['eventos', 'checkin', 'promoters', 'reservas', 'whatsapp'], groups: [
      { label: 'Tudo do Essencial, mais', items: ['Reservas de camarotes e áreas VIP', 'Capacidade por ambiente'] },
      { label: 'Promoters', items: ['Promoters vinculados a cada festa', 'Listas e cortesias rastreáveis'] },
      { label: 'WhatsApp da casa', items: ['Inbox com histórico', 'Atendimento em equipe'] },
    ] },
    { key: 'premium', name: 'Premium', badge: 'Com IA', description: 'A SOL vende camarote e tira dúvida enquanto você cuida da pista.', modules: ['eventos', 'checkin', 'promoters', 'reservas', 'whatsapp', 'sol', 'campanhas'], groups: SCALE_GROUPS },
  ],
  eventos: [
    { key: 'essencial', name: 'Essencial', badge: 'Para começar', description: 'Datas, convidados e recepção organizados.', modules: ['eventos', 'checkin'], groups: [
      { label: 'Eventos', items: ['Cadastro de eventos e datas', 'Listas de convidados', 'Responsáveis por lista'] },
      { label: 'Recepção', items: ['Check-in por nome ou QR Code', 'Acompanhamento da entrada'] },
      { label: 'Equipe', items: ['Painel web', 'Permissões por função'] },
    ] },
    { key: 'completo', name: 'Completo', badge: 'Recomendado', highlight: true, description: 'Do primeiro contato no WhatsApp até a porta do evento.', modules: ['eventos', 'checkin', 'reservas', 'whatsapp', 'cardapio'], groups: GROW_GROUPS },
    { key: 'premium', name: 'Premium', badge: 'Com IA', description: 'Atendimento automático e campanhas para lotar cada data.', modules: ['eventos', 'checkin', 'reservas', 'whatsapp', 'sol', 'campanhas', 'promoters'], groups: SCALE_GROUPS },
  ],
};

export type EssentialKey = 'cardapio' | 'qrcode' | 'aniversarios' | 'equipe';

export const ESSENTIALS: { key: EssentialKey; title: string; text: string; href: string }[] = [
  { key: 'cardapio', title: 'Cardápio digital', text: 'Fotos, categorias e itens esgotados atualizados na hora.', href: '/comercial/modulos/cardapio' },
  { key: 'qrcode', title: 'QR Code na mesa', text: 'Acesso instantâneo, sem app para baixar.', href: '/comercial/modulos/cardapio' },
  { key: 'aniversarios', title: 'Aniversários e grupos', text: 'Datas especiais organizadas com antecedência.', href: '/comercial/modulos/reservas' },
  { key: 'equipe', title: 'Permissões da equipe', text: 'Cada função vê só o que precisa.', href: '/comercial/modulos' },
];

export type SolCard = { key: string; title: string; text: string; ask: string; answer: string };

export const SOL_CARDS: SolCard[] = [
  { key: 'reservar', title: 'Reservar', text: 'O cliente pede, a SOL confere a disponibilidade e registra a pré-reserva no painel.', ask: 'Quero mesa pra 4 amanhã às 20h', answer: 'Perfeito! Tenho Deck disponível às 20h. Posso confirmar no nome de quem?' },
  { key: 'duvidas', title: 'Tirar dúvidas', text: 'Horário, cardápio, estacionamento, pet friendly: tudo vem da base da sua casa.', ask: 'Vocês têm estacionamento?', answer: 'Temos sim, estacionamento próprio e gratuito para clientes.' },
  { key: 'aniversarios', title: 'Aniversários', text: 'Regras de bolo, decoração e grupos explicadas do jeito da casa.', ask: 'Posso levar bolo?', answer: 'Pode! Aceitamos bolo de até 3 kg e a casa fornece os talheres.' },
  { key: 'eventos', title: 'Vender eventos', text: 'Divulga a programação e leva o cliente para o ingresso ou a lista.', ask: 'O que tem no sábado?', answer: 'Sábado tem DJ a partir das 22h. Quer que eu coloque seu nome na lista?' },
  { key: 'equipe', title: 'Passar para a equipe', text: 'Pedido fora do padrão? A conversa vai para um humano com todo o contexto.', ask: 'Quero fechar a casa para 120 pessoas', answer: 'Que demais! Vou chamar nosso time de eventos para montar a proposta.' },
];

export type ShowcaseItem =
  | { kind: 'screen'; tag: string; photo: string; screen: string }
  | { kind: 'portrait'; title: string; caption: string; photo: string; href: string; focus?: string }
  | { kind: 'note'; title: string; caption: string; logo: string; text: string }
  | { kind: 'stat'; value: string; title: string; text: string };

export const SHOWCASE_COLUMNS: ShowcaseItem[][] = [
  [
    { kind: 'screen', tag: 'Reservas', photo: '/comercial/fotos/fregues.webp', screen: '/apresentacao/reservas.webp' },
    { kind: 'portrait', title: 'Highline', caption: 'Casa noturna', photo: '/comercial/fotos/highline.webp', href: '/comercial/modulos/eventos' },
  ],
  [
    { kind: 'note', title: 'Highline', caption: 'Casa noturna', logo: '/comercial/logos/highline.png', text: 'Deck, lounges e bangalôs do Rooftop e camarotes da Balada com a capacidade validada antes de confirmar cada reserva.' },
    { kind: 'screen', tag: 'Cardápio digital', photo: '/comercial/fotos/pracinha.webp', screen: '/apresentacao/cardapio.webp' },
  ],
  [
    { kind: 'screen', tag: 'Aniversários', photo: '/comercial/fotos/aniversario.webp', screen: '/apresentacao/aniversario.webp' },
    { kind: 'portrait', title: 'Seu Justino', caption: 'Bar e restaurante', photo: '/comercial/fotos/justino.webp', href: '/comercial/modulos/cardapio', focus: '8% center' },
  ],
  [
    { kind: 'stat', value: '+26 mil', title: 'conversas de WhatsApp', text: 'organizadas na inbox das casas que usam o Agilizaiapp.' },
    { kind: 'note', title: 'Pracinha do Seu Justino', caption: 'Bar e restaurante', logo: '/comercial/logos/pracinha.png', text: 'Atendimento no WhatsApp com o histórico de cada cliente e a passagem suave entre a IA e a equipe.' },
  ],
];

export const FAQ: [string, string][] = [
  ['O que é o Agilizaiapp?', 'É uma plataforma modular de gestão para bares, restaurantes, rooftops, casas noturnas e espaços de eventos. Reservas, cardápio digital, eventos, check-in, WhatsApp e um agente de IA funcionam juntos, no mesmo painel.'],
  ['Para quem é o Agilizaiapp?', 'Para casas que recebem reservas, organizam eventos ou atendem clientes pelo WhatsApp e querem parar de depender de planilha, caderno e mensagem perdida.'],
  ['Posso contratar só um módulo?', 'Pode. A plataforma é modular: você começa pelo que mais dói hoje e adiciona outros módulos quando quiser. Alguns módulos dependem de outros, como Check-in, que usa Eventos ou Reservas.'],
  ['Como funciona a Agente SOL?', 'A SOL atende no WhatsApp oficial da sua casa usando a base de conhecimento que você configura: horários, regras, cardápio e eventos. Ela tira dúvidas, consulta disponibilidade e cria pré-reservas, e passa para a equipe quando o pedido foge do padrão.'],
  ['Preciso trocar meu número de WhatsApp?', 'Não. Conectamos o número que sua casa já usa à API oficial da Meta, e você continua com o aplicativo no celular.'],
  ['Quanto tempo leva para começar?', 'Depois da conversa com nosso time, ativamos os módulos e ajudamos a configurar áreas, cardápio e equipe. O WhatsApp depende das aprovações da Meta, e acompanhamos cada etapa com você.'],
  ['Qual é o preço?', 'Os valores dependem dos módulos e do porte da casa. Fale com um especialista para receber a proposta do seu plano.'],
  ['Meus dados ficam seguros?', 'Cada estabelecimento tem seus dados isolados, com permissões por função para a equipe. Nada de uma casa aparece para outra.'],
];
