'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { MORE_MODULES } from '../journeyContent';
import { Reveal } from '../Reveal';

export function MoreModulesCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => track.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-28 sm:px-8">
      <Reveal className="flex items-center justify-between gap-6">
        <h2 className="text-3xl font-medium tracking-[-.03em] sm:text-[2.1rem]">Mais módulos quando você precisar</h2>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Anterior" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Próximo" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </Reveal>
      <div ref={track} className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
        {MORE_MODULES.map(({ icon: Icon, title, text, href }) => (
          <Link key={title} href={href} className="group flex h-[240px] w-[270px] shrink-0 snap-start flex-col rounded-2xl bg-white/[.07] p-5 backdrop-blur transition hover:bg-white/[.12]">
            <div className="flex items-start justify-between">
              <Icon className="h-6 w-6 text-orange-300" />
              <ArrowUpRight className="h-5 w-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
            <h3 className="mt-5 text-lg font-medium">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-white/75">{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
