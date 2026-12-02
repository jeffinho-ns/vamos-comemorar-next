export type LeadContactStatus = "new" | "qualified" | "customer" | "inactive";

export const LEAD_CONTACT_STATUS_ORDER: LeadContactStatus[] = [
  "new",
  "qualified",
  "customer",
  "inactive",
];

export const LEAD_CONTACT_STATUS_LABELS: Record<LeadContactStatus, string> = {
  new: "Novo",
  qualified: "Em qualificação",
  customer: "Cliente",
  inactive: "Inativo",
};

export const LEAD_CONTACT_STATUS_HINTS: Record<LeadContactStatus, string> = {
  new: "Primeiro contato ou ainda não trabalhado pelo time.",
  qualified: "Em conversão ou já qualificado comercialmente.",
  customer: "Já é cliente ou possui reserva associada.",
  inactive: "Sem interesse no momento ou lead arquivado.",
};

export function leadContactStatusLabel(code: string | null | undefined): string {
  if (!code) return "—";
  return LEAD_CONTACT_STATUS_LABELS[code as LeadContactStatus] ?? code;
}

export function leadContactStatusBadgeClass(code: string | null | undefined): string {
  switch (code) {
    case "new":
      return "bg-sky-100 text-sky-900 border border-sky-200";
    case "qualified":
      return "bg-amber-100 text-amber-950 border border-amber-200";
    case "customer":
      return "bg-emerald-100 text-emerald-900 border border-emerald-200";
    case "inactive":
      return "bg-slate-200 text-slate-800 border border-slate-300";
    default:
      return "bg-slate-100 text-slate-700 border border-slate-200";
  }
}
