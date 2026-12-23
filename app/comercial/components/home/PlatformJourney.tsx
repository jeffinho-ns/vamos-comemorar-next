'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { JOURNEY_TABS, JourneyKey } from './content';
import { SectionTitle } from './Reveal';
import { ReserveGroup } from './journey/ReserveGroup';
import { EssentialsGrid } from './EssentialsGrid';
import { GrowGroup } from './journey/GrowGroup';
import { SolAgentSection } from './SolAgentSection';

function JourneyPill({ active }: { active: JourneyKey }) {
  return (
    <div className="pointer-events-none sticky top-[136px] z-30 flex h-0 items-start justify-center">
      <nav className="pointer-events-auto -translate-y-1/2 flex gap-1 rounded-full bg-white p-1.5 shadow-[0_6px_24px_-6px_rgba(15,23,42,.3)] ring-1 ring-slate-200" aria-label="Etapas da operação">
        {JOURNEY_TABS.map((tab) => (
          <a key={tab.key} href={`#jornada-${tab.key}`} className={`relative rounded-full px-4 py-2 text-sm font-semibold transition ${active === tab.key ? 'text-white' : 'text-slate-900'}`}>
            {active === tab.key ? <motion.span layoutId="journey-pill" className="absolute inset-0 rounded-full bg-[#1d1e20]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} /> : null}
            <span className="relative">{tab.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

export function PlatformJourney() {
  const [active, setActive] = useState<JourneyKey>('reserve');
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrapper.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        const key = hit ? (hit.target as HTMLElement).dataset.journey : undefined;
        if (key) setActive(key as JourneyKey);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    root.querySelectorAll('[data-journey]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const group = (key: JourneyKey, children: React.ReactNode) => (
    <div id={`jornada-${key}`} data-journey={key} className="scroll-mt-[150px]">{children}</div>
  );

  return (
    <section id="solucoes" className="scroll-mt-28 bg-white pt-20 lg:pt-24">
      <div className="mx-auto max-w-[1200px] px-5 pb-14 sm:px-8">
        <SectionTitle title="Tudo para a sua casa em um só lugar" text="Reserve mesas, receba clientes, atenda pelo WhatsApp e deixe a IA cuidar do resto, tudo na plataforma do Agilizaiapp." />
      </div>
      <div ref={wrapper} className="relative">
        <div className="h-6" />
        <JourneyPill active={active} />
        {group('reserve', <ReserveGroup />)}
        {group('receba', <EssentialsGrid />)}
        {group('atenda', <GrowGroup />)}
        {group('gerencie', <SolAgentSection />)}
      </div>
    </section>
  );
}
