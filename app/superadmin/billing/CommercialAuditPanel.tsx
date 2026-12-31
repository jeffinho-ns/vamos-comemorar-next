"use client";

import { AuditRow } from "./commercialAdminTypes";

type Props = {
  rows: AuditRow[];
  unavailable: string | null;
};

export function CommercialAuditPanel({ rows, unavailable }: Props) {
  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <div>
        <h3 className="text-lg font-semibold">Auditoria comercial</h3>
        <p className="text-sm text-slate-400">
          Histórico de alteração de preço, contrato e franquia. Sem reescrita de valores já negociados.
        </p>
      </div>
      {unavailable ? <p className="text-sm text-slate-500">{unavailable}</p> : null}
      {!unavailable && rows.length === 0 ? (
        <p className="text-sm text-slate-500">Nenhum evento comercial publicado.</p>
      ) : null}
      <ul className="space-y-2 text-sm">
        {rows.map((row) => (
          <li key={row.id} className="rounded-lg border border-slate-800 p-3">
            <p className="font-medium">{row.action}</p>
            <p className="text-slate-400">
              {row.createdAt ? new Date(row.createdAt).toLocaleString("pt-BR") : "data indisponível"}
              {row.actor ? ` · ${row.actor}` : ""}
            </p>
            {row.reason ? <p className="mt-1 text-slate-300">Motivo: {row.reason}</p> : null}
            {row.detail ? <p className="mt-1 text-slate-500">{row.detail}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
