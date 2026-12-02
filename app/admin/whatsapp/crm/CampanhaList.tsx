"use client";

import { formatCampaignFilters, sendModeLabel } from "./campaignFilters";
import type { CrmCampaignRow, CrmContactRow } from "./types";

type AudiencePreview = {
  campaignId: number;
  estimatedCount: number;
  sample: CrmContactRow[];
} | null;

type Props = {
  campaigns: CrmCampaignRow[];
  loading: boolean;
  saving: boolean;
  deletingCampaignId: number | null;
  previewLoadingCampaignId: number | null;
  audiencePreview: AudiencePreview;
  onUseInInbox: (campaign: CrmCampaignRow) => void;
  onPreviewAudience: (campaignId: number) => void;
  onToggleActive: (campaign: CrmCampaignRow) => void;
  onDelete: (campaignId: number) => void;
  leadStatusLabel: (code: string | null | undefined) => string;
};

export function CampanhaList({
  campaigns,
  loading,
  saving,
  deletingCampaignId,
  previewLoadingCampaignId,
  audiencePreview,
  onUseInInbox,
  onPreviewAudience,
  onToggleActive,
  onDelete,
  leadStatusLabel,
}: Props) {
  if (!loading && campaigns.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
        Nenhuma campanha salva ainda. Crie na aba <strong>Nova</strong>.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {campaigns.map((campaign) => {
        const chips = formatCampaignFilters(campaign.target_filters);
        return (
          <article
            key={campaign.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{campaign.name}</h3>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      campaign.is_active
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border border-slate-300 bg-slate-100 text-slate-700"
                    }`}
                  >
                    {campaign.is_active ? "Ativa" : "Inativa"}
                  </span>
                  <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                    {sendModeLabel(campaign.send_mode)}
                  </span>
                </div>
                {campaign.headline ? (
                  <p className="mt-1 text-sm text-slate-800">{campaign.headline}</p>
                ) : null}
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {campaign.message_template || "Sem texto"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-800">
                    {campaign.establishment_name || `Casa #${campaign.establishment_id}`}
                  </span>
                  {campaign.image_url ? (
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-900">
                      Com imagem
                    </span>
                  ) : null}
                  {chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onUseInInbox(campaign)}
                  className="rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-amber-700"
                >
                  Usar no atendimento
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewAudience(campaign.id)}
                  disabled={previewLoadingCampaignId === campaign.id}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  {previewLoadingCampaignId === campaign.id ? "Calculando…" : "Prévia público"}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleActive(campaign)}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  {campaign.is_active ? "Desativar" : "Ativar"}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(campaign.id)}
                  disabled={deletingCampaignId === campaign.id}
                  className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {deletingCampaignId === campaign.id ? "Removendo…" : "Remover"}
                </button>
              </div>
            </div>
          </article>
        );
      })}

      {audiencePreview ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-800">
            Prévia da campanha #{audiencePreview.campaignId}:{" "}
            <strong className="text-slate-950">{audiencePreview.estimatedCount}</strong>{" "}
            contatos.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {audiencePreview.sample.map((contact) => (
              <div
                key={contact.id}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
              >
                <p className="font-semibold text-slate-900">
                  {contact.contact_name || "Sem nome"}
                </p>
                <p className="font-mono">{contact.wa_id}</p>
                <p>
                  Lead: {leadStatusLabel(contact.contact_status)} · opt-in:{" "}
                  {contact.marketing_opt_in ? "sim" : "não"}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
