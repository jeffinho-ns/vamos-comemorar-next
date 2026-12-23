import Link from 'next/link';
import { CakeSlice, MousePointer2, QrCode, ShieldCheck } from 'lucide-react';
import { ESSENTIALS, EssentialKey } from './content';
import { Reveal } from './Reveal';

const MENU_ITEMS = [
  { name: 'Moscow 142 Gin', image: '/comercial/fotos/prod-1.webp' },
  { name: 'Beefeater Pink', image: '/comercial/fotos/prod-2.webp' },
  { name: 'Buchanan’s', image: '/comercial/fotos/prod-4.webp' },
];

function MenuVisual() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-orange-200 via-orange-100 to-amber-50">
      <div className="absolute inset-y-0 right-0 w-1/2 bg-orange-300/30" />
      <div className="absolute bottom-0 left-6 right-6 top-8 rounded-t-2xl bg-white p-3 shadow-2xl transition duration-700 group-hover:-translate-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Cardápio · Drinks</p>
        <div className="mt-2 space-y-2">
          {MENU_ITEMS.map((item) => (
            <div key={item.name} className="flex items-center gap-2.5 rounded-lg bg-slate-50 p-1.5">
              <img src={item.image} alt="" loading="lazy" className="h-11 w-11 rounded-md object-cover" />
              <span className="text-xs font-medium text-slate-800">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function QrVisual() {
  return (
    <div className="absolute inset-0">
      <img src="/comercial/fotos/pracinha.webp" alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
      <div className="absolute left-5 right-0 top-1/2 flex -translate-y-1/2 items-center gap-3 rounded-l-2xl bg-white/95 py-3 pl-3 shadow-2xl">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-500 text-white"><QrCode className="h-5 w-5" /></span>
        <span className="whitespace-nowrap text-lg font-medium tracking-tight text-slate-900">Mesa 12<span className="font-normal text-slate-500"> · cardápio</span></span>
      </div>
      <MousePointer2 className="absolute left-[42%] top-[60%] h-8 w-8 fill-slate-950 text-white drop-shadow-lg transition duration-500 group-hover:-translate-y-2 group-hover:translate-x-2" />
    </div>
  );
}

function BirthdayVisual() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-orange-300 via-orange-200 to-rose-200">
      <div className="absolute left-5 right-5 top-6 rounded-xl bg-white/95 p-3 shadow-xl">
        <p className="text-[11px] font-semibold text-slate-500">Nova reserva</p>
        <span className="mt-2 flex w-fit items-center gap-2 rounded-full border border-orange-200 bg-orange-50 py-1 pl-1 pr-3 text-xs font-medium text-slate-800">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-orange-500 text-white"><CakeSlice className="h-3.5 w-3.5" /></span>
          Aniversário da Ana
        </span>
        <div className="mt-2 flex gap-2 text-[10px] text-slate-500">
          <span className="rounded-md bg-slate-100 px-2 py-1">15 pessoas</span>
          <span className="rounded-md bg-slate-100 px-2 py-1">Sábado, 20h</span>
        </div>
      </div>
      <img src="/comercial/fotos/decoracao.webp" alt="" loading="lazy" className="absolute -bottom-6 left-1/2 h-[48%] w-[58%] -translate-x-1/2 rounded-t-xl object-cover shadow-2xl transition duration-700 group-hover:-translate-y-2" />
    </div>
  );
}

function TeamVisual() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-[#2a1206]">
      <img src="/apresentacao/permissoes.webp" alt="" loading="lazy" className="absolute bottom-0 left-8 h-[78%] w-[150%] max-w-none rounded-tl-xl object-cover object-left-top shadow-2xl transition duration-700 group-hover:-translate-y-2" />
      <span className="absolute bottom-6 left-5 grid h-11 w-11 place-items-center rounded-xl bg-orange-500 text-white shadow-xl"><ShieldCheck className="h-5 w-5" /></span>
    </div>
  );
}

const VISUALS: Record<EssentialKey, () => JSX.Element> = {
  cardapio: MenuVisual,
  qrcode: QrVisual,
  aniversarios: BirthdayVisual,
  equipe: TeamVisual,
};

export function EssentialsGrid() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-8 pt-24 sm:px-8">
      <Reveal>
        <h3 className="text-center text-3xl font-medium tracking-[-.03em] text-[#1d1e20] sm:text-[2.1rem]">Configure o essencial para abrir as portas.</h3>
      </Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {ESSENTIALS.map((item, index) => {
          const Visual = VISUALS[item.key];
          return (
            <Reveal key={item.key} delay={index * 0.06}>
              <Link href={item.href} className="group block">
                <div className="relative aspect-[20/21] overflow-hidden rounded-2xl">
                  <Visual />
                </div>
                <h4 className="mt-4 text-lg font-medium text-[#1d1e20]">{item.title}</h4>
                <p className="mt-1 text-sm text-slate-500 transition duration-300 lg:opacity-0 lg:group-hover:opacity-100">{item.text}</p>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
