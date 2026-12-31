"use client";

import { FormEvent, useState } from "react";
import { formatBrlFromCents } from "@/app/utils/superadminApi";
import { MODULE_LABEL } from "@/app/comercial/lib/pricing";
import { commercialAdminFetch, commercialAdminMessage } from "./commercialAdminApi";
import { UsagePolicyRow, definedOrPending, parseOptionalInt } from "./commercialAdminTypes";

type Draft = {
  includedQuantity: string;
  overageAmount: string;
  alertThreshold: string;
  hardLimit: string;
};

type Props = {
  policies: UsagePolicyRow[];
  unavailable: string | null;
  onReload: () => Promise<void>;
};

function toDraft(policy: UsagePolicyRow): Draft {
  return {
    includedQuantity: policy.includedQuantity == null ? "" : String(policy.includedQuantity),
    overageAmount: policy.overageAmountCents == null ? "" : (policy.overageAmountCents / 100).toFixed(2).replace(".", ","),
    alertThreshold: policy.alertThreshold == null ? "" : String(policy.alertThreshold),
    hardLimit: policy.hardLimit == null ? "" : String(policy.hardLimit),
  };
}

function parseOverageCents(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let normalized = trimmed;
  if (normalized.includes(".") && normalized.includes(",")) {
    const lastDot = normalized.lastIndexOf(".");
    const lastComma = normalized.lastIndexOf(",");
    if (lastComma > lastDot) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = normalized.replace(/,/g, "");
    }
  } else {
    normalized = normalized.replace(",", ".");
  }
  const parsed = Math.round(parseFloat(normalized) * 100);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error("Informe o valor de excedente em reais, ou deixe em branco.");
  }
  return parsed;
}

export function CommercialUsagePoliciesPanel({ policies, unavailable, onReload }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function startEdit(policy: UsagePolicyRow) {
    if (policy.id == null) return; // sem ID real não é possível salvar
    setEditingId(policy.id);
    setDraft(toDraft(policy));
    setError("");
    setNotice("");
  }

  async function save(event: FormEvent, policy: UsagePolicyRow) {
    event.preventDefault();
    if (!draft || policy.id == null) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await commercialAdminFetch(`/commercial/usage-policies/${policy.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          includedQuantity: parseOptionalInt(draft.includedQuantity),
          overageAmountCents: parseOverageCents(draft.overageAmount),
          alertThreshold: parseOptionalInt(draft.alertThreshold),
          hardLimit: parseOptionalInt(draft.hardLimit),
        }),
      });
      setNotice("Franquia atualizada. A cobrança de excedente permanece desligada.");
      setEditingId(null);
      setDraft(null);
      await onReload();
    } catch (err) {
      setError(commercialAdminMessage(err, "Atualização de franquia"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div>
        <h3 className="text-lg font-semibold">Franquias e excedentes</h3>
        <p className="text-sm text-slate-400">
          Campo vazio significa ainda não definido. A contratação comercial não é ilimitada e esta tela não liga cobrança de excedente.
        </p>
      </div>
      {unavailable ? <p className="text-sm text-slate-500">{unavailable}</p> : null}
      {!unavailable && policies.length === 0 ? (
        <p className="text-sm text-slate-500">Nenhuma política de franquia foi publicada.</p>
      ) : null}
      <div className="space-y-3">
        {policies.map((policy) => (
          <article key={policy.id} className="rounded-lg border border-slate-800 p-3 text-sm">
            <p className="font-medium">
              {MODULE_LABEL[policy.moduleKey] || policy.moduleKey}
              {policy.establishmentId ? ` · casa ${policy.establishmentId}` : ""}
              {policy.organizationId ? ` · org ${policy.organizationId}` : ""}
            </p>
            <p className="mt-1 text-slate-400">
              Franquia: {definedOrPending(policy.includedQuantity)}
              {policy.period ? ` / ${policy.period}` : ""}
              {" · "}Excedente: {policy.overageAmountCents == null ? "ainda não definido" : formatBrlFromCents(policy.overageAmountCents)}
              {" · "}Alerta: {definedOrPending(policy.alertThreshold)}
              {" · "}Teto: {definedOrPending(policy.hardLimit)}
            </p>
            {policy.unlimited ? (
              <p className="mt-1 text-amber-300">A API marcou ilimitado, mas a contratação comercial não é ilimitada.</p>
            ) : null}
            {policy.overageBillingEnabled ? (
              <p className="mt-1 text-amber-300">A API indicou cobrança de excedente. Esta tela não liga essa cobrança.</p>
            ) : (
              <p className="mt-1 text-slate-500">Cobrança de excedente desligada.</p>
            )}
            {policy.id != null && editingId === policy.id && draft ? (
              <form className="mt-3 grid gap-2 md:grid-cols-4" onSubmit={(event) => { void save(event, policy); }}>
                <label>
                  <span className="mb-1 block text-slate-400">Franquia</span>
                  <input
                    value={draft.includedQuantity}
                    onChange={(event) => setDraft({ ...draft, includedQuantity: event.target.value })}
                    placeholder="ainda não definido"
                    className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
                  />
                </label>
                <label>
                  <span className="mb-1 block text-slate-400">Excedente (R$)</span>
                  <input
                    value={draft.overageAmount}
                    onChange={(event) => setDraft({ ...draft, overageAmount: event.target.value })}
                    placeholder="ainda não definido"
                    className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
                  />
                </label>
                <label>
                  <span className="mb-1 block text-slate-400">Alerta</span>
                  <input
                    value={draft.alertThreshold}
                    onChange={(event) => setDraft({ ...draft, alertThreshold: event.target.value })}
                    placeholder="ainda não definido"
                    className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
                  />
                </label>
                <label>
                  <span className="mb-1 block text-slate-400">Teto</span>
                  <input
                    value={draft.hardLimit}
                    onChange={(event) => setDraft({ ...draft, hardLimit: event.target.value })}
                    placeholder="ainda não definido"
                    className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
                  />
                </label>
                <div className="md:col-span-4 flex gap-3">
                  <button type="submit" disabled={busy} className="rounded-lg bg-amber-500 px-3 py-2 font-semibold text-slate-950 disabled:opacity-50">
                    Salvar franquia
                  </button>
                  <button type="button" onClick={() => { setEditingId(null); setDraft(null); }} className="text-slate-400">
                    Cancelar
                  </button>
                </div>
              </form>
            ) : policy.id != null ? (
              <button type="button" onClick={() => startEdit(policy)} className="mt-2 text-amber-300 hover:underline">
                Editar valores
              </button>
            ) : (
              <p className="mt-2 text-xs text-slate-600">Edição indisponível: franquia sem ID retornado pela API.</p>
            )}
          </article>
        ))}
      </div>
      {error ? <p className="text-sm text-red-400" role="alert">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-300" role="status">{notice}</p> : null}
    </section>
  );
}
