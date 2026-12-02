"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MdCampaign,
  MdExpandLess,
  MdExpandMore,
  MdFileDownload,
  MdPersonSearch,
  MdRefresh,
  MdUploadFile,
} from "react-icons/md";
import { CrmBulkSendBar } from "./CrmBulkSendBar";
import { CrmContactListItem } from "./CrmContactListItem";
import { CrmImportPanel } from "./CrmImportPanel";
import {
  LEAD_CONTACT_STATUS_HINTS,
  LEAD_CONTACT_STATUS_LABELS,
  LEAD_CONTACT_STATUS_ORDER,
  type LeadContactStatus,
} from "./leadStatus";
import type { CrmContactDraft, CrmContactRow } from "./types";

export type { CrmContactDraft, CrmContactRow } from "./types";

type Props = {
  contacts: CrmContactRow[];
  loadingContacts: boolean;
  exportingContacts: boolean;
  contactSearch: string;
  onContactSearch: (value: string) => void;
  contactEstablishmentId: number | "";
  onContactEstablishmentId: (value: number | "") => void;
  contactStatusFilter: "" | LeadContactStatus;
  onContactStatusFilter: (value: "" | LeadContactStatus) => void;
  establishmentOptions: { id: number; name: string }[];
  campaigns: { id: number; name: string }[];
  selectedCampaignForSend: number | "";
  onSelectedCampaignForSend: (value: number | "") => void;
  batchChunkSize: number;
  onBatchChunkSize: (value: number) => void;
  batchDelayMs: number;
  onBatchDelayMs: (value: number) => void;
  bulkCampaignSending: boolean;
  bulkSendProgress: {
    batchId: number;
    processed: number;
    total: number;
    sentOk: number;
    sentFail: number;
    status: string;
  } | null;
  cancellingBatchId: number | null;
  contactDrafts: Record<number, CrmContactDraft>;
  onContactDraftChange: (contactId: number, patch: Partial<CrmContactDraft>) => void;
  savingContactIds: number[];
  sendCampaignLoading: boolean;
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
  onRefresh: () => void;
  onExportCsv: () => void;
  onApplyFilters: () => void;
  onBulkSend: () => void;
  onCancelBulk: () => void;
  onSaveContact: (contactId: number) => void;
  onSendCampaignToContact: (contactId: number) => void;
  onDownloadImportTemplate: () => void;
  onImportFileChange: (file: File | null) => void;
  onImportContacts: () => void;
  onBackfillOptIn: () => void;
  formatDateTime: (value: string | null | undefined) => string;
};

const PAGE_SIZE_OPTIONS = [25, 50, 100] as const;

function emptyDraft(): CrmContactDraft {
  return { marketing_opt_in: false, contact_status: "new", tags: "", notes: "" };
}

export function CrmContactsPanel(props: Props) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(25);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showBulk, setShowBulk] = useState(false);

  useEffect(() => {
    setPage(1);
    setExpandedId(null);
  }, [
    props.contacts,
    props.contactSearch,
    props.contactEstablishmentId,
    props.contactStatusFilter,
    pageSize,
  ]);

  const stats = useMemo(() => {
    let optIn = 0;
    let customers = 0;
    let newLeads = 0;
    for (const c of props.contacts) {
      if (c.marketing_opt_in) optIn += 1;
      if (c.contact_status === "customer") customers += 1;
      if (c.contact_status === "new") newLeads += 1;
    }
    return { total: props.contacts.length, optIn, customers, newLeads };
  }, [props.contacts]);

  const totalPages = Math.max(1, Math.ceil(props.contacts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pageContacts = props.contacts.slice(pageStart, pageStart + pageSize);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-slate-900">
              <MdPersonSearch size={22} className="text-slate-700" />
              <h2 className="text-lg font-semibold tracking-tight">CRM de contatos</h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Base WhatsApp por casa. Funil: Novo → Em qualificação → Cliente → Inativo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={props.onRefresh}
              disabled={props.loadingContacts}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <MdRefresh size={16} />
              {props.loadingContacts ? "Atualizando…" : "Atualizar"}
            </button>
            <button
              type="button"
              onClick={props.onExportCsv}
              disabled={props.exportingContacts}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <MdFileDownload size={16} />
              {props.exportingContacts ? "Exportando…" : "CSV"}
            </button>
            <button
              type="button"
              onClick={() => setShowBulk((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              <MdCampaign size={16} />
              Disparo em massa
            </button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Contatos", value: stats.total },
            { label: "Com opt-in", value: stats.optIn },
            { label: "Novos", value: stats.newLeads },
            { label: "Clientes", value: stats.customers },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
            >
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                {item.label}
              </p>
              <p className="mt-0.5 text-xl font-semibold tabular-nums text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </header>

      {showBulk ? (
        <CrmBulkSendBar
          campaigns={props.campaigns}
          selectedCampaignForSend={props.selectedCampaignForSend}
          onSelectedCampaignForSend={props.onSelectedCampaignForSend}
          batchChunkSize={props.batchChunkSize}
          onBatchChunkSize={props.onBatchChunkSize}
          batchDelayMs={props.batchDelayMs}
          onBatchDelayMs={props.onBatchDelayMs}
          bulkCampaignSending={props.bulkCampaignSending}
          bulkSendProgress={props.bulkSendProgress}
          cancellingBatchId={props.cancellingBatchId}
          onBulkSend={props.onBulkSend}
          onCancelBulk={props.onCancelBulk}
        />
      ) : null}

      <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
          <input
            type="text"
            value={props.contactSearch}
            onChange={(e) => props.onContactSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") props.onApplyFilters();
            }}
            placeholder="Buscar nome, e-mail ou WhatsApp"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 md:col-span-2"
          />
          <select
            value={
              props.contactEstablishmentId === ""
                ? ""
                : String(props.contactEstablishmentId)
            }
            onChange={(e) => {
              if (!e.target.value) {
                props.onContactEstablishmentId("");
                return;
              }
              const parsed = Number(e.target.value);
              props.onContactEstablishmentId(Number.isFinite(parsed) ? parsed : "");
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Todas as casas</option>
            {props.establishmentOptions.map((opt) => (
              <option key={opt.id} value={String(opt.id)}>
                {opt.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={props.contactStatusFilter}
              onChange={(e) =>
                props.onContactStatusFilter(e.target.value as "" | LeadContactStatus)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Todos os status</option>
              {LEAD_CONTACT_STATUS_ORDER.map((s) => (
                <option key={s} value={s} title={LEAD_CONTACT_STATUS_HINTS[s]}>
                  {LEAD_CONTACT_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={props.onApplyFilters}
              disabled={props.loadingContacts}
              className="shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Filtrar
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 px-4 py-2 sm:px-5">
        <button
          type="button"
          onClick={() => setShowImport((v) => !v)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800"
        >
          <MdUploadFile size={16} />
          Importar base
          {showImport ? <MdExpandLess size={18} /> : <MdExpandMore size={18} />}
        </button>
        {showImport ? (
          <CrmImportPanel
            establishmentOptions={props.establishmentOptions}
            importEstablishmentId={props.importEstablishmentId}
            onImportEstablishmentId={props.onImportEstablishmentId}
            importCsvText={props.importCsvText}
            onImportCsvText={props.onImportCsvText}
            importDefaultOptIn={props.importDefaultOptIn}
            onImportDefaultOptIn={props.onImportDefaultOptIn}
            importSourceTag={props.importSourceTag}
            onImportSourceTag={props.onImportSourceTag}
            importingContacts={props.importingContacts}
            backfillOptInLoading={props.backfillOptInLoading}
            onDownloadImportTemplate={props.onDownloadImportTemplate}
            onImportFileChange={props.onImportFileChange}
            onImportContacts={props.onImportContacts}
            onBackfillOptIn={props.onBackfillOptIn}
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 sm:px-5">
        <p className="text-sm text-slate-600">
          {props.loadingContacts
            ? "Carregando…"
            : props.contacts.length === 0
              ? "Nenhum contato com os filtros atuais"
              : `Exibindo ${pageStart + 1}–${Math.min(pageStart + pageSize, props.contacts.length)} de ${props.contacts.length}`}
        </p>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-600">Por página</label>
          <select
            value={pageSize}
            onChange={(e) =>
              setPageSize(Number(e.target.value) as (typeof PAGE_SIZE_OPTIONS)[number])
            }
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900"
          >
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {pageContacts.map((contact) => (
          <CrmContactListItem
            key={contact.id}
            contact={contact}
            draft={props.contactDrafts[contact.id] || emptyDraft()}
            expanded={expandedId === contact.id}
            onToggleExpand={() =>
              setExpandedId((prev) => (prev === contact.id ? null : contact.id))
            }
            onDraftChange={(patch) => props.onContactDraftChange(contact.id, patch)}
            onSave={() => props.onSaveContact(contact.id)}
            onSendCampaign={() => props.onSendCampaignToContact(contact.id)}
            saving={props.savingContactIds.includes(contact.id)}
            sendDisabled={
              props.sendCampaignLoading ||
              props.bulkCampaignSending ||
              !props.selectedCampaignForSend
            }
            formatDateTime={props.formatDateTime}
          />
        ))}
        {!props.loadingContacts && pageContacts.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-slate-500 sm:px-5">
            Nenhum contato encontrado. Ajuste os filtros ou importe uma base.
          </div>
        ) : null}
      </div>

      {props.contacts.length > 0 ? (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
          <p className="text-xs text-slate-600">
            Página {safePage} de {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        </footer>
      ) : null}
    </section>
  );
}
