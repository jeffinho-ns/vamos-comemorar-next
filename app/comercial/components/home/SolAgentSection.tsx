'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, UserRound } from 'lucide-react';
import { SOL_CARDS } from './content';
import { Reveal } from './Reveal';
import { SolLiveOps } from './journey/SolLiveOps';
import { MoreModulesCarousel } from './journey/MoreModulesCarousel';

function Bubbles({ ask, answer }: { ask: string; answer: string }) {
  return (
    <div className="mt-auto space-y-2 pt-6">
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="ml-auto flex w-fit max-w-[85%] items-start gap-2 rounded-xl bg-orange-100 px-3 py-2.5 text-[13px] text-slate-800">
        <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />{ask}
      </motion.p>
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="flex w-fit max-w-[85%] items-start gap-2 rounded-xl bg-white px-3 py-2.5 text-[13px] text-slate-800">
        <Bot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />{answer}
      </motion.p>
    </div>
  );
}

const RESTING_HEIGHTS = ['lg:h-full', 'lg:h-1/2', 'lg:h-full', 'lg:h-3/4', 'lg:h-full'];

function SolCards() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % SOL_CARDS.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div className="mt-16 flex flex-col gap-3 lg:h-[420px] lg:flex-row lg:items-end" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {SOL_CARDS.map((card, index) => {
        const open = active === index;
        const height = open ? 'lg:h-full' : RESTING_HEIGHTS[index % RESTING_HEIGHTS.length];
        return (
          <motion.button
            key={card.key}
            type="button"
            layout
            transition={{ layout: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
            onClick={() => setActive(index)}
            aria-expanded={open}
            className={`flex flex-col overflow-hidden rounded-2xl p-6 text-left ${height} ${open ? 'bg-gradient-to-br from-orange-500 to-orange-600 lg:flex-[2.6]' : 'bg-[#1a1512] hover:bg-[#231b16] lg:flex-1'}`}
          >
            <h3 className="text-xl font-medium text-white">{card.title}</h3>
            <AnimatePresence mode="wait">
              {open ? (
                <motion.div key={card.key} className="flex flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.35 } }} exit={{ opacity: 0, transition: { duration: 0 } }}>
                  <p className="mt-2 text-sm leading-6 text-white/85">{card.text}</p>
                  <Bubbles ask={card.ask} answer={card.answer} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}

export function SolAgentSection() {
  return (
    <section className="mt-16 bg-[radial-gradient(80%_50%_at_50%_100%,rgba(234,88,12,.55),transparent_70%),linear-gradient(180deg,#0b0b0d_0%,#120d0b_55%,#2a1206_100%)] pb-20 pt-24 text-white">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <Reveal>
            <span className="flex items-center gap-3 text-sm leading-5 text-white/90">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-500/20 text-orange-300"><Bot className="h-5 w-5" /></span>
              Agente SOL<br />Exclusivo Agilizaiapp
            </span>
            <h2 className="mt-6 max-w-xl text-4xl font-medium leading-[1.12] tracking-[-.03em] sm:text-[2.6rem]">Sua atendente movida a IA — a SOL cuida do WhatsApp da sua casa.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="leading-7 text-white/85">Ela responde dúvidas, consulta a disponibilidade e cria pré-reservas usando as regras que você define. Quando o pedido foge do padrão, passa a conversa para a equipe com todo o contexto.</p>
            <Link href="/comercial/modulos/sol" className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-orange-400/70 px-4 py-2 text-sm font-semibold transition hover:bg-white/10">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-orange-500"><Bot className="h-3.5 w-3.5" /></span>
              Conhecer a SOL
            </Link>
          </Reveal>
        </div>
        <SolCards />
      </div>
      <SolLiveOps />
      <MoreModulesCarousel />
    </section>
  );
}
