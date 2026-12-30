import type { Metadata } from 'next';
import { Shell } from './components/Shell';

export const metadata: Metadata = {
  title: 'Agilizaiapp — Monte o sistema do seu estabelecimento',
  description: 'Conheça as soluções modulares Agilizaiapp para cardápio digital, reservas, eventos, check-in e relacionamento com clientes.',
};

export default function ComercialLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      <Shell>{children}</Shell>
    </div>
  );
}
