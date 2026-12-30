/**
 * Helpers da galeria de mídia por estabelecimento.
 * Persistência usa storage_path (object path). Preview pode usar /public/images/.
 * A flag da galeria nova NÃO substitui autenticação nas telas admin.
 */

import { getApiUrl } from "@/app/config/api";
import { authHeaders, readAuthToken } from "@/app/utils/readAuthToken";
import { readActiveOrganizationId } from "@/app/utils/activeOrganization";
import { isPrivateMediaPath } from "@/app/utils/legacyGallery";
import {
  ESTABLISHMENT_MEDIA_MAX_BYTES,
  assertCroppedBlobWithinLimit,
  classifyEstablishmentMediaFlow,
  isEstablishmentMediaEnabled,
  isEstablishmentMediaEnabledFor,
  parseEstablishmentMediaAllowlist,
  persistStoragePath,
  previewUrlFromStoragePath as previewUrlFromStoragePathCore,
  mediaErrorMessage,
  shouldUseEstablishmentMediaCatalog,
  withOrganizationHeader,
  type EstablishmentMediaFlow,
} from "@/app/utils/establishmentMediaCore";

export {
  ESTABLISHMENT_MEDIA_MAX_BYTES,
  assertCroppedBlobWithinLimit,
  classifyEstablishmentMediaFlow,
  isEstablishmentMediaEnabled,
  isEstablishmentMediaEnabledFor,
  parseEstablishmentMediaAllowlist,
  persistStoragePath,
  mediaErrorMessage,
  shouldUseEstablishmentMediaCatalog,
};
export type { EstablishmentMediaFlow };

export type MediaModule = "cardapio" | "eventos";

export type MediaAsset = {
  id: string | number;
  establishment_id: number;
  storage_path: string;
  original_filename: string | null;
  url?: string;
};

export function previewUrlFromStoragePath(
  storagePath: string,
  apiBase: string = getApiUrl(),
): string {
  return previewUrlFromStoragePathCore(storagePath, apiBase);
}

export async function readMediaError(response: Response): Promise<string> {
  const payload = await response.json().catch(() => null) as { error?: string; message?: string } | null;
  return mediaErrorMessage(response.status, payload);
}

function resolveOrganizationId(organizationId?: number | null): number | null {
  if (organizationId != null) {
    const org = Number(organizationId);
    return Number.isSafeInteger(org) && org > 0 ? org : null;
  }
  return readActiveOrganizationId();
}

/**
 * Headers admin: cookie/token via authHeaders().
 * Envia x-organization-id só quando a organização ativa já existe no contexto.
 * Usar mesmo com a flag da galeria nova desligada.
 */
export function mediaAuthHeaders(organizationId?: number | null): HeadersInit {
  return withOrganizationHeader(
    { ...(authHeaders() as Record<string, string>) },
    resolveOrganizationId(organizationId),
  );
}

export function requireMediaAuthHeaders(organizationId?: number | null): HeadersInit {
  if (!readAuthToken()) {
    throw new Error("Sessão expirada. Entre novamente.");
  }
  return mediaAuthHeaders(organizationId);
}

export function mediaApiBase(): string {
  return getApiUrl().replace(/\/+$/, "");
}

export async function resolveCanonicalEstablishmentId(options: {
  kind: "bar" | "place";
  id: number;
  module: MediaModule;
  organizationId?: number | null;
  signal?: AbortSignal;
}): Promise<number> {
  const { kind, id, module, organizationId, signal } = options;
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("Selecione um estabelecimento válido.");
  }
  const path =
    kind === "bar"
      ? `/api/media/cardapio-bars/${id}/establishment`
      : `/api/media/event-places/${id}/establishment`;
  const response = await fetch(`${mediaApiBase()}${path}?module=${encodeURIComponent(module)}`, {
    headers: requireMediaAuthHeaders(organizationId),
    cache: "no-store",
    signal,
  });
  if (!response.ok) {
    throw new Error(await readMediaError(response));
  }
  const data = await response.json();
  const canonical = Number(data?.establishmentId);
  if (!Number.isSafeInteger(canonical) || canonical <= 0) {
    throw new Error("Mapeamento do estabelecimento não encontrado. A galeria não usa acervo global.");
  }
  return canonical;
}

export type MediaEstablishmentOption = { id: number; name: string };

export async function listAuthorizedMediaEstablishments(options: {
  module: MediaModule;
  organizationId?: number | null;
  signal?: AbortSignal;
}): Promise<{ status: number; establishments: MediaEstablishmentOption[]; message: string }> {
  const response = await fetch(
    `${mediaApiBase()}/api/media/establishments?module=${encodeURIComponent(options.module)}`,
    {
      headers: requireMediaAuthHeaders(options.organizationId),
      cache: "no-store",
      signal: options.signal,
    },
  );
  if (!response.ok) {
    return {
      status: response.status,
      establishments: [],
      message: await readMediaError(response),
    };
  }
  const data = await response.json() as { establishments?: MediaEstablishmentOption[] };
  const establishments = (Array.isArray(data.establishments) ? data.establishments : [])
    .map((house) => ({ id: Number(house.id), name: String(house.name || "") }))
    .filter((house) => Number.isSafeInteger(house.id) && house.id > 0 && isEstablishmentMediaEnabledFor(house.id));
  return { status: 200, establishments, message: "" };
}

async function readMediaStatus(
  path: string,
  organizationId: number | null | undefined,
  signal?: AbortSignal,
): Promise<{ status: number; message: string; json: unknown }> {
  const response = await fetch(`${mediaApiBase()}${path}`, {
    headers: requireMediaAuthHeaders(organizationId),
    cache: "no-store",
    signal,
  });
  const json = await response.json().catch(() => null);
  return {
    status: response.status,
    message: response.ok ? "" : mediaErrorMessage(response.status, json as { error?: string; message?: string } | null),
    json,
  };
}

export type EstablishmentMediaDecision =
  | { mode: "legacy" }
  | { mode: "scoped"; establishmentId: number }
  | { mode: "deny"; message: string };

/**
 * Decide legado vs catálogo novo. A variável pública não basta: a API confirma.
 * Casa fora da allowlist permanece no legado. Recusa 401/403/409 não abre acervo global.
 */
export async function decideEstablishmentMediaFlow(options: {
  module: MediaModule;
  organizationId?: number | null;
  signal?: AbortSignal;
  establishmentId?: number | null;
  kind?: "bar" | "place";
  legacyId?: number | null;
}): Promise<EstablishmentMediaDecision> {
  const allowlist = parseEstablishmentMediaAllowlist();
  const catalogEnabled = shouldUseEstablishmentMediaCatalog();
  if (!catalogEnabled || allowlist.status !== "ok") return { mode: "legacy" };

  let listed: { status: number; establishments: MediaEstablishmentOption[]; message: string };
  try {
    listed = await listAuthorizedMediaEstablishments({
      module: options.module,
      organizationId: options.organizationId,
      signal: options.signal,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    return {
      mode: "deny",
      message: error instanceof Error ? error.message : "Sessão expirada. Entre novamente.",
    };
  }
  const listedIds = listed.establishments.map((house) => house.id);

  let mappingStatus: number | null = null;
  let canonicalId = options.establishmentId != null ? Number(options.establishmentId) : null;
  if (options.kind && options.legacyId != null) {
    const legacyId = Number(options.legacyId);
    if (!Number.isSafeInteger(legacyId) || legacyId <= 0) {
      return { mode: "deny", message: "Selecione um estabelecimento válido." };
    }
    const path =
      options.kind === "bar"
        ? `/api/media/cardapio-bars/${legacyId}/establishment`
        : `/api/media/event-places/${legacyId}/establishment`;
    const mapped = await readMediaStatus(
      `${path}?module=${encodeURIComponent(options.module)}`,
      options.organizationId,
      options.signal,
    );
    mappingStatus = mapped.status;
    const mappedId = Number((mapped.json as { establishmentId?: number } | null)?.establishmentId);
    canonicalId = mapped.status === 200 && Number.isSafeInteger(mappedId) && mappedId > 0 ? mappedId : null;
    if (mapped.status !== 200 && mapped.status !== 404 && mapped.status !== 401 && mapped.status !== 403 && mapped.status !== 409) {
      return { mode: "deny", message: mapped.message };
    }
  }

  let assetsStatus: number | null = null;
  let assetsMessage = "";
  if (
    canonicalId &&
    isEstablishmentMediaEnabledFor(canonicalId) &&
    listedIds.includes(canonicalId) &&
    (mappingStatus == null || mappingStatus === 200)
  ) {
    const assets = await readMediaStatus(
      `/api/media/establishments/${canonicalId}/assets?module=${encodeURIComponent(options.module)}&page=1&limit=1`,
      options.organizationId,
      options.signal,
    );
    assetsStatus = assets.status;
    assetsMessage = assets.message;
  }

  const mode = classifyEstablishmentMediaFlow({
    catalogEnabled,
    allowlistIds: allowlist.ids,
    listStatus: listed.status,
    listedIds,
    mappingStatus,
    canonicalId,
    assetsStatus,
  });
  if (mode === "legacy") return { mode: "legacy" };
  if (mode === "scoped" && canonicalId) return { mode: "scoped", establishmentId: canonicalId };
  return {
    mode: "deny",
    message: assetsMessage || listed.message || "A galeria não usa acervo global.",
  };
}

export async function uploadEstablishmentAsset(options: {
  establishmentId: number;
  module: MediaModule;
  blob: Blob;
  filename: string;
  organizationId?: number | null;
  signal?: AbortSignal;
}): Promise<MediaAsset> {
  const { establishmentId, module, blob, filename, organizationId, signal } = options;
  if (!Number.isSafeInteger(establishmentId) || establishmentId <= 0) {
    throw new Error("Selecione um estabelecimento válido.");
  }
  assertCroppedBlobWithinLimit(blob);
  const body = new FormData();
  body.append("image", blob, filename || "imagem.png");
  const response = await fetch(
    `${mediaApiBase()}/api/media/establishments/${establishmentId}/assets?module=${encodeURIComponent(module)}`,
    {
      method: "POST",
      headers: requireMediaAuthHeaders(organizationId),
      body,
      signal,
    },
  );
  if (!response.ok) {
    throw new Error(await readMediaError(response));
  }
  const data = await response.json() as { asset?: MediaAsset };
  const asset = data?.asset;
  if (!asset || Number(asset.establishment_id) !== establishmentId) {
    throw new Error("Estabelecimento divergente no cadastro da imagem.");
  }
  if (!asset.storage_path) {
    throw new Error("A API não retornou o caminho da imagem.");
  }
  return asset;
}

export async function uploadEventImageToCatalog(options: {
  file: Blob;
  filename: string;
  placeId: number;
  source?: "place" | "bar";
  organizationId?: number | null;
}): Promise<{ storagePath: string; previewUrl: string }> {
  const source = options.source || "place";
  const establishmentId = await resolveCanonicalEstablishmentId({
    kind: source,
    id: options.placeId,
    module: "eventos",
    organizationId: options.organizationId,
  });
  const asset = await uploadEstablishmentAsset({
    establishmentId,
    module: "eventos",
    blob: options.file,
    filename: options.filename,
    organizationId: options.organizationId,
  });
  return {
    storagePath: persistStoragePath(asset.storage_path),
    previewUrl: previewUrlFromStoragePath(asset.storage_path),
  };
}

export type SharedLegacyUploadResult = {
  filename: string;
  persistValue: string;
  previewUrl: string;
};

/**
 * Upload do acervo compartilhado com flag OFF.
 * Sempre passa pela API autenticada; a flag NÃO libera upload client-side no Firebase.
 */
export async function uploadSharedImageViaApi(options: {
  file: Blob;
  filename: string;
  folder: string;
  organizationId?: number | null;
  apiOrigin?: string;
  type?: string;
}): Promise<SharedLegacyUploadResult> {
  const folder = String(options.folder || "").replace(/^\/+/, "").replace(/\/+$/, "");
  if (!folder) {
    throw new Error("Pasta de upload inválida.");
  }
  if (isPrivateMediaPath(folder) || isPrivateMediaPath(`${folder}/arquivo`)) {
    throw new Error("Arquivos privados não entram no acervo compartilhado.");
  }
  assertCroppedBlobWithinLimit(options.file);
  const body = new FormData();
  body.append("image", options.file, options.filename || "imagem.png");
  body.append("folder", folder);
  if (options.type) body.append("type", options.type);
  const origin = String(options.apiOrigin || mediaApiBase()).replace(/\/+$/, "");
  const response = await fetch(`${origin}/api/images/upload`, {
    method: "POST",
    headers: requireMediaAuthHeaders(options.organizationId),
    body,
  });
  if (!response.ok) {
    throw new Error(await readMediaError(response));
  }
  const data = await response.json() as {
    filename?: string;
    url?: string;
    fullUrl?: string;
    mediumUrl?: string;
    thumbUrl?: string;
  };
  const filename = persistStoragePath(data.filename, data.fullUrl || data.url);
  if (!filename) {
    throw new Error("A API não retornou o caminho da imagem.");
  }
  const previewUrl =
    (typeof data.fullUrl === "string" && data.fullUrl.trim()) ||
    (typeof data.url === "string" && data.url.trim()) ||
    previewUrlFromStoragePath(filename, origin);
  return { filename, persistValue: filename, previewUrl };
}
