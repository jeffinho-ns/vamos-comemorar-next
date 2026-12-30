/**
 * Prefixos e filtros da galeria compartilhada legado.
 * Arquivos privados (perfil, RH, detalhes operacionais, flyers) ficam de fora.
 */

export const SHARED_GALLERY_PREFIX_OPTIONS: { value: string; label: string }[] = [
  { value: "cardapio/items", label: "cardapio/items — itens do cardápio" },
  { value: "cardapio/bars", label: "cardapio/bars — bares" },
  { value: "cardapio", label: "cardapio/ — itens e bares" },
  { value: "events", label: "events/" },
  { value: "places", label: "places/ — logos e fotos da casa" },
  { value: "executive-events", label: "executive-events/" },
];

const PRIVATE_PREFIXES = [
  "users/",
  "rh/",
  "rh-ideia/",
  "operational-details/",
  "flyers/",
  "whatsapp/",
  "migrations/",
  "smoke-test/",
];

export function normalizeGalleryObjectPath(value: string): string {
  let path = String(value || "").trim().split("?")[0];
  if (!path) return "";
  if (path.includes("firebasestorage.googleapis.com")) {
    const match = path.match(/\/o\/([^?]+)/);
    if (match?.[1]) {
      try {
        path = decodeURIComponent(match[1]);
      } catch {
        path = match[1];
      }
    }
  }
  const marker = "/public/images/";
  const idx = path.indexOf(marker);
  if (idx >= 0) {
    path = path.slice(idx + marker.length);
    try {
      path = decodeURIComponent(path);
    } catch {
      /* keep raw */
    }
  }
  return path.replace(/^\/+/, "");
}

export function isPrivateMediaPath(value: string): boolean {
  const path = normalizeGalleryObjectPath(value).toLowerCase();
  if (!path) return false;
  return PRIVATE_PREFIXES.some((prefix) => path === prefix.slice(0, -1) || path.startsWith(prefix));
}

export function isSharedGalleryPath(value: string): boolean {
  const path = normalizeGalleryObjectPath(value);
  if (!path) return false;
  return !isPrivateMediaPath(path);
}

export function matchesGalleryPrefix(value: string, prefix: string): boolean {
  const path = normalizeGalleryObjectPath(value);
  const cleanPrefix = String(prefix || "").replace(/^\/+/, "").replace(/\/+$/, "");
  if (!path || !cleanPrefix) return false;
  if (cleanPrefix === "cardapio") {
    return path === "cardapio" || path.startsWith("cardapio/");
  }
  return path === cleanPrefix || path.startsWith(`${cleanPrefix}/`);
}
