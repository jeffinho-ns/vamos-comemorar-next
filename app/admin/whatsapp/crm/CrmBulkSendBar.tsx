"use client";

type CampaignOption = { id: number; name: string };

type BulkProgress = {
  processed: number;
  total: number;
  sentOk: number;
  sentFail: number;
  status: string;
} | null;

type Props = {
  campaigns: CampaignOption[];
  selectedCampaignForSend: number | "";
  onSelectedCampaignForSend: (value: number | "") => void;
  batchChunkSize: number;
  onBatchChunkSize: (value: number) => void;
  batchDelayMs: number;
  onBatchDelayMs: (value: number) => void;
  bulkCampaignSending: boolean;
  bulkSendProgress: BulkProgress;
  cancellingBatchId: number | null;
  onBulkSend: () => void;
  onCancelBulk: () => void;
};

export function CrmBulkSendBar({
  campaigns,
  selectedCampaignForSend,
  onSelectedCampaignForSend,
  batchChunkSize,
  onBatchChunkSize,
  batchDelayMs,
  onBatchDelayMs,
  bulkCampaignSending,
  bulkSendProgress,
  cancellingBatchId,
  onBulkSend,
  onCancelBulk,
}: Props) {
  const progressPct =
    bulkSendProgress && bulkSendProgress.total > 0
      ? Math.min(100, Math.round((bulkSendProgress.processed / bulkSendProgress.total) * 100))
      : 0;

  return (
    <div className="space-y-3 border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-5">
      <p className="text-sm font-semibold text-slate-900">Envio em massa por campanha</p>
      <p className="text-xs text-slate-600">
        Usa os filtros da campanha (casa, tags, status e opt-in), não só a página atual.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-700">Campanha</label>
          <select
            value={selectedCampaignForSend === "" ? "" : String(selectedCampaignForSend)}
            onChange={(e) =>
              onSelectedCampaignForSend(e.target.value ? Number(e.target.value) : "")
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Selecione a campanha</option>
            {campaigns.map((campaign) => (
              <option key={campaign.id} value={String(campaign.id)}>
                {campaign.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Contatos / lote</label>
          <input
            type="number"
            min={1}
            max={100}
            value={batchChunkSize}
            onChange={(e) => onBatchChunkSize(Number(e.target.value) || 25)}
            disabled={bulkCampaignSending}
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Pausa (ms)</label>
          <input
            type="number"
            min={0}
            max={15000}
            value={batchDelayMs}
            onChange={(e) => onBatchDelayMs(Number(e.target.value) || 0)}
            disabled={bulkCampaignSending}
            className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50"
          />
        </div>
        <button
          type="button"
          onClick={onBulkSend}
          disabled={
            bulkCampaignSending || selectedCampaignForSend === "" || campaigns.length === 0
          }
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {bulkCampaignSending ? "Enviando…" : "Enviar em massa"}
        </button>
        {bulkCampaignSending ? (
          <button
            type="button"
            onClick={onCancelBulk}
            disabled={cancellingBatchId !== null}
            className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {cancellingBatchId !== null ? "Cancelando…" : "Cancelar"}
          </button>
        ) : null}
      </div>
      {bulkSendProgress ? (
        <div className="space-y-1.5">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-700">
            <span>
              {bulkSendProgress.processed}/{bulkSendProgress.total} · {bulkSendProgress.sentOk}{" "}
              ok · {bulkSendProgress.sentFail} falhas · {bulkSendProgress.status}
            </span>
            <span className="tabular-nums">{progressPct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-indigo-600 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
