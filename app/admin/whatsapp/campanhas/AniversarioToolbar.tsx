"use client";

const MES_NOMES = [
  "",
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

type Busy = "sync" | "syncReservas" | "preview" | "dispatch" | null;

type Props = {
  month: number;
  onMonth: (value: number) => void;
  requireOptIn: boolean;
  onRequireOptIn: (value: boolean) => void;
  busy: Busy;
  onSyncZig: () => void;
  onSyncReservas: () => void;
  onPreview: () => void;
};

export function AniversarioToolbar({
  month,
  onMonth,
  requireOptIn,
  onRequireOptIn,
  busy,
  onSyncZig,
  onSyncReservas,
  onPreview,
}: Props) {
  const dispatching = busy === "dispatch";

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
      <label className="block text-xs font-medium text-slate-700">
        Mês
        <select
          value={month}
          onChange={(e) => onMonth(Number(e.target.value))}
          disabled={dispatching}
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50"
        >
          {MES_NOMES.slice(1).map((nome, idx) => (
            <option key={nome} value={idx + 1}>
              {nome}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-end gap-2 pb-2 text-xs text-slate-800">
        <input
          type="checkbox"
          checked={requireOptIn}
          onChange={(e) => onRequireOptIn(e.target.checked)}
          disabled={dispatching}
          className="rounded border-slate-300"
        />
        Prévia só com opt-in
      </label>
      <div className="flex flex-wrap items-end gap-2 md:col-span-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={onSyncZig}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:opacity-50"
          title="Depende do Apps Script getZigClientes"
        >
          {busy === "sync" ? "Sincronizando…" : "Sync Zig"}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={onSyncReservas}
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy === "syncReservas"
            ? "Sincronizando…"
            : `1. Sync reservas (${MES_NOMES[month]})`}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={onPreview}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:opacity-50"
        >
          {busy === "preview" ? "Carregando…" : "2. Prévia do mês"}
        </button>
      </div>
    </div>
  );
}

export { MES_NOMES };
