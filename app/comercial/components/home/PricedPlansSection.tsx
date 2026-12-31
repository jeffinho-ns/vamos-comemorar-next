'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, Headset, Layers, ShieldCheck } from 'lucide-react';
import { formatCents } from '../../lib/api';
import {
  FRANCHISE_COPY,
  MODULE_COPY,
  Offer,
  PACKAGE_COPY,
  PACKAGE_KEYS,
  loadOffers,
  offerOf,
  packageIsContractable,
  packageSavings,
} from '../../lib/pricing';
import { SectionTitle } from './Reveal';

const MODULE_LABEL: Record<string, string> = {
  cardapio: 'Cardápio digital com QR Code',
  reservas: 'Reservas de mesas, áreas e camarotes',
  eventos: 'Eventos e listas de convidados',
  checkin: 'Check-in com QR Code',
  promoters: 'Promoters',
  cortesias: 'Cortesias',
  whatsapp: 'Inbox do WhatsApp da casa',
  sol: 'Agente SOL com IA 24h',
  campanhas: 'Campanhas no WhatsApp',
};

export function PricedPlansSection() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [setupCents, setSetupCents] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOffers()
      .then((payload) => {
        setOffers(payload.offers);
        setSetupCents(typeof payload.setupCents === 'number' ? payload.setupCents : 0);
      })
      .catch(() => setError('Os valores dos planos estão indisponíveis no momento.'));
  }, []);

  return (
    <section id="planos" className="scroll-mt-28 bg-[#f2f3f6] pb-16 pt-14 lg:pb-20">
      <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
        <SectionTitle title="Escolha o plano que melhor atenda à sua casa" />
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-700">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" />Ativação acompanhada</span>
          <span className="inline-flex items-center gap-1.5"><Headset className="h-4 w-4" />Suporte pelo nosso time</span>
        </div>
        {error ? <p role="alert" className="mt-8 text-center text-sm text-slate-700">{error}</p> : null}
        <div className="mt-8 grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-4">
          {PACKAGE_KEYS.map((key) => {
            const offer = offerOf(offers, key);
            const copy = PACKAGE_COPY[key];
            const dark = Boolean(copy.highlight);
            const savings = packageSavings(offers, key);
            const contractable = packageIsContractable(offers, key);
            return (
              <article key={key} className={`flex flex-col rounded-2xl p-6 ${dark ? 'bg-[radial-gradient(120%_60%_at_50%_0%,#3b1d10_0%,#141416_60%)] text-white' : 'bg-white text-slate-950'}`}>
                <span className={`ml-auto rounded-md px-2 py-0.5 text-[11px] font-semibold ${dark ? 'bg-orange-500/20 text-orange-200' : 'bg-orange-50 text-orange-700'}`}>{copy.badge}</span>
                <h3 className="mt-2 text-lg font-semibold">{copy.name}</h3>
                <p className={`mt-1 min-h-[40px] text-[13px] leading-5 ${dark ? 'text-white/80' : 'text-slate-600'}`}>{copy.description}</p>
                <p className="mt-6 text-[2rem] font-semibold leading-none tracking-[-.03em]">{offer ? `${formatCents(offer.amount_cents)}/mês` : '—'}</p>
                {savings != null && savings > 0 ? (
                  <p className={`mt-2 text-xs ${dark ? 'text-orange-200' : 'text-orange-700'}`}>Economia de {formatCents(savings)} em relação aos módulos avulsos.</p>
                ) : null}
                {contractable ? (
                  <Link href={`/comercial/contratar?pacote=${key}`} className={`mt-6 rounded-lg px-5 py-3 text-center text-sm font-semibold transition ${dark ? 'bg-orange-500 text-white hover:bg-orange-400' : 'border border-slate-900 text-slate-900 hover:bg-slate-50'}`}>
                    Escolher plano
                  </Link>
                ) : (
                  <p className={`mt-6 rounded-lg px-5 py-3 text-center text-sm font-semibold ${dark ? 'bg-white/10 text-white/80' : 'bg-slate-100 text-slate-600'}`}>
                    Contratação online ainda não liberada
                  </p>
                )}
                <p className={`mt-3 text-[11px] leading-4 ${dark ? 'text-white/60' : 'text-slate-500'}`}>
                  Mensalidade por estabelecimento. Implantação {setupCents ? formatCents(setupCents) : 'gratuita'}.
                </p>
                <div className={`mt-6 space-y-6 border-t pt-6 ${dark ? 'border-white/10' : 'border-slate-200'}`}>
                  <p className="flex items-center gap-2 text-[13px] font-semibold">
                    <span className={`grid h-6 w-6 place-items-center rounded-md ${dark ? 'bg-white/10' : 'bg-slate-100'}`}><Layers className="h-3.5 w-3.5" /></span>
                    Inclui:
                  </p>
                  <ul className="mt-2.5 space-y-2.5">
                    {(offer?.module_keys || []).map((moduleKey) => (
                      <li key={moduleKey} className={`flex gap-2.5 text-[13px] ${dark ? 'text-white/90' : 'text-slate-800'}`}>
                        <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${dark ? 'text-orange-300' : 'text-slate-900'}`} />
                        <span>
                          {MODULE_LABEL[moduleKey] || moduleKey}
                          {MODULE_COPY[moduleKey]?.need ? <span className={`mt-0.5 block text-[11px] ${dark ? 'text-white/60' : 'text-slate-500'}`}>{MODULE_COPY[moduleKey]?.need}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-8 space-y-2.5 text-center text-xs text-slate-600">
          <p>Os módulos também podem ser combinados de forma avulsa. Alguns dependem de outros, como a SOL, que usa o WhatsApp.</p>
          <p>{FRANCHISE_COPY}</p>
          <p>
            <Link href="/comercial/contratar?modo=avulso" className="font-semibold text-slate-900 underline">Montar contratação personalizada</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
