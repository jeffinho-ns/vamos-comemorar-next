'use client';

import { formatCents } from '../../lib/api';
import {
  House,
  MODULE_COPY,
  MODULE_GROUPS,
  Offer,
  PACKAGE_COPY,
  PACKAGE_KEYS,
  offerOf,
} from '../../lib/pricing';

type Props = {
  house: House;
  index: number;
  housesCount: number;
  offers: Offer[];
  busy: boolean;
  onUpdate: (patch: Partial<House>) => void;
};

export function PortalHousePlanEditor({ house, index, housesCount, offers, busy, onUpdate }: Props) {
  const combo = Boolean(house.packageKey);

  return (
    <article className="rounded-2xl border border-slate-100 p-4">
      <p className="font-semibold">{house.reference || (housesCount > 1 ? `Estabelecimento ${index + 1}` : 'Estabelecimento')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => onUpdate({ packageKey: house.packageKey || 'completo', modules: [] })}
          className={`rounded-full px-3 py-1 text-sm font-semibold ${combo ? 'bg-slate-900 text-white' : 'border border-slate-200 text-slate-700'}`}
        >
          Pacote
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onUpdate({ packageKey: '', modules: house.modules })}
          className={`rounded-full px-3 py-1 text-sm font-semibold ${!combo ? 'bg-slate-900 text-white' : 'border border-slate-200 text-slate-700'}`}
        >
          Módulos avulsos
        </button>
      </div>
      {combo ? (
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {PACKAGE_KEYS.map((key) => {
            const offer = offerOf(offers, key);
            const selected = house.packageKey === key;
            return (
              <button
                key={key}
                type="button"
                disabled={busy}
                onClick={() => onUpdate({ packageKey: key, modules: [] })}
                className={`rounded-2xl border p-3 text-left ${selected ? 'border-orange-500 bg-orange-50' : 'border-slate-200'}`}
              >
                <span className="block font-semibold">{PACKAGE_COPY[key].name}</span>
                <span className="mt-1 block text-sm text-slate-600">{PACKAGE_COPY[key].description}</span>
                <span className="mt-2 block text-sm font-semibold">
                  {offer ? `${formatCents(offer.amount_cents)}/mês` : 'valor da tabela vigente'}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {MODULE_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="text-sm font-semibold text-slate-500">{group.title}</p>
              <div className="mt-2 grid gap-2 md:grid-cols-2">
                {group.keys.map((key) => {
                  const selected = house.modules.includes(key);
                  return (
                    <label key={key} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        disabled={busy}
                        checked={selected}
                        onChange={() => onUpdate({
                          modules: selected
                            ? house.modules.filter((item) => item !== key)
                            : [...house.modules, key],
                        })}
                      />
                      {MODULE_COPY[key]?.name || key}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
