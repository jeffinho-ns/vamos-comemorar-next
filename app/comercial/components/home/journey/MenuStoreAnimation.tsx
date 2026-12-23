'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { ImagePlus, MousePointer2, Pause, Play, ShoppingBag } from 'lucide-react';
import { useLoop } from '../useTyping';

const PRODUCTS = [
  { name: 'Moscow 142 Gin', tag: 'Drinks', image: '/comercial/fotos/prod-1.webp' },
  { name: 'Beefeater Pink', tag: 'Drinks', image: '/comercial/fotos/prod-2.webp' },
  { name: 'Balde gelado', tag: 'Para dividir', image: '/comercial/fotos/prod-3.webp' },
];

// Tempo (ms) em cada etapa: modal, cursor até "Publicar", clique, cardápio no ar, cursor até "Adicionar", carrinho.
const STEPS = [1700, 1000, 350, 1400, 1000, 2400];

const CURSOR_POSITIONS = [
  { left: '88%', top: '96%' },
  { left: '88%', top: '96%' },
  { left: '72%', top: '80%' },
  { left: '72%', top: '80%' },
  { left: '72%', top: '80%' },
  { left: '50%', top: '89%' },
  { left: '50%', top: '89%' },
];

function UploadModal({ pressed }: { pressed: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="absolute bottom-[12%] left-[18%] right-[18%] top-[18%] z-10 rounded-xl bg-white p-3 shadow-2xl"
    >
      <p className="text-xs font-semibold text-slate-900">Adicionar itens ao cardápio</p>
      <div className="mt-2 grid grid-cols-3 gap-2 rounded-lg border border-dashed border-orange-300 bg-orange-50/60 p-2">
        {PRODUCTS.map((product, index) => (
          <motion.img
            key={product.name}
            src={product.image}
            alt=""
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + index * 0.25 }}
            className="aspect-square w-full rounded-md object-cover"
          />
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500"><ImagePlus className="h-3 w-3" /> 3 fotos prontas</p>
      <motion.span
        animate={{ scale: pressed ? 0.9 : 1 }}
        className="absolute bottom-3 right-3 rounded-md bg-orange-500 px-3 py-1.5 text-[11px] font-semibold text-white"
      >
        Publicar
      </motion.span>
    </motion.div>
  );
}

export function MenuStoreAnimation() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-120px' });
  const [paused, setPaused] = useState(false);
  const step = useLoop(inView && !paused, STEPS);
  const published = step >= 3;
  const cartCount = step >= 5 ? 1 : 0;

  return (
    <div ref={ref} className="relative rounded-3xl bg-gradient-to-br from-orange-100 via-white to-slate-100 p-5 pb-14 sm:p-8 sm:pb-14">
      <div className="relative aspect-[16/11] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex h-[8%] items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-3">
          <span className="h-2 w-2 rounded-full bg-rose-400" />
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="ml-3 flex-1 truncate rounded bg-white px-2 py-0.5 text-[10px] text-slate-400">cardapio.suacasa.com.br</span>
        </div>
        <div className="flex h-[11%] items-center justify-between bg-[#1d1e20] px-4 text-white">
          <span className="font-serif text-sm font-bold">Seu Justino</span>
          <span className="flex items-center gap-3 text-[10px] text-white/80">
            <span className="text-orange-300 underline underline-offset-2">Cardápio</span>
            <span>Reservas</span>
            <span className="relative">
              <ShoppingBag className="h-4 w-4" />
              <AnimatePresence>
                {cartCount ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -right-2 -top-2 grid h-3.5 w-3.5 place-items-center rounded-full bg-orange-500 text-[8px] font-bold">
                    {cartCount}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </span>
          </span>
        </div>
        <div className="grid h-[81%] grid-cols-3 gap-3 p-3">
          {PRODUCTS.map((product, index) => (
            <div key={product.name} className="flex flex-col overflow-hidden rounded-lg border border-slate-100">
              {published ? (
                <motion.img initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.15 }} src={product.image} alt="" className="min-h-0 flex-1 object-cover" />
              ) : (
                <div className="min-h-0 flex-1 animate-pulse bg-slate-100" />
              )}
              <div className="p-2">
                <p className="text-[9px] uppercase tracking-wider text-slate-400">{published ? product.tag : '\u00a0'}</p>
                <p className="truncate text-[11px] font-semibold text-slate-800">{published ? product.name : '\u00a0'}</p>
                <motion.span
                  animate={{ scale: step === 5 && index === 1 ? [1, 0.88, 1] : 1 }}
                  className={`mt-1.5 block rounded-md py-1 text-center text-[10px] font-semibold ${published ? 'bg-[#1d1e20] text-white' : 'bg-slate-100 text-transparent'}`}
                >
                  Adicionar
                </motion.span>
              </div>
            </div>
          ))}
        </div>
        <AnimatePresence>{!published ? <UploadModal key="modal" pressed={step === 2} /> : null}</AnimatePresence>
        {!published ? <div className="absolute inset-0 top-[19%] bg-slate-900/20" /> : null}
        <motion.span
          className="pointer-events-none absolute z-20"
          animate={CURSOR_POSITIONS[step] ?? CURSOR_POSITIONS[0]}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <MousePointer2 className="h-7 w-7 fill-slate-950 text-white drop-shadow-lg" />
        </motion.span>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Continuar animação' : 'Pausar animação'}
        className="absolute bottom-3 right-4 grid h-9 w-9 place-items-center rounded-full bg-slate-200/80 text-slate-600 transition hover:bg-slate-300"
      >
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </div>
  );
}
