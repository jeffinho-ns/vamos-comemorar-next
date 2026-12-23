'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ChevronRight, Pause, Play } from 'lucide-react';
import { MiniSite } from '../MiniSite';
import { DECK_SITES } from '../journeyContent';

type Phase = 'typing' | 'showing';

const TYPE_MS = 38;
const SUBMIT_MS = 700;
const SHOW_MS = 2600;

function depthStyle(depth: number) {
  if (depth > 2) return { y: 90, scale: 0.9, opacity: 0 };
  return { y: -depth * 22, scale: 1 - depth * 0.06, opacity: depth === 0 ? 1 : 0.85 };
}

export function SiteDeck() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-120px' });
  const [front, setFront] = useState(0);
  const [phase, setPhase] = useState<Phase>('showing');
  const [count, setCount] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = DECK_SITES.length;
  const target = (front + 1) % total;
  const prompt = phase === 'typing' ? DECK_SITES[target].prompt : DECK_SITES[front].prompt;
  const typedDone = phase === 'typing' && count >= prompt.length;

  useEffect(() => {
    if (!inView || paused) return;
    let timer: number;
    if (phase === 'showing') {
      timer = window.setTimeout(() => {
        setCount(0);
        setPhase('typing');
      }, SHOW_MS);
    } else if (count < prompt.length) {
      timer = window.setTimeout(() => setCount((c) => c + 1), TYPE_MS);
    } else {
      timer = window.setTimeout(() => {
        setFront(target);
        setPhase('showing');
      }, SUBMIT_MS);
    }
    return () => window.clearTimeout(timer);
  }, [inView, paused, phase, count, prompt.length, target]);

  return (
    <div ref={ref} className="relative pb-12 pt-12">
      <div className="relative aspect-[16/11]">
        {DECK_SITES.map((site, index) => {
          const depth = (front - index + total) % total;
          return (
            <motion.div
              key={site.brand + site.title}
              initial={false}
              animate={depthStyle(depth)}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              style={{ zIndex: total - depth, transformOrigin: 'top center' }}
              className="absolute inset-0"
            >
              <MiniSite site={site} className="h-full border border-slate-200" />
            </motion.div>
          );
        })}
      </div>
      <div className="absolute bottom-2 left-3 right-14 z-20 flex items-center gap-3 rounded-2xl border-2 border-orange-400 bg-white p-2.5 pl-4 shadow-xl">
        <span className="min-h-[48px] flex-1 text-[15px] leading-6 text-slate-800">
          {phase === 'typing' ? prompt.slice(0, count) : prompt}
          {phase === 'typing' && !typedDone ? <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-slate-800 align-middle" /> : null}
        </span>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${typedDone ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-600'}`}>
          <ChevronRight className="h-5 w-5" />
        </span>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Continuar animação' : 'Pausar animação'}
        className="absolute bottom-3 right-0 z-20 grid h-9 w-9 place-items-center rounded-full bg-slate-200/80 text-slate-600 transition hover:bg-slate-300"
      >
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </div>
  );
}
