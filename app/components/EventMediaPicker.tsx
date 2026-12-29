'use client';
import { useEffect, useState } from 'react';
import EstablishmentMediaPicker from './EstablishmentMediaPicker';
import { getApiUrl } from '@/app/config/api';
import { authHeaders } from '@/app/utils/readAuthToken';

export default function EventMediaPicker({ placeId, onSelect, source = 'place' }: {
  placeId: number;
  source?: 'place' | 'bar';
  onSelect: (url: string) => void;
}) {
  return <ResolvedPicker key={source + ':' + placeId} placeId={placeId} source={source} onSelect={onSelect} />;
}
function ResolvedPicker({ placeId, onSelect, source = 'place' }: { placeId: number; source?: 'place' | 'bar'; onSelect: (url: string) => void }) {
  const [id, setId] = useState<number | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!Number.isSafeInteger(placeId) || placeId <= 0) {
      setError('Selecione o estabelecimento do evento.');
      return;
    }
    const controller = new AbortController();
    fetch(getApiUrl().replace(/\/+$/, '') + (source === 'bar' ? '/api/media/cardapio-bars/' : '/api/media/event-places/') + placeId + '/establishment?module=eventos', {
      headers: authHeaders(), cache: 'no-store', signal: controller.signal,
    }).then(async res => {
      if (!res.ok) throw new Error('Galeria indisponível (' + res.status + ').');
      const data = await res.json();
      const canonical = Number(data.establishmentId);
      if (!Number.isSafeInteger(canonical) || canonical <= 0) throw new Error('Estabelecimento inválido.');
      if (!controller.signal.aborted) setId(canonical);
    }).catch(e => {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Erro ao carregar galeria.');
    });
    return () => controller.abort();
  }, [placeId, source]);
  if (error) return <p role="alert">{error}</p>;
  if (id === null) return <p role="status">Validando estabelecimento...</p>;
  return <EstablishmentMediaPicker establishmentId={id} module="eventos" canUpload onSelect={(_asset, url) => onSelect(url)} />;
}
