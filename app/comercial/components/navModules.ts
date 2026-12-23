import { Bot, CalendarCheck2, Megaphone, MessageCircle, PartyPopper, QrCode, UsersRound, UtensilsCrossed } from 'lucide-react';

export const NAV_MODULES = [
  { key: 'reservas', name: 'Reservas de mesas', text: 'Agenda, áreas e capacidade', icon: CalendarCheck2 },
  { key: 'cardapio', name: 'Cardápio digital', text: 'Menu com fotos e QR Code', icon: UtensilsCrossed },
  { key: 'eventos', name: 'Eventos e listas', text: 'Festas e convidados', icon: PartyPopper },
  { key: 'checkin', name: 'Check-in', text: 'Recepção por QR Code', icon: QrCode },
  { key: 'promoters', name: 'Promoters', text: 'Listas e cortesias', icon: UsersRound },
  { key: 'whatsapp', name: 'Canal WhatsApp', text: 'Inbox da equipe', icon: MessageCircle },
  { key: 'sol', name: 'Agente SOL', text: 'Atendimento com IA 24h', icon: Bot },
  { key: 'campanhas', name: 'Campanhas', text: 'Mensagens com opt-in', icon: Megaphone },
];
