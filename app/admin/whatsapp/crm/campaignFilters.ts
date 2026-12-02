import { leadContactStatusLabel } from "./leadStatus";

export function formatCampaignFilters(filters: Record<string, unknown> | null | undefined): string[] {
  if (!filters || typeof filters !== "object") return ["Sem filtros"];
  const chips: string[] = [];
  const tags = filters.tags;
  if (Array.isArray(tags) && tags.length > 0) {
    chips.push(`Tags: ${tags.map(String).join(", ")}`);
  } else if (typeof tags === "string" && tags.trim()) {
    chips.push(`Tags: ${tags.trim()}`);
  }
  if (filters.contact_status) {
    chips.push(`Lead: ${leadContactStatusLabel(String(filters.contact_status))}`);
  }
  if (filters.marketing_opt_in === true || filters.only_opt_in === true) {
    chips.push("Só opt-in");
  }
  if (filters.marketing_opt_in === false) {
    chips.push("Inclui sem opt-in");
  }
  return chips.length > 0 ? chips : ["Público amplo"];
}

export function sendModeLabel(mode: string | null | undefined): string {
  switch (mode) {
    case "session":
      return "Só janela 24h";
    case "template":
      return "Só template Meta";
    default:
      return "Automático";
  }
}

export function batchStatusClass(status: string): string {
  switch (status) {
    case "completed":
      return "bg-emerald-100 text-emerald-900 border border-emerald-200";
    case "queued":
      return "bg-amber-100 text-amber-950 border border-amber-200";
    case "processing":
      return "bg-sky-100 text-sky-900 border border-sky-200";
    case "cancelled":
      return "bg-slate-200 text-slate-800 border border-slate-300";
    default:
      return "bg-red-100 text-red-900 border border-red-200";
  }
}
