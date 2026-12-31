'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Headset, Layers, Minus, Plus, ShieldCheck, Store } from 'lucide-react';
import { PLANS, PlanSegment, SEGMENTS } from './content';
import { SectionTitle } from './Reveal';

const MODULE_FULL_NAME: Record<string, string> = {
  reservas: 'Reservas de mesas, áreas e camarotes',
  cardapio: 'Cardápio digital com QR Code',
  eventos: 'Eventos e listas de convidados',
  checkin: 'Check-in com QR Code',
  promoters: 'Promoters e cortesias',
  whatsapp: 'Inbox do WhatsApp da casa',
  sol: 'Agente SOL com IA 24h',
  campanhas: 'Campanhas no WhatsApp',
};

function CompareTable({ segment }: { segment: PlanSegment }) {
  const plans = PLANS[segment];
  const keys = [...new Set(plans.flatMap((plan) => plan.modules))];
  return (
    <div className="mt-8 overflow-x-auto rounded-2xl bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr>
            <th className="px-6 py-4 font-medium text-slate-500">Recursos</th>
            {plans.map((plan) => <th key={plan.key} className="px-6 py-4 text-center font-semibold text-slate-900">{plan.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {keys.map((moduleKey) => (
            <tr key={moduleKey} className="border-t border-slate-100">
              <td className="px-6 py-3.5 text-slate-700">{MODULE_FULL_NAME[moduleKey] || moduleKey}</td>
              {plans.map((plan) => (
                <td key={plan.key} className="px-6 py-3.5 text-center">
                  {plan.modules.includes(moduleKey) ? <Check className="mx-auto h-4 w-4 text-slate-900" aria-label="Incluído" /> : <Minus className="mx-auto h-4 w-4 text-slate-300" aria-label="Não incluído" />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PlansSection() {
  const [segment, setSegment] = useState<PlanSegment>('restaurantes');
  const [compareOpen, setCompareOpen] = useState(false);
  const plans = PLANS[segment];
  const current = SEGMENTS.find((s) => s.key === segment);

  return (
    <section id="planos" className="scroll-mt-28 bg-[#f2f3f6] pb-16 pt-14 lg:pb-20">
      <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
        <SectionTitle title="Escolha o plano que melhor atenda à sua casa" />

        <div className="mx-auto mt-9 grid w-full max-w-[520px] grid-cols-3 rounded-xl bg-[#e3e4e8] p-1" role="tablist" aria-label="Tipo de estabelecimento">
          {SEGMENTS.map((item) => (
            <button key={item.key} type="button" role="tab" aria-selected={segment === item.key} onClick={() => setSegment(item.key)} className="relative rounded-lg px-2 py-2.5 text-[13px] font-semibold text-slate-900">
              {segment === item.key ? <motion.span layoutId="segment-pill" className="absolute inset-0 rounded-lg bg-white shadow-sm" transition={{ type: 'spring', stiffness: 380, damping: 32 }} /> : null}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-700">
          <span className="inline-flex items-center gap-1.5"><Store className="h-4 w-4" />{current?.tagline}</span>
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" />Ativação acompanhada</span>
          <span className="inline-flex items-center gap-1.5"><Headset className="h-4 w-4" />Suporte pelo nosso time</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={segment} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="mt-8 grid items-stretch gap-3 lg:grid-cols-3">
            {plans.map((plan) => {
              const dark = Boolean(plan.highlight);
              return (
                <article key={plan.key} className={`flex flex-col rounded-2xl p-6 ${dark ? 'bg-[radial-gradient(120%_60%_at_50%_0%,#3b1d10_0%,#141416_60%)] text-white' : 'bg-white text-slate-950'}`}>
                  <span className={`ml-auto rounded-md px-2 py-0.5 text-[11px] font-semibold ${dark ? 'bg-orange-500/20 text-orange-200' : 'bg-orange-50 text-orange-700'}`}>{plan.badge}</span>
                  <h3 className="mt-2 text-lg font-semibold">{plan.name}</h3>
                  <p className={`mt-1 min-h-[40px] text-[13px] leading-5 ${dark ? 'text-white/80' : 'text-slate-600'}`}>{plan.description}</p>
                  <p className="mt-6 text-[2rem] font-semibold leading-none tracking-[-.03em]">Sob consulta</p>
                  <Link href="/comercial/contratar" className={`mt-6 rounded-lg px-5 py-3 text-center text-sm font-semibold transition ${dark ? 'bg-orange-500 text-white hover:bg-orange-400' : 'border border-slate-900 text-slate-900 hover:bg-slate-50'}`}>
                    Escolher plano
                  </Link>
                  <p className={`mt-3 text-[11px] leading-4 ${dark ? 'text-white/60' : 'text-slate-500'}`}>Valores definidos conforme os módulos e o porte da casa. Nosso time monta a proposta com você, sem compromisso.</p>

                  <div className={`mt-6 space-y-6 border-t pt-6 ${dark ? 'border-white/10' : 'border-slate-200'}`}>
                    {plan.groups.map((group) => (
                      <div key={group.label}>
                        <p className="flex items-center gap-2 text-[13px] font-semibold">
                          <span className={`grid h-6 w-6 place-items-center rounded-md ${dark ? 'bg-white/10' : 'bg-slate-100'}`}><Layers className="h-3.5 w-3.5" /></span>
                          {group.label}:
                        </p>
                        <ul className="mt-2.5 space-y-2.5">
                          {group.items.map((item) => (
                            <li key={item} className={`flex gap-2.5 text-[13px] ${dark ? 'text-white/90' : 'text-slate-800'}`}>
                              <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${dark ? 'text-orange-300' : 'text-slate-900'}`} />
                              <span className={`border-b border-dashed ${dark ? 'border-white/30' : 'border-slate-300'}`}>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => setCompareOpen((v) => !v)} aria-expanded={compareOpen} className="inline-flex items-center gap-2 rounded-xl border border-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-white">
            <Plus className={`h-4 w-4 transition ${compareOpen ? 'rotate-45' : ''}`} />
            Compare os planos
          </button>
          {process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED === 'true' ? (
            <Link href="/comercial/planos" className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800">
              Ver mais planos
            </Link>
          ) : null}
        </div>
        <AnimatePresence initial={false}>
          {compareOpen ? (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4 }} className="overflow-hidden">
              <CompareTable segment={segment} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="mt-8 space-y-2.5 text-center text-xs text-slate-600">
          <p>Os módulos podem ser combinados livremente. Alguns dependem de outros, como o Check-in, que usa Eventos ou Reservas.</p>
          <p>Disponibilidade e condições comerciais são confirmadas pelo nosso time antes da contratação.</p>
        </div>
      </div>
    </section>
  );
}
