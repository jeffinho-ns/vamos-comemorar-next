import Link from 'next/link';
import { ArrowUpRight, MessagesSquare } from 'lucide-react';
import { SHOWCASE_COLUMNS, ShowcaseItem } from './content';
import { Reveal, SectionTitle } from './Reveal';

function ShowcaseCard({ item }: { item: ShowcaseItem }) {
  if (item.kind === 'screen') {
    return (
      <div className="group relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-slate-900">
        <img src={item.photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80 grayscale-[35%] transition duration-700 group-hover:scale-105" />
        <span className="absolute left-3 top-3 z-10 rounded-lg bg-slate-950/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">{item.tag}</span>
        <img src={item.screen} alt={item.tag} loading="lazy" className="absolute inset-x-[7%] bottom-[12%] aspect-[16/10] w-[86%] rounded-lg object-cover object-left-top shadow-2xl ring-1 ring-black/10 transition duration-700 group-hover:-translate-y-1.5" />
      </div>
    );
  }
  if (item.kind === 'portrait') {
    return (
      <Link href={item.href} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-slate-900">
        <img src={item.photo} alt={item.title} loading="lazy" style={{ objectPosition: item.focus }} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-orange-700/80 via-transparent to-transparent" />
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition group-hover:bg-white group-hover:text-slate-950">
          <ArrowUpRight className="h-4 w-4" />
        </span>
        <div className="absolute bottom-4 left-4 text-white">
          <p className="font-medium">{item.title}</p>
          <p className="text-sm text-white/85">{item.caption}</p>
        </div>
      </Link>
    );
  }
  if (item.kind === 'stat') {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-6 text-white">
        <MessagesSquare className="h-6 w-6" />
        <p className="mt-10 text-5xl font-medium tracking-[-.04em]">{item.value}</p>
        <p className="mt-1 font-medium">{item.title}</p>
        <p className="mt-2 text-sm text-white/85">{item.text}</p>
      </div>
    );
  }
  return (
    <div className="flex min-h-[300px] flex-col rounded-2xl bg-[#f2f3f6] p-6">
      <p className="text-[15px] leading-7 text-slate-700">{item.text}</p>
      <div className="mt-auto flex items-center gap-3 pt-8">
        <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-white p-1.5">
          <img src={item.logo} alt="" className="max-h-full max-w-full object-contain" />
        </span>
        <span>
          <span className="block text-sm font-medium text-slate-950">{item.title}</span>
          <span className="block text-xs text-slate-500">{item.caption}</span>
        </span>
      </div>
    </div>
  );
}

export function ShowcaseSection() {
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <SectionTitle title="Veja como as casas organizaram a operação com o Agilizaiapp" text="Elas tiraram a operação do caderno. Agora é a sua vez." />
        <Reveal className="mt-8 flex justify-center">
          <Link href="/comercial/modulos" className="rounded-xl bg-[#1d1e20] px-9 py-3.5 text-sm font-semibold text-white transition hover:bg-black">Explore os módulos</Link>
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_COLUMNS.map((items, col) => (
            <div key={col} className={`space-y-5 ${col % 2 === 1 ? 'lg:mt-8' : ''}`}>
              {items.map((item, index) => (
                <Reveal key={`${item.kind}-${index}`} delay={(col + index) * 0.05}>
                  <ShowcaseCard item={item} />
                </Reveal>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
