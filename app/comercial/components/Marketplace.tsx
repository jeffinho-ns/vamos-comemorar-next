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

const INFORMATIONAL_MODULES: CatalogItem[] = [
  { key: 'cardapio', name: 'Cardápio digital', summary: 'Organize categorias, produtos, preços e imagens em um cardápio digital fácil de atualizar.', category: 'Operação', availability: 'consult', selectable: false, limitations: 'Conteúdo informativo. Disponibilidade e contratação serão confirmadas pela equipe.', billingModel: 'fixed', benefits: ['Atualize itens e preços em um só lugar', 'Compartilhe o cardápio por link'], features: ['Categorias e itens', 'Fotos e descrições', 'Pausa de itens'], dependencies: [], price: null },
  { key: 'reservas', name: 'Reservas de mesas', summary: 'Gerencie agenda, áreas, mesas, capacidade, lista de espera e chegadas.', category: 'Operação', availability: 'consult', selectable: false, limitations: 'Conteúdo informativo. Disponibilidade e contratação serão confirmadas pela equipe.', billingModel: 'fixed', benefits: ['Tenha visão da ocupação', 'Organize horários e capacidade'], features: ['Agenda de reservas', 'Áreas e mesas', 'Lista de espera e walk-ins'], dependencies: [], price: null },
  { key: 'eventos', name: 'Eventos e listas', summary: 'Organize eventos e listas de convidados em um fluxo centralizado.', category: 'Eventos', availability: 'consult', selectable: false, limitations: 'Disponibilidade sob consulta. Não inclui venda de ingressos.', billingModel: 'fixed', benefits: ['Organize convidados por evento'], features: ['Cadastro de eventos', 'Listas de convidados'], dependencies: [], price: null },
  { key: 'checkin', name: 'Check-in', summary: 'Apoie a recepção com conferência de convidados e validação de presença.', category: 'Eventos', availability: 'consult', selectable: false, limitations: 'Depende de Eventos ou Reservas. Disponibilidade sob consulta.', billingModel: 'fixed', benefits: ['Agilize a conferência de presença'], features: ['Consulta de convidados', 'Validação de presença e QR Code'], dependencies: [{ dependsOnKey: 'eventos', kind: 'alternative' }, { dependsOnKey: 'reservas', kind: 'alternative' }], price: null },
  { key: 'promoters', name: 'Promoters', summary: 'Organize promoters e seus vínculos com os eventos da casa.', category: 'Eventos', availability: 'consult', selectable: false, limitations: 'Depende de Eventos. Disponibilidade sob consulta.', billingModel: 'fixed', benefits: ['Centralize responsáveis por evento'], features: ['Vínculo com eventos', 'Acompanhamento da operação'], dependencies: [{ dependsOnKey: 'eventos', kind: 'required' }], price: null },
  { key: 'whatsapp', name: 'Canal WhatsApp', summary: 'Centralize as conversas e o atendimento do estabelecimento.', category: 'Relacionamento', availability: 'consult', selectable: false, limitations: 'Contratação assistida, sujeita a configuração e aprovações externas.', billingModel: 'hybrid', benefits: ['Acompanhe conversas em um só lugar'], features: ['Caixa de entrada', 'Canal por estabelecimento'], dependencies: [], price: null },
  { key: 'sol', name: 'Agente SOL', summary: 'Apoie o atendimento com respostas automatizadas baseadas nas informações da casa.', category: 'Relacionamento', availability: 'consult', selectable: false, limitations: 'Depende de Canal WhatsApp e de configuração da base de conhecimento.', billingModel: 'usage', benefits: ['Ajude a responder dúvidas recorrentes'], features: ['Base de conhecimento', 'Atendimento assistido'], dependencies: [{ dependsOnKey: 'whatsapp', kind: 'required' }], price: null },
  { key: 'campanhas', name: 'Campanhas WhatsApp', summary: 'Planeje comunicações com contatos que autorizaram o recebimento.', category: 'Relacionamento', availability: 'consult', selectable: false, limitations: 'Depende de Canal WhatsApp, opt-in e templates aprovados quando exigidos.', billingModel: 'usage', benefits: ['Organize comunicações da casa'], features: ['Modelos de mensagem', 'Planejamento de campanhas'], dependencies: [{ dependsOnKey: 'whatsapp', kind: 'required' }], price: null },
];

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
          const catalogItems = payload.items || [];
          if (config.demo || payload.demonstration) {
            setItems(catalogItems);
          } else {
            const publishedByKey = new Map(catalogItems.map((item) => [item.key, item]));
            setItems(INFORMATIONAL_MODULES.map((item) => publishedByKey.get(item.key) || item).concat(
              catalogItems.filter((item) => !INFORMATIONAL_MODULES.some((info) => info.key === item.key)),
            ));
          }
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
          ? 'Explore a demonstração dos módulos. Os itens selecionáveis e preços são controlados pelo catálogo do ambiente.'
          : 'Conheça as soluções e veja exemplos de uso. A apresentação é informativa; disponibilidade, valores e contratação são confirmados conforme o escopo da operação.'}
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
                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800">{item.selectable ? AVAILABILITY[item.availability] : 'Conheça a solução'}</span>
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
