import type { LeadContactStatus } from "./leadStatus";

export type CrmContactRow = {
  id: number;
  wa_id: string;
  contact_name: string | null;
  client_email: string | null;
  last_establishment_id: number | null;
  last_establishment_name: string | null;
  marketing_opt_in: boolean;
  contact_status: LeadContactStatus | string;
  tags: string[] | null;
  notes: string | null;
  last_seen_at: string;
};

export type CrmContactDraft = {
  marketing_opt_in: boolean;
  contact_status: string;
  tags: string;
  notes: string;
};

export type CrmCampaignRow = {
  id: number;
  establishment_id: number;
  establishment_name: string | null;
  name: string;
  headline?: string | null;
  message_template: string;
  image_url?: string | null;
  send_mode?: string | null;
  meta_template_name?: string | null;
  target_filters: Record<string, unknown>;
  is_active: boolean;
  updated_at: string;
};

export type CrmCampaignForm = {
  establishment_id: number | "";
  name: string;
  headline: string;
  message_template: string;
  image_url: string;
  send_mode: "auto" | "session" | "template";
  meta_template_name: string;
  tags_filter: string;
  status_filter: "" | LeadContactStatus;
  only_opt_in: boolean;
};

export type CrmCampaignBatchRow = {
  id: number;
  campaign_id: number;
  status: string;
  total_planned: number;
  processed_count: number;
  sent_ok: number;
  sent_fail: number;
  skipped_count: number;
  chunk_size: number;
  delay_ms: number;
  error_message: string | null;
};

export type CrmCampaignSendLogRow = {
  id: number;
  batch_id: number;
  wa_id: string;
  status: string;
  error_message: string | null;
  created_at: string;
};
