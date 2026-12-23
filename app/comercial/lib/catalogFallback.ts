import { CatalogItem } from './api';

export const MODULE_THUMBNAILS: Record<string, { src: string; alt: string }> = {
  cardapio: { src: '/apresentacao/cardapio.webp', alt: 'Tela real do módulo Cardápio Digital' },
  reservas: { src: '/apresentacao/reservas.webp', alt: 'Tela real do módulo Reservas de Mesas' },
  eventos: { src: '/apresentacao/eventos-lista.webp', alt: 'Tela real do módulo Eventos e Listas' },
  checkin: { src: '/apresentacao/checkins.webp', alt: 'Tela real do módulo Check-in' },
  promoters: { src: '/apresentacao/promoters.webp', alt: 'Tela real do módulo Promoters' },
  whatsapp: { src: '/apresentacao/whatsapp.webp', alt: 'Tela real do módulo Canal WhatsApp' },
  sol: { src: '/apresentacao/whatsapp.webp', alt: 'Tela real do atendimento com IA SOL' },
  campanhas: { src: '/apresentacao/whatsapp.webp', alt: 'Tela real de Campanhas WhatsApp' },
};

export const AVAILABILITY: Record<string, string> = {
  public: 'Contratação online',
  unavailable: 'Indisponível',
  consult: 'Sob consulta',
  pilot: 'Piloto',
  internal: 'Interno',
};

export const INFORMATIONAL_MODULES: CatalogItem[] = [
  { key: 'cardapio', name: 'Cardápio digital', summary: 'Organize categorias, produtos, preços e imagens em um cardápio digital fácil de atualizar.', category: 'Operação', availability: 'consult', selectable: false, limitations: 'Conteúdo informativo. Disponibilidade e contratação serão confirmadas pela equipe.', billingModel: 'fixed', benefits: ['Atualize itens e preços em um só lugar', 'Compartilhe o cardápio por link'], features: ['Categorias e itens', 'Fotos e descrições', 'Pausa de itens'], dependencies: [], price: null },
  { key: 'reservas', name: 'Reservas de mesas', summary: 'Gerencie agenda, áreas, mesas, capacidade, lista de espera e chegadas.', category: 'Operação', availability: 'consult', selectable: false, limitations: 'Conteúdo informativo. Disponibilidade e contratação serão confirmadas pela equipe.', billingModel: 'fixed', benefits: ['Tenha visão da ocupação', 'Organize horários e capacidade'], features: ['Agenda de reservas', 'Áreas e mesas', 'Lista de espera e walk-ins'], dependencies: [], price: null },
  { key: 'eventos', name: 'Eventos e listas', summary: 'Organize eventos e listas de convidados em um fluxo centralizado.', category: 'Eventos', availability: 'consult', selectable: false, limitations: 'Disponibilidade sob consulta. Não inclui venda de ingressos.', billingModel: 'fixed', benefits: ['Organize convidados por evento'], features: ['Cadastro de eventos', 'Listas de convidados'], dependencies: [], price: null },
  { key: 'checkin', name: 'Check-in', summary: 'Apoie a recepção com conferência de convidados e validação de presença.', category: 'Eventos', availability: 'consult', selectable: false, limitations: 'Depende de Eventos ou Reservas. Disponibilidade sob consulta.', billingModel: 'fixed', benefits: ['Agilize a conferência de presença'], features: ['Consulta de convidados', 'Validação de presença e QR Code'], dependencies: [{ dependsOnKey: 'eventos', kind: 'alternative' }, { dependsOnKey: 'reservas', kind: 'alternative' }], price: null },
  { key: 'promoters', name: 'Promoters', summary: 'Organize promoters e seus vínculos com os eventos da casa.', category: 'Eventos', availability: 'consult', selectable: false, limitations: 'Depende de Eventos. Disponibilidade sob consulta.', billingModel: 'fixed', benefits: ['Centralize responsáveis por evento'], features: ['Vínculo com eventos', 'Acompanhamento da operação'], dependencies: [{ dependsOnKey: 'eventos', kind: 'required' }], price: null },
  { key: 'whatsapp', name: 'Canal WhatsApp', summary: 'Centralize as conversas e o atendimento do estabelecimento.', category: 'Relacionamento', availability: 'consult', selectable: false, limitations: 'Contratação assistida, sujeita a configuração e aprovações externas.', billingModel: 'hybrid', benefits: ['Acompanhe conversas em um só lugar'], features: ['Caixa de entrada', 'Canal por estabelecimento'], dependencies: [], price: null },
  { key: 'sol', name: 'Agente SOL', summary: 'Apoie o atendimento com respostas automatizadas baseadas nas informações da casa.', category: 'Relacionamento', availability: 'consult', selectable: false, limitations: 'Depende de Canal WhatsApp e de configuração da base de conhecimento.', billingModel: 'usage', benefits: ['Ajude a responder dúvidas recorrentes'], features: ['Base de conhecimento', 'Atendimento assistido'], dependencies: [{ dependsOnKey: 'whatsapp', kind: 'required' }], price: null },
  { key: 'campanhas', name: 'Campanhas WhatsApp', summary: 'Planeje comunicações com contatos que autorizaram o recebimento.', category: 'Relacionamento', availability: 'consult', selectable: false, limitations: 'Depende de Canal WhatsApp, opt-in e templates aprovados quando exigidos.', billingModel: 'usage', benefits: ['Organize comunicações da casa'], features: ['Modelos de mensagem', 'Planejamento de campanhas'], dependencies: [{ dependsOnKey: 'whatsapp', kind: 'required' }], price: null },
  { key: 'dashboard', name: 'Dashboard e indicadores', summary: 'Acompanhe indicadores e informações relevantes para a gestão do estabelecimento.', category: 'Gestão', availability: 'consult', selectable: false, limitations: 'Escopo e disponibilidade sob consulta.', billingModel: 'fixed', benefits: ['Tenha uma visão consolidada da operação'], features: ['Indicadores operacionais', 'Visão gerencial'], dependencies: [], price: null },
];
