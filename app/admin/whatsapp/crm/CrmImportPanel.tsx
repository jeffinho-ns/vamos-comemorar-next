"use client";

type EstablishmentOption = { id: number; name: string };

type Props = {
  establishmentOptions: EstablishmentOption[];
  importEstablishmentId: number | "";
  onImportEstablishmentId: (value: number | "") => void;
  importCsvText: string;
  onImportCsvText: (value: string) => void;
  importDefaultOptIn: boolean;
  onImportDefaultOptIn: (value: boolean) => void;
  importSourceTag: string;
  onImportSourceTag: (value: string) => void;
  importingContacts: boolean;
  backfillOptInLoading: boolean;
  onDownloadImportTemplate: () => void;
  onImportFileChange: (file: File | null) => void;
  onImportContacts: () => void;
  onBackfillOptIn: () => void;
};

export function CrmImportPanel({
  establishmentOptions,
  importEstablishmentId,
  onImportEstablishmentId,
  importCsvText,
  onImportCsvText,
  importDefaultOptIn,
  onImportDefaultOptIn,
  importSourceTag,
  onImportSourceTag,
  importingContacts,
  backfillOptInLoading,
  onDownloadImportTemplate,
  onImportFileChange,
  onImportContacts,
  onBackfillOptIn,
}: Props) {
  return (
    <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-xs text-slate-600">
        Coluna obrigatória: <code className="rounded bg-white px-1">telefone</code> (DDI 55).
        Opcionais: nome, email, marketing_opt_in, tags.
      </p>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
        <select
          value={importEstablishmentId === "" ? "" : String(importEstablishmentId)}
          onChange={(e) => {
            if (!e.target.value) {
              onImportEstablishmentId("");
              return;
            }
            const parsed = Number(e.target.value);
            onImportEstablishmentId(Number.isFinite(parsed) ? parsed : "");
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        >
          <option value="">Casa da base (obrigatório)</option>
          {establishmentOptions.map((opt) => (
            <option key={opt.id} value={String(opt.id)}>
              {opt.name}
            </option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800">
          <input
            type="checkbox"
            checked={importDefaultOptIn}
            onChange={(e) => onImportDefaultOptIn(e.target.checked)}
          />
          Opt-in na importação
        </label>
        <input
          type="text"
          value={importSourceTag}
          onChange={(e) => onImportSourceTag(e.target.value)}
          placeholder="Tag da fonte"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        />
      </div>
      <textarea
        value={importCsvText}
        onChange={(e) => onImportCsvText(e.target.value)}
        placeholder={`telefone,nome,email,marketing_opt_in,tags\n5511999999999,Maria Silva,maria@email.com,true,vip`}
        rows={4}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onDownloadImportTemplate}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 hover:bg-slate-50"
        >
          Modelo CSV
        </button>
        <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 hover:bg-slate-50">
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => onImportFileChange(e.target.files?.[0] ?? null)}
          />
          Carregar arquivo
        </label>
        <button
          type="button"
          onClick={onImportContacts}
          disabled={importingContacts}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {importingContacts ? "Importando…" : "Importar"}
        </button>
        <button
          type="button"
          onClick={onBackfillOptIn}
          disabled={backfillOptInLoading}
          className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 disabled:opacity-50"
        >
          {backfillOptInLoading ? "Processando…" : "Opt-in quem já conversou"}
        </button>
      </div>
    </div>
  );
}
