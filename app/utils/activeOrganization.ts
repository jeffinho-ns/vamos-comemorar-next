/**
 * Organização ativa publicada pelo EntitlementsContext.
 * Não inventa org: só guarda o ID já resolvido pelo contrato ou escolhido pelo usuário
 * entre as organizações que a API devolveu.
 */

const STORAGE_KEY = "activeOrganizationId";
export const ORGANIZATION_CHANGED_EVENT = "organization:changed";

let activeOrganizationId: number | null = null;

function notifyOrganizationChanged(): void {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  window.dispatchEvent(new Event(ORGANIZATION_CHANGED_EVENT));
}

function persist(org: number | null): void {
  if (typeof window === "undefined") return;
  try {
    if (org) window.sessionStorage.setItem(STORAGE_KEY, String(org));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage indisponível */
  }
}

function readStored(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const org = Number(raw);
    return Number.isSafeInteger(org) && org > 0 ? org : null;
  } catch {
    return null;
  }
}

export function setActiveOrganizationId(organizationId: number | null | undefined): void {
  const org = Number(organizationId);
  const next = Number.isSafeInteger(org) && org > 0 ? org : null;
  const previous = activeOrganizationId ?? readStored();
  activeOrganizationId = next;
  persist(activeOrganizationId);
  if (previous !== next) notifyOrganizationChanged();
}

export function readActiveOrganizationId(): number | null {
  if (activeOrganizationId) return activeOrganizationId;
  const stored = readStored();
  if (stored) activeOrganizationId = stored;
  return activeOrganizationId;
}
