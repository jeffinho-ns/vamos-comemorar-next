"use client";

import { batchStatusClass } from "./campaignFilters";
import type { CrmCampaignBatchRow, CrmCampaignSendLogRow } from "./types";

type Props = {
  campaigns: { id: number; name: string }[];
  batchCampaignId: number | "";
  onBatchCampaignId: (value: number | "") => void;
  batchChunkSize: number;
  onBatchChunkSize: (value: number) => void;
  batchDelayMs: number;
  onBatchDelayMs: (value: number) => void;
  creatingBatch: boolean;
  loadingBatches: boolean;
  campaignBatches: CrmCampaignBatchRow[];
  processingBatchId: number | null;
  cancellingBatchId: number | null;
  batchLogsForId: number | null;
  batchLogs: CrmCampaignSendLogRow[];
  loadingBatchLogs: boolean;
  onCreateBatch: () => void;
  onRefreshBatches: () => void;
  onProcessBatch: (batchId: number) => void;
  onCancelBatch: (batchId: number) => void;
  onLoadLogs: (batchId: number) => void;
  formatDateTime: (value: string | null | undefined) => string;
};

export function CampanhaBatchSection({
  campaigns,
  batchCampaignId,
  onBatchCampaignId,
  batchChunkSize,
  onBatchChunkSize,
  batchDelayMs,
  onBatchDelayMs,
  creatingBatch,
  loadingBatches,
  campaignBatches,
  processingBatchId,
  cancellingBatchId,
  batchLogsForId,
  batchLogs,
  loadingBatchLogs,
  onCreateBatch,
  onRefreshBatches,
  onProcessBatch,
  onCancelBatch,
  onLoadLogs,
  formatDateTime,
}: Props) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">Disparo em lote</h3>
        <p className="mt-1 text-xs text-slate-600">
          Crie uma fila e processe em chunks com pausa entre envios.
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-700">Campanha</label>
          <select
            value={batchCampaignId === "" ? "" : String(batchCampaignId)}
            onChange={(e) => {
              const v = e.target.value;
              onBatchCampaignId(v ? Number(v) : "");
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Selecione…</option>
            {campaigns.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Chunk</label>
          <input
            type="number"
            min={1}
            max={100}
            value={batchChunkSize}
            onChange={(e) => onBatchChunkSize(Number(e.target.value) || 25)}
            className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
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
            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>
        <button
          type="button"
          onClick={onCreateBatch}
          disabled={batchCampaignId === "" || creatingBatch}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {creatingBatch ? "Criando…" : "Criar fila"}
        </button>
        <button
          type="button"
          onClick={onRefreshBatches}
          disabled={batchCampaignId === "" || loadingBatches}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
        >
          {loadingBatches ? "Atualizando…" : "Atualizar"}
        </button>
      </div>

      {batchCampaignId !== "" ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Planejado</th>
                <th className="px-3 py-2">Proc.</th>
                <th className="px-3 py-2">Ok</th>
                <th className="px-3 py-2">Falhas</th>
                <th className="px-3 py-2">Skip</th>
                <th className="px-3 py-2">Chunk</th>
                <th className="px-3 py-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {campaignBatches.length === 0 && !loadingBatches ? (
                <tr>
                  <td colSpan={9} className="px-3 py-4 text-slate-500">
                    Nenhuma fila para esta campanha.
                  </td>
                </tr>
              ) : null}
              {campaignBatches.map((b) => (
                <tr key={b.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-mono text-xs text-slate-800">{b.id}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${batchStatusClass(
                        b.status,
                      )}`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 tabular-nums text-slate-800">{b.total_planned}</td>
                  <td className="px-3 py-2 tabular-nums text-slate-800">{b.processed_count}</td>
                  <td className="px-3 py-2 tabular-nums text-slate-800">{b.sent_ok}</td>
                  <td className="px-3 py-2 tabular-nums text-slate-800">{b.sent_fail}</td>
                  <td className="px-3 py-2 tabular-nums text-slate-800">{b.skipped_count}</td>
                  <td className="px-3 py-2 text-xs text-slate-700">
                    {b.chunk_size}/{b.delay_ms}ms
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => onProcessBatch(b.id)}
                        disabled={
                          processingBatchId === b.id ||
                          b.status === "completed" ||
                          b.status === "cancelled" ||
                          b.status === "failed"
                        }
                        className="rounded bg-indigo-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-40"
                      >
                        {processingBatchId === b.id ? "…" : "Chunk"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelBatch(b.id)}
                        disabled={
                          cancellingBatchId === b.id ||
                          b.status === "completed" ||
                          b.status === "cancelled" ||
                          b.status === "failed"
                        }
                        className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-800 disabled:opacity-40"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadLogs(b.id)}
                        disabled={loadingBatchLogs}
                        className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-800"
                      >
                        Logs
                      </button>
                    </div>
                    {b.error_message ? (
                      <p className="mt-1 max-w-[220px] text-[10px] text-red-700">
                        {b.error_message}
                      </p>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {batchLogsForId !== null ? (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="mb-2 text-xs font-semibold text-slate-800">
            Logs do lote #{batchLogsForId}
            {loadingBatchLogs ? " · carregando…" : ""}
          </p>
          <div className="max-h-56 overflow-y-auto">
            <table className="min-w-full text-xs">
              <thead className="border-b border-slate-100 text-slate-500">
                <tr>
                  <th className="py-1 pr-2 text-left">Quando</th>
                  <th className="py-1 pr-2 text-left">WhatsApp</th>
                  <th className="py-1 pr-2 text-left">Status</th>
                  <th className="py-1 text-left">Detalhe</th>
                </tr>
              </thead>
              <tbody>
                {batchLogs.length === 0 && !loadingBatchLogs ? (
                  <tr>
                    <td colSpan={4} className="py-2 text-slate-500">
                      Nenhum registro ainda.
                    </td>
                  </tr>
                ) : null}
                {batchLogs.map((log) => (
                  <tr key={log.id} className="border-t border-slate-50">
                    <td className="whitespace-nowrap py-1 pr-2 text-slate-700">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="py-1 pr-2 font-mono text-slate-800">{log.wa_id}</td>
                    <td className="py-1 pr-2 text-slate-800">{log.status}</td>
                    <td className="py-1 text-slate-600">{log.error_message || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
