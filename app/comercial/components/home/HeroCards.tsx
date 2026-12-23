'use client';

import { ComponentType, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, CalendarCheck2, MessageCircle, QrCode } from 'lucide-react';
import { JOURNEY_TABS, JourneyKey } from './content';
import { ManageScene, ReceiveScene, ReserveScene, ServeScene } from './hero/HeroScenes';

const SLIDE_MS = 7000;

const SCENES: Record<JourneyKey, { icon: ComponentType<{ className?: string }>; Scene: ComponentType<{ active: boolean }> }> = {
  reserve: { icon: CalendarCheck2, Scene: ReserveScene },
  receba: { icon: QrCode, Scene: ReceiveScene },
  atenda: { icon: MessageCircle, Scene: ServeScene },
  gerencie: { icon: Bot, Scene: ManageScene },
};

export function HeroCards() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % JOURNEY_TABS.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [paused, active]);

  return (
    <div className="flex h-[260px] gap-4 py-3 sm:h-[300px] lg:h-[370px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {JOURNEY_TABS.map((tab, index) => {
        const isActive = index === active;
        const { icon: Icon, Scene } = SCENES[tab.key];
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActive(index)}
            aria-label={tab.label}
            aria-pressed={isActive}
            className={`relative min-w-0 text-left transition-[flex-grow] duration-500 ease-[cubic-bezier(.4,0,.2,1)] ${isActive ? 'flex-[2.2_1_0%]' : 'hidden flex-[1_1_0%] sm:block'}`}
          >
            <span className={`absolute -inset-y-3 inset-x-0 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0'}`} />
            <span className={`relative block h-full overflow-hidden rounded-2xl bg-white transition-[margin] delay-150 duration-500 ${isActive ? 'mx-3' : 'mx-0 hover:brightness-110'}`}>
              <Scene active={isActive} />
              <AnimatePresence>
                {isActive ? (
                  <motion.span
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: 0.4 } }}
                    exit={{ opacity: 0 }}
                    className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/60 px-2.5 py-1 text-sm font-medium text-slate-900 backdrop-blur"
                  >
                    <Icon className="h-3.5 w-3.5" /> {tab.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </span>
          </button>
        );
      })}
    </div>
  );
}
