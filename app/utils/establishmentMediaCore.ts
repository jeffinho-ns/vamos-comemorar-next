/**
 * Helpers puros da galeria. Sem alias `@/` para os testes node:test.
 */

export const ESTABLISHMENT_MEDIA_MAX_BYTES = 5 * 1024 * 1024;

export function isEstablishmentMediaEnabled(
  envValue: string | undefined = process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED,
): boolean {
  return envValue === "true";
}

export function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(String(value || "").trim());
}

export function extractPublicImagesPath(value: string): string | null {
  const trimmed = String(value || "").trim();
  const marker = "/public/images/";
  const idx = trimmed.indexOf(marker);
  if (idx < 0) return null;
  const raw = trimmed.slice(idx + marker.length).split("?")[0].trim();
  if (!raw) return null;
  try {
    return decodeURIComponent(raw).replace(/^\/+/, "");
  } catch {
    return raw.replace(/^\/+/, "");
  }
}

/** Valor estável para gravar: object path. URLs Firebase/Cloudinary legadas permanecem. */
export function persistStoragePath(
  storagePath: string | null | undefined,
  fallbackUrl?: string | null,
): string {
  const path = String(storagePath || "").trim();
  const fromPath = extractPublicImagesPath(path);
  if (fromPath) return fromPath;
  if (path && !isHttpUrl(path)) return path.replace(/^\/+/, "");
  const fallback = String(fallbackUrl || "").trim();
  const fromFallback = extractPublicImagesPath(fallback);
  if (fromFallback) return fromFallback;
  if (fallback && !isHttpUrl(fallback)) return fallback.replace(/^\/+/, "");
  return path || fallback;
}

export function previewUrlFromStoragePath(storagePath: string, apiBase: string): string {
  const base = String(apiBase || "").replace(/\/+$/, "");
  const clean = String(storagePath || "").replace(/^\/+/, "");
  return `${base}/public/images/${encodeURIComponent(clean)}`;
}

export function assertCroppedBlobWithinLimit(
  blob: Blob,
  maxBytes = ESTABLISHMENT_MEDIA_MAX_BYTES,
): void {
  if (!blob || blob.size <= 0) {
    throw new Error("Imagem recortada inválida.");
  }
  if (blob.size > maxBytes) {
    throw new Error("A imagem recortada ultrapassa o limite de 5 MB.");
  }
}

export function mediaErrorMessage(
  status: number,
  payload?: { error?: string; message?: string } | null,
): string {
  const apiText = String(payload?.error || payload?.message || "").trim();
  if (status === 401) return apiText || "Sessão expirada. Entre novamente.";
  if (status === 403) return apiText || "Você não tem permissão para esta galeria (403).";
  if (status === 404) {
    return apiText || "Mapeamento do estabelecimento não encontrado. A galeria não usa acervo global.";
  }
  if (status === 409) {
    return apiText || "Selecione a organização ativa para continuar (409).";
  }
  if (apiText) return apiText;
  return `Não foi possível concluir a operação da galeria (${status}).`;
}

export function withOrganizationHeader(
  headers: Record<string, string>,
  organizationId?: number | null,
): Record<string, string> {
  const next = { ...headers };
  const org = Number(organizationId);
  if (Number.isSafeInteger(org) && org > 0) {
    next["x-organization-id"] = String(org);
  } else {
    delete next["x-organization-id"];
  }
  return next;
}
