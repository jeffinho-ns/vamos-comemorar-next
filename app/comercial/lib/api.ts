export function commercialApiBase(): string {
  const dedicated = process.env.NEXT_PUBLIC_COMMERCIAL_API_URL;
  if (dedicated) return dedicated.replace(/\/$/, '');
  if (process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED === 'true') {
    return 'http://127.0.0.1:3016';
  }
  const fallback = process.env.NEXT_PUBLIC_API_URL || 'https://api.agilizaiapp.com.br';
  return fallback.replace(/\/$/, '');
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

export type CommercialError = Error & { status?: number; code?: string };

/** Vitrine pública: não leva sessão nem rascunho, para nunca depender de preflight ou de estado da aba. */
const PUBLIC_PATHS = [
  '/api/commercial/config',
  '/api/commercial/catalog',
  '/api/commercial/demo/catalog',
  '/api/commercial/pricing/offers',
  '/api/commercial/pricing/preview',
];

function isPublicPath(path: string): boolean {
  const clean = path.split('?')[0];
  return PUBLIC_PATHS.includes(clean);
}

export function clearCommercialDraft(): void {
  sessionStorage.removeItem('comercialDraftId');
  sessionStorage.removeItem('comercialDraftSecret');
  sessionStorage.removeItem('comercialStep');
  sessionStorage.removeItem('comercialHouses');
}

export async function commercialFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
  if (typeof window !== 'undefined' && !isPublicPath(path)) {
    const token = sessionStorage.getItem('comercialToken');
    const draftId = sessionStorage.getItem('comercialDraftId');
    const draftSecret = sessionStorage.getItem('comercialDraftSecret');
    if (token) headers.set('authorization', `Bearer ${token}`);
    if (draftId) headers.set('x-draft-id', draftId);
    if (draftSecret) headers.set('x-draft-secret', draftSecret);
  }
  let response: Response;
  try {
    response = await fetch(`${commercialApiBase()}${path}`, { ...init, headers });
  } catch {
    const error = new Error('sem_conexao') as CommercialError;
    error.code = 'sem_conexao';
    throw error;
  }
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const code = typeof json?.error === 'string' ? json.error : 'falha';
    const error = new Error(code) as CommercialError;
    error.status = response.status;
    error.code = code;
    throw error;
  }
  return json as T;
}
