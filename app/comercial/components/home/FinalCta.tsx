'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CalendarCheck2 } from 'lucide-react';
import { TypingBox } from './journey/ReserveGroup';

export function FinalCta() {
  return (
    <section id="precos" className="relative overflow-hidden bg-orange-500 text-white">
      <div className="pointer-events-none absolute -right-40 top-0 h-full w-[70%] skew-x-[-18deg] bg-orange-400/40" />
      <div className="relative mx-auto grid max-w-[1200px] items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-24">
        <div>
          <h2 className="text-5xl font-medium leading-[1.12] tracking-[-.035em] sm:text-[3.6rem]">Imagine sua casa cheia.<br />Agora torne isso realidade.</h2>
          <p className="mt-6 max-w-sm leading-7 text-white/90">Ativação acompanhada pelo nosso time. Montamos a combinação de módulos ideal para a sua operação.</p>
          <Link href="/comercial/contratar" className="mt-14 inline-flex rounded-xl bg-white px-10 py-3.5 text-[15px] font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-orange-50">Comece agora</Link>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="overflow-hidden rounded-3xl border border-white/40 bg-white shadow-2xl">
            <img src="/apresentacao/home.webp" alt="Painel inicial do Agilizaiapp" loading="lazy" className="aspect-[4/3] w-full object-cover object-center" />
          </div>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="absolute -left-6 top-10 flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-3 text-lg font-medium text-slate-900 shadow-xl backdrop-blur">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-orange-100 text-orange-600"><CalendarCheck2 className="h-5 w-5" /></span>
            reserva<span className="-ml-3 font-semibold">.confirmada</span>
          </motion.div>
          <TypingBox text="Quero lotar minha casa no sábado" className="absolute -bottom-6 -right-4 w-[85%] text-slate-900" />
        </div>
      </div>
    </section>
  );
}
