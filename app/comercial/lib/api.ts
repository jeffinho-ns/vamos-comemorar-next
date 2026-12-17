export function commercialApiBase(): string {
  const dedicated =
    process.env.NEXT_PUBLIC_COMMERCIAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'https://api.agilizaiapp.com.br';
  return dedicated.replace(/\/$/, '');
}

export type CatalogItem = {
  key: string;
  name: string;
  summary: string;
  category: string;
  availability: string;
  selectable: boolean;
  limitations: string;
  billingModel: string;
  benefits: string[];
  features: string[];
  dependencies: { dependsOnKey: string; kind: string }[];
  price: { unitCents: number; currency: string; interval: string; label: string } | null;
};

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export async function commercialFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('comercialToken') : null;
  const draftId = typeof window !== 'undefined' ? sessionStorage.getItem('comercialDraftId') : null;
  const draftSecret = typeof window !== 'undefined' ? sessionStorage.getItem('comercialDraftSecret') : null;
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  if (token) headers.set('authorization', `Bearer ${token}`);
  if (draftId) headers.set('x-draft-id', draftId);
  if (draftSecret) headers.set('x-draft-secret', draftSecret);
  const response = await fetch(`${commercialApiBase()}${path}`, { ...init, headers });
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(json?.error || 'falha') as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return json as T;
}
