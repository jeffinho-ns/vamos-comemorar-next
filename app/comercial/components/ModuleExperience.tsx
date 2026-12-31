'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CatalogItem, formatCents } from '../lib/api';
import { MODULE_SCREENSHOTS, Screenshot, STORIES } from '../lib/moduleContent';
import { FRANCHISE_COPY, pricingPreviewEnabled } from '../lib/pricing';

export function ModuleExperience({ item, demo }: { item: CatalogItem; demo: boolean }) {
  const [activeShot, setActiveShot] = useState<Screenshot | null>(null);
  const screenshots = MODULE_SCREENSHOTS[item.key] || [];
  const primaryShot = screenshots[0] || null;
  const story = STORIES[item.key] || {
    eyebrow: item.name,
    headline: item.summary,
    intro: item.summary,
    outcome: 'Consulte a equipe para entender o escopo, a configuração e a disponibilidade para a sua operação.',
    steps: item.features.map((feature, i) => ({ title: feature, description: item.benefits[i] || 'Etapa do fluxo operacional deste módulo.' })),
    useCases: item.benefits,
    setup: item.dependencies.map((edge) => `Módulo relacionado: ${edge.dependsOnKey}`),
    limitation: item.limitations,
  };
  const selectable = item.selectable;

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_85%_0%,rgba(255,237,213,0.7),transparent_34%),linear-gradient(180deg,#fff7ed_0%,#ffffff_42%)]"><div className="mx-auto max-w-7xl px-5 py-12 md:py-20">
      <Link href="/comercial/modulos" className="text-sm font-semibold text-orange-700 hover:underline">← Voltar para módulos</Link>
      <section className="mt-8 grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-orange-700">{story.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.045em] text-slate-950 md:text-6xl">{story.headline}</h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">{story.intro}</p>
          <p className="mt-6 rounded-2xl border border-orange-100 bg-white/85 p-5 text-sm leading-7 text-slate-700 shadow-sm">{story.outcome}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <p className="text-3xl font-bold text-slate-950">{item.price ? `${formatCents(item.price.unitCents)} / mês` : 'Sob consulta'}</p>
            {selectable ? <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">Contratação online liberada</span> : null}
            {demo ? <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Ambiente de demonstração</span> : null}
          </div>
          <p className="mt-2 text-sm text-slate-500">{item.limitations}</p>
          {pricingPreviewEnabled() ? <p className="mt-2 text-xs text-slate-500">{FRANCHISE_COPY}</p> : null}
          <div className="mt-6 flex flex-wrap gap-3">
            {selectable ? (
              <Link href={pricingPreviewEnabled() ? `/comercial/contratar?modo=avulso&modulo=${item.key}` : '/comercial/contratar'} className="inline-flex rounded-full bg-orange-600 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 hover:bg-orange-700">
                Contratar este módulo agora
              </Link>
            ) : (
              <p className="inline-flex rounded-full bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-600">Disponibilidade sob consulta</p>
            )}
            {screenshots.length > 0 ? (
              <a href="#telas-reais" className="inline-flex rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-orange-400">
                Ver telas reais ({screenshots.length})
              </a>
            ) : null}
          </div>
        </div>
        <div className="rounded-[2rem] border border-white bg-white/80 p-3 shadow-[0_35px_90px_-35px_rgba(15,23,42,0.3)] backdrop-blur md:p-5">
          {primaryShot ? (
            <button
              type="button"
              onClick={() => setActiveShot(primaryShot)}
              className="group relative block w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-left shadow-xl"
            >
              <img
                src={primaryShot.src}
                alt={primaryShot.title}
                className="aspect-[16/10] w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
              />
              <div className="flex items-center justify-between gap-3 bg-slate-950/95 px-4 py-3 text-white">
                <div>
                  <p className="text-sm font-semibold">{primaryShot.title}</p>
                  <p className="text-xs text-slate-300">{primaryShot.caption}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">Ampliar</span>
              </div>
            </button>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-700">{story.eyebrow}</p>
              <p className="mt-2 font-semibold text-slate-900">{story.headline}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {story.steps.slice(0, 3).map((step, i) => (
                  <div key={step.title} className="rounded-xl bg-slate-50 p-3">
                    <span className="text-xs font-bold text-orange-700">Etapa {i + 1}</span>
                    <p className="mt-1 text-sm font-semibold">{step.title}</p>
                    <p className="mt-1 text-xs text-slate-600">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {screenshots.length > 0 ? (
        <section id="telas-reais" className="mt-16">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-orange-700">Veja por dentro do sistema</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">Telas reais do módulo {item.name}</h2>
            <p className="mt-3 text-slate-600">Clique em qualquer imagem abaixo para ampliar e ver exatamente como sua equipe vai operar no dia a dia.</p>
          </div>
          <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {screenshots.map((shot) => (
              <button
                key={shot.src}
                type="button"
                onClick={() => setActiveShot(shot)}
                className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white text-left shadow-[0_12px_40px_-28px_rgba(15,23,42,0.35)] transition duration-500 hover:-translate-y-2 hover:border-orange-200 hover:shadow-xl"
              >
                <div className="relative overflow-hidden bg-slate-900">
                  <img
                    src={shot.src}
                    alt={shot.title}
                    className="aspect-[16/10] w-full object-cover object-top transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-medium text-white">Clique para ampliar</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-semibold text-slate-950">{shot.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{shot.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-16">
        <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-widest text-orange-700">Na prática</p><h2 className="mt-2 text-3xl font-semibold">Como funciona no dia a dia</h2><p className="mt-3 text-slate-600">Veja o caminho da configuração até o uso pela equipe.</p></div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">{story.steps.map((step, i) => <article key={step.title} className="rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg"><span className="text-sm font-bold text-orange-700">0{i + 1}</span><h3 className="mt-3 text-lg font-semibold">{step.title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p></article>)}</div>
      </section>

      <section className="mt-14 grid gap-8 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-2xl font-semibold">O que está incluído e o que melhora</h2><ul className="mt-4 space-y-3">{story.useCases.map((x) => <li key={x} className="flex gap-3 text-slate-700"><span className="mt-0.5 text-emerald-600">✓</span><span>{x}</span></li>)}</ul></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-2xl font-semibold">O que você precisa para começar</h2><ul className="mt-4 space-y-3">{story.setup.map((x) => <li key={x} className="flex gap-3 text-slate-700"><span className="mt-0.5 text-orange-600">•</span><span>{x}</span></li>)}</ul></div>
      </section>

      <section className="mt-14 rounded-3xl border border-amber-200 bg-amber-50 p-6 md:p-8"><h2 className="text-xl font-semibold">Importante saber</h2><p className="mt-3 max-w-4xl leading-relaxed text-slate-700">{pricingPreviewEnabled() && item.selectable ? (item.limitations || 'Mensalidade por estabelecimento. Implantação gratuita.') : story.limitation}</p>{item.dependencies.length ? <div className="mt-4"><p className="text-sm font-semibold">Módulos relacionados</p><div className="mt-2 flex flex-wrap gap-2">{item.dependencies.map((edge) => <span key={edge.dependsOnKey} className="rounded-full bg-white px-3 py-1 text-sm text-slate-700">{edge.dependsOnKey} · {edge.kind === 'required' ? 'obrigatório' : edge.kind === 'optional' ? 'opcional' : edge.kind}</span>)}</div></div> : null}</section>

      <section className="relative mt-16 overflow-hidden rounded-[2rem] bg-slate-950 p-8 text-white shadow-2xl shadow-slate-900/15 md:p-12"><div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Agilizaiapp</p><h2 className="mt-3 text-3xl font-semibold">Pronto para ativar {item.name} na sua casa?</h2><p className="mt-3 leading-relaxed text-slate-300">{pricingPreviewEnabled() && item.selectable ? 'Contrate este módulo na mensalidade por estabelecimento, com implantação gratuita.' : 'Converse com nossa equipe para confirmar disponibilidade, escopo, configuração e próximos passos para sua operação.'}</p><Link href={pricingPreviewEnabled() && item.selectable ? `/comercial/contratar?modo=avulso&modulo=${encodeURIComponent(item.key)}` : '/comercial/contratar'} className="mt-6 inline-flex rounded-full bg-orange-500 px-6 py-3 font-bold text-white shadow-lg shadow-orange-950/25 transition hover:-translate-y-0.5 hover:bg-orange-400">{pricingPreviewEnabled() && item.selectable ? 'Contratar este módulo →' : 'Falar com a equipe →'}</Link></div></section>

      {activeShot ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveShot(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeShot.title}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-950">{activeShot.title}</h3>
                <p className="text-sm text-slate-600">{activeShot.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveShot(null)}
                className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Fechar ✕
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto bg-slate-950 p-3">
              <img src={activeShot.src} alt={activeShot.title} className="mx-auto max-h-[70vh] w-auto rounded-xl object-contain" />
            </div>
          </div>
        </div>
      ) : null}
    </div></div>
  );
}
