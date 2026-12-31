'use client';

import { FormEvent, useEffect, useState } from 'react';
import { commercialFetch } from '../../lib/api';
import { commercialErrorMessage } from '../../lib/errors';
import {
  House,
  MODULE_LABEL,
  Offer,
  flattenModuleKeys,
  housesToPayload,
  isPackageKey,
  loadOffers,
  readPersistedHouses,
} from '../../lib/pricing';
import { PortalHousePlanEditor } from './PortalHousePlanEditor';

type Props = {
  currentKeys: string[];
  houses: House[] | null;
  pending: boolean;
  onDone: (message: string) => Promise<void>;
};

function knownModuleKeys(keys: string[]): string[] {
  return [...new Set(keys.filter((key) => Boolean(MODULE_LABEL[key])))];
}

function resolveHouses(houses: House[] | null): House[] | null {
  if (houses?.length) return houses;
  if (typeof window === 'undefined') return houses;
  return readPersistedHouses();
}

function initialPlans(houses: House[] | null, currentKeys: string[]): House[] {
  if (houses?.length) {
    return houses.map((house) => ({
      reference: house.reference,
      packageKey: house.packageKey,
      modules: [...house.modules],
    }));
  }
  const packageKey = currentKeys.find((key) => isPackageKey(key)) || '';
  return [{
    reference: 'Casa',
    packageKey,
    modules: packageKey ? [] : knownModuleKeys(currentKeys),
  }];
}

function plansAreValid(plans: House[]): boolean {
  return plans.length > 0 && plans.every((house) => (
    Boolean(house.packageKey) || house.modules.length > 0
  ));
}

export function PortalChanges({ currentKeys, houses, pending, onDone }: Props) {
  const [resolvedHouses, setResolvedHouses] = useState<House[] | null>(houses);
  const hasHouses = Boolean(resolvedHouses?.length);
  const [plans, setPlans] = useState<House[]>(() => initialPlans(houses, currentKeys));
  const [offers, setOffers] = useState<Offer[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const housesStamp = JSON.stringify(houses);
  const keysStamp = currentKeys.join(',');

  useEffect(() => {
    const restoredHouses = housesStamp ? JSON.parse(housesStamp) as House[] | null : null;
    const nextHouses = resolveHouses(restoredHouses);
    const restoredKeys = keysStamp ? keysStamp.split(',').filter(Boolean) : [];
    setResolvedHouses(nextHouses);
    setPlans(initialPlans(nextHouses, restoredKeys));
  }, [housesStamp, keysStamp]);

  useEffect(() => {
    loadOffers()
      .then((payload) => setOffers(payload.offers || []))
      .catch(() => setOffers([]));
  }, []);

  function updatePlan(index: number, patch: Partial<House>) {
    setPlans((current) => current.map((house, houseIndex) => (
      houseIndex === index ? { ...house, ...patch } : house
    )));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const flattened = flattenModuleKeys(plans, offers);
      const keys = flattened.length ? flattened : knownModuleKeys(currentKeys);
      const body = hasHouses
        ? { keys, establishments: housesToPayload(plans) }
        : { keys };
      await commercialFetch('/api/commercial/billing/changes', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      await onDone('Pedido de alteração registrado para o próximo ciclo. O histórico financeiro permanece disponível.');
    } catch (err) {
      setError(commercialErrorMessage(err, 'Alteração de plano indisponível neste ambiente.'));
    } finally {
      setBusy(false);
    }
  }

  async function cancelPending() {
    setBusy(true);
    setError('');
    try {
      await commercialFetch('/api/commercial/billing/changes/cancel', { method: 'POST', body: JSON.stringify({}) });
      await onDone('Alteração pendente cancelada. A assinatura atual foi preservada. O histórico permanece.');
    } catch (err) {
      setError(commercialErrorMessage(err, 'Não foi possível cancelar a alteração pendente.'));
    } finally {
      setBusy(false);
    }
  }

  async function cancelSubscription() {
    setBusy(true);
    setError('');
    try {
      await commercialFetch('/api/commercial/billing/cancel', { method: 'POST', body: JSON.stringify({}) });
      await onDone('Assinatura cancelada. Faturas e pagamentos anteriores permanecem disponíveis.');
    } catch (err) {
      setError(commercialErrorMessage(err, 'Cancelamento indisponível neste ambiente.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl bg-white p-6 md:col-span-2">
      <h2 className="text-xl font-semibold">Upgrade, downgrade e cancelamento</h2>
      <p className="mt-2 text-sm text-slate-600">
        As mudanças valem no próximo ciclo. Trocar de pacote, alterar módulos de uma casa ou cancelar não apaga faturas nem pagamentos anteriores.
      </p>
      {hasHouses ? (
        <p className="mt-2 text-sm text-slate-600">Cada estabelecimento pode ter o próprio pacote ou os próprios módulos.</p>
      ) : (
        <p className="mt-2 text-sm text-slate-600">Escolha um pacote pronto ou os módulos avulsos desta assinatura.</p>
      )}
      {error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}
      <form className="mt-4 space-y-4" onSubmit={submit}>
        {plans.map((house, index) => (
          <PortalHousePlanEditor
            key={`${house.reference}-${index}`}
            house={house}
            index={index}
            housesCount={plans.length}
            offers={offers}
            busy={busy}
            onUpdate={(patch) => updatePlan(index, patch)}
          />
        ))}
        <button
          type="submit"
          disabled={busy || !plansAreValid(plans)}
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Pedir alteração para o próximo ciclo
        </button>
      </form>
      {pending ? (
        <button type="button" disabled={busy} onClick={() => { void cancelPending(); }} className="mt-3 text-sm font-semibold text-orange-700 underline">
          Cancelar alteração pendente
        </button>
      ) : null}
      <button type="button" disabled={busy} onClick={() => { void cancelSubscription(); }} className="mt-4 block text-sm font-semibold text-red-700 underline">
        Cancelar assinatura
      </button>
    </section>
  );
}
