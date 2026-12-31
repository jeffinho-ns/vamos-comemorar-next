'use client';

import { FRANCHISE_COPY, MODULE_LABEL } from '../../lib/pricing';

export type UsagePolicy = {
  establishment_id?: number;
  module_key?: string;
  period?: string;
  included_quantity?: number | null;
  overage_amount_cents?: number | null;
  unlimited?: boolean;
};

type Props = {
  policies: UsagePolicy[] | null;
  note: string | null;
  unavailable: boolean;
};

export function PortalUsage({ policies, note, unavailable }: Props) {
  return (
    <section className="rounded-3xl bg-white p-6">
      <h2 className="text-xl font-semibold">Consumo e franquias</h2>
      <p className="mt-2 text-sm text-slate-600">{FRANCHISE_COPY}</p>
      {unavailable ? (
        <p className="mt-3 text-sm text-slate-500">Consumo e franquias: indisponível neste ambiente.</p>
      ) : null}
      {note ? <p className="mt-3 text-sm text-slate-600">{note}</p> : null}
      {policies?.length ? (
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {policies.map((policy, index) => (
            <li key={`${policy.establishment_id || 'casa'}-${policy.module_key || index}`}>
              {MODULE_LABEL[policy.module_key || ''] || policy.module_key || 'Módulo'}
              {typeof policy.included_quantity === 'number'
                ? ` · franquia publicada: ${policy.included_quantity}${policy.period ? ` / ${policy.period}` : ''}`
                : ' · quantidade da franquia ainda não publicada'}
              {policy.unlimited ? ' · a API marcou ilimitado, mas a contratação comercial não é ilimitada' : ''}
            </li>
          ))}
        </ul>
      ) : unavailable ? null : (
        <p className="mt-3 text-sm text-slate-500">Nenhuma política de franquia foi publicada para esta conta.</p>
      )}
    </section>
  );
}
