"use client";

import { useState } from "react";
import { MdCampaign } from "react-icons/md";
import { AniversarioPanel } from "../campanhas/AniversarioPanel";
import { CampanhaBatchSection } from "./CampanhaBatchSection";
import { CampanhaEditor } from "./CampanhaEditor";
import { CampanhaList } from "./CampanhaList";
import { leadContactStatusLabel } from "./leadStatus";
import type {
  CrmCampaignBatchRow,
  CrmCampaignForm,
  CrmCampaignRow,
  CrmCampaignSendLogRow,
  CrmContactRow,
} from "./types";

type CampanhasSubTab = "biblioteca" | "nova" | "lote" | "aniversario";

type Props = {
  apiUrl: string;
  authHeaders: Record<string, string>;
  campaigns: CrmCampaignRow[];
  loadingCampaigns: boolean;
  campaignForm: CrmCampaignForm;
  onCampaignFormChange: (patch: Partial<CrmCampaignForm>) => void;
  establishmentOptions: { id: number; name: string }[];
  uploadingCampaignImage: boolean;
  savingCampaign: boolean;
  deletingCampaignId: number | null;
  previewLoadingCampaignId: number | null;
  campaignAudiencePreview: {
    campaignId: number;
    estimatedCount: number;
    sample: CrmContactRow[];
  } | null;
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
  onUploadImage: (file: File | null) => void;
  onCreateCampaign: () => void;
  onUseCampaignOnComposer: (campaign: CrmCampaignRow) => void;
  onPreviewAudience: (campaignId: number) => void;
  onToggleActive: (campaign: CrmCampaignRow) => void;
  onDeleteCampaign: (campaignId: number) => void;
  onCreateBatch: () => void;
  onRefreshBatches: () => void;
  onProcessBatch: (batchId: number) => void;
  onCancelBatch: (batchId: number) => void;
  onLoadBatchLogs: (batchId: number) => void;
  onBirthdayPrepared: (payload: { campaignId?: number }) => void;
  formatDateTime: (value: string | null | undefined) => string;
};

const TABS: { id: CampanhasSubTab; label: string }[] = [
  { id: "biblioteca", label: "Biblioteca" },
  { id: "nova", label: "Nova" },
  { id: "lote", label: "Disparo em lote" },
  { id: "aniversario", label: "Aniversário" },
];

export function CampanhasPanel(props: Props) {
  const [subTab, setSubTab] = useState<CampanhasSubTab>("biblioteca");
  const activeCount = props.campaigns.filter((c) => c.is_active).length;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <MdCampaign size={22} className="text-slate-700" />
              <h2 className="text-lg font-semibold tracking-tight">Campanhas</h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Título, imagem e texto com envio automático na janela 24h ou template Meta.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Total
              </p>
              <p className="text-lg font-semibold tabular-nums text-slate-900">
                {props.campaigns.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Ativas
              </p>
              <p className="text-lg font-semibold tabular-nums text-emerald-800">
                {activeCount}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="p-4 sm:p-5">
        {subTab === "biblioteca" ? (
          <CampanhaList
            campaigns={props.campaigns}
            loading={props.loadingCampaigns}
            saving={props.savingCampaign}
            deletingCampaignId={props.deletingCampaignId}
            previewLoadingCampaignId={props.previewLoadingCampaignId}
            audiencePreview={props.campaignAudiencePreview}
            onUseInInbox={props.onUseCampaignOnComposer}
            onPreviewAudience={props.onPreviewAudience}
            onToggleActive={props.onToggleActive}
            onDelete={props.onDeleteCampaign}
            leadStatusLabel={leadContactStatusLabel}
          />
        ) : null}

        {subTab === "nova" ? (
          <CampanhaEditor
            form={props.campaignForm}
            onChange={props.onCampaignFormChange}
            establishmentOptions={props.establishmentOptions}
            uploadingImage={props.uploadingCampaignImage}
            saving={props.savingCampaign}
            onUploadImage={props.onUploadImage}
            onSave={props.onCreateCampaign}
          />
        ) : null}

        {subTab === "lote" ? (
          <CampanhaBatchSection
            campaigns={props.campaigns}
            batchCampaignId={props.batchCampaignId}
            onBatchCampaignId={props.onBatchCampaignId}
            batchChunkSize={props.batchChunkSize}
            onBatchChunkSize={props.onBatchChunkSize}
            batchDelayMs={props.batchDelayMs}
            onBatchDelayMs={props.onBatchDelayMs}
            creatingBatch={props.creatingBatch}
            loadingBatches={props.loadingBatches}
            campaignBatches={props.campaignBatches}
            processingBatchId={props.processingBatchId}
            cancellingBatchId={props.cancellingBatchId}
            batchLogsForId={props.batchLogsForId}
            batchLogs={props.batchLogs}
            loadingBatchLogs={props.loadingBatchLogs}
            onCreateBatch={props.onCreateBatch}
            onRefreshBatches={props.onRefreshBatches}
            onProcessBatch={props.onProcessBatch}
            onCancelBatch={props.onCancelBatch}
            onLoadLogs={props.onLoadBatchLogs}
            formatDateTime={props.formatDateTime}
          />
        ) : null}

        {subTab === "aniversario" ? (
          <AniversarioPanel
            apiUrl={props.apiUrl}
            authHeaders={props.authHeaders}
            onPrepared={({ campaignId }) => {
              props.onBirthdayPrepared({ campaignId });
              if (campaignId) setSubTab("lote");
            }}
          />
        ) : null}
      </div>
    </section>
  );
}
