"use client";

import { useCallback, useState } from "react";

type AuthHeaders = Record<string, string>;

type PreviewContact = {
  id: number;
  wa_id: string;
  contact_name: string | null;
  birth_date: string | null;
  marketing_opt_in: boolean;
  tags?: string[] | null;
};

type PreviewResponse = {
  ok?: boolean;
  birth_month?: number;
  count?: number;
  require_opt_in?: boolean;
  contacts?: PreviewContact[];
  message?: string;
};

type SyncResponse = {
  ok?: boolean;
  imported?: number;
  updated?: number;
  skipped?: number;
  totalMapped?: number;
  message?: string;
};

type PrepareResponse = {
  ok?: boolean;
  yearMonth?: string;
  audience?: { count?: number };
  campaign?: { id?: number; name?: string };
  batch?: { id?: number; status?: string; delay_ms?: number; chunk_size?: number };
  message?: string;
};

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

function mesAtualSp() {
  return Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      month: "numeric",
    }).format(new Date()),
  );
}

function readApiError(payload: { message?: string } | null, status: number) {
  if (payload?.message?.trim()) return payload.message;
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
  const [headline, setHeadline] = useState("Aniversário no Seu Justino");
  const [messageTemplate, setMessageTemplate] = useState(
    "Oi! Vi que seu aniversário é neste mês e preparei uma mesa especial pra você celebrar com a gente. Quer que eu te ajude a reservar?",
  );
  const [busy, setBusy] = useState<"sync" | "syncReservas" | "preview" | "prepare" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [lastPrepare, setLastPrepare] = useState<PrepareResponse | null>(null);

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
      setInfo(
        `Audiência ${MES_NOMES[month] || month}: ${data?.count ?? 0} contato(s)${
          requireOptIn ? " com opt-in" : " (incluindo sem opt-in)"
        }.`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha no preview");
    } finally {
      setBusy(null);
    }
  }, [apiUrl, authHeaders, month, requireOptIn]);

  const prepareCampaign = useCallback(async () => {
    setBusy("prepare");
    setError(null);
    setInfo(null);
    try {
      const res = await fetch(`${apiUrl}/api/admin/whatsapp/birthday/prepare-campaign`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          establishment_id: 1,
          month,
          headline: headline.trim() || undefined,
          message_template: messageTemplate.trim() || undefined,
          meta_template_name: "agilizai_campanha_marketing",
          delay_ms: 1000,
          chunk_size: 25,
        }),
      });
      const data = (await res.json().catch(() => null)) as PrepareResponse | null;
      if (!res.ok) throw new Error(readApiError(data, res.status));
      setLastPrepare(data);
      setInfo(
        `Campanha preparada (${data?.yearMonth}): lote #${data?.batch?.id} com ${data?.audience?.count ?? 0} contatos. Processe o lote na seção de batches abaixo — sem desconectar o Wame.`,
      );
      onPrepared?.({
        campaignId: data?.campaign?.id,
        batchId: data?.batch?.id,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao preparar campanha");
    } finally {
      setBusy(null);
    }
  }, [apiUrl, authHeaders, headline, messageTemplate, month, onPrepared]);

  return (
    <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-900">Aniversariantes — Seu Justino</h3>
        <p className="mt-1 text-xs text-gray-600">
          Use <b>Sync reservas</b> para puxar aniversariantes do mês selecionado (banco Agilizai).
          Sync Zig fica para depois. Prévia/lote usam o CRM; opt-in não é forçado no sync.
          Disparo continua manual no batch. Wame não é alterado.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs text-gray-600">
          Mês
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            {MES_NOMES.slice(1).map((nome, idx) => (
              <option key={nome} value={idx + 1}>
                {nome}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-end gap-2 pb-2 text-xs text-gray-700">
          <input
            type="checkbox"
            checked={requireOptIn}
            onChange={(e) => setRequireOptIn(e.target.checked)}
            className="rounded border-gray-300"
          />
          Só contatos com opt-in de marketing
        </label>

        <div className="flex flex-wrap items-end gap-2 md:col-span-2">
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void syncZig()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:opacity-50"
            title="Depende do Apps Script getZigClientes (para depois)"
          >
            {busy === "sync" ? "Sincronizando…" : "Sync Zig"}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void syncReservas()}
            className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy === "syncReservas"
              ? "Sincronizando…"
              : `1. Sync reservas (${MES_NOMES[month] || month})`}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void loadPreview()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:opacity-50"
          >
            {busy === "preview" ? "Carregando…" : "2. Prévia do mês"}
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void prepareCampaign()}
            className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy === "prepare" ? "Preparando…" : "3. Preparar lote"}
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="block text-xs text-gray-600">
          Título da campanha (vai em {"{{1}}"})
          <input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            maxLength={200}
          />
        </label>
        <label className="block text-xs text-gray-600">
          Texto da campanha (vai em {"{{2}}"})
          <textarea
            value={messageTemplate}
            onChange={(e) => setMessageTemplate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            rows={3}
            maxLength={800}
          />
        </label>
      </div>

      {error ? (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      ) : null}
      {info ? (
        <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          {info}
        </p>
      ) : null}

      {lastPrepare?.batch?.id ? (
        <p className="mt-2 text-xs text-gray-600">
          Último lote preparado: #{lastPrepare.batch.id} · campanha #{lastPrepare.campaign?.id} ·{" "}
          {lastPrepare.campaign?.name}
        </p>
      ) : null}

      {preview?.contacts && preview.contacts.length > 0 ? (
        <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-3 py-2 font-medium">Nome</th>
                <th className="px-3 py-2 font-medium">WhatsApp</th>
                <th className="px-3 py-2 font-medium">Nascimento</th>
                <th className="px-3 py-2 font-medium">Opt-in</th>
              </tr>
            </thead>
            <tbody>
              {preview.contacts.map((c) => (
                <tr key={c.id} className="border-t border-gray-100">
                  <td className="px-3 py-2 text-gray-900">{c.contact_name || "—"}</td>
                  <td className="px-3 py-2 tabular-nums text-gray-700">{c.wa_id}</td>
                  <td className="px-3 py-2 text-gray-700">{c.birth_date || "—"}</td>
                  <td className="px-3 py-2">{c.marketing_opt_in ? "Sim" : "Não"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(preview.count ?? 0) > preview.contacts.length ? (
            <p className="border-t border-gray-100 px-3 py-2 text-[11px] text-gray-500">
              Mostrando {preview.contacts.length} de {preview.count}.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
