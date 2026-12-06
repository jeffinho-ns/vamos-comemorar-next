import type { Metadata } from 'next';
import { Shell } from './components/Shell';

export const metadata: Metadata = {
  title: 'Agilizaiapp — Monte o sistema do seu estabelecimento',
  description: 'Escolha módulos de gestão para o seu estabelecimento. Contratação comercial em desenvolvimento, sem cobrança nesta fase.',
};

export default function ComercialLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
