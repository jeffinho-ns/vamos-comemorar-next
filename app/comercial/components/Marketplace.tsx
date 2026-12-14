'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CatalogItem, commercialFetch, formatCents } from '../lib/api';
import { ModuleExperience } from './ModuleExperience';

const AVAILABILITY: Record<string, string> = {
  public: 'Publicado',
  unavailable: 'Indisponível',
  consult: 'Sob consulta',
  pilot: 'Piloto',
  internal: 'Interno',
};

export function Marketplace({ initialKey }: { initialKey?: string }) {
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('todas');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const config = await commercialFetch<{ demo: boolean }>('/api/commercial/config');
        const path = config.demo ? '/api/commercial/demo/catalog' : '/api/commercial/catalog';
        const payload = await commercialFetch<{ items: CatalogItem[]; demonstration?: boolean }>(path);
        if (!cancelled) {
          setDemo(Boolean(config.demo || payload.demonstration));
          setItems(payload.items);
        }
      } catch {
        if (!cancelled) setError('O catálogo comercial não está disponível neste ambiente.');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => ['todas', ...new Set((items || []).map((item) => item.category))], [items]);
  const visible = (items || []).filter((item) => {
    const text = `${item.name} ${item.summary}`.toLowerCase();
    const matchesQuery = text.includes(query.trim().toLowerCase());
    const matchesCategory = category === 'todas' || item.category === category;
    return matchesQuery && matchesCategory;
  });
  const detail = initialKey ? (items || []).find((item) => item.key === initialKey) : null;

  if (error) {
    return <p className="mx-auto max-w-6xl px-5 py-16 text-slate-600" role="alert">{error}</p>;
  }
  if (!items) {
    return (
      <div className="mx-auto grid max-w-6xl gap-4 px-5 py-16 md:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((key) => <div key={key} className="h-48 animate-pulse rounded-3xl bg-orange-100/70" />)}
      </div>
    );
  }

  if (initialKey) {
    if (!detail) {
      return <p className="mx-auto max-w-3xl px-5 py-16">Este módulo não está na vitrine.</p>;
    }
    return <ModuleExperience item={detail} demo={demo} />;
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-orange-700">{demo ? 'Demonstração local' : 'Vitrine pública'}</p>
      <h1 className="mt-2 text-4xl font-semibold">Módulos</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        {demo
          ? 'A vitrine pública real continua vazia. Esta lista é só do ambiente de desenvolvimento e não publica os módulos.'
          : 'Nenhum módulo foi autorizado para publicação.'}
      </p>
      <div className="mt-8 flex flex-col gap-3 md:flex-row">
        <label className="flex-1">
          <span className="sr-only">Buscar módulo</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar" className="w-full rounded-2xl border border-slate-200 px-4 py-3" />
        </label>
        <label>
          <span className="sr-only">Categoria</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
            {categories.map((item) => <option key={item} value={item}>{item === 'todas' ? 'Todas as categorias' : `Categoria ${item}`}</option>)}
          </select>
        </label>
      </div>
      {visible.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-orange-200 bg-white p-10 text-slate-600">Nenhum módulo nesta combinação.</p>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {visible.map((item) => (
            <article key={item.key} className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-2xl font-semibold">{item.name}</h2>
                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800">{AVAILABILITY[item.availability]}</span>
              </div>
              <p className="mt-3 text-slate-600">{item.summary}</p>
              {item.benefits?.length ? <ul className="mt-3 space-y-1 text-sm text-slate-600">{item.benefits.slice(0, 2).map((benefit) => <li key={benefit}>✓ {benefit}</li>)}</ul> : null}
              <p className="mt-4 font-semibold">{item.price ? `${formatCents(item.price.unitCents)} / mês` : 'Sob consulta ou sem preço'}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link href={`/comercial/modulos/${item.key}`} className="inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">Ver como funciona</Link>
                {item.selectable ? <Link href="/comercial/contratar" className="text-sm font-semibold text-orange-700 underline">Adicionar à seleção</Link> : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
