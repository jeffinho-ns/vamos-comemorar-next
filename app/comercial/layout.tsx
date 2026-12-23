import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import { Shell } from './components/Shell';

const dmSans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  title: 'Agilizaiapp — Monte o sistema do seu estabelecimento',
  description: 'Conheça as soluções modulares Agilizaiapp para cardápio digital, reservas, eventos, check-in e relacionamento com clientes.',
};

export default function ComercialLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={dmSans.className}>
      <Shell>{children}</Shell>
    </div>
  );
}
