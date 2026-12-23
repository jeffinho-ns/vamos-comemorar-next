import Link from 'next/link';
import { NAV_MODULES } from './navModules';

const COLUMNS = [
  {
    title: 'Módulos',
    links: NAV_MODULES.map((module) => ({ label: module.name, href: `/comercial/modulos/${module.key}` })),
  },
  {
    title: 'Para o seu negócio',
    links: [
      { label: 'Bares e restaurantes', href: '/comercial#planos' },
      { label: 'Rooftops', href: '/comercial#planos' },
      { label: 'Casas noturnas', href: '/comercial#planos' },
      { label: 'Espaços de eventos', href: '/comercial#planos' },
    ],
  },
  {
    title: 'Plataforma',
    links: [
      { label: 'Planos', href: '/comercial#planos' },
      { label: 'Como funciona', href: '/comercial#solucoes' },
      { label: 'Todos os módulos', href: '/comercial/modulos' },
      { label: 'Perguntas frequentes', href: '/comercial#faq' },
    ],
  },
  {
    title: 'Atendimento',
    links: [
      { label: 'Fale com um especialista', href: '/comercial/contratar' },
      { label: 'Área do cliente', href: '/comercial/entrar' },
      { label: 'Entrar no painel', href: '/login' },
    ],
  },
];

export function ShellFooter() {
  return (
    <footer className="bg-[#f2f3f6] pb-20">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Link href="/comercial" className="inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-slate-950">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-orange-500 text-base font-black text-white">A</span>
            <span>agilizai<span className="text-orange-500">app</span></span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-7 text-slate-600">Reservas, cardápio, eventos, check-in, WhatsApp e IA para bares, restaurantes, rooftops e casas noturnas.</p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#1d1e20]">{column.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition hover:text-orange-600">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:px-8">
          <span>© {new Date().getFullYear()} Agilizaiapp. Todos os direitos reservados.</span>
          <span>Feito para quem vive a noite e o salão.</span>
        </div>
      </div>
    </footer>
  );
}
