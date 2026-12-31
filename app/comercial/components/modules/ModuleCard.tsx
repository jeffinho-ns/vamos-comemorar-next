'use client';

import Link from 'next/link';
import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Link2 } from 'lucide-react';
import { CatalogItem, formatCents } from '../../lib/api';
import { AVAILABILITY, MODULE_THUMBNAILS } from '../../lib/catalogFallback';
import { pricingPreviewEnabled } from '../../lib/pricing';

export const ModuleCard = forwardRef<HTMLElement, { item: CatalogItem; featured?: boolean }>(function ModuleCard({ item, featured = false }, ref) {
  const thumb = MODULE_THUMBNAILS[item.key];
  const dark = featured;
  const dependencyCount = item.dependencies?.length || 0;

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35 }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1.5 ${dark ? 'bg-[radial-gradient(120%_60%_at_50%_0%,#3b1d10_0%,#141416_60%)] text-white' : 'bg-white hover:shadow-[0_30px_65px_-30px_rgba(234,88,12,.35)]'}`}
    >
      {dark ? <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-b-xl bg-orange-500 px-4 py-1 text-xs font-bold text-white">Recomendado</span> : null}
      <Link href={`/comercial/modulos/${item.key}`} className={`relative block overflow-hidden ${dark ? 'bg-gradient-to-br from-orange-500/30 to-transparent' : 'bg-gradient-to-br from-orange-100 to-amber-50'} px-6 pt-8`}>
        {thumb ? (
          <img src={thumb.src} alt={thumb.alt} loading="lazy" className="aspect-[16/10] w-full rounded-t-xl object-cover object-left-top shadow-xl transition duration-700 group-hover:scale-[1.04]" />
        ) : (
          <div className="grid aspect-[16/10] place-items-center rounded-t-xl bg-white/60 text-4xl font-black text-orange-500">{item.name.slice(0, 1)}</div>
        )}
        <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${item.selectable ? 'bg-emerald-600 text-white' : 'bg-white/95 text-slate-800'}`}>
          {item.selectable ? AVAILABILITY[item.availability] || 'Disponível' : item.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-7">
        <h2 className="text-2xl font-medium tracking-[-.03em]">{item.name}</h2>
        <p className={`mt-2 text-sm leading-6 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{item.summary}</p>

        <div className="mt-6">
          <p className="text-3xl font-semibold tracking-[-.04em]">{item.price ? formatCents(item.price.unitCents) : 'Sob consulta'}</p>
          <p className={`text-sm ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{item.price ? 'por mês' : 'Proposta conforme sua operação'}</p>
        </div>

        <div className="mt-6 grid gap-2">
          {item.selectable ? (
            <Link href={pricingPreviewEnabled() ? `/comercial/contratar?modo=avulso&modulo=${item.key}` : '/comercial/contratar'} className="rounded-xl bg-orange-500 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-orange-600">Contratar agora</Link>
          ) : null}
          <Link href={`/comercial/modulos/${item.key}`} className={`rounded-xl px-5 py-3 text-center text-sm font-bold transition ${dark ? (item.selectable ? 'border border-white/30 text-white hover:bg-white/10' : 'bg-orange-500 text-white hover:bg-orange-600') : 'border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white'}`}>
            Ver telas e detalhes
          </Link>
        </div>

        {item.features?.length ? (
          <ul className={`mt-6 space-y-2.5 border-t pt-6 text-sm ${dark ? 'border-white/10 text-slate-300' : 'border-slate-100 text-slate-700'}`}>
            {item.features.map((feature) => (
              <li key={feature} className="flex gap-2.5">
                <Check className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-orange-400' : 'text-emerald-600'}`} />
                {feature}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-6">
          {dependencyCount ? (
            <p className={`flex items-start gap-2 rounded-xl p-3 text-xs leading-5 ${dark ? 'bg-white/5 text-amber-200' : 'bg-amber-50 text-amber-800'}`}>
              <Link2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {item.limitations}
            </p>
          ) : (
            <Link href={`/comercial/modulos/${item.key}`} className={`flex items-center justify-between text-sm font-semibold ${dark ? 'text-orange-200' : 'text-slate-900'}`}>
              Funciona sozinho ou em conjunto <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
});
