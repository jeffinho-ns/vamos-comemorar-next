"use client";

import { useEffect, useState } from "react";
import { MdContentCopy, MdCrop, MdDelete, MdEdit, MdFilter } from "react-icons/md";
import ImageCropModal from "@/app/components/ImageCropModal";
import { deleteEstablishmentAsset, mediaAssetPath } from "@/app/utils/establishmentMediaAssets";
import {
  previewUrlFromStoragePath,
  uploadEstablishmentAsset,
  type MediaAsset,
  type MediaModule,
} from "@/app/utils/establishmentMedia";

type EditorMode = "edit" | "crop" | "filters";

type Props = {
  asset: MediaAsset;
  establishmentId: number;
  canEdit: boolean;
  module?: MediaModule;
  organizationId?: number | null;
  onClose: () => void;
  onChanged: () => void;
};

export default function EstablishmentMediaAssetModal({
  asset,
  establishmentId,
  canEdit,
  module = "cardapio",
  organizationId,
  onClose,
  onChanged,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<EditorMode | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const path = mediaAssetPath(asset) || String(asset.storage_path || "");
  const previewUrl = previewUrlFromStoragePath(path);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy && !editor) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, editor, onClose]);

  async function copyPath() {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(true);
    } catch {
      setError("Não foi possível copiar o caminho.");
    }
  }

  async function saveEdited(blob: Blob) {
    setBusy(true);
    setError("");
    try {
      await uploadEstablishmentAsset({
        establishmentId,
        module,
        blob,
        filename: asset.original_filename || "imagem-editada.webp",
        organizationId,
      });
      setEditor(null);
      onChanged();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar a edição.");
      throw err;
    } finally {
      setBusy(false);
    }
  }

  async function removeAsset() {
    if (!canEdit) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await deleteEstablishmentAsset({
        establishmentId,
        assetId: asset.id,
        module,
        organizationId,
      });
      onChanged();
      onClose();
    } catch (err) {
      setConfirmingDelete(false);
      setError(err instanceof Error ? err.message : "Não foi possível excluir a imagem.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4" onClick={() => { if (!busy && !editor) onClose(); }}>
      <div
        className="w-full max-w-3xl rounded-2xl bg-white p-5 shadow-2xl space-y-4"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-asset-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="gallery-asset-title" className="text-lg font-bold text-gray-900">
              {asset.original_filename || "Imagem da galeria"}
            </h2>
            <p className="break-all text-xs text-gray-600">{path}</p>
          </div>
          <button type="button" className="rounded-lg bg-gray-900 px-3 py-1 font-semibold text-white" onClick={onClose}>
            Fechar
          </button>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={previewUrl} alt={asset.original_filename || "Imagem da galeria"} className="max-h-[50vh] w-full rounded-xl object-contain bg-gray-100" />

        {canEdit && (
          <p className="text-sm text-gray-600">
            Editar, recortar ou aplicar filtros salva uma nova imagem na galeria. A original continua disponível.
          </p>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {copied && <p role="status" className="text-sm text-green-700">Caminho copiado.</p>}

        <div className="flex flex-wrap gap-2">
          <button type="button" className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold" onClick={copyPath}>
            <MdContentCopy size={16} />
            Copiar caminho
          </button>
          {canEdit && (
            <>
              <button type="button" className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold" disabled={busy} onClick={() => setEditor("edit")}>
                <MdEdit size={16} />
                Editar
              </button>
              <button type="button" className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold" disabled={busy} onClick={() => setEditor("crop")}>
                <MdCrop size={16} />
                Recortar
              </button>
              <button type="button" className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold" disabled={busy} onClick={() => setEditor("filters")}>
                <MdFilter size={16} />
                Filtros
              </button>
              <button type="button" className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white" disabled={busy} onClick={removeAsset}>
                <MdDelete size={16} />
                {confirmingDelete ? "Confirmar exclusão" : "Excluir"}
              </button>
              {confirmingDelete && (
                <button type="button" className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold" disabled={busy} onClick={() => setConfirmingDelete(false)}>
                  Cancelar
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {editor && (
        <ImageCropModal
          isOpen
          imageSrc={previewUrl}
          defaultFullImage={editor !== "crop"}
          initialShowFilters={editor === "filters" || editor === "edit"}
          onClose={() => { if (!busy) setEditor(null); }}
          onCropComplete={saveEdited}
          aspectRatio={1}
        />
      )}
    </div>
  );
}
