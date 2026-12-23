'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ShieldCheck } from 'lucide-react';
import { HeroCards } from './HeroCards';

export const HERO_BACKGROUND =
  'bg-[radial-gradient(85%_75%_at_100%_100%,#fb923c_0%,rgba(234,88,12,.85)_30%,rgba(154,52,18,0)_70%),radial-gradient(60%_50%_at_0%_100%,rgba(234,88,12,.45),transparent_70%),linear-gradient(180deg,#120f1d_0%,#2b1520_40%,#6b2a12_100%)]';

function HeroSearch() {
  const router = useRouter();
  const [text, setText] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const query = text.trim();
    router.push(query ? `/comercial/modulos?busca=${encodeURIComponent(query)}` : '/comercial/modulos');
  };
  return (
    <div className="mx-auto flex max-w-[1440px] items-center gap-6 px-5 pt-3 sm:px-8">
      <form onSubmit={submit} role="search" className="flex flex-1 items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-1.5 pl-4 backdrop-blur">
        <Search className="h-5 w-5 text-white/80" />
        <label className="flex-1">
          <span className="sr-only">Buscar módulo</span>
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Digite o que sua casa precisa: reservas, WhatsApp, check-in…" className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder:text-white/70" />
        </label>
        <button type="submit" className="rounded-xl bg-white px-7 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-orange-50">Pesquisar</button>
      </form>
      <p className="hidden text-sm leading-5 text-white lg:block">
        <span className="font-semibold">Ativação acompanhada</span>
        <br />
        <Link href="#planos" className="underline underline-offset-2">em todos os planos</Link>
      </p>
    </div>
  );
}

export function HomeHero() {
  return (
    <section className={`relative overflow-hidden text-white ${HERO_BACKGROUND}`}>
      <HeroSearch />
      <div className="relative mx-auto max-w-[1200px] px-5 pb-12 pt-14 text-center sm:px-8 lg:pt-20">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl text-[2.6rem] font-medium leading-[1.08] tracking-[-.035em] sm:text-6xl lg:text-[4rem]"
        >
          Sua casa cheia.
          <br />
          Sua operação sob controle.
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.12 }} className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/90">
          O Agilizaiapp é uma plataforma com IA para reservar, atender e receber clientes, tudo em um só lugar: reservas, cardápio digital, eventos, check-in e WhatsApp.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.22 }} className="mt-8 flex flex-col items-center gap-4">
          <Link href="#planos" className="rounded-xl bg-white px-8 py-3.5 text-[15px] font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-orange-50">Comece agora</Link>
          <span className="inline-flex items-center gap-2 text-sm text-white/90"><ShieldCheck className="h-4 w-4" /> Ativação acompanhada pelo nosso time</span>
        </motion.div>
      </div>

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8">
        <HeroCards />
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-9 text-[15px]">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>
          <span className="font-semibold">Em produção agora</span>
          <span className="underline decoration-white/60 underline-offset-4">+26 mil conversas organizadas</span>
          <span className="text-white/80">nas casas que usam o Agilizaiapp</span>
        </div>
      </div>
    </section>
  );
}
