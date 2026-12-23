'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Minus, Plus } from 'lucide-react';
import { FAQ } from './content';
import { Reveal } from './Reveal';

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-28 bg-white py-20 lg:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <h2 className="max-w-md text-4xl font-medium leading-[1.15] tracking-[-.03em] text-[#1d1e20] sm:text-[2.6rem]">Perguntas frequentes (FAQ) sobre o Agilizaiapp</h2>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="divide-y divide-slate-200">
            {FAQ.map(([question, answer], index) => {
              const isOpen = open === index;
              const Icon = isOpen ? Minus : Plus;
              return (
                <div key={question}>
                  <button type="button" onClick={() => setOpen(isOpen ? null : index)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-6 py-5 text-left text-[17px] text-[#1d1e20]">
                    {question}
                    <Icon className="h-4 w-4 shrink-0" />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <p className="pb-6 pr-8 text-[15px] leading-7 text-slate-700">{answer}</p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
            <Link href="/comercial/contratar" className="flex items-center justify-between gap-6 py-5 text-[17px] text-[#1d1e20]">
              <span>Não encontrou a sua resposta? <span className="font-semibold underline underline-offset-4">Fale com o nosso time</span></span>
              <Bot className="h-5 w-5 text-orange-500" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
