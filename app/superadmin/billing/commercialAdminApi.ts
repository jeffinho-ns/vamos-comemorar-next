import { getApiUrl } from "@/app/config/api";
import { SuperadminApiError, superadminFetch } from "@/app/utils/superadminApi";

export class CommercialAdminError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const CODE_MESSAGES: Record<string, string> = {
  oferta_invalida: "Oferta comercial inválida.",
  valor_invalido: "Informe um valor válido em centavos.",
  motivo_obrigatorio: "Informe o motivo da alteração.",
  contrato_invalido: "O contrato personalizado precisa da organização, da oferta e do valor negociado.",
  politica_invalida: "Política de franquia inválida.",
  politica_ausente: "Política de franquia não encontrada.",
  ilimitado_proibido: "A contratação comercial não pode ser marcada como ilimitada.",
  excedente_proibido: "A cobrança de excedente permanece desligada.",
};

export function commercialAdminMessage(error: unknown, missingLabel: string): string {
  const status = error instanceof SuperadminApiError || error instanceof CommercialAdminError
    ? error.status
    : 0;
  if (status === 404) {
    return `${missingLabel} ainda não está publicado neste ambiente.`;
  }
  if (status === 401 || status === 403) {
    return "Entre no superadmin para gerir o catálogo comercial.";
  }
  if (error instanceof Error && CODE_MESSAGES[error.message]) return CODE_MESSAGES[error.message];
  if (error instanceof Error && error.message) return error.message;
  return missingLabel;
}

function commercialAdminBase(): string {
  const dedicated = process.env.NEXT_PUBLIC_COMMERCIAL_API_URL;
  if (dedicated) return dedicated.replace(/\/$/, "");
  if (process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED === "true") {
    return "http://127.0.0.1:3016";
  }
  return getApiUrl().replace(/\/$/, "");
}

export async function commercialAdminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const dedicated = process.env.NEXT_PUBLIC_COMMERCIAL_API_URL
      || process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED === "true";
    if (!dedicated) return await superadminFetch<T>(path, init);
    const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
    const res = await fetch(`${commercialAdminBase()}/api/superadmin${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new SuperadminApiError(body.error || `HTTP ${res.status}`, res.status);
    }
    return body.data as T;
  } catch (error) {
    if (error instanceof SuperadminApiError && error.status === 404) {
      throw new CommercialAdminError(
        "O endpoint comercial do superadmin ainda não está publicado neste ambiente.",
        404,
      );
    }
    throw error;
  }
}
