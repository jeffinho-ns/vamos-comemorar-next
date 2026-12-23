export type MiniSiteData = {
  brand: string;
  image: string;
  title: string;
  meta: string;
};

export function MiniSite({ site, className = '' }: { site: MiniSiteData; className?: string }) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-xl bg-white shadow-2xl ${className}`}>
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 text-[10px] text-slate-600">
        <span className="truncate font-serif text-xs font-bold uppercase tracking-[.2em] text-slate-900">{site.brand}</span>
        <span className="flex shrink-0 items-center gap-3">
          <span>Reservas</span>
          <span>Cardápio</span>
          <span>Eventos</span>
          <span className="rounded-full bg-orange-500 px-2 py-0.5 font-semibold text-white">Reservar</span>
        </span>
      </div>
      <div className="relative min-h-0 flex-1">
        <img src={site.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
        <div className="absolute left-5 top-6 max-w-[65%] text-white">
          <p className="font-serif text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl">{site.title}</p>
          <p className="mt-3 text-xs text-white/85">{site.meta}</p>
          <span className="mt-3 inline-flex rounded-md border border-white/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">Reservar mesa</span>
        </div>
      </div>
    </div>
  );
}
