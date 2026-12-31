"use client";

import { FormEvent, useEffect, useState } from "react";
import { formatBrlFromCents } from "@/app/utils/superadminApi";
import { MODULE_LABEL, PACKAGE_COPY, isPackageKey } from "@/app/comercial/lib/pricing";
import { commercialAdminFetch, commercialAdminMessage } from "./commercialAdminApi";
import { CommercialOffer, ContractRow, parseMoneyToCents } from "./commercialAdminTypes";

type Props = {
  contracts: ContractRow[];
  offers: CommercialOffer[];
  unavailable: string | null;
  onReload: () => Promise<void>;
};

function offerLabel(key: string): string {
  if (isPackageKey(key)) return PACKAGE_COPY[key].name;
  return MODULE_LABEL[key] || key;
}

export function CommercialContractsPanel({ contracts, offers, unavailable, onReload }: Props) {
  const [organizationId, setOrganizationId] = useState("");
  const [establishmentId, setEstablishmentId] = useState("");
  const [offerKey, setOfferKey] = useState(offers[0]?.offerKey || "");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!offerKey && offers[0]) setOfferKey(offers[0].offerKey);
  }, [offerKey, offers]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const orgId = Number(organizationId);
      if (!Number.isInteger(orgId) || orgId <= 0) throw new Error("Informe o identificador da organização.");
      if (!offerKey) throw new Error("Escolha a oferta do contrato.");
      if (!reason.trim()) throw new Error("Informe o motivo do contrato.");
      const body: {
        organizationId: number;
        establishmentId?: number;
        offerKey: string;
        amountCents: number;
        reason: string;
      } = {
        organizationId: orgId,
        offerKey,
        amountCents: parseMoneyToCents(amount),
        reason: reason.trim(),
      };
      if (establishmentId.trim()) {
        const houseId = Number(establishmentId);
        if (!Number.isInteger(houseId) || houseId <= 0) throw new Error("Identificador da casa inválido.");
        body.establishmentId = houseId;
      }
      await commercialAdminFetch("/commercial/contracts", {
        method: "POST",
        body: JSON.stringify(body),
      });
      setNotice("Contrato personalizado registrado. Valores já negociados não foram alterados nesta tela.");
      setReason("");
      await onReload();
    } catch (err) {
      setError(commercialAdminMessage(err, "Registro de contrato"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div>
        <h3 className="text-lg font-semibold">Contratos personalizados</h3>
        <p className="text-sm text-slate-400">
          O valor negociado fica no contrato. Esta lista só exibe o que a API devolveu e não reescreve mensalidades já contratadas.
        </p>
      </div>
      {unavailable ? <p className="text-sm text-slate-500">{unavailable}</p> : null}
      {!unavailable ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-slate-400">
              <tr>
                <th className="py-2">Organização</th>
                <th className="py-2">Casa</th>
                <th className="py-2">Oferta</th>
                <th className="py-2">Valor contratado</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract, index) => (
                <tr key={contract.id || `${contract.organizationId}-${index}`} className="border-t border-slate-800">
                  <td className="py-2">{contract.organizationId ?? "—"}</td>
                  <td className="py-2">{contract.establishmentId ?? "organização"}</td>
                  <td className="py-2">{offerLabel(contract.offerKey) || "—"}</td>
                  <td className="py-2">
                    {contract.amountCents == null ? "ainda não definido" : formatBrlFromCents(contract.amountCents)}
                  </td>
                  <td className="py-2 text-slate-400">{contract.status || "—"}</td>
                </tr>
              ))}
              {contracts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-4 text-slate-500">Nenhum contrato personalizado publicado.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}
      {!unavailable ? (
        <form className="grid gap-3 md:grid-cols-2" onSubmit={submit}>
          <label className="text-sm">
            <span className="mb-1 block text-slate-400">Organização</span>
            <input
              value={organizationId}
              onChange={(event) => setOrganizationId(event.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-400">Casa (opcional)</span>
            <input
              value={establishmentId}
              onChange={(event) => setEstablishmentId(event.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-400">Oferta</span>
            <select
              value={offerKey}
              onChange={(event) => setOfferKey(event.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            >
              {offers.map((offer) => (
                <option key={offer.offerKey} value={offer.offerKey}>{offerLabel(offer.offerKey)}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-400">Valor negociado (R$)</span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />
          </label>
          <label className="md:col-span-2 text-sm">
            <span className="mb-1 block text-slate-400">Motivo</span>
            <input
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50"
          >
            Registrar contrato
          </button>
        </form>
      ) : null}
      {error ? <p className="text-sm text-red-400" role="alert">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-300" role="status">{notice}</p> : null}
    </section>
  );
}
