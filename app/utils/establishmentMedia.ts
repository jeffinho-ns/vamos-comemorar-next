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
  isEstablishmentMediaEnabled,
  persistStoragePath,
  previewUrlFromStoragePath as previewUrlFromStoragePathCore,
  mediaErrorMessage,
  withOrganizationHeader,
} from "@/app/utils/establishmentMediaCore";

export {
  ESTABLISHMENT_MEDIA_MAX_BYTES,
  assertCroppedBlobWithinLimit,
  isEstablishmentMediaEnabled,
  persistStoragePath,
  mediaErrorMessage,
};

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
