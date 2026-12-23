'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Bot, CheckCircle2, ChevronRight, QrCode } from 'lucide-react';
import { useTyping } from '../useTyping';
import { MiniSite, MiniSiteData } from '../MiniSite';

type SceneProps = { active: boolean };

const EASE = [0.22, 1, 0.36, 1] as const;

function useDelayedFlag(trigger: boolean, delay: number) {
  const [flag, setFlag] = useState(false);
  useEffect(() => {
    if (!trigger) {
      setFlag(false);
      return;
    }
    const timer = window.setTimeout(() => setFlag(true), delay);
    return () => window.clearTimeout(timer);
  }, [trigger, delay]);
  return flag;
}

function Photo({ src, className = '' }: { src: string; className?: string }) {
  return <img src={src} alt="" className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
}

const RESERVE_PROMPT = 'Mesa para 6 no sábado às 21h, no terraço';

const RESERVE_SITE: MiniSiteData = {
  brand: 'Oh Freguês',
  image: '/comercial/fotos/fregues.webp',
  title: 'Sábado no terraço',
  meta: 'Mesa para 6 · 21h · Terraço',
};

export function ReserveScene({ active }: SceneProps) {
  const { typed, done } = useTyping(RESERVE_PROMPT, active, 42);
  const showResult = useDelayedFlag(done, 500);

  return (
    <>
      <Photo src="/comercial/fotos/fregues.webp" className={`transition duration-700 ${showResult ? 'scale-110 blur-[3px]' : ''}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
      <AnimatePresence>
        {showResult ? (
          <motion.div
            key="site"
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="absolute inset-x-6 bottom-6 top-12"
          >
            <MiniSite site={RESERVE_SITE} className="h-full" />
            <motion.span
              initial={{ scale: 0, rotate: -40 }}
              animate={{ scale: 1, rotate: -12 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 220, damping: 14 }}
              className="absolute bottom-8 right-8 grid h-24 w-24 place-items-center rounded-full bg-orange-500 text-center text-[13px] font-bold uppercase leading-tight text-white shadow-xl"
            >
              Reserva<br />confirmada
            </motion.span>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {!showResult ? (
        <div className="absolute bottom-8 left-6 flex w-[460px] items-center gap-3 rounded-2xl border-2 border-orange-400 bg-white/95 p-2 pl-4 shadow-2xl">
          <span className="min-h-[22px] flex-1 truncate text-[15px] text-slate-800">{active ? typed : RESERVE_PROMPT}</span>
          <span className={`grid h-10 w-10 place-items-center rounded-xl transition ${done ? 'bg-orange-500 text-white' : 'bg-orange-200 text-orange-700'}`}><ChevronRight className="h-5 w-5" /></span>
        </div>
      ) : null}
    </>
  );
}

const GUESTS = ['Camila R.', 'Bruno T.', 'Larissa M.'];

export function ReceiveScene({ active }: SceneProps) {
  const [checked, setChecked] = useState(20);
  useEffect(() => {
    if (!active) {
      setChecked(20);
      return;
    }
    if (checked >= 23) return;
    const timer = window.setTimeout(() => setChecked((c) => c + 1), 1100);
    return () => window.clearTimeout(timer);
  }, [active, checked]);
  const guest = GUESTS[checked - 21];

  return (
    <>
      <Photo src="/comercial/fotos/highline.webp" />
      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/40 via-transparent to-transparent" />
      <div className="absolute left-6 top-1/2 flex -translate-y-1/2 items-stretch gap-2">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-2xl">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-100 text-orange-600"><QrCode className="h-6 w-6" /></span>
          <span className="whitespace-nowrap text-2xl font-medium tracking-tight text-slate-900">Lista VIP</span>
        </div>
        <div className="flex items-center rounded-2xl bg-white px-4 text-2xl font-medium tabular-nums text-slate-900 shadow-2xl">
          <motion.span key={checked} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{checked}</motion.span>/30
        </div>
      </div>
      <AnimatePresence>
        {active && guest ? (
          <motion.div
            key={guest}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-6 top-[calc(50%+44px)] flex items-center gap-2 whitespace-nowrap rounded-xl bg-white/95 px-3 py-2 text-sm text-slate-800 shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {guest} entrou
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

const CHATS = [
  { name: 'Mariana', text: 'Mesa para 4 amanhã?', tone: 'bg-rose-200' },
  { name: 'Rafael', text: 'Vocês abrem domingo?', tone: 'bg-sky-200' },
  { name: 'Juliana', text: 'Posso levar bolo?', tone: 'bg-amber-200' },
];

export function ServeScene({ active }: SceneProps) {
  return (
    <>
      <Photo src="/comercial/fotos/pracinha.webp" />
      <div className="absolute inset-0 bg-gradient-to-br from-orange-100/40 to-transparent" />
      <div className="absolute left-6 top-12 w-[300px] space-y-2.5">
        {CHATS.map((chat, index) => (
          <motion.div
            key={chat.name}
            initial={false}
            animate={active ? { opacity: [0, 1], x: [-24, 0] } : { opacity: 1, x: 0 }}
            transition={{ delay: active ? index * 0.35 : 0, duration: 0.5, ease: EASE }}
            className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-lg"
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-sm font-bold text-slate-700 ${chat.tone}`}>{chat.name[0]}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900">{chat.name}</span>
              <span className="block truncate text-xs text-slate-500">{chat.text}</span>
            </span>
            <motion.span
              initial={false}
              animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.6 }}
              transition={{ delay: active ? 1.4 + index * 0.4 : 0 }}
              className="whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
            >
              SOL respondeu
            </motion.span>
          </motion.div>
        ))}
      </div>
    </>
  );
}

const SUGGESTIONS = ['Quero ver a ocupação de sábado', 'Pausar um item do cardápio', 'Quem faz aniversário hoje?'];

export function ManageScene({ active }: SceneProps) {
  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-br from-orange-200 via-orange-50 to-indigo-100" />
      <div className="absolute bottom-0 left-5 top-11 w-[330px] rounded-t-2xl bg-white/90 p-5 shadow-2xl backdrop-blur">
        <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-orange-500 text-white"><Bot className="h-5 w-5" /></span>
        <p className="mt-3 text-center text-xl font-medium text-slate-900">Olá 👋</p>
        <p className="text-center text-sm text-slate-500">Como posso ajudar a sua casa hoje?</p>
        <div className="mt-4 space-y-2">
          {SUGGESTIONS.map((item, index) => (
            <motion.p
              key={item}
              initial={false}
              animate={active ? { opacity: [0, 1], y: [10, 0] } : { opacity: 1, y: 0 }}
              transition={{ delay: active ? 0.3 + index * 0.25 : 0 }}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />{item}
            </motion.p>
          ))}
        </div>
      </div>
    </>
  );
}
