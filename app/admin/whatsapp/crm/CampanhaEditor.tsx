"use client";

import {
  LEAD_CONTACT_STATUS_HINTS,
  LEAD_CONTACT_STATUS_LABELS,
  LEAD_CONTACT_STATUS_ORDER,
} from "./leadStatus";
import type { CrmCampaignForm } from "./types";

type Props = {
  form: CrmCampaignForm;
  onChange: (patch: Partial<CrmCampaignForm>) => void;
  establishmentOptions: { id: number; name: string }[];
  uploadingImage: boolean;
  saving: boolean;
  onUploadImage: (file: File | null) => void;
  onSave: () => void;
};

export function CampanhaEditor({
  form,
  onChange,
  establishmentOptions,
  uploadingImage,
  saving,
  onUploadImage,
  onSave,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <select
            value={form.establishment_id === "" ? "" : String(form.establishment_id)}
            onChange={(e) =>
              onChange({
                establishment_id: e.target.value ? Number(e.target.value) : "",
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Casa da campanha</option>
            {establishmentOptions.map((opt) => (
              <option key={opt.id} value={String(opt.id)}>
                {opt.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={form.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Nome interno"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            value={form.headline}
            onChange={(e) => onChange({ headline: e.target.value })}
            placeholder="Título visível no topo da mensagem"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 md:col-span-2"
          />
          <textarea
            value={form.message_template}
            onChange={(e) => onChange({ message_template: e.target.value })}
            placeholder="Texto principal da campanha"
            rows={5}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 md:col-span-2"
          />
          <div className="flex flex-wrap items-center gap-2 md:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 hover:bg-slate-50">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingImage}
                onChange={(e) => onUploadImage(e.target.files?.[0] ?? null)}
              />
              {uploadingImage ? "Enviando imagem…" : "Enviar imagem"}
            </label>
            {form.image_url ? (
              <span className="text-xs font-medium text-emerald-800">Imagem pronta</span>
            ) : (
              <span className="text-xs text-slate-500">Opcional</span>
            )}
          </div>
          <select
            value={form.send_mode}
            onChange={(e) =>
              onChange({
                send_mode: e.target.value as CrmCampaignForm["send_mode"],
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 md:col-span-2"
          >
            <option value="auto">Modo automático (recomendado)</option>
            <option value="session">Só janela 24h (sem template)</option>
            <option value="template">Só template Meta (marketing em massa)</option>
          </select>
          <input
            type="text"
            value={form.meta_template_name}
            onChange={(e) => onChange({ meta_template_name: e.target.value })}
            placeholder="Template Meta (opcional)"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 md:col-span-2"
          />
          <input
            type="text"
            value={form.tags_filter}
            onChange={(e) => onChange({ tags_filter: e.target.value })}
            placeholder="Filtro de tags (vip, rooftop…)"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
          <div className="flex gap-2">
            <select
              value={form.status_filter}
              onChange={(e) =>
                onChange({
                  status_filter: e.target.value as CrmCampaignForm["status_filter"],
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Lead: todos</option>
              {LEAD_CONTACT_STATUS_ORDER.map((s) => (
                <option key={s} value={s} title={LEAD_CONTACT_STATUS_HINTS[s]}>
                  {LEAD_CONTACT_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800">
              <input
                type="checkbox"
                checked={form.only_opt_in}
                onChange={(e) => onChange({ only_opt_in: e.target.checked })}
              />
              Só opt-in
            </label>
          </div>
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {saving ? "Salvando…" : "Salvar campanha"}
        </button>
      </div>

      <aside className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Prévia do cliente
        </p>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {form.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.image_url}
              alt="Prévia campanha"
              className="h-36 w-full object-cover"
            />
          ) : (
            <div className="flex h-24 items-center justify-center bg-slate-100 text-xs text-slate-500">
              Sem imagem
            </div>
          )}
          <div className="p-3">
            <p className="text-sm font-semibold text-slate-900">
              {form.headline || form.name || "Título da campanha"}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-xs text-slate-700">
              {form.message_template || "Texto da campanha…"}
            </p>
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
          Fora da janela de 24h o disparo usa template Meta (IMAGE + corpo com título e
          texto).
        </p>
      </aside>
    </div>
  );
}
