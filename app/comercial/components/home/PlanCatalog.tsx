'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { formatCents } from '../../lib/api';
import {
  FRANCHISE_COPY,
  MODULE_COPY,
  MODULE_LABEL,
  Offer,
  PACKAGE_KEYS,
  loadOffers,
  offerOf,
} from '../../lib/pricing';
import { PricedPlansSection } from './PricedPlansSection';

export function PlanCatalog() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOffers()
      .then((payload) => setOffers(payload.offers))
      .catch(() => setError('Os valores estão indisponíveis no momento.'));
  }, []);

  const standalone = offers.filter((offer) => !(PACKAGE_KEYS as readonly string[]).includes(offer.offer_key));

  return (
    <div className="bg-white text-slate-900">
      <section className="mx-auto max-w-[1140px] px-5 pb-6 pt-12 sm:px-8">
        <h1 className="text-3xl font-semibold tracking-[-.03em]">Mais planos</h1>
        <p className="mt-3 max-w-2xl text-slate-600">Escolha um plano em pacote ou monte a casa com módulos avulsos. A mensalidade é por estabelecimento e a implantação é gratuita.</p>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <a href="#pacotes" className="rounded-2xl border border-slate-200 bg-[#f2f3f6] p-6 transition hover:border-slate-900">
            <p className="text-sm font-semibold text-orange-700">Plano pacote</p>
            <h2 className="mt-2 text-xl font-semibold">Essencial, Gestão, Experiência ou Completo</h2>
            <p className="mt-2 text-sm text-slate-600">Pacotes prontos, com mensalidade definida e os módulos já combinados.</p>
          </a>
          <a href="#avulso" className="rounded-2xl border border-slate-200 bg-[#f2f3f6] p-6 transition hover:border-slate-900">
            <p className="text-sm font-semibold text-orange-700">Módulos avulsos</p>
            <h2 className="mt-2 text-xl font-semibold">Escolher só o que a casa vai usar</h2>
            <p className="mt-2 text-sm text-slate-600">Marque os módulos um a um. Alguns dependem de outros, como a SOL, que usa o WhatsApp.</p>
          </a>
        </div>
        {error ? <p role="alert" className="mt-6 text-sm text-slate-700">{error}</p> : null}
      </section>

      <div id="pacotes">
        <PricedPlansSection />
      </div>

      <section id="avulso" className="mx-auto max-w-[1140px] px-5 py-14 sm:px-8">
        <h2 className="text-2xl font-semibold">Módulos avulsos</h2>
        <p className="mt-2 text-slate-600">Os valores abaixo vêm da tabela comercial vigente. Você combina os módulos na contratação.</p>
        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {standalone.map((offer) => {
            const contractable = Boolean(offerOf(offers, offer.offer_key));
            return (
              <article key={offer.offer_key} className="rounded-2xl border border-slate-200 p-5">
                <h3 className="text-lg font-semibold">{MODULE_LABEL[offer.offer_key] || offer.offer_key}</h3>
                <p className="mt-3 text-2xl font-semibold">{formatCents(offer.amount_cents)}/mês</p>
                <p className="mt-2 text-xs text-slate-500">Mensalidade por estabelecimento. Implantação gratuita.</p>
                {MODULE_COPY[offer.offer_key]?.need ? <p className="mt-2 text-xs text-slate-500">{MODULE_COPY[offer.offer_key]?.need}</p> : null}
                <p className="mt-2 text-xs text-slate-500">{FRANCHISE_COPY}</p>
                {contractable ? (
                  <Link href={`/comercial/contratar?modo=avulso&modulo=${offer.offer_key}`} className="mt-5 inline-flex rounded-lg border border-slate-900 px-4 py-2 text-sm font-semibold">
                    Escolher avulso
                  </Link>
                ) : (
                  <p className="mt-5 text-sm font-semibold text-slate-500">Ainda não está liberado para contratação online.</p>
                )}
              </article>
            );
          })}
        </div>
        <div className="mt-8">
          <Link href="/comercial/contratar?modo=avulso" className="inline-flex rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white">
            Montar combinação avulsa
          </Link>
        </div>
      </section>
    </div>
  );
}
