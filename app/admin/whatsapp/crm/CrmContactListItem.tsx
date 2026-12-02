"use client";

import { formatReadableWaPhone } from "../InboxConversationRow";
import {
  LEAD_CONTACT_STATUS_HINTS,
  LEAD_CONTACT_STATUS_LABELS,
  LEAD_CONTACT_STATUS_ORDER,
  leadContactStatusBadgeClass,
  leadContactStatusLabel,
} from "./leadStatus";
import type { CrmContactDraft, CrmContactRow } from "./types";

type Props = {
  contact: CrmContactRow;
  draft: CrmContactDraft;
  expanded: boolean;
  onToggleExpand: () => void;
  onDraftChange: (patch: Partial<CrmContactDraft>) => void;
  onSave: () => void;
  onSendCampaign: () => void;
  saving: boolean;
  sendDisabled: boolean;
  formatDateTime: (value: string | null | undefined) => string;
};

export function CrmContactListItem({
  contact,
  draft,
  expanded,
  onToggleExpand,
  onDraftChange,
  onSave,
  onSendCampaign,
  saving,
  sendDisabled,
  formatDateTime,
}: Props) {
  const phone = formatReadableWaPhone(contact.wa_id) || contact.wa_id;

  return (
    <article className="bg-white px-4 py-3 hover:bg-slate-50/80 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {contact.contact_name || "Sem nome"}
            </h3>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${leadContactStatusBadgeClass(
                draft.contact_status || contact.contact_status,
              )}`}
            >
              {leadContactStatusLabel(draft.contact_status || contact.contact_status)}
            </span>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                draft.marketing_opt_in
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border border-slate-200 bg-slate-100 text-slate-700"
              }`}
            >
              {draft.marketing_opt_in ? "Opt-in" : "Sem opt-in"}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-700">{phone}</p>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-600">
            <span>{contact.last_establishment_name || "Sem casa"}</span>
            <span>{contact.client_email || "Sem e-mail"}</span>
            <span>Último: {formatDateTime(contact.last_seen_at)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={onToggleExpand}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            {expanded ? "Fechar" : "Editar"}
          </button>
          <button
            type="button"
            onClick={onSendCampaign}
            disabled={sendDisabled}
            className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Enviar campanha
          </button>
        </div>
      </div>
      {expanded ? (
        <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-800 md:col-span-2">
            <input
              type="checkbox"
              checked={Boolean(draft.marketing_opt_in)}
              onChange={(e) => onDraftChange({ marketing_opt_in: e.target.checked })}
            />
            Opt-in marketing
          </label>
          <select
            value={draft.contact_status || "new"}
            onChange={(e) => onDraftChange({ contact_status: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            {LEAD_CONTACT_STATUS_ORDER.map((s) => (
              <option key={s} value={s} title={LEAD_CONTACT_STATUS_HINTS[s]}>
                {LEAD_CONTACT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={draft.tags || ""}
            onChange={(e) => onDraftChange({ tags: e.target.value })}
            placeholder="tags separadas por vírgula"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            value={draft.notes || ""}
            onChange={(e) => onDraftChange({ notes: e.target.value })}
            placeholder="nota interna"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 md:col-span-2"
          />
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 md:col-span-2 md:w-fit"
          >
            {saving ? "Salvando…" : "Salvar contato"}
          </button>
        </div>
      ) : null}
    </article>
  );
}
