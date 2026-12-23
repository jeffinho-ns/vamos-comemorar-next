'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { MORE_WAYS, RESERVE_BLOCK } from '../journeyContent';
import { Reveal } from '../Reveal';
import { SiteDeck } from './SiteDeck';

export function TypingBox({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView || count >= text.length) return;
    const timer = window.setTimeout(() => setCount((c) => c + 1), 40);
    return () => window.clearTimeout(timer);
  }, [inView, count, text.length]);
  return (
    <div ref={ref} className={`flex items-center gap-3 rounded-2xl border-2 border-orange-400 bg-white p-2.5 pl-4 shadow-xl ${className}`}>
      <span className="min-h-[24px] flex-1 text-[15px] text-slate-800">{text.slice(0, count)}</span>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-200 text-orange-700"><ChevronRight className="h-5 w-5" /></span>
    </div>
  );
}

const AVATARS = ['/comercial/logos/highline.png', '/comercial/logos/justino.png', '/comercial/logos/pracinha.png', '/comercial/logos/fregues.png'];

function Avatars() {
  return (
    <div className="mt-10 flex items-center gap-3">
      <div className="flex -space-x-2.5">
        {AVATARS.map((src) => (
          <span key={src} className="grid h-11 w-11 place-items-center overflow-hidden rounded-full border-2 border-white bg-white p-1.5 shadow-sm">
            <img src={src} alt="" className="max-h-full max-w-full object-contain" />
          </span>
        ))}
        <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-white bg-orange-600 text-[11px] font-bold text-white">26k+</span>
      </div>
      <p className="text-sm leading-5 text-slate-700">Conversas organizadas<br />pelas casas no Agilizaiapp</p>
    </div>
  );
}

export function ReserveGroup() {
  const Icon = RESERVE_BLOCK.icon;
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-16 sm:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
        <Reveal>
          <SiteDeck />
        </Reveal>
        <Reveal delay={0.1}>
          <Icon className="h-8 w-8 text-slate-900" />
          <h3 className="mt-5 text-3xl font-medium leading-tight tracking-[-.03em] text-[#1d1e20] sm:text-[2.1rem]">{RESERVE_BLOCK.title}</h3>
          <p className="mt-4 leading-7 text-slate-600">{RESERVE_BLOCK.text}</p>
          <Link href={RESERVE_BLOCK.link.href} className="group mt-8 flex items-center justify-between border-b border-slate-200 pb-5 text-lg text-slate-900">
            {RESERVE_BLOCK.link.label}
            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </Link>
          <Avatars />
        </Reveal>
      </div>

      <Reveal className="mt-14">
        <h3 className="text-2xl font-medium tracking-[-.02em] text-[#1d1e20]">Mais formas de lotar a sua casa</h3>
      </Reveal>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {MORE_WAYS.map(({ icon: WayIcon, title, text, href }, index) => (
          <Reveal key={title} delay={index * 0.06}>
            <Link href={href} className="group flex h-[150px] flex-col rounded-2xl bg-orange-50/70 p-5 transition hover:bg-orange-100/70">
              <div className="flex items-start justify-between">
                <WayIcon className="h-6 w-6 text-slate-900" />
                <ArrowUpRight className="h-5 w-5 text-slate-900 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
              <h4 className="mt-auto text-lg font-medium text-slate-950">{title}</h4>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
