'use client';
import { useEffect, useState, type ReactNode } from 'react';
import EstablishmentMediaPicker from './EstablishmentMediaPicker';
import { useEntitlements } from '@/app/context/EntitlementsContext';
import { useSaasAccess } from '@/app/hooks/useSaasAccess';
import {
  decideEstablishmentMediaFlow,
  shouldUseEstablishmentMediaCatalog,
} from '@/app/utils/establishmentMedia';

export default function EventMediaPicker({
  placeId,
  onSelect,
  source = 'place',
  children,
}: {
  placeId: number;
  source?: 'place' | 'bar';
  onSelect: (storagePath: string, previewUrl: string) => void;
  children?: ReactNode;
}) {
  if (!shouldUseEstablishmentMediaCatalog()) return <>{children}</>;
  return (
    <ResolvedPicker key={source + ':' + placeId} placeId={placeId} source={source} onSelect={onSelect}>
      {children}
    </ResolvedPicker>
  );
}

function ResolvedPicker({
  placeId,
  onSelect,
  source = 'place',
  children,
}: {
  placeId: number;
  source?: 'place' | 'bar';
  onSelect: (storagePath: string, previewUrl: string) => void;
  children?: ReactNode;
}) {
  const { entitlements } = useEntitlements();
  const { canManageEventos } = useSaasAccess();
  const [id, setId] = useState<number | null>(null);
  const [legacy, setLegacy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!Number.isSafeInteger(placeId) || placeId <= 0) {
      setError('Selecione o estabelecimento do evento.');
      return;
    }
    const controller = new AbortController();
    decideEstablishmentMediaFlow({
      kind: source === 'bar' ? 'bar' : 'place',
      legacyId: placeId,
      module: 'eventos',
      organizationId: entitlements.organizationId,
      signal: controller.signal,
    }).then((decision) => {
      if (controller.signal.aborted) return;
      if (decision.mode === 'legacy') {
        setLegacy(true);
        return;
      }
      if (decision.mode === 'deny') {
        setError(decision.message);
        return;
      }
      setId(decision.establishmentId);
    }).catch(e => {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Erro ao carregar galeria.');
    });
    return () => controller.abort();
  }, [placeId, source, entitlements.organizationId]);
  if (legacy) return <>{children}</>;
  if (error) return <p role="alert">{error}</p>;
  if (id === null) return <p role="status">Validando estabelecimento...</p>;
  return (
    <div className="p-6 overflow-y-auto">
      <h2 className="text-2xl font-bold mb-4">Galeria de Imagens</h2>
      <EstablishmentMediaPicker
        establishmentId={id}
        module="eventos"
        canUpload={canManageEventos}
        selectUploaded
        onSelect={(asset, url) => onSelect(asset.storage_path, url)}
      />
    </div>
  );
}
