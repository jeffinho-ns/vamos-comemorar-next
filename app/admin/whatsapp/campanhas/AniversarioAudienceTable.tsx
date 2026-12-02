"use client";

type PreviewContact = {
  id: number;
  wa_id: string;
  contact_name: string | null;
  birth_date: string | null;
  marketing_opt_in: boolean;
};

type Props = {
  contacts: PreviewContact[];
  totalCount: number;
};

export function AniversarioAudienceTable({ contacts, totalCount }: Props) {
  if (!contacts.length) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-2 font-medium">Nome</th>
            <th className="px-3 py-2 font-medium">WhatsApp</th>
            <th className="px-3 py-2 font-medium">Nascimento</th>
            <th className="px-3 py-2 font-medium">Opt-in</th>
          </tr>
        </thead>
        <tbody>
          {contacts.map((c) => (
            <tr key={c.id} className="border-t border-slate-100">
              <td className="px-3 py-2 text-slate-900">{c.contact_name || "—"}</td>
              <td className="px-3 py-2 tabular-nums text-slate-700">{c.wa_id}</td>
              <td className="px-3 py-2 text-slate-700">{c.birth_date || "—"}</td>
              <td className="px-3 py-2 text-slate-800">
                {c.marketing_opt_in ? "Sim" : "Não"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {totalCount > contacts.length ? (
        <p className="border-t border-slate-100 px-3 py-2 text-[11px] text-slate-500">
          Mostrando {contacts.length} de {totalCount}.
        </p>
      ) : null}
    </div>
  );
}
