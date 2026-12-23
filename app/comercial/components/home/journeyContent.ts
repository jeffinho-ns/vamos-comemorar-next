import { BarChart3, Bot, CalendarCheck2, Megaphone, MessageCircle, PartyPopper, QrCode, ShieldCheck, UsersRound, UtensilsCrossed } from 'lucide-react';

export const RESERVE_BLOCK = {
  icon: CalendarCheck2,
  title: 'Você define as regras. As reservas se organizam.',
  text: 'Cadastre áreas, mesas e capacidade por turno. A agenda bloqueia o que lotou, avisa a equipe e mostra quem já chegou, sem planilha e sem caderno.',
  link: { label: 'Conheça Reservas', href: '/comercial/modulos/reservas' },
};

export const DECK_SITES = [
  { brand: 'Oh Freguês', image: '/comercial/fotos/fregues.webp', title: 'Fim de tarde no terraço', meta: 'Reservas abertas para sexta e sábado', prompt: 'Abra as reservas do terraço para sexta e sábado, a partir das 17h.' },
  { brand: 'Highline', image: '/comercial/fotos/highline.webp', title: 'Sábado na Balada', meta: 'Camarotes e lista VIP', prompt: 'Crie a lista VIP de sábado e libere os camarotes da Balada.' },
  { brand: 'Seu Justino', image: '/comercial/fotos/aniversario.webp', title: 'Seu aniversário aqui', meta: 'Reserve para o seu grupo', prompt: 'Monte a página de aniversários com reserva para grupos.' },
  { brand: 'Pracinha do Seu Justino', image: '/comercial/fotos/pracinha.webp', title: 'Almoço de domingo', meta: 'Reserve sua mesa pelo celular', prompt: 'Libere as reservas do almoço de domingo na Pracinha.' },
];

export const MORE_WAYS = [
  { icon: PartyPopper, title: 'Eventos e listas', text: 'Festas, datas especiais e convidados organizados por evento.', href: '/comercial/modulos/eventos' },
  { icon: UsersRound, title: 'Promoters', text: 'Cada promoter com a sua lista, as suas cortesias e o seu resultado.', href: '/comercial/modulos/promoters' },
];

export type GrowBlock = {
  key: 'menu' | 'campaign';
  title: string;
  text: string;
  link: { label: string; href: string };
  prompt?: string;
};

export const GROW_BLOCKS: GrowBlock[] = [
  {
    key: 'menu',
    title: 'Aumente as vendas com um cardápio que vende por você',
    text: 'Fotos que dão água na boca, categorias organizadas e itens esgotados pausados na hora. Publique pelo painel e o QR Code da mesa já mostra a novidade.',
    link: { label: 'Explore o Cardápio digital', href: '/comercial/modulos/cardapio' },
  },
  {
    key: 'campaign',
    title: 'Traga clientes de volta com campanhas no WhatsApp',
    text: 'Mande novidades, eventos e aniversários para quem autorizou receber, com modelos aprovados e sem trabalho manual.',
    link: { label: 'Explore Campanhas no WhatsApp', href: '/comercial/modulos/campanhas' },
    prompt: 'Avise quem faz aniversário este mês sobre a programação da casa',
  },
];

export const LIVE_ROWS = [
  { icon: CalendarCheck2, label: 'Pré-reserva criada pela SOL', status: 'Concluído', progress: 100 },
  { icon: QrCode, label: 'Check-in da lista VIP', status: 'Em andamento', progress: 62 },
  { icon: UtensilsCrossed, label: 'Sincronização do cardápio', status: 'Agendado', progress: 0 },
  { icon: MessageCircle, label: 'Resposta no WhatsApp', status: 'Em andamento', progress: 45 },
];

export const LIVE_LINKS = [
  { label: 'Agente SOL', href: '/comercial/modulos/sol' },
  { label: 'Canal WhatsApp', href: '/comercial/modulos/whatsapp' },
  { label: 'Check-in com QR Code', href: '/comercial/modulos/checkin' },
];

export const MORE_MODULES = [
  { icon: QrCode, title: 'Check-in', text: 'Recepção rápida por nome ou QR Code, com quem já entrou em tempo real.', href: '/comercial/modulos/checkin' },
  { icon: UsersRound, title: 'Promoters', text: 'Listas, cortesias e resultados de cada promoter por evento.', href: '/comercial/modulos/promoters' },
  { icon: BarChart3, title: 'Dashboard', text: 'Ocupação, chegadas e volume do dia em um painel só.', href: '/comercial/modulos' },
  { icon: Megaphone, title: 'Campanhas', text: 'Mensagens para quem autorizou, com modelos aprovados.', href: '/comercial/modulos/campanhas' },
  { icon: ShieldCheck, title: 'Permissões', text: 'Cada função da equipe vê só o que precisa.', href: '/comercial/modulos' },
  { icon: Bot, title: 'Agente SOL', text: 'Atendimento com IA no WhatsApp, 24 horas por dia.', href: '/comercial/modulos/sol' },
];
