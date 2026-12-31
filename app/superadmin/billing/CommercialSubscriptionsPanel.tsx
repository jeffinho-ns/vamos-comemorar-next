"use client";

import { formatBrlFromCents } from "@/app/utils/superadminApi";
import { MODULE_LABEL, PACKAGE_COPY, isPackageKey } from "@/app/comercial/lib/pricing";
import { SubscriptionRow } from "./commercialAdminTypes";

type Props = {
  rows: SubscriptionRow[];
  unavailable: string | null;
};

function offerLabel(key: string): string {
  if (!key) return "—";
  if (isPackageKey(key)) return PACKAGE_COPY[key].name;
  return MODULE_LABEL[key] || key;
}

export function CommercialSubscriptionsPanel({ rows, unavailable }: Props) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div>
        <h3 className="text-lg font-semibold">Assinaturas e casas</h3>
        <p className="text-sm text-slate-400">
          Visão das assinaturas comerciais por casa quando a API devolver esses dados.
        </p>
      </div>
      {unavailable ? <p className="text-sm text-slate-500">{unavailable}</p> : null}
      {!unavailable && rows.length === 0 ? (
        <p className="text-sm text-slate-500">Nenhuma assinatura comercial publicada.</p>
      ) : null}
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-slate-400">
              <tr>
                <th className="py-2">Casa</th>
                <th className="py-2">Organização</th>
                <th className="py-2">Oferta</th>
                <th className="py-2">Mensalidade contratada</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-800">
                  <td className="py-2">{row.houseName || row.establishmentId || "—"}</td>
                  <td className="py-2">{row.organizationId ?? "—"}</td>
                  <td className="py-2">{offerLabel(row.offerKey)}</td>
                  <td className="py-2">
                    {row.amountCents == null ? "ainda não definido" : formatBrlFromCents(row.amountCents)}
                  </td>
                  <td className="py-2 text-slate-400">{row.status || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
