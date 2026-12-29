'use client';

import { useEffect, useState, useRef } from 'react';
import ImageCropModal from './ImageCropModal';
import { getApiUrl } from '@/app/config/api';

export type MediaAsset = {
  id: string | number;
  establishment_id: number;
  storage_path: string;
  original_filename: string | null;
  url: string;
};

type Props = {
  establishmentId: number;
  onSelect: (asset: MediaAsset, absoluteUrl: string) => void;
  canUpload?: boolean;
  module?: 'cardapio' | 'eventos';
};

// Remount on house changes to prevent stale selections or uploads.
export default function EstablishmentMediaPicker(props: Props) {
  return <ScopedPicker key={props.establishmentId + ':' + (props.module || 'cardapio')} {...props} />;
}

function ScopedPicker({ establishmentId, onSelect, canUpload = false, module = 'cardapio' }: Props) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [crop, setCrop] = useState<{ url: string; name: string } | null>(null);
  const alive = useRef(false);
  const uploadLock = useRef(false);
  const uploadAbort = useRef<AbortController | null>(null);
  const base = getApiUrl().replace(/\/+$/, '');
  const endpoint = base + '/api/media/establishments/' + establishmentId + '/assets';

  function headers() {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error('Sessão expirada. Entre novamente.');
    return { Authorization: 'Bearer ' + token };
  }
  function imageUrl(asset: MediaAsset) {
    return base + '/public/images/' + encodeURIComponent(asset.storage_path);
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
        const response = await fetch(endpoint + '?' + query, { headers: headers(), cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Não foi possível carregar a galeria (' + response.status + ').');
        const data = await response.json();
        if (!controller.signal.aborted) {
          setAssets((data.assets as MediaAsset[]).filter(a => Number(a.establishment_id) === establishmentId));
          setHasMore(data.hasMore === true);
        }
      } catch (e) {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Erro ao carregar galeria.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [endpoint, establishmentId, page, search, revision, module]);

  async function send(blob: Blob, name: string) {
    if (!canUpload || uploadLock.current) return;
    uploadLock.current = true;
    setUploading(true);
    setError('');
    const controller = new AbortController();
    uploadAbort.current = controller;
    try {
      const body = new FormData();
      body.append('image', blob, name);
      const response = await fetch(endpoint + '?module=' + module, { method: 'POST', headers: headers(), body, signal: controller.signal });
      if (!response.ok) throw new Error('Não foi possível cadastrar a imagem (' + response.status + ').');
      const { asset } = await response.json() as { asset: MediaAsset };
      if (Number(asset.establishment_id) !== establishmentId) throw new Error('Estabelecimento divergente.');
      if (!alive.current || controller.signal.aborted) return;
      setCrop(null);
      setSearch('');
      setPage(1);
      setAssets(previous => [asset, ...previous.filter(a => a.id !== asset.id)]);
      setRevision(v => v + 1);
    } catch (e) {
      if (alive.current && !controller.signal.aborted) setError(e instanceof Error ? e.message : 'Erro no upload.');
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
            if (file.size > 5 * 1024 * 1024) { setError('Limite de 5 MB.'); return; }
            setCrop({ url: URL.createObjectURL(file), name: file.name });
          }} />
      </label>}
    </div>
    {error && <div role="alert" className="text-red-700">{error} <button type="button" onClick={() => setRevision(v => v + 1)}>Tentar novamente</button></div>}
    {loading ? <p role="status">Carregando imagens...</p> : !error && assets.length === 0 ? <p>Nenhuma imagem encontrada.</p> : null}
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {assets.map(asset => <button type="button" key={asset.id} className="border rounded overflow-hidden text-left"
        onClick={() => onSelect(asset, imageUrl(asset))}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl(asset)} alt={asset.original_filename || 'Imagem da galeria'} loading="lazy" className="w-full aspect-square object-cover" />
        <span className="block truncate p-2 text-sm">{asset.original_filename || 'Imagem'}</span>
      </button>)}
    </div>
    <div className="flex justify-between">
      <button type="button" disabled={page === 1 || loading} onClick={() => setPage(p => p - 1)}>Anterior</button>
      <span>Página {page}</span>
      <button type="button" disabled={!hasMore || loading} onClick={() => setPage(p => p + 1)}>Próxima</button>
    </div>
    {crop && <ImageCropModal isOpen imageSrc={crop.url} defaultFullImage
      onClose={() => { if (!uploading) setCrop(null); }}
      onCropComplete={blob => { void send(blob, crop.name); }} />}
  </div>;
}
