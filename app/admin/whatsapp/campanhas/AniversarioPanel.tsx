"use client";

import { useCallback, useRef, useState } from "react";
import { AniversarioAudienceTable } from "./AniversarioAudienceTable";
import { AniversarioCampaignForm } from "./AniversarioCampaignForm";
import { AniversarioToolbar, MES_NOMES } from "./AniversarioToolbar";
import {
  cancelBirthdayBatch,
  processBirthdayBatchUntilDone,
  sanitizeMetaTemplateParam,
  type BatchProgress,
} from "./aniversarioHelpers";

type AuthHeaders = Record<string, string>;

type PreviewResponse = {
  count?: number;
  contacts?: Array<{
    id: number;
    wa_id: string;
    contact_name: string | null;
    birth_date: string | null;
    marketing_opt_in: boolean;
  }>;
  message?: string;
};

type SyncResponse = {
  imported?: number;
  updated?: number;
  skipped?: number;
  totalMapped?: number;
  message?: string;
};

type PrepareResponse = {
  yearMonth?: string;
  audience?: { count?: number };
  campaign?: { id?: number; name?: string };
  batch?: { id?: number; status?: string };
  message?: string;
};

function mesAtualSp() {
  return Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      month: "numeric",
    }).format(new Date()),
  );
}

function readApiError(payload: unknown, status: number) {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof (payload as { message?: unknown }).message === "string" &&
    (payload as { message: string }).message.trim()
  ) {
    return (payload as { message: string }).message.trim();
  }
  return `Erro ${status}`;
}

type Props = {
  apiUrl: string;
  authHeaders: AuthHeaders;
  onPrepared?: (info: { campaignId?: number; batchId?: number }) => void;
};

export function AniversarioPanel({ apiUrl, authHeaders, onPrepared }: Props) {
  const [month, setMonth] = useState(() => mesAtualSp());
  const [requireOptIn, setRequireOptIn] = useState(true);
  const [headline, setHeadline] = useState(
    "Seu aniversário está chegando e a gente tem um convite pra você: comemorar no quintal mais famoso de Pinheiros! 🌳🎂",
  );
  const [messageTemplate, setMessageTemplate] = useState(
    "Pagode ao vivo todos os dias, chopp trincando e aquele clima agitado que você já conhece. Quer saber as condições exclusivas que a gente oferece pra você e seus convidados?",
  );
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [busy, setBusy] = useState<
    "sync" | "syncReservas" | "preview" | "dispatch" | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [progress, setProgress] = useState<BatchProgress | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const syncZig = useCallback(async () => {
    setBusy("sync");
    setError(null);
    setInfo(null);
    try {
      const res = await fetch(`${apiUrl}/api/admin/whatsapp/birthday/sync-zig`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ establishment_id: 1, refresh: true }),
      });
      const data = (await res.json().catch(() => null)) as SyncResponse | null;
      if (!res.ok) throw new Error(readApiError(data, res.status));
      setInfo(
        `Sync Zig ok: ${data?.imported ?? 0} novos, ${data?.updated ?? 0} atualizados, ${data?.skipped ?? 0} ignorados (${data?.totalMapped ?? 0} mapeados).`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha no sync Zig");
    } finally {
      setBusy(null);
    }
  }, [apiUrl, authHeaders]);

  const syncReservas = useCallback(async () => {
    setBusy("syncReservas");
    setError(null);
    setInfo(null);
    try {
      const res = await fetch(`${apiUrl}/api/admin/whatsapp/birthday/sync-reservas`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ establishment_id: 1, month }),
      });
      const data = (await res.json().catch(() => null)) as SyncResponse | null;
      if (!res.ok) throw new Error(readApiError(data, res.status));
      setInfo(
        `Sync reservas (${MES_NOMES[month] || month}): ${data?.imported ?? 0} novos, ${data?.updated ?? 0} atualizados, ${data?.skipped ?? 0} ignorados (${data?.totalMapped ?? 0} no mês).`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha no sync de reservas");
    } finally {
      setBusy(null);
    }
  }, [apiUrl, authHeaders, month]);

  const loadPreview = useCallback(async () => {
    setBusy("preview");
    setError(null);
    setInfo(null);
    try {
      const params = new URLSearchParams({
        establishment_id: "1",
        month: String(month),
        require_opt_in: requireOptIn ? "true" : "false",
        limit: "50",
      });
      const res = await fetch(
        `${apiUrl}/api/admin/whatsapp/birthday/audience-preview?${params}`,
        { headers: authHeaders },
      );
      const data = (await res.json().catch(() => null)) as PreviewResponse | null;
      if (!res.ok) throw new Error(readApiError(data, res.status));
      setPreview(data);
      const count = data?.count ?? 0;
      if (requireOptIn && count === 0) {
        setInfo(
          `Audiência ${MES_NOMES[month] || month}: 0 com opt-in. Sync não liga opt-in — use CRM → “Opt-in quem já conversou” (casa Justino) e rode a prévia de novo.`,
        );
      } else {
        setInfo(
          `Audiência ${MES_NOMES[month] || month}: ${count} contato(s)${
            requireOptIn ? " com opt-in" : " (incluindo sem opt-in)"
          }.`,
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha no preview");
    } finally {
      setBusy(null);
    }
  }, [apiUrl, authHeaders, month, requireOptIn]);

  const uploadImage = useCallback(
    async (file: File | null) => {
      if (!file) return;
      setUploadingImage(true);
      setError(null);
      try {
        const formData = new FormData();
        formData.append("image", file);
        const res = await fetch(`${apiUrl}/api/admin/whatsapp/campaigns/upload-image`, {
          method: "POST",
          headers: authHeaders.Authorization
            ? { Authorization: authHeaders.Authorization }
            : {},
          body: formData,
        });
        const data = (await res.json().catch(() => ({}))) as {
          image_url?: string;
          message?: string;
        };
        if (!res.ok) throw new Error(readApiError(data, res.status));
        const url = String(data.image_url || "").trim();
        if (!url) throw new Error("Upload sem image_url");
        setImageUrl(url);
        setInfo("Imagem carregada.");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Falha ao enviar imagem");
      } finally {
        setUploadingImage(false);
      }
    },
    [apiUrl, authHeaders],
  );

  const cancelDispatch = useCallback(async () => {
    abortRef.current?.abort();
    const batchId = progress?.batchId;
    if (batchId) {
      await cancelBirthdayBatch({ apiUrl, authHeaders, batchId });
    }
    setInfo("Cancelando disparo…");
  }, [apiUrl, authHeaders, progress?.batchId]);

  const dispatchCampaign = useCallback(async () => {
    const safeHeadline = sanitizeMetaTemplateParam(headline);
    const safeBody = sanitizeMetaTemplateParam(messageTemplate);
    const safeImage = String(imageUrl || "").trim();

    if (!safeImage.startsWith("https://")) {
      setError("Envie uma imagem HTTPS antes de disparar (template Meta exige header IMAGE).");
      return;
    }
    if (!safeHeadline || !safeBody) {
      setError("Preencha título e corpo da mensagem (sem Enter).");
      return;
    }

    const audienceHint = Number(preview?.count ?? 0);
    const confirmed = window.confirm(
      audienceHint > 0
        ? `Disparar aniversário ${MES_NOMES[month]} para ~${audienceHint} contato(s) com opt-in?\n\nO envio usa template Meta e processa o lote automaticamente.`
        : `Nenhuma prévia com contagem. O disparo só envia quem tiver opt-in + tag do mês.\n\nContinuar mesmo assim?`,
    );
    if (!confirmed) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setBusy("dispatch");
    setError(null);
    setInfo(null);
    setProgress(null);

    try {
      const res = await fetch(`${apiUrl}/api/admin/whatsapp/birthday/prepare-campaign`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          establishment_id: 1,
          month,
          headline: safeHeadline,
          message_template: safeBody,
          image_url: safeImage,
          meta_template_name: "agilizai_campanha_marketing",
          delay_ms: 1000,
          chunk_size: 25,
        }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => null)) as PrepareResponse | null;
      if (!res.ok) throw new Error(readApiError(data, res.status));

      const batchId = Number(data?.batch?.id);
      const audienceCount = Number(data?.audience?.count ?? 0);
      if (!Number.isFinite(batchId) || batchId <= 0) {
        throw new Error("Prepare não retornou batch_id");
      }
      if (audienceCount <= 0) {
        throw new Error(
          "Audiência com opt-in zerada. Use CRM → Opt-in quem já conversou (Justino), rode a prévia e tente de novo.",
        );
      }

      onPrepared?.({ campaignId: data?.campaign?.id, batchId });
      setInfo(
        `Campanha #${data?.campaign?.id} pronta (${data?.yearMonth}). Disparando lote #${batchId}…`,
      );

      const finalProgress = await processBirthdayBatchUntilDone({
        apiUrl,
        authHeaders,
        batchId,
        totalHint: audienceCount,
        signal: controller.signal,
        onProgress: setProgress,
      });

      if (controller.signal.aborted || finalProgress.status === "cancelled") {
        setInfo("Disparo cancelado.");
      } else {
        setInfo(
          `Disparo concluído: ${finalProgress.sentOk} ok · ${finalProgress.sentFail} falhas · ${finalProgress.processed}/${finalProgress.total}.`,
        );
      }
      onPrepared?.({ campaignId: data?.campaign?.id, batchId });
    } catch (e) {
      if (controller.signal.aborted) {
        setInfo("Disparo cancelado.");
      } else {
        setError(e instanceof Error ? e.message : "Falha ao disparar campanha");
      }
    } finally {
      abortRef.current = null;
      setBusy(null);
    }
  }, [
    apiUrl,
    authHeaders,
    headline,
    imageUrl,
    messageTemplate,
    month,
    onPrepared,
    preview?.count,
  ]);

  const progressPct =
    progress && progress.total > 0
      ? Math.min(100, Math.round((progress.processed / progress.total) * 100))
      : 0;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          Aniversariantes — Seu Justino
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Mesmos campos da Nova campanha (título, texto e imagem). Diferença: após
          confirmar, o lote é processado automaticamente via template Meta. Sync não liga
          opt-in.
        </p>
      </div>

      <AniversarioToolbar
        month={month}
        onMonth={setMonth}
        requireOptIn={requireOptIn}
        onRequireOptIn={setRequireOptIn}
        busy={busy}
        onSyncZig={() => void syncZig()}
        onSyncReservas={() => void syncReservas()}
        onPreview={() => void loadPreview()}
      />

      <AniversarioCampaignForm
        headline={headline}
        onHeadline={setHeadline}
        messageTemplate={messageTemplate}
        onMessageTemplate={setMessageTemplate}
        imageUrl={imageUrl}
        onClearImage={() => setImageUrl("")}
        uploadingImage={uploadingImage}
        dispatching={busy === "dispatch"}
        onUploadImage={(file) => void uploadImage(file)}
        onDispatch={() => void dispatchCampaign()}
        onCancelDispatch={() => void cancelDispatch()}
        formBusy={busy !== null}
      />

      {progress ? (
        <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-700">
            <span>
              Lote #{progress.batchId}: {progress.processed}/{progress.total} ·{" "}
              {progress.sentOk} ok · {progress.sentFail} falhas · {progress.status}
            </span>
            <span className="tabular-nums">{progressPct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </p>
      ) : null}
      {info ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          {info}
        </p>
      ) : null}

      {preview?.contacts?.length ? (
        <AniversarioAudienceTable
          contacts={preview.contacts}
          totalCount={preview.count ?? preview.contacts.length}
        />
      ) : null}
    </div>
  );
}
