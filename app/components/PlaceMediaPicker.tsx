'use client';

import { useEffect, useState } from 'react';
import EstablishmentMediaPicker from './EstablishmentMediaPicker';
import { useEntitlements } from '@/app/context/EntitlementsContext';
import { useSaasAccess } from '@/app/hooks/useSaasAccess';
import { decideEstablishmentMediaFlow } from '@/app/utils/establishmentMedia';

export default function PlaceMediaPicker({
  placeId,
  onSelect,
}: {
  placeId: number;
  onSelect: (storagePath: string, previewUrl: string) => void;
}) {
  return <ResolvedPlacePicker key={placeId} placeId={placeId} onSelect={onSelect} />;
}

function ResolvedPlacePicker({
  placeId,
  onSelect,
}: {
  placeId: number;
  onSelect: (storagePath: string, previewUrl: string) => void;
}) {
  const { entitlements } = useEntitlements();
  const { canEditCardapio, canManageEventos, isAdmin, isSuperAdmin } = useSaasAccess();
  const [id, setId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const canUpload = canEditCardapio || canManageEventos || isAdmin || isSuperAdmin;

  useEffect(() => {
    if (!Number.isSafeInteger(placeId) || placeId <= 0) {
      setError('Salve o local antes de usar o acervo. Sem placeId não há mapeamento canônico.');
      return;
    }
    const controller = new AbortController();
    decideEstablishmentMediaFlow({
      kind: 'place',
      legacyId: placeId,
      module: 'cardapio',
      organizationId: entitlements.organizationId,
      signal: controller.signal,
    }).then((decision) => {
      if (controller.signal.aborted) return;
      if (decision.mode === 'legacy') {
        setError('Esta casa permanece no envio legado. A galeria nova não está habilitada para este estabelecimento.');
        return;
      }
      if (decision.mode === 'deny') {
        setError(decision.message);
        return;
      }
      setId(decision.establishmentId);
    }).catch((e) => {
      if (!controller.signal.aborted) {
        setError(e instanceof Error ? e.message : 'Mapeamento do estabelecimento não encontrado. A galeria não usa acervo global.');
      }
    });
    return () => controller.abort();
  }, [placeId, entitlements.organizationId]);

  if (error) return <p role="alert">{error}</p>;
  if (id === null) return <p role="status">Validando estabelecimento...</p>;
  return (
    <EstablishmentMediaPicker
      establishmentId={id}
      module="cardapio"
      canUpload={canUpload}
      selectUploaded
      onSelect={(asset, url) => onSelect(asset.storage_path, url)}
    />
  );
}
