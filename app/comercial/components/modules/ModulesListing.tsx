'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { CatalogItem } from '../../lib/api';
import { ModuleCard } from './ModuleCard';
import { HERO_BACKGROUND } from '../home/HomeHero';

const POPULAR = ['Reservas', 'WhatsApp', 'SOL', 'Cardápio', 'Check-in'];

type Props = {
  items: CatalogItem[];
  visible: CatalogItem[];
  demo: boolean;
  query: string;
  onQuery: (value: string) => void;
  category: string;
  categories: string[];
  onCategory: (value: string) => void;
};

export function ModulesListing({ items, visible, demo, query, onQuery, category, categories, onCategory }: Props) {
  return (
    <>
      <section className={`relative overflow-hidden text-white ${HERO_BACKGROUND}`}>
        <div className="relative mx-auto max-w-[1200px] px-5 pb-16 pt-16 text-center sm:px-8 lg:pb-20 lg:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-bold text-orange-200">
            <span className="h-2 w-2 rounded-full bg-orange-400" /> {demo ? 'Demonstração local' : `${items.length} módulos que se conectam`}
          </span>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="mx-auto mt-6 max-w-3xl text-4xl font-medium leading-[1.08] tracking-[-.035em] sm:text-6xl">
            Encontre o módulo certo para a sua casa
          </motion.h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
            {demo
              ? 'Explore a demonstração dos módulos. Itens selecionáveis e preços são controlados pelo catálogo do ambiente.'
              : 'Comece com um e some outros quando quiser. Tudo conversa no mesmo painel.'}
          </p>

          <form onSubmit={(event) => event.preventDefault()} className="mx-auto mt-9 flex max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 shadow-[0_25px_60px_-20px_rgba(249,115,22,.6)]" role="search">
            <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
            <label className="flex-1">
              <span className="sr-only">Buscar módulo</span>
              <input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Ex.: reservas, WhatsApp, check-in" className="w-full bg-transparent px-2 py-3 text-base text-slate-900 outline-none placeholder:text-slate-400" />
            </label>
            <button type="submit" className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600">Buscar</button>
          </form>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-slate-400">Mais procurados:</span>
            {POPULAR.map((term) => (
              <button key={term} type="button" onClick={() => onQuery(term)} className="rounded-full border border-white/15 px-3 py-1 text-slate-200 transition hover:border-orange-300 hover:text-white">{term}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f2f3f6] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="flex justify-center">
            <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-[#e3e4e8] p-1" role="tablist" aria-label="Categorias">
              {categories.map((item) => (
                <button key={item} type="button" role="tab" aria-selected={category === item} onClick={() => onCategory(item)} className="relative whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-semibold text-slate-900">
                  {category === item ? <motion.span layoutId="category-pill" className="absolute inset-0 rounded-lg bg-white shadow-sm" transition={{ type: 'spring', stiffness: 380, damping: 32 }} /> : null}
                  <span className="relative">{item === 'todas' ? 'Todos' : item}</span>
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="mx-auto mt-12 max-w-lg rounded-3xl border border-dashed border-orange-200 bg-white p-10 text-center">
              <p className="font-semibold text-slate-900">Nenhum módulo encontrado.</p>
              <button type="button" onClick={() => { onQuery(''); onCategory('todas'); }} className="mt-4 text-sm font-bold text-orange-600 hover:text-orange-700">Limpar busca</button>
            </div>
          ) : (
            <motion.div layout className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visible.map((item) => <ModuleCard key={item.key} item={item} featured={item.key === 'reservas'} />)}
              </AnimatePresence>
            </motion.div>
          )}
          <p className="mt-10 text-center text-sm text-slate-500">
            Disponibilidade, dependências e condições são confirmadas pela equipe antes da contratação.{' '}
            <Link href="/comercial/contratar" className="font-semibold text-orange-600 hover:text-orange-700">Fale com a gente</Link>
          </p>
        </div>
      </section>
    </>
  );
}
