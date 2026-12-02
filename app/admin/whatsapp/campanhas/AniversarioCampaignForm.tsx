"use client";

import { sanitizeMetaTemplateParam } from "./aniversarioHelpers";

type Props = {
  headline: string;
  onHeadline: (value: string) => void;
  messageTemplate: string;
  onMessageTemplate: (value: string) => void;
  imageUrl: string;
  onClearImage: () => void;
  uploadingImage: boolean;
  dispatching: boolean;
  onUploadImage: (file: File | null) => void;
  onDispatch: () => void;
  onCancelDispatch: () => void;
  formBusy: boolean;
};

export function AniversarioCampaignForm({
  headline,
  onHeadline,
  messageTemplate,
  onMessageTemplate,
  imageUrl,
  onClearImage,
  uploadingImage,
  dispatching,
  onUploadImage,
  onDispatch,
  onCancelDispatch,
  formBusy,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <label className="block text-xs font-medium text-slate-700">
          Título ({"{{1}}"} — sem Enter)
          <input
            value={headline}
            onChange={(e) => onHeadline(e.target.value)}
            disabled={dispatching}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50"
            maxLength={200}
          />
        </label>
        <label className="block text-xs font-medium text-slate-700">
          Corpo da mensagem ({"{{2}}"} — sem Enter)
          <textarea
            value={messageTemplate}
            onChange={(e) => onMessageTemplate(e.target.value)}
            disabled={dispatching}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50"
            rows={4}
            maxLength={800}
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 hover:bg-slate-50">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploadingImage || dispatching}
              onChange={(e) => onUploadImage(e.target.files?.[0] ?? null)}
            />
            {uploadingImage ? "Enviando imagem…" : "Enviar imagem"}
          </label>
          {imageUrl ? (
            <span className="text-xs font-medium text-emerald-800">Imagem pronta</span>
          ) : (
            <span className="text-xs text-slate-500">Obrigatória (header IMAGE)</span>
          )}
          {imageUrl ? (
            <button
              type="button"
              onClick={onClearImage}
              disabled={dispatching}
              className="text-xs text-slate-600 underline disabled:opacity-50"
            >
              Remover
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={formBusy || uploadingImage}
            onClick={onDispatch}
            className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {dispatching ? "Disparando…" : "3. Disparar campanha"}
          </button>
          {dispatching ? (
            <button
              type="button"
              onClick={onCancelDispatch}
              className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              Cancelar
            </button>
          ) : null}
        </div>
      </div>

      <aside className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Prévia do cliente
        </p>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Prévia campanha aniversário"
              className="h-36 w-full object-cover"
            />
          ) : (
            <div className="flex h-24 items-center justify-center bg-slate-100 text-xs text-slate-500">
              Sem imagem
            </div>
          )}
          <div className="p-3">
            <p className="text-sm font-semibold text-slate-900">
              {sanitizeMetaTemplateParam(headline) || "Título da campanha"}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-xs text-slate-700">
              {sanitizeMetaTemplateParam(messageTemplate) || "Texto da campanha…"}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
