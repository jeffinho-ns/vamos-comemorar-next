/**
 * Resolvedor público de imagens de eventos e casas.
 * Object paths (incluindo media/establishments/...) usam o proxy /public/images/.
 * URLs http(s) antigas e basenames legado permanecem no CDN antigo.
 * Não envia token.
 */

import { getPublicApiUrl } from "../../lib/publicApiUrl";

const DEFAULT_LEGACY_BASE = "https://grupoideiaum.com.br/cardapio-agilizaiapp/";

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

export function publicImagesProxyUrl(
  objectPath: string,
  apiBase: string = getPublicApiUrl(),
): string {
  const base = String(apiBase || "").replace(/\/+$/, "");
  const clean = String(objectPath || "").replace(/^\/+/, "");
  return `${base}/public/images/${encodeURIComponent(clean)}`;
}

export function isObjectPathWithSlash(value: string): boolean {
  const trimmed = String(value || "").trim().replace(/^\/+/, "");
  if (!trimmed || isHttpUrl(trimmed)) return false;
  return trimmed.includes("/");
}

export function resolvePublicImageUrl(
  value?: string | null,
  options?: {
    placeholder?: string;
    legacyBase?: string;
    apiBase?: string;
  },
): string {
  const placeholder = options?.placeholder ?? "/placeholder-cardapio.svg";
  const legacyBase = options?.legacyBase ?? DEFAULT_LEGACY_BASE;
  if (!value || typeof value !== "string") return placeholder;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined" || trimmed === "NULL") {
    return placeholder;
  }
  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;
  if (isHttpUrl(trimmed)) return trimmed;
  if (trimmed.includes("/public/images/")) {
    const marker = "/public/images/";
    const raw = trimmed.slice(trimmed.indexOf(marker) + marker.length).split("?")[0];
    try {
      return publicImagesProxyUrl(decodeURIComponent(raw), options?.apiBase);
    } catch {
      return publicImagesProxyUrl(raw, options?.apiBase);
    }
  }
  if (trimmed.startsWith("media/establishments/") || isObjectPathWithSlash(trimmed)) {
    return publicImagesProxyUrl(trimmed.replace(/^\/+/, ""), options?.apiBase);
  }
  const basename = trimmed.replace(/^\/+/, "");
  return `${legacyBase}${basename}`;
}

export function resolvePlaceLogoUrl(
  logo?: string | null,
  options?: {
    placeholder?: string;
    apiBase?: string;
  },
): string {
  const placeholder = options?.placeholder ?? "/images/default-logo.png";
  const apiBase = String(options?.apiBase || getPublicApiUrl()).replace(/\/+$/, "");
  if (!logo || typeof logo !== "string") return placeholder;
  const trimmed = logo.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return placeholder;
  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;
  if (isHttpUrl(trimmed)) return trimmed;
  if (trimmed.startsWith("media/establishments/") || isObjectPathWithSlash(trimmed) || trimmed.includes("/public/images/")) {
    return resolvePublicImageUrl(trimmed, { placeholder, apiBase, legacyBase: `${apiBase}/uploads/` });
  }
  return `${apiBase}/uploads/${trimmed.replace(/^\/+/, "")}`;
}
