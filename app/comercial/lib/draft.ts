import { CommercialError, clearCommercialDraft, commercialFetch } from './api';
import { housesFromDraftSelection, selectionKeysFromDraft } from './pricing';

export type LoadedDraft = {
  selection: string[];
  houses: ReturnType<typeof housesFromDraftSelection>;
  fresh: boolean;
};

export async function loadOrCreateDraft(): Promise<LoadedDraft> {
  const id = sessionStorage.getItem('comercialDraftId');
  const secret = sessionStorage.getItem('comercialDraftSecret');
  if (id && secret) {
    try {
      const draft = await commercialFetch<{ selection: unknown }>(`/api/commercial/drafts/${id}`);
      return {
        selection: selectionKeysFromDraft(draft.selection),
        houses: housesFromDraftSelection(draft.selection),
        fresh: false,
      };
    } catch (error) {
      const status = (error as CommercialError).status;
      if (status !== 404 && status !== 410) throw error;
      clearCommercialDraft();
    }
  }
  const draft = await commercialFetch<{ public_id: string; secret: string }>('/api/commercial/drafts', { method: 'POST' });
  sessionStorage.setItem('comercialDraftId', draft.public_id);
  sessionStorage.setItem('comercialDraftSecret', draft.secret);
  return { selection: [], houses: null, fresh: true };
}

export function draftPath(suffix: string): string {
  return `/api/commercial/drafts/${sessionStorage.getItem('comercialDraftId')}${suffix}`;
}
