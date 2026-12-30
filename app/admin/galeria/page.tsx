"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MdDelete, MdEdit, MdLink, MdSwapHoriz, MdUpload } from "react-icons/md";
import ImageCropModal from "@/app/components/ImageCropModal";
import EstablishmentMediaPicker from "@/app/components/EstablishmentMediaPicker";
import { getApiUrl } from "@/app/config/api";
import { mediaAuthHeaders, uploadSharedImageViaApi } from "@/app/utils/establishmentMedia";
import { useEntitlements } from "@/app/context/EntitlementsContext";
import AdminSaasGuard from "@/app/components/AdminSaasGuard";
import Gate from "@/app/components/Gate";
import { useSaasAccess } from "@/app/hooks/useSaasAccess";
import {
  SHARED_GALLERY_PREFIX_OPTIONS,
  isSharedGalleryPath,
  matchesGalleryPrefix,
  normalizeGalleryObjectPath,
} from "@/app/utils/legacyGallery";

type GalleryImage = {
  imageId?: number | null;
  filename: string;
  url?: string | null;
  thumbUrl?: string | null;
  mediumUrl?: string | null;
  fullUrl?: string | null;
  sourceType?: string;
  imageType?: string;
  usageCount?: number;
};

/** Alinha paths como `cardapio/items/<arquivo>` para cruzar Firebase + API. */
function normalizeGalleryKey(value: string): string {
  if (!value) return "";
  let s = value.trim().split("?")[0];
  if (s.includes("firebasestorage.googleapis.com")) {
    const m = s.match(/\/o\/([^?]+)/);
    if (m) {
      try {
        s = decodeURIComponent(m[1]);
      } catch {
        s = m[1];
      }
    }
  }
  s = s.replace(/^\/+/, "");
  return s;
}

/** Pasta de upload ao usar “pasta exibida”: `cardapio` sozinho vira itens do cardápio. */
function uploadTargetForPrefix(prefix: string): string {
  if (prefix === "cardapio") return "cardapio/items";
  return prefix;
}

function buildApiProxyImageUrl(apiUrl: string, objectPath: string): string {
  const base = String(apiUrl || "").replace(/\/+$/, "");
  const cleanPath = String(objectPath || "").replace(/^\/+/, "");
  return `${base}/public/images/${encodeURIComponent(cleanPath)}`;
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

function isFirebaseStorageUrl(value: string): boolean {
  return value.includes("firebasestorage.googleapis.com");
}

function pickGalleryPreviewUrl(
  apiUrl: string,
  storagePath: string,
  ...candidates: Array<string | null | undefined>
): string {
  for (const raw of candidates) {
    const value = String(raw || "").trim();
    if (!value) continue;
    // Prioriza URL direta recebida da API (inclui Firebase com alt=media).
    if (isHttpUrl(value)) return value;
  }

  return buildApiProxyImageUrl(apiUrl, storagePath);
}

function buildGalleryPreviewCandidates(
  apiUrl: string,
  storagePath: string,
  ...candidates: Array<string | null | undefined>
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (value?: string) => {
    const v = String(value || "").trim();
    if (!v || seen.has(v)) return;
    seen.add(v);
    out.push(v);
  };

  for (const raw of candidates) {
    const value = String(raw || "").trim();
    if (!value) continue;
    push(value);
  }

  // Só depois tenta proxy da API para reduzir 404 em lote.
  push(buildApiProxyImageUrl(apiUrl, storagePath));
  if (storagePath && !storagePath.includes("/")) {
    push(buildApiProxyImageUrl(apiUrl, `cardapio/items/${storagePath}`));
  }

  for (const raw of candidates) {
    const value = String(raw || "").trim();
    if (!value || !isFirebaseStorageUrl(value)) continue;
    const extracted = normalizeGalleryKey(value);
    if (extracted) push(buildApiProxyImageUrl(apiUrl, extracted));
  }

  return out;
}

const PAGE_SIZE = 10;

export default function AdminGaleriaPage() {
  if (process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED === 'true') return <ScopedGalleryPage />;
  return <LegacyGalleryPage />;
}

function ScopedGalleryPage() {
  const { canAccessCardapio, canEditCardapio, isSuperAdmin } = useSaasAccess();
  const { entitlements } = useEntitlements();
  const [legacy, setLegacy] = useState(false);
  const [houses, setHouses] = useState<{ id: number; name: string }[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(getApiUrl().replace(/\/+$/, '') + '/api/media/establishments?module=cardapio', {
      headers: mediaAuthHeaders(entitlements.organizationId), cache: 'no-store', signal: controller.signal,
    }).then(async response => {
      if (!response.ok) {
        const payload = await response.json().catch(() => null) as { error?: string; message?: string } | null;
        if (response.status === 403) throw new Error(payload?.error || payload?.message || 'Você não tem permissão para listar a galeria (403).');
        if (response.status === 409) throw new Error(payload?.error || payload?.message || 'Selecione a organização ativa para continuar (409).');
        throw new Error(payload?.error || payload?.message || 'Não foi possível carregar os estabelecimentos (' + response.status + ').');
      }
      const data = await response.json();
      const houses = Array.isArray(data.establishments) ? data.establishments as { id: number; name: string }[] : [];
      if (!controller.signal.aborted) {
        setHouses(houses);
        setSelected(houses.length === 1 ? Number(houses[0].id) : null);
      }
    }).catch(e => {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Erro ao carregar galeria.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [entitlements.organizationId]);
  if (legacy && isSuperAdmin) return <div><button type="button" onClick={() => setLegacy(false)}>Voltar à galeria por estabelecimento</button><LegacyGalleryPage /></div>;
  return <AdminSaasGuard allowed={canAccessCardapio}>
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Galeria de Imagens</h1>
      {isSuperAdmin && <button type="button" onClick={() => setLegacy(true)}>Abrir galeria legada</button>}
      {loading && <p role="status">Carregando estabelecimentos...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && houses.length === 0 && <p>Nenhum estabelecimento autorizado.</p>}
      {houses.length > 0 && <label className="block">Estabelecimento
        <select className="block border rounded p-2" value={selected ?? ''} onChange={e => { setSelected(Number(e.target.value) || null); setCopied(false); }}>
          <option value="">Selecione</option>
          {houses.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </label>}
      {selected !== null && <EstablishmentMediaPicker establishmentId={selected} canUpload={canEditCardapio}
        onSelect={(_asset, url) => { setCopied(false); navigator.clipboard.writeText(url).then(() => setCopied(true)).catch(() => setError('Não foi possível copiar o link.')); }} />}
      {copied && <p role="status">Link da imagem copiado.</p>}
    </div>
  </AdminSaasGuard>;
}

function LegacyGalleryPage() {
  const { canAccessCardapio } = useSaasAccess();
  const { entitlements } = useEntitlements();
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_API_URL_LOCAL ||
    "https://api.agilizaiapp.com.br";
  const API_BASE_URL = `${API_URL}/api/cardapio`;

  const storagePrefixOptions = SHARED_GALLERY_PREFIX_OPTIONS;

  const [galleryRows, setGalleryRows] = useState<GalleryImage[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [galleryError, setGalleryError] = useState("");
  const [usageOpen, setUsageOpen] = useState(false);
  const [usageLoading, setUsageLoading] = useState(false);
  const [usageTitle, setUsageTitle] = useState("");
  const [usageData, setUsageData] = useState<{
    error?: string;
    counts?: { total?: number; items?: number; bars?: number };
    matches?: {
      items?: Array<{ id?: number; name?: string; barName?: string; barId?: number }>;
      bars?: Array<{
        barId?: number;
        barName?: string;
        logoUrl?: string;
        coverImageUrl?: string;
        popupImageUrl?: string;
      }>;
    };
  } | null>(null);
  const [replaceFrom, setReplaceFrom] = useState("");
  const [replaceTo, setReplaceTo] = useState("");

  // edição/manipulação (gera uma variação e faz upload)
  const [cropOpen, setCropOpen] = useState(false);
  const [cropSrc, setCropSrc] = useState("");
  const [cropFolder, setCropFolder] = useState<string>("cardapio/items");
  const [storagePrefix, setStoragePrefix] = useState("cardapio/items");
  const [previewFailedPaths, setPreviewFailedPaths] = useState<Set<string>>(
    () => new Set(),
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return galleryRows;
    return galleryRows.filter((img) =>
      String(img.filename || "").toLowerCase().includes(q),
    );
  }, [galleryRows, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), totalPages));
  }, [totalPages]);

  const pageSlice = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const fetchImages = useCallback(async () => {
    setLoading(true);
    setPage(1);
    setPreviewFailedPaths(new Set());
    setGalleryError("");
    try {
      const headers = mediaAuthHeaders(entitlements.organizationId);
      const [galleryRes, listRes] = await Promise.all([
        fetch(`${API_BASE_URL}/gallery/images?limit=2000`, {
          method: "GET",
          headers,
          cache: "no-store",
        }),
        fetch(`${API_URL.replace(/\/+$/, "")}/api/images/list`, {
          method: "GET",
          headers,
          cache: "no-store",
        }),
      ]);

      if (!galleryRes.ok && !listRes.ok) {
        const payload = await galleryRes.json().catch(() => null) as { error?: string; message?: string } | null;
        throw new Error(
          payload?.error || payload?.message || `Não foi possível listar a galeria (${galleryRes.status}).`,
        );
      }

      const galleryData = galleryRes.ok ? await galleryRes.json() : { images: [] };
      const listData = listRes.ok ? await listRes.json() : { images: [] };
      const galleryImages: GalleryImage[] = Array.isArray(galleryData.images) ? galleryData.images : [];
      const listedImages: GalleryImage[] = Array.isArray(listData.images) ? listData.images : [];

      const byKey = new Map<string, GalleryImage>();
      for (const img of [...galleryImages, ...listedImages]) {
        const key = normalizeGalleryObjectPath(String(img.filename || img.url || ""));
        if (!key || !isSharedGalleryPath(key)) continue;
        const include =
          matchesGalleryPrefix(key, storagePrefix) ||
          ((storagePrefix === "cardapio/items" || storagePrefix === "cardapio") && !key.includes("/"));
        if (!include) continue;
        const previewUrl = pickGalleryPreviewUrl(
          API_URL,
          key,
          img.url,
          img.thumbUrl,
          img.mediumUrl,
          img.fullUrl,
        );
        byKey.set(key, {
          ...img,
          filename: key,
          url: previewUrl,
          thumbUrl: previewUrl,
          mediumUrl: img.mediumUrl || previewUrl,
          fullUrl: img.fullUrl || previewUrl,
        });
      }

      const rows = Array.from(byKey.values()).sort((a, b) =>
        String(a.filename).localeCompare(String(b.filename), undefined, {
          sensitivity: "base",
        }),
      );
      setGalleryRows(rows);
    } catch (err) {
      console.error("Erro ao buscar imagens da galeria:", err);
      setGalleryRows([]);
      setGalleryError(err instanceof Error ? err.message : "Erro ao buscar imagens da galeria.");
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, API_URL, storagePrefix, entitlements.organizationId]);

  const openUsage = useCallback(
    async (value: string) => {
      setUsageOpen(true);
      setUsageLoading(true);
      setUsageTitle(value);
      setUsageData(null);
      try {
        const res = await fetch(
          `${API_BASE_URL}/gallery/usage/${encodeURIComponent(value)}`,
          { headers: mediaAuthHeaders(entitlements.organizationId), cache: "no-store" },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || "Erro ao buscar uso");
        setUsageData(data);
      } catch (e) {
        console.error(e);
        setUsageData({ error: e instanceof Error ? e.message : "Erro" });
      } finally {
        setUsageLoading(false);
      }
    },
    [API_BASE_URL, entitlements.organizationId],
  );

  const runReplace = useCallback(async () => {
    const from = replaceFrom.trim();
    const to = replaceTo.trim();
    if (!from || !to) {
      alert("Preencha FROM e TO para substituir.");
      return;
    }
    if (
      !confirm(
        `Substituir referências?\n\nFROM: ${from}\nTO: ${to}\n\nIsso vai atualizar menu_items e bars no banco.`,
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/gallery/replace`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...mediaAuthHeaders(entitlements.organizationId) },
        body: JSON.stringify({ from, to }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Erro ao substituir");
      alert(
        `Substituição concluída.\nAtualizações: ${JSON.stringify(data.updated)}`,
      );
      setReplaceFrom("");
      setReplaceTo("");
      await fetchImages();
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : "Erro ao substituir");
    }
  }, [API_BASE_URL, fetchImages, replaceFrom, replaceTo, entitlements.organizationId]);

  useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const pickFile = useCallback((folder: string) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = (e) => {
        const files = (e.target as HTMLInputElement).files;
        if (!files?.[0]) return;
        const tempUrl = URL.createObjectURL(files[0]);
        setCropFolder(folder);
        setCropSrc(tempUrl);
        setCropOpen(true);
      };
      input.click();
  }, []);

  const createVariantFromUrl = useCallback(
    async (imageUrl: string | null | undefined) => {
      if (!imageUrl) return;
      try {
        setCropFolder(uploadTargetForPrefix(storagePrefix));
        // Evitar download duplicado via fetch()+blob().
        // O modal já carrega a imagem diretamente (com crossOrigin quando aplicável).
        setCropSrc(imageUrl);
        setCropOpen(true);
      } catch (err) {
        console.error("Erro ao carregar imagem para edição:", err);
        alert("Não foi possível abrir a imagem para edição.");
      }
    },
    [storagePrefix],
  );

  const handleCropComplete = useCallback(
    async (blob: Blob) => {
      setUploading(true);
      try {
        const mimeType = blob.type || "image/png";
        const fileExt = mimeType === "image/webp" ? "webp" : mimeType === "image/jpeg" ? "jpg" : "png";
        const file = new File([blob], `galeria.${fileExt}`, {
          type: mimeType,
        });
        await uploadSharedImageViaApi({
          file,
          filename: file.name,
          folder: cropFolder,
          organizationId: entitlements.organizationId,
          apiOrigin: API_URL,
        });
        await fetchImages();
      } catch (err) {
        console.error("Erro ao enviar imagem:", err);
        alert(err instanceof Error ? err.message : "Erro ao enviar imagem.");
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [API_URL, cropFolder, entitlements.organizationId, fetchImages],
  );

  const handleDelete = useCallback(
    async (filename: string) => {
      if (
        !confirm(
          `Tem certeza que deseja deletar a imagem "${filename}"?\n\nIsso pode falhar se ela estiver sendo usada em algum lugar.`,
        )
      ) {
        return;
      }
      try {
        const res = await fetch(
          `${API_BASE_URL}/gallery/images/${encodeURIComponent(filename)}`,
          {
            method: "DELETE",
            headers: mediaAuthHeaders(entitlements.organizationId),
          },
        );
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.message || data?.error || "Erro ao deletar imagem");
        }
        await fetchImages();
      } catch (err) {
        console.error("Erro ao deletar imagem:", err);
        alert(err instanceof Error ? err.message : "Erro ao deletar imagem");
      }
    },
    [API_BASE_URL, fetchImages, entitlements.organizationId],
  );

  return (
    <AdminSaasGuard allowed={canAccessCardapio}>
      <div className="p-6 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Galeria de Imagens</h1>
            <p className="text-sm text-gray-600">
              Lista o acervo compartilhado pela API autenticada. Arquivos privados
              (perfil, RH, detalhes operacionais e flyers) não entram nesta galeria.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Gate permission="cardapio:update">
            <button
              onClick={() => pickFile("cardapio/items")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              disabled={uploading}
            >
              <MdUpload size={20} />
              Upload (Itens)
            </button>
            </Gate>
            <Gate permission="cardapio:update">
            <button
              onClick={() => pickFile("cardapio/bars")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              disabled={uploading}
            >
              <MdUpload size={20} />
              Upload (Bares)
            </button>
            <button
              onClick={() => pickFile(uploadTargetForPrefix(storagePrefix))}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold"
              disabled={uploading}
              title={`Enviar para: ${uploadTargetForPrefix(storagePrefix)}`}
            >
              <MdUpload size={20} />
              Upload (pasta exibida)
            </button>
            </Gate>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="flex flex-col gap-1 text-sm text-gray-700 sm:min-w-[280px]">
            <span className="font-semibold text-gray-900">Pasta do acervo</span>
            <select
              value={storagePrefix}
              onChange={(e) => setStoragePrefix(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {storagePrefixOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <div className="relative flex-1">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome do arquivo..."
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={fetchImages}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gray-900 hover:bg-black text-white font-semibold"
            disabled={loading}
          >
            Atualizar
          </button>
        </div>

        <div className="border border-gray-200 rounded-xl p-4 bg-white space-y-3">
          <div className="flex items-center gap-2 text-gray-900 font-bold">
            <MdSwapHoriz size={20} />
            Substituir imagem (em massa)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              value={replaceFrom}
              onChange={(e) => setReplaceFrom(e.target.value)}
              placeholder="FROM (filename ou URL antiga)"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              value={replaceTo}
              onChange={(e) => setReplaceTo(e.target.value)}
              placeholder="TO (filename ou URL nova)"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={runReplace}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-semibold"
              disabled={uploading}
            >
              Aplicar substituição
            </button>
          </div>
          <div className="text-xs text-gray-600">
            Dica: você pode colar uma URL do Firebase/Cloudinary ou apenas o filename/objectPath.
          </div>
        </div>

        {uploading && <p role="status" className="text-sm text-blue-700">Enviando imagem...</p>}
        {galleryError && <p role="alert" className="text-sm text-red-600">{galleryError}</p>}
        {loading ? (
          <div className="text-gray-600">Carregando imagens...</div>
        ) : galleryError ? null : filtered.length === 0 ? (
          <div className="text-gray-600">Nenhuma imagem encontrada.</div>
        ) : (
          <>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-gray-700">
              <span>
                <b>{filtered.length}</b> arquivo(s) com filtro — página{" "}
                <b>{page}</b> de <b>{totalPages}</b> ({PAGE_SIZE} por página)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || loading}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages || loading}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {pageSlice.map((img) => {
              const fallbackCandidates = buildGalleryPreviewCandidates(
                API_URL,
                img.filename,
                img.url,
                img.thumbUrl,
                img.mediumUrl,
                img.fullUrl,
              );
              const url = img.url || fallbackCandidates[0] || "";
              return (
                <div
                  key={img.filename}
                  className="group border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow bg-white"
                >
                  <div className="relative aspect-square bg-gray-100">
                    {url && !previewFailedPaths.has(img.filename) ? (
                      <img
                        src={url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        data-fallback-index="0"
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={(e) => {
                          const imgEl = e.currentTarget;
                          const currentIndex = Number(
                            (imgEl?.dataset?.fallbackIndex as string | undefined) || "0",
                          );
                          const nextIndex = currentIndex + 1;
                          const next = fallbackCandidates[nextIndex];
                          if (next) {
                            if (imgEl) {
                              imgEl.dataset.fallbackIndex = String(nextIndex);
                              imgEl.src = next;
                            }
                            return;
                          }
                          setPreviewFailedPaths((prev) => new Set([...Array.from(prev), img.filename]));
                        }}
                      />
                    ) : previewFailedPaths.has(img.filename) ? (
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-amber-700 text-center px-2">
                        Preview indisponível (regras, arquivo ou token). Path no Storage está listado.
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400 text-center px-2">
                        Carregando preview…
                      </div>
                    )}
                  </div>

                  <div className="p-2 space-y-2">
                    <div className="text-xs font-medium text-gray-800 truncate">
                      {img.filename}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openUsage(img.url || img.filename)}
                        className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold"
                        title="Ver onde está sendo usada"
                        disabled={uploading}
                      >
                        <MdLink size={16} />
                      </button>
                      <button
                        onClick={() => createVariantFromUrl(img.fullUrl || img.url)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold"
                        title="Criar variação (editar/manipular)"
                        disabled={!img.url || uploading}
                      >
                        <MdEdit size={16} />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(img.filename)}
                        className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                        title="Excluir"
                        disabled={uploading}
                      >
                        <MdDelete size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          </>
        )}

        {usageOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setUsageOpen(false)}
          >
            <div
              className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-lg font-bold text-gray-900">
                    Uso da imagem
                  </div>
                  <div className="text-xs text-gray-600 break-all">
                    {usageTitle}
                  </div>
                </div>
                <button
                  className="px-3 py-1 rounded-lg bg-gray-900 text-white font-semibold"
                  onClick={() => setUsageOpen(false)}
                >
                  Fechar
                </button>
              </div>

              {usageLoading ? (
                <div className="text-gray-700">Carregando...</div>
              ) : usageData?.error ? (
                <div className="text-red-600">{String(usageData.error)}</div>
              ) : (
                <div className="space-y-4">
                  <div className="text-sm text-gray-700">
                    Total:{" "}
                    <b>
                      {usageData?.counts?.total ?? 0}
                    </b>{" "}
                    (itens: {usageData?.counts?.items ?? 0}, bares:{" "}
                    {usageData?.counts?.bars ?? 0})
                  </div>

                  <div className="space-y-2">
                    <div className="font-bold text-gray-900">Itens</div>
                    <div className="max-h-56 overflow-auto border border-gray-200 rounded-lg">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left p-2">ID</th>
                            <th className="text-left p-2">Item</th>
                            <th className="text-left p-2">Bar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(usageData?.matches?.items || []).map((row) => (
                            <tr key={row.id} className="border-t">
                              <td className="p-2">{row.id}</td>
                              <td className="p-2">{row.name}</td>
                              <td className="p-2">{row.barName || row.barId}</td>
                            </tr>
                          ))}
                          {(usageData?.matches?.items || []).length === 0 && (
                            <tr>
                              <td className="p-2 text-gray-500" colSpan={3}>
                                Nenhum item usando essa imagem.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="font-bold text-gray-900">Bares</div>
                    <div className="max-h-56 overflow-auto border border-gray-200 rounded-lg">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left p-2">ID</th>
                            <th className="text-left p-2">Bar</th>
                            <th className="text-left p-2">Campos</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(usageData?.matches?.bars || []).map((row) => (
                            <tr key={row.barId} className="border-t">
                              <td className="p-2">{row.barId}</td>
                              <td className="p-2">{row.barName}</td>
                              <td className="p-2">
                                {row.logoUrl ? "logo " : ""}
                                {row.coverImageUrl ? "capa " : ""}
                                {row.popupImageUrl ? "popup " : ""}
                              </td>
                            </tr>
                          ))}
                          {(usageData?.matches?.bars || []).length === 0 && (
                            <tr>
                              <td className="p-2 text-gray-500" colSpan={3}>
                                Nenhum bar usando essa imagem.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <ImageCropModal
          isOpen={cropOpen}
          imageSrc={cropSrc}
          onClose={() => {
            if (cropSrc?.startsWith("blob:")) {
              URL.revokeObjectURL(cropSrc);
            }
            setCropOpen(false);
            setCropSrc("");
          }}
          onCropComplete={handleCropComplete}
          aspectRatio={1}
        />
      </div>
    </AdminSaasGuard>
  );
}

