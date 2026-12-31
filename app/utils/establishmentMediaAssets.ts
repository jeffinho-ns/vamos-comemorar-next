import {
  mediaApiBase,
  readMediaError,
  requireMediaAuthHeaders,
  type MediaAsset,
  type MediaModule,
} from "@/app/utils/establishmentMedia";

export async function deleteEstablishmentAsset(options: {
  establishmentId: number;
  assetId: string | number;
  module?: MediaModule;
  organizationId?: number | null;
}): Promise<void> {
  const establishmentId = Number(options.establishmentId);
  const assetId = Number(options.assetId);
  if (!Number.isSafeInteger(establishmentId) || establishmentId <= 0) {
    throw new Error("Selecione um estabelecimento válido.");
  }
  if (!Number.isSafeInteger(assetId) || assetId <= 0) {
    throw new Error("Imagem inválida.");
  }
  const moduleKey = options.module || "cardapio";
  const response = await fetch(
    `${mediaApiBase()}/api/media/establishments/${establishmentId}/assets/${assetId}?module=${encodeURIComponent(moduleKey)}`,
    {
      method: "DELETE",
      headers: requireMediaAuthHeaders(options.organizationId),
    },
  );
  if (!response.ok) {
    throw new Error(await readMediaError(response));
  }
}

export function mediaAssetPath(asset: Pick<MediaAsset, "storage_path">): string {
  return String(asset.storage_path || "").replace(/^\/+/, "");
}
