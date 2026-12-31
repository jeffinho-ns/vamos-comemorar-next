'use client';

import { formatCents } from '../../lib/api';
import { FRANCHISE_COPY, House, MODULE_LABEL, PACKAGE_COPY, isPackageKey, readPersistedHouses } from '../../lib/pricing';

type Item = { item_key: string; unit_cents: number; status: string };

type Props = {
  houses: House[] | null;
  selection: string[];
  items: Item[];
  establishmentName: string | null;
};

function moduleText(keys: string[]): string {
  return keys.map((key) => MODULE_LABEL[key] || key).join(', ');
}

export function PortalHouses({ houses, selection, items, establishmentName }: Props) {
  const persisted = houses?.length ? houses : (typeof window !== 'undefined' ? readPersistedHouses() : null);
  const fallbackKeys = items.length ? items.map((item) => item.item_key) : selection;

  if (persisted?.length) {
    return (
      <section className="rounded-3xl bg-white p-6 md:col-span-2">
        <h2 className="text-xl font-semibold">Casas e planos</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {persisted.map((house) => (
            <article key={house.reference} className="rounded-2xl border border-slate-100 p-4">
              <p className="font-semibold">{house.reference || 'Estabelecimento'}</p>
              <p className="mt-1 text-sm text-slate-600">
                {house.packageKey && isPackageKey(house.packageKey)
                  ? `Pacote ${PACKAGE_COPY[house.packageKey].name}`
                  : `Avulso: ${moduleText(house.modules) || 'nenhum módulo'}`}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">{FRANCHISE_COPY} Consumo e franquias detalhados ainda não foram publicados pela API.</p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl bg-white p-6">
      <h2 className="text-xl font-semibold">Casas e módulos</h2>
      <p className="mt-2">{establishmentName || 'Casa ainda não provisionada.'}</p>
      <p className="mt-2 text-slate-600">{moduleText(fallbackKeys) || 'Nenhum módulo selecionado.'}</p>
      {items.length ? (
        <ul className="mt-2 text-sm text-slate-600">
          {items.map((item) => (
            <li key={item.item_key}>{MODULE_LABEL[item.item_key] || item.item_key}: {formatCents(item.unit_cents)} · {item.status}</li>
          ))}
        </ul>
      ) : null}
      <p className="mt-3 text-xs text-slate-500">{FRANCHISE_COPY} Consumo e franquias detalhados ainda não foram publicados pela API.</p>
    </section>
  );
}
