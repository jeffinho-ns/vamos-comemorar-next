'use client';

import { Check, Store } from 'lucide-react';
import { formatCents } from '../../lib/api';
import {
  House,
  MODULE_COPY,
  MODULE_GROUPS,
  Offer,
  PACKAGE_COPY,
  PACKAGE_KEYS,
  PreviewLine,
  offerOf,
  packageIsContractable,
} from '../../lib/pricing';

type Props = {
  house: House;
  index: number;
  housesCount: number;
  offers: Offer[];
  line: PreviewLine | undefined;
  busy: boolean;
  onUpdate: (patch: Partial<House>) => void;
  onRemove: () => void;
};

export function PricingHouseCard({ house, index, housesCount, offers, line, busy, onUpdate, onRemove }: Props) {
  const combo = Boolean(house.packageKey);

  return (
    <article className="rounded-[28px] bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <label className="block min-w-[240px] flex-1">
          <span className="text-sm font-semibold text-slate-700">{housesCount > 1 ? `Estabelecimento ${index + 1}` : 'Nome do estabelecimento'}</span>
          <span className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#f8fafc] px-4 py-3">
            <Store className="h-4 w-4 text-slate-400" />
            <input
              disabled={busy}
              className="w-full bg-transparent text-base outline-none"
              value={house.reference}
              onChange={(event) => onUpdate({ reference: event.target.value })}
              placeholder="Ex.: Casa Centro"
            />
          </span>
        </label>
        {housesCount > 1 ? (
          <button type="button" disabled={busy} onClick={onRemove} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">
            Remover casa
          </button>
        ) : null}
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2" role="tablist" aria-label="Tipo de plano">
        <button
          type="button"
          role="tab"
          aria-selected={combo}
          disabled={busy}
          onClick={() => onUpdate({ packageKey: house.packageKey || 'completo', modules: [] })}
          className={`rounded-2xl border p-5 text-left transition ${combo ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-[#f8fafc] text-slate-900 hover:border-slate-400'}`}
        >
          <span className={`text-xs font-semibold ${combo ? 'text-orange-200' : 'text-orange-700'}`}>Pacote combo</span>
          <span className="mt-1 block text-lg font-semibold">Planos prontos</span>
          <span className={`mt-1 block text-sm ${combo ? 'text-white/70' : 'text-slate-600'}`}>Essencial, Gestão, Experiência ou Completo.</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!combo}
          disabled={busy}
          onClick={() => onUpdate({ packageKey: '', modules: house.modules })}
          className={`rounded-2xl border p-5 text-left transition ${!combo ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-[#f8fafc] text-slate-900 hover:border-slate-400'}`}
        >
          <span className={`text-xs font-semibold ${!combo ? 'text-orange-200' : 'text-orange-700'}`}>Módulos avulsos</span>
          <span className="mt-1 block text-lg font-semibold">Escolher um a um</span>
          <span className={`mt-1 block text-sm ${!combo ? 'text-white/70' : 'text-slate-600'}`}>Marque só o que a casa vai usar.</span>
        </button>
      </div>

      {combo ? (
        <div className="mt-5 grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-4">
          {PACKAGE_KEYS.map((key) => {
            const offer = offerOf(offers, key);
            const copy = PACKAGE_COPY[key];
            const selected = house.packageKey === key;
            const contractable = offer ? packageIsContractable(offers, key) : false;
            const dark = selected;
            return (
              <button
                key={key}
                type="button"
                disabled={busy || !offer}
                onClick={() => onUpdate({ packageKey: key, modules: [] })}
                className={`flex h-full flex-col rounded-2xl p-5 text-left transition ${dark ? 'bg-[radial-gradient(120%_60%_at_50%_0%,#3b1d10_0%,#141416_60%)] text-white shadow-lg' : 'border border-slate-200 bg-white text-slate-950 hover:border-slate-400'}`}
              >
                <span className={`ml-auto rounded-md px-2 py-0.5 text-[11px] font-semibold ${dark ? 'bg-orange-500/20 text-orange-200' : 'bg-orange-50 text-orange-700'}`}>{copy.badge}</span>
                <span className="mt-2 text-lg font-semibold">{copy.name}</span>
                <span className={`mt-1 min-h-[40px] text-[13px] leading-5 ${dark ? 'text-white/75' : 'text-slate-600'}`}>{copy.description}</span>
                <span className="mt-5 text-[1.7rem] font-semibold leading-none tracking-[-.03em]">{offer ? `${formatCents(offer.amount_cents)}/mês` : '—'}</span>
                <span className="mt-4 flex flex-wrap gap-1.5">
                  {(offer?.module_keys || []).map((moduleKey) => (
                    <span key={moduleKey} className={`rounded-full px-2 py-0.5 text-[11px] ${dark ? 'bg-white/10 text-white/80' : 'bg-slate-100 text-slate-600'}`}>
                      {MODULE_COPY[moduleKey]?.name || moduleKey}
                    </span>
                  ))}
                </span>
                {!contractable ? (
                  <span className={`mt-3 text-[11px] leading-4 ${dark ? 'text-orange-200' : 'text-slate-500'}`}>
                    Parte dos módulos ainda não está liberada para contratação online.
                  </span>
                ) : null}
                {selected ? <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-orange-200"><Check className="h-4 w-4" />Selecionado</span> : <span className="mt-auto pt-4" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {MODULE_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="text-sm font-semibold text-slate-500">{group.title}</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {group.keys.map((key) => {
                  const offer = offerOf(offers, key);
                  const copy = MODULE_COPY[key];
                  const selected = house.modules.includes(key);
                  const contractable = Boolean(offer);
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={busy || !offer || !contractable}
                      onClick={() => onUpdate({ modules: selected ? house.modules.filter((entry) => entry !== key) : [...house.modules, key] })}
                      className={`flex items-start justify-between gap-4 rounded-2xl border p-4 text-left transition ${selected ? 'border-orange-500 bg-orange-50 shadow-[0_0_0_3px_rgba(234,88,12,0.08)]' : 'border-slate-200 bg-white hover:border-slate-400'} ${!contractable ? 'opacity-70' : ''}`}
                    >
                      <span>
                        <span className="block font-semibold">{copy.name}</span>
                        <span className="mt-1 block text-sm text-slate-600">{copy.text}</span>
                        {copy.need ? <span className="mt-2 inline-flex rounded-full bg-white/80 px-2 py-0.5 text-[11px] text-slate-500">{copy.need}</span> : null}
                        <span className="mt-3 block text-lg font-semibold">{offer ? `${formatCents(offer.amount_cents)}/mês` : '—'}</span>
                        {!contractable ? (
                          <span className="mt-2 block text-[11px] text-slate-500">
                            Este módulo ainda não está na tabela comercial vigente.
                          </span>
                        ) : null}
                      </span>
                      <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${selected ? 'bg-orange-600 text-white' : 'border border-slate-300 bg-white text-transparent'}`}>
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {line ? (
        <p className="mt-5 rounded-2xl bg-[#f8fafc] px-4 py-3 text-sm text-slate-700">
          Subtotal desta casa: <strong>{formatCents(line.monthlyCents)}</strong>
          {line.discountCents > 0 ? ` · economia do pacote ${formatCents(line.discountCents)}` : ''}
        </p>
      ) : null}
    </article>
  );
}
