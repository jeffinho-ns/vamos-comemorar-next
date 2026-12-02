/** Parâmetros Meta {{1}}/{{2}} não podem ter Enter (erro #132018). */
export function sanitizeMetaTemplateParam(value: string): string {
  return String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/ {5,}/g, "    ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type BatchProgress = {
  batchId: number;
  processed: number;
  total: number;
  sentOk: number;
  sentFail: number;
  status: string;
};

type AuthHeaders = Record<string, string>;

type ProcessBatchResult = {
  batch?: {
    id?: number;
    processed_count?: number;
    total_planned?: number;
    sent_ok?: number;
    sent_fail?: number;
    status?: string;
    error_message?: string | null;
  };
  last_chunk?: { done?: boolean };
  message?: string;
};

/**
 * Processa chunks do batch até completed/cancelled/failed.
 * Retorna progresso final. Respeita AbortSignal.
 */
export async function processBirthdayBatchUntilDone(options: {
  apiUrl: string;
  authHeaders: AuthHeaders;
  batchId: number;
  totalHint?: number;
  signal?: AbortSignal;
  onProgress?: (progress: BatchProgress) => void;
}): Promise<BatchProgress> {
  const { apiUrl, authHeaders, batchId, totalHint = 0, signal, onProgress } = options;
  let last: BatchProgress = {
    batchId,
    processed: 0,
    total: totalHint,
    sentOk: 0,
    sentFail: 0,
    status: "queued",
  };

  while (!signal?.aborted) {
    const res = await fetch(
      `${apiUrl}/api/admin/whatsapp/campaign-batches/${batchId}/process`,
      { method: "POST", headers: authHeaders, signal },
    );
    const data = (await res.json().catch(() => ({}))) as ProcessBatchResult;

    if (res.status === 409) {
      await sleep(1500);
      continue;
    }
    if (!res.ok) {
      throw new Error(data.message || `Erro ${res.status}`);
    }

    const batch = data.batch || {};
    last = {
      batchId,
      processed: Number(batch.processed_count || 0),
      total: Number(batch.total_planned || totalHint || 0),
      sentOk: Number(batch.sent_ok || 0),
      sentFail: Number(batch.sent_fail || 0),
      status: String(batch.status || "queued"),
    };
    onProgress?.(last);

    if (data.last_chunk?.done || last.status === "completed") {
      break;
    }
    if (last.status === "cancelled" || last.status === "failed") {
      throw new Error(batch.error_message || "Disparo interrompido");
    }
    await sleep(400);
  }

  if (signal?.aborted) {
    last = { ...last, status: "cancelled" };
  }
  return last;
}

export async function cancelBirthdayBatch(options: {
  apiUrl: string;
  authHeaders: AuthHeaders;
  batchId: number;
}): Promise<void> {
  const { apiUrl, authHeaders, batchId } = options;
  await fetch(`${apiUrl}/api/admin/whatsapp/campaign-batches/${batchId}/cancel`, {
    method: "POST",
    headers: authHeaders,
  }).catch(() => null);
}
