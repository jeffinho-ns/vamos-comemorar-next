'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CatalogItem, commercialFetch, formatCents } from '../lib/api';
import { ModuleExperience } from './ModuleExperience';

const MODULE_THUMBNAILS: Record<string, { src: string; alt: string }> = {
  cardapio: { src: '/apresentacao/cardapio.webp', alt: 'Tela real do módulo Cardápio Digital' },
  reservas: { src: '/apresentacao/reservas.webp', alt: 'Tela real do módulo Reservas de Mesas' },
  eventos: { src: '/apresentacao/eventos-lista.webp', alt: 'Tela real do módulo Eventos e Listas' },
  checkin: { src: '/apresentacao/checkins.webp', alt: 'Tela real do módulo Check-in' },
  promoters: { src: '/apresentacao/promoters.webp', alt: 'Tela real do módulo Promoters' },
  whatsapp: { src: '/apresentacao/whatsapp.webp', alt: 'Tela real do módulo Canal WhatsApp' },
  sol: { src: '/apresentacao/whatsapp.webp', alt: 'Tela real do atendimento com IA SOL' },
  campanhas: { src: '/apresentacao/whatsapp.webp', alt: 'Tela real de Campanhas WhatsApp' },
};

const AVAILABILITY: Record<string, string> = {
  public: 'Contratação online',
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
  { key: 'dashboard', name: 'Dashboard e indicadores', summary: 'Acompanhe indicadores e informações relevantes para a gestão do estabelecimento.', category: 'Gestão', availability: 'consult', selectable: false, limitations: 'Escopo e disponibilidade sob consulta.', billingModel: 'fixed', benefits: ['Tenha uma visão consolidada da operação'], features: ['Indicadores operacionais', 'Visão gerencial'], dependencies: [], price: null },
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
        if (!cancelled) setError('Não foi possível carregar os módulos agora.');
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
    return (
      <div className="mx-auto max-w-6xl px-5 py-16" role="alert">
        <p className="text-lg font-semibold text-slate-900">{error}</p>
        <p className="mt-2 text-slate-600">Tente de novo em instantes.</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-full bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700">Tentar novamente</button>
      </div>
    );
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
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_85%_0%,rgba(255,237,213,0.72),transparent_34%),linear-gradient(180deg,#fff7ed_0%,#ffffff_34%)]">
    <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-16 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-3xl text-center"><span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-800 shadow-sm"><span className="h-2 w-2 rounded-full bg-orange-500" />{demo ? 'Demonstração local' : 'Ecossistema Agilizaiapp'}</span>
      <h1 className="mt-6 text-4xl font-extrabold tracking-[-0.045em] text-slate-950 sm:text-6xl">Um módulo para cada <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">desafio da operação.</span></h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        {demo
          ? 'Explore a demonstração dos módulos. Os itens selecionáveis e preços são controlados pelo catálogo do ambiente.'
          : 'Explore as soluções, entenda o que cada uma resolve e consulte nossa equipe para confirmar escopo, disponibilidade e condições.'}
      </p></div>
      <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-white bg-white/85 p-3 shadow-xl shadow-orange-900/5 backdrop-blur sm:flex sm:gap-3">
        <label className="flex-1">
          <span className="sr-only">Buscar módulo</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100" />
        </label>
        <label>
          <span className="sr-only">Categoria</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-orange-300 focus:bg-white focus:ring-4 focus:ring-orange-100 sm:w-auto">
            {categories.map((item) => <option key={item} value={item}>{item === 'todas' ? 'Todas as categorias' : `Categoria ${item}`}</option>)}
          </select>
        </label>
      </div>
      {visible.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-orange-200 bg-white p-10 text-slate-600">Nenhum módulo nesta combinação.</p>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => {
            const thumb = MODULE_THUMBNAILS[item.key];
            return (
              <article key={item.key} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_-28px_rgba(15,23,42,0.35)] transition duration-500 hover:-translate-y-1.5 hover:border-orange-300 hover:shadow-[0_30px_65px_-30px_rgba(234,88,12,0.3)]">
                {thumb ? (
                  <Link href={`/comercial/modulos/${item.key}`} className="relative block overflow-hidden bg-slate-900">
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      className="aspect-[16/9] w-full object-cover object-top transition duration-700 group-hover:scale-[1.06]"
                    />
                    <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${item.selectable ? 'bg-emerald-600 text-white' : 'bg-white/95 text-slate-800'}`}>
                      {item.selectable ? AVAILABILITY[item.availability] || 'Disponível' : 'Sob consulta'}
                    </span>
                  </Link>
                ) : null}
                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-xl font-extrabold tracking-tight text-slate-950">{item.name}</h2>
                    {!thumb ? (
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800">{item.selectable ? AVAILABILITY[item.availability] : 'Conheça a solução'}</span>
                    ) : null}
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{item.summary}</p>
                  {item.benefits?.length ? <ul className="mt-4 space-y-1.5 text-sm text-slate-700">{item.features.map((benefit) => <li key={benefit} className="flex gap-2"><span className="text-emerald-600">✓</span><span>{benefit}</span></li>)}</ul> : null}
                  <div className="mt-auto pt-5">
                    <p className="text-xl font-bold text-slate-950">{item.price ? `${formatCents(item.price.unitCents)} / mês` : 'Sob consulta'}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <Link href={`/comercial/modulos/${item.key}`} className="inline-flex rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-orange-500 hover:bg-orange-500 hover:text-white">Ver telas e detalhes</Link>
                      {item.selectable ? <Link href="/comercial/contratar" className="inline-flex rounded-full bg-orange-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-600/20 transition hover:-translate-y-0.5 hover:bg-orange-700">Contratar agora</Link> : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
    </div>
  );
}
