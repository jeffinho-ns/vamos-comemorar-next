'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { formatCents } from '../../lib/api';
import { commercialErrorMessage } from '../../lib/errors';
import {
  FRANCHISE_COPY,
  House,
  Offer,
  PreviewQuote,
  flattenModuleKeys,
  housesAreContractable,
  isPackageKey,
  loadOffers,
  persistHouses,
  previewHouses,
  readPersistedHouses,
} from '../../lib/pricing';
import { PricingHouseCard } from './PricingHouseCard';

type Props = {
  embedded?: boolean;
  busy?: boolean;
  onConfirm?: (input: { houses: House[]; keys: string[]; preview: PreviewQuote }) => Promise<void> | void;
};

function initialHouses(): House[] {
  return [{ reference: 'Casa 1', packageKey: 'completo', modules: [] }];
}

export function PricingBuilder({ embedded = false, busy = false, onConfirm }: Props) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [houses, setHouses] = useState<House[]>(initialHouses);
  const [preview, setPreview] = useState<PreviewQuote | null>(null);
  const [error, setError] = useState('');
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    loadOffers()
      .then((payload) => setOffers(payload.offers))
      .catch(() => setError('Simulador indisponível no momento.'));

    const persisted = readPersistedHouses();
    if (persisted?.length) {
      setHouses(persisted);
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const pacote = params.get('pacote');
    const modulo = params.get('modulo');
    if (params.get('modo') === 'avulso') {
      setHouses([{ reference: 'Casa 1', packageKey: '', modules: modulo ? [modulo] : [] }]);
    } else if (pacote && isPackageKey(pacote)) {
      setHouses([{ reference: 'Casa 1', packageKey: pacote, modules: [] }]);
    }
  }, []);

  function update(index: number, patch: Partial<House>) {
    setPreview(null);
    setHouses((current) => {
      const next = current.map((house, position) => (position === index ? { ...house, ...patch } : house));
      persistHouses(next);
      return next;
    });
  }

  async function calculate(): Promise<PreviewQuote | null> {
    setCalculating(true);
    setError('');
    setPreview(null);
    try {
      const result = await previewHouses(houses);
      setPreview(result);
      persistHouses(houses);
      return result;
    } catch (err) {
      setError(commercialErrorMessage(err, 'Confira os nomes das casas e as dependências dos módulos.'));
      return null;
    } finally {
      setCalculating(false);
    }
  }

  async function confirmProposal() {
    const result = preview || await calculate();
    if (!result) return;
    persistHouses(houses);
    if (!onConfirm) return;
    try {
      await onConfirm({
        houses,
        keys: flattenModuleKeys(houses, offers),
        preview: result,
      });
    } catch (err) {
      setError(commercialErrorMessage(err, 'Não foi possível seguir com esta proposta.'));
    }
  }

  const locked = busy || calculating;
  const contractable = housesAreContractable(houses, offers);

  return (
    <section className={embedded ? 'mt-8' : 'bg-[#f2f3f6] pb-16 pt-10'}>
      <div className={embedded ? '' : 'mx-auto max-w-[1140px] px-5 sm:px-8'}>
        <p className="text-sm font-semibold text-orange-700">Simulação sem cobrança</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-.03em] sm:text-4xl">Monte sua assinatura</h1>
        <p className="mt-3 max-w-2xl text-slate-600">Escolha um pacote combo ou monte a casa com módulos avulsos. A mensalidade é por estabelecimento e a implantação é gratuita.</p>

        <div className="mt-8 space-y-5">
          {houses.map((house, index) => (
            <PricingHouseCard
              key={`${house.reference}-${index}`}
              house={house}
              index={index}
              housesCount={houses.length}
              offers={offers}
              line={preview?.lines[index]}
              busy={locked}
              onUpdate={(patch) => update(index, patch)}
              onRemove={() => {
                setPreview(null);
                setHouses((current) => {
                  const next = current.filter((_, position) => position !== index);
                  persistHouses(next);
                  return next;
                });
              }}
            />
          ))}
        </div>

        <div className="mt-5">
          <button
            type="button"
            disabled={locked || houses.length >= 100}
            onClick={() => {
              setPreview(null);
              setHouses((current) => {
                const next = [...current, { reference: '', packageKey: 'completo', modules: [] }];
                persistHouses(next);
                return next;
              });
            }}
            className="inline-flex items-center gap-2 rounded-full border border-slate-900 px-5 py-3 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            Adicionar estabelecimento
          </button>
        </div>

        <div className="mt-6 rounded-[28px] bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:flex sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0 sm:pr-6">
            <p className="text-sm text-slate-500">Mensalidade consolidada</p>
            {preview ? <p role="status" className="mt-1 text-3xl font-semibold tracking-[-.03em]">{formatCents(preview.totalCents)}</p> : <p className="mt-1 text-lg font-semibold text-slate-400">Calcule para ver o valor</p>}
            {preview ? <p className="mt-1 text-sm text-slate-600">Implantação: {preview.setupCents ? formatCents(preview.setupCents) : 'gratuita'}.</p> : null}
            {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : null}
            {!contractable ? <p className="mt-2 text-sm text-slate-600">Alguns módulos escolhidos ainda não estão liberados para contratação online. A simulação continua disponível; o cadastro só avança com itens contratáveis.</p> : null}
            <p className="mt-2 text-xs text-slate-500">{FRANCHISE_COPY}</p>
          </div>
          <div className="mt-4 flex shrink-0 flex-col gap-2 sm:mt-0">
            <button
              type="button"
              className="rounded-full border border-slate-900 px-6 py-3 text-sm font-semibold disabled:opacity-50"
              disabled={locked || !offers.length}
              onClick={() => { void calculate(); }}
            >
              {calculating ? 'Calculando…' : 'Calcular mensalidade'}
            </button>
            {onConfirm ? (
              <button
                type="button"
                className="rounded-full bg-orange-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                disabled={locked || !offers.length || !contractable}
                onClick={() => { void confirmProposal(); }}
              >
                {busy ? 'Salvando…' : 'Confirmar proposta'}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
