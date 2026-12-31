"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatBrlFromCents } from "@/app/utils/superadminApi";
import { MODULE_LABEL, PACKAGE_COPY, isPackageKey } from "@/app/comercial/lib/pricing";
import { commercialAdminFetch, commercialAdminMessage } from "./commercialAdminApi";
import {
  CommercialOffer,
  centsToInput,
  latestOffers,
  parseMoneyToCents,
  previousOffer,
} from "./commercialAdminTypes";

type Props = {
  offers: CommercialOffer[];
  source: string;
  canWrite: boolean;
  onReload: () => Promise<void>;
};

function offerLabel(key: string): string {
  if (isPackageKey(key)) return `Pacote ${PACKAGE_COPY[key].name}`;
  return MODULE_LABEL[key] || key;
}

export function CommercialOffersPanel({ offers, source, canWrite, onReload }: Props) {
  const current = useMemo(() => latestOffers(offers), [offers]);
  const [offerKey, setOfferKey] = useState(current[0]?.offerKey || "");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [moduleKeys, setModuleKeys] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = current.find((offer) => offer.offerKey === offerKey) || current[0];
  const previous = selected ? previousOffer(offers, selected.offerKey, selected.version) : null;

  useEffect(() => {
    if (!selected) return;
    setOfferKey(selected.offerKey);
    setAmount(centsToInput(selected.amountCents));
    setModuleKeys([...selected.moduleKeys]);
  }, [selected?.offerKey, selected?.version]);

  function chooseOffer(nextKey: string) {
    const offer = current.find((item) => item.offerKey === nextKey);
    setOfferKey(nextKey);
    setAmount(offer ? centsToInput(offer.amountCents) : "");
    setModuleKeys(offer ? [...offer.moduleKeys] : []);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!canWrite) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const key = offerKey || selected?.offerKey;
      if (!key) throw new Error("Escolha a oferta.");
      if (!reason.trim()) throw new Error("Informe o motivo da nova versão.");
      const amountCents = parseMoneyToCents(amount);
      const body: { offerKey: string; amountCents: number; reason: string; moduleKeys?: string[] } = {
        offerKey: key,
        amountCents,
        reason: reason.trim(),
      };
      if (isPackageKey(key) && moduleKeys.length) body.moduleKeys = [...moduleKeys];
      const created = await commercialAdminFetch<unknown>("/commercial/offers", {
        method: "POST",
        body: JSON.stringify(body),
      });
      const createdVersion = created && typeof created === "object" && "version" in created
        ? Number((created as { version?: unknown }).version)
        : NaN;
      setNotice(
        Number.isFinite(createdVersion)
          ? `Nova versão ${createdVersion} publicada. Contratos existentes não mudam.`
          : "Nova versão publicada. Contratos existentes não mudam.",
      );
      setReason("");
      await onReload();
    } catch (err) {
      setError(commercialAdminMessage(err, "Alteração de preço"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div>
        <h3 className="text-lg font-semibold">Preços versionados</h3>
        <p className="text-sm text-slate-400">
          Cada alteração cria uma versão nova, sem efeito retroativo. Contratos já negociados permanecem com o valor contratado.
        </p>
        <p className="mt-1 text-xs text-slate-500">Fonte: {source}.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-slate-400">
            <tr>
              <th className="py-2">Oferta</th>
              <th className="py-2">Versão</th>
              <th className="py-2">Mensalidade</th>
              <th className="py-2">Módulos</th>
            </tr>
          </thead>
          <tbody>
            {current.map((offer) => (
              <tr key={`${offer.offerKey}-${offer.version}`} className="border-t border-slate-800">
                <td className="py-2">{offerLabel(offer.offerKey)}</td>
                <td className="py-2">{offer.version}</td>
                <td className="py-2">{formatBrlFromCents(offer.amountCents)}</td>
                <td className="py-2 text-slate-400">{offer.moduleKeys.map((key) => MODULE_LABEL[key] || key).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected ? (
        <p className="text-sm text-slate-400">
          Versão anterior de {offerLabel(selected.offerKey)}:{" "}
          {previous
            ? `v${previous.version} · ${formatBrlFromCents(previous.amountCents)}`
            : "ainda não há versão anterior nesta listagem."}
        </p>
      ) : null}
      {canWrite ? (
        <form className="grid gap-3 md:grid-cols-2" onSubmit={submit}>
          <label className="text-sm">
            <span className="mb-1 block text-slate-400">Oferta</span>
            <select
              value={selected?.offerKey || ""}
              onChange={(event) => chooseOffer(event.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            >
              {current.map((offer) => (
                <option key={offer.offerKey} value={offer.offerKey}>{offerLabel(offer.offerKey)}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-400">Novo valor (R$)</span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder={selected ? centsToInput(selected.amountCents) : "0,00"}
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />
          </label>
          {selected && isPackageKey(selected.offerKey) ? (
            <fieldset className="md:col-span-2 text-sm">
              <legend className="mb-2 text-slate-400">Módulos desta versão do pacote</legend>
              <div className="flex flex-wrap gap-3">
                {Object.keys(MODULE_LABEL).map((key) => (
                  <label key={key} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={moduleKeys.includes(key)}
                      onChange={() => setModuleKeys((keys) => (
                        keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key]
                      ))}
                    />
                    {MODULE_LABEL[key]}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          <label className="md:col-span-2 text-sm">
            <span className="mb-1 block text-slate-400">Motivo</span>
            <input
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />
          </label>
          <p className="md:col-span-2 text-xs text-amber-200">
            A nova versão vale para contratações futuras. Assinaturas e contratos vigentes não são reescritos.
          </p>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50"
          >
            Publicar nova versão
          </button>
        </form>
      ) : (
        <p className="text-sm text-slate-500">
          A listagem pública está visível, mas a alteração autenticada de preço ainda depende do endpoint superadmin.
        </p>
      )}
      {error ? <p className="text-sm text-red-400" role="alert">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-300" role="status">{notice}</p> : null}
    </section>
  );
}
