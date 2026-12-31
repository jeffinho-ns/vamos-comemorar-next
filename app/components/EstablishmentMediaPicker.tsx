'use client';

import { useEffect, useState, useRef } from 'react';
import ImageCropModal from './ImageCropModal';
import EstablishmentMediaAssetModal from './EstablishmentMediaAssetModal';
import { useEntitlements } from '@/app/context/EntitlementsContext';
import {
  ESTABLISHMENT_MEDIA_MAX_BYTES,
  assertCroppedBlobWithinLimit,
  mediaApiBase,
  mediaErrorMessage,
  previewUrlFromStoragePath,
  readMediaError,
  requireMediaAuthHeaders,
  type MediaAsset,
  type MediaModule,
} from '@/app/utils/establishmentMedia';

export type { MediaAsset };

type Props = {
  establishmentId: number;
  onSelect: (asset: MediaAsset, absoluteUrl: string) => void;
  canUpload?: boolean;
  module?: MediaModule;
  selectUploaded?: boolean;
  mode?: 'select' | 'manage';
};

// Remount on house changes to prevent stale selections or uploads.
export default function EstablishmentMediaPicker(props: Props) {
  const { entitlements } = useEntitlements();
  return <ScopedPicker key={props.establishmentId + ':' + (props.module || 'cardapio') + ':' + String(entitlements.organizationId ?? '')} {...props} />;
}

function ScopedPicker({
  establishmentId,
  onSelect,
  canUpload = false,
  module = 'cardapio',
  selectUploaded = false,
  mode = 'select',
}: Props) {
  const { entitlements } = useEntitlements();
  const organizationId = entitlements.organizationId;
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [crop, setCrop] = useState<{ url: string; name: string } | null>(null);
  const [managed, setManaged] = useState<MediaAsset | null>(null);
  const alive = useRef(false);
  const uploadLock = useRef(false);
  const uploadAbort = useRef<AbortController | null>(null);
  const base = mediaApiBase();
  const endpoint = base + '/api/media/establishments/' + establishmentId + '/assets';

  function imageUrl(asset: MediaAsset) {
    return previewUrlFromStoragePath(asset.storage_path, base);
  }

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; uploadAbort.current?.abort(); };
  }, []);
  useEffect(() => {
    return () => { if (crop) URL.revokeObjectURL(crop.url); };
  }, [crop]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setAssets([]);
    setHasMore(false);
    const timer = window.setTimeout(async () => {
      try {
        if (!Number.isSafeInteger(establishmentId) || establishmentId <= 0) throw new Error('Selecione um estabelecimento válido.');
        const query = new URLSearchParams({ page: String(page), limit: '30', search, module });
        const response = await fetch(endpoint + '?' + query, {
          headers: requireMediaAuthHeaders(organizationId),
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(await readMediaError(response));
        const data = await response.json();
        if (!controller.signal.aborted) {
          const list = Array.isArray(data.assets) ? data.assets as MediaAsset[] : [];
          setAssets(list.filter(a => Number(a.establishment_id) === establishmentId));
          setHasMore(data.hasMore === true);
        }
      } catch (e) {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Erro ao carregar galeria.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [endpoint, establishmentId, page, search, revision, module, organizationId]);

  async function send(blob: Blob, name: string) {
    if (!canUpload || uploadLock.current) return;
    uploadLock.current = true;
    setUploading(true);
    setError('');
    const controller = new AbortController();
    uploadAbort.current = controller;
    try {
      assertCroppedBlobWithinLimit(blob);
      const body = new FormData();
      body.append('image', blob, name);
      const response = await fetch(endpoint + '?module=' + module, {
        method: 'POST',
        headers: requireMediaAuthHeaders(organizationId),
        body,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(await readMediaError(response));
      const { asset } = await response.json() as { asset: MediaAsset };
      if (!asset || Number(asset.establishment_id) !== establishmentId) throw new Error('Estabelecimento divergente.');
      if (!alive.current || controller.signal.aborted) return;
      setCrop(null);
      setSearch('');
      setPage(1);
      setAssets(previous => [asset, ...previous.filter(a => a.id !== asset.id)]);
      setRevision(v => v + 1);
      if (selectUploaded) onSelect(asset, imageUrl(asset));
    } catch (e) {
      if (alive.current && !controller.signal.aborted) setError(e instanceof Error ? e.message : 'Erro no upload.');
      throw e;
    } finally {
      uploadLock.current = false;
      if (alive.current) setUploading(false);
    }
  }

  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2">
      <input aria-label="Buscar imagens" className="border rounded p-2 flex-1" value={search}
        onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Buscar imagens por nome" />
      {canUpload && <label className="rounded bg-green-700 text-white p-2 cursor-pointer">
        {uploading ? 'Enviando...' : 'Enviar imagem'}
        <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" disabled={uploading || !!crop}
          onChange={e => {
            const file = e.target.files?.[0]; e.target.value = '';
            if (!file) return;
            if (file.size > ESTABLISHMENT_MEDIA_MAX_BYTES) { setError(mediaErrorMessage(400, { error: 'Limite de 5 MB.' })); return; }
            setCrop({ url: URL.createObjectURL(file), name: file.name });
          }} />
      </label>}
    </div>
    {error && <div role="alert" className="text-red-700">{error} <button type="button" onClick={() => setRevision(v => v + 1)}>Tentar novamente</button></div>}
    {loading ? <p role="status">Carregando imagens...</p> : !error && assets.length === 0 ? <p>Nenhuma imagem encontrada.</p> : null}
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {assets.map(asset => <button type="button" key={asset.id} className="border rounded overflow-hidden text-left"
        onClick={() => mode === 'manage' ? setManaged(asset) : onSelect(asset, imageUrl(asset))}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl(asset)} alt={asset.original_filename || 'Imagem da galeria'} loading="lazy" className="w-full aspect-square object-cover" />
        <span className="block truncate p-2 text-sm">{asset.original_filename || 'Imagem'}</span>
      </button>)}
    </div>
    <div className="flex justify-between">
      <button type="button" aria-label="Página anterior" disabled={page === 1 || loading} onClick={() => setPage(p => p - 1)}>Anterior</button>
      <span>Página {page}</span>
      <button type="button" aria-label="Próxima página" disabled={!hasMore || loading} onClick={() => setPage(p => p + 1)}>Próxima</button>
    </div>
    {crop && <ImageCropModal isOpen imageSrc={crop.url} defaultFullImage
      onClose={() => { if (!uploading) setCrop(null); }}
      onCropComplete={blob => send(blob, crop.name)} />}
    {managed && mode === 'manage' && <EstablishmentMediaAssetModal
      asset={managed}
      establishmentId={establishmentId}
      canEdit={canUpload}
      module={module}
      organizationId={organizationId}
      onClose={() => setManaged(null)}
      onChanged={() => setRevision(v => v + 1)}
    />}
  </div>;
}
