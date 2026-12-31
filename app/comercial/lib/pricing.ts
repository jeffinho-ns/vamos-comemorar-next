import { CatalogItem, commercialFetch, CommercialError } from './api';

export const PACKAGE_KEYS = ['essencial', 'gestao', 'experiencia', 'completo'] as const;
export type PackageKey = (typeof PACKAGE_KEYS)[number];

export const FRANCHISE_COPY =
  'Franquia incluída. Excedente e valores serão informados antes da contratação. Não é ilimitado.';

export const HOUSES_STORAGE_KEY = 'comercialHouses';

export type Offer = {
  offer_key: string;
  version: number;
  amount_cents: number;
  module_keys: string[];
};

export type OffersPayload = {
  offers: Offer[];
  checkoutEnabled?: boolean;
  billingUnit?: string;
  setupCents?: number;
};

export type House = {
  reference: string;
  packageKey: string;
  modules: string[];
};

export type HousePayload =
  | { reference: string; packageKey: string }
  | { reference: string; modules: string[] };

export type PreviewLine = {
  reference: string;
  packageKey: string | null;
  modules: string[];
  standaloneCents: number;
  monthlyCents: number;
  discountCents: number;
};

export type PreviewQuote = {
  currency?: string;
  interval?: string;
  setupCents: number;
  totalCents: number;
  lines: PreviewLine[];
  checkoutEnabled?: boolean;
};

export const PACKAGE_COPY: Record<PackageKey, { name: string; badge: string; description: string; highlight?: boolean }> = {
  essencial: { name: 'Essencial', badge: 'Para começar', description: 'Cardápio digital para publicar o menu da casa desde o primeiro dia.' },
  gestao: { name: 'Gestão', badge: 'Salão', description: 'Cardápio e reservas para organizar mesas, áreas e a operação do dia.' },
  experiencia: { name: 'Experiência', badge: 'Salão e porta', description: 'Eventos, check-in, promoters e cortesias junto com cardápio e reservas.' },
  completo: { name: 'Completo', badge: 'Recomendado', highlight: true, description: 'A operação inteira conectada, com WhatsApp, SOL e campanhas.' },
};

export const MODULE_LABEL: Record<string, string> = {
  cardapio: 'Cardápio digital',
  reservas: 'Reservas',
  eventos: 'Eventos',
  checkin: 'Check-in',
  promoters: 'Promoters',
  cortesias: 'Cortesias',
  whatsapp: 'WhatsApp',
  sol: 'SOL — IA',
  campanhas: 'Campanhas',
};

export const MODULE_COPY: Record<string, { name: string; text: string; need?: string }> = {
  cardapio: { name: 'Cardápio digital', text: 'Menu com fotos, preços e QR Code na mesa.' },
  reservas: { name: 'Reservas', text: 'Agenda de mesas, áreas e camarotes.' },
  eventos: { name: 'Eventos', text: 'Listas e convidados por data.' },
  checkin: { name: 'Check-in', text: 'Recepção por nome ou QR Code.', need: 'Precisa de Reservas ou Eventos' },
  promoters: { name: 'Promoters', text: 'Listas e resultado de cada promoter.', need: 'Precisa de Eventos' },
  cortesias: { name: 'Cortesias', text: 'Cortesias ligadas a promoters e eventos.', need: 'Precisa de Promoters' },
  whatsapp: { name: 'WhatsApp', text: 'Inbox do número oficial da casa.' },
  sol: { name: 'SOL — IA', text: 'Atendimento automático no WhatsApp.', need: 'Precisa de WhatsApp' },
  campanhas: { name: 'Campanhas', text: 'Mensagens para quem autorizou receber.', need: 'Precisa de WhatsApp' },
};

export const MODULE_GROUPS = [
  { title: 'Salão', keys: ['cardapio', 'reservas'] },
  { title: 'Porta e eventos', keys: ['eventos', 'checkin', 'promoters', 'cortesias'] },
  { title: 'Relacionamento', keys: ['whatsapp', 'sol', 'campanhas'] },
] as const;

export function pricingPreviewEnabled(): boolean {
  return process.env.NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED === 'true';
}

export function offerOf(offers: Offer[], key: string): Offer | undefined {
  return offers.find((offer) => offer.offer_key === key);
}

export function standaloneSum(offers: Offer[], moduleKeys: string[]): number | null {
  let total = 0;
  for (const key of moduleKeys) {
    const offer = offerOf(offers, key);
    if (!offer) return null;
    total += offer.amount_cents;
  }
  return total;
}

export function packageSavings(offers: Offer[], packageKey: string): number | null {
  const pack = offerOf(offers, packageKey);
  if (!pack) return null;
  const standalone = standaloneSum(offers, pack.module_keys);
  if (standalone == null) return null;
  return standalone - pack.amount_cents;
}

export function isPackageKey(value: string): value is PackageKey {
  return (PACKAGE_KEYS as readonly string[]).includes(value);
}

export function housesToPayload(houses: House[]): HousePayload[] {
  return houses.map((house) => (
    house.packageKey
      ? { reference: house.reference.trim(), packageKey: house.packageKey }
      : { reference: house.reference.trim(), modules: [...house.modules] }
  ));
}

export function flattenModuleKeys(houses: House[], offers: Offer[]): string[] {
  const keys = new Set<string>();
  for (const house of houses) {
    if (house.packageKey) {
      const pack = offerOf(offers, house.packageKey);
      for (const key of pack?.module_keys || []) keys.add(key);
    } else {
      for (const key of house.modules) keys.add(key);
    }
  }
  return [...keys];
}

export type JourneyQuote = {
  totalCents: number;
  lines: { itemKey: string; name: string; unitCents: number }[];
  activatesModules: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function asPreviewQuote(payload: unknown): PreviewQuote | null {
  if (!isRecord(payload) || typeof payload.totalCents !== 'number' || !Array.isArray(payload.lines) || !payload.lines.length) {
    return null;
  }
  const first = payload.lines[0];
  if (!isRecord(first) || typeof first.monthlyCents !== 'number' || typeof first.reference !== 'string') return null;
  return {
    currency: typeof payload.currency === 'string' ? payload.currency : undefined,
    interval: typeof payload.interval === 'string' ? payload.interval : undefined,
    setupCents: typeof payload.setupCents === 'number' ? payload.setupCents : 0,
    totalCents: payload.totalCents,
    lines: payload.lines as PreviewLine[],
    checkoutEnabled: typeof payload.checkoutEnabled === 'boolean' ? payload.checkoutEnabled : undefined,
  };
}

export function normalizeDraftQuote(payload: unknown): JourneyQuote | null {
  if (!isRecord(payload) || typeof payload.totalCents !== 'number' || !Array.isArray(payload.lines)) return null;
  const lines = payload.lines.map((line, index) => {
    const row = isRecord(line) ? line : {};
    if (typeof row.itemKey === 'string') {
      return {
        itemKey: row.itemKey,
        name: typeof row.name === 'string' ? row.name : row.itemKey,
        unitCents: typeof row.unitCents === 'number' ? row.unitCents : 0,
      };
    }
    const reference = typeof row.reference === 'string' && row.reference.trim() ? row.reference : `Casa ${index + 1}`;
    return {
      itemKey: reference,
      name: typeof row.packageKey === 'string' && row.packageKey ? `${reference} · ${row.packageKey}` : reference,
      unitCents: typeof row.monthlyCents === 'number' ? row.monthlyCents : 0,
    };
  });
  return {
    totalCents: payload.totalCents,
    lines,
    activatesModules: payload.activatesModules === true,
  };
}

export function catalogItem(catalog: CatalogItem[], key: string): CatalogItem | undefined {
  return catalog.find((item) => item.key === key);
}

export function isImmediatelyContractable(catalog: CatalogItem[], key: string): boolean {
  const item = catalogItem(catalog, key);
  return Boolean(item?.selectable);
}

export function offerCoversModules(offers: Offer[], moduleKeys: string[]): boolean {
  return moduleKeys.length > 0 && moduleKeys.every((key) => Boolean(offerOf(offers, key)));
}

export function packageIsContractable(offers: Offer[], packageKey: string): boolean {
  const pack = offerOf(offers, packageKey);
  return Boolean(pack) && offerCoversModules(offers, pack?.module_keys || []);
}

export function housesAreContractable(houses: House[], offers: Offer[]): boolean {
  if (!offers.length || !houses.length) return false;
  return houses.every((house) => {
    if (!house.reference.trim()) return false;
    if (house.packageKey) return packageIsContractable(offers, house.packageKey);
    return offerCoversModules(offers, house.modules);
  });
}

export function applyOfferAvailability(item: CatalogItem, offers: Offer[]): CatalogItem {
  const offer = offerOf(offers, item.key);
  if (!offer) return item;
  const need = MODULE_COPY[item.key]?.need;
  return {
    ...item,
    selectable: true,
    availability: 'available',
    summary: MODULE_COPY[item.key]?.text || item.summary,
    limitations: need || 'Mensalidade por estabelecimento. Implantação gratuita.',
    price: {
      unitCents: offer.amount_cents,
      currency: 'BRL',
      interval: 'month',
      label: 'mensal',
    },
  };
}

export function persistHouses(houses: House[]): void {
  sessionStorage.setItem(HOUSES_STORAGE_KEY, JSON.stringify(houses));
}

export function readPersistedHouses(): House[] | null {
  try {
    const raw = sessionStorage.getItem(HOUSES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || !parsed.length) return null;
    return parsed.map((entry) => {
      const house = entry as Partial<House>;
      return {
        reference: typeof house.reference === 'string' ? house.reference : '',
        packageKey: typeof house.packageKey === 'string' ? house.packageKey : '',
        modules: Array.isArray(house.modules) ? house.modules.filter((key): key is string => typeof key === 'string') : [],
      };
    });
  } catch {
    return null;
  }
}

export function clearPersistedHouses(): void {
  sessionStorage.removeItem(HOUSES_STORAGE_KEY);
}

export function selectionKeysFromDraft(selection: unknown): string[] {
  if (Array.isArray(selection)) {
    return selection.filter((item): item is string => typeof item === 'string');
  }
  if (selection && typeof selection === 'object' && 'establishments' in selection) {
    const establishments = (selection as { establishments?: unknown }).establishments;
    if (!Array.isArray(establishments)) return [];
    const keys = new Set<string>();
    for (const entry of establishments) {
      if (!entry || typeof entry !== 'object') continue;
      const modules = (entry as { modules?: unknown }).modules;
      if (Array.isArray(modules)) {
        for (const key of modules) if (typeof key === 'string') keys.add(key);
      }
    }
    return [...keys];
  }
  return [];
}

export function housesFromDraftSelection(selection: unknown): House[] | null {
  if (!selection || typeof selection !== 'object' || Array.isArray(selection)) return null;
  const establishments = (selection as { establishments?: unknown }).establishments;
  if (!Array.isArray(establishments) || !establishments.length) return null;
  return establishments.map((entry, index) => {
    const house = (entry || {}) as { reference?: unknown; packageKey?: unknown; modules?: unknown };
    return {
      reference: typeof house.reference === 'string' && house.reference.trim() ? house.reference : `Casa ${index + 1}`,
      packageKey: typeof house.packageKey === 'string' ? house.packageKey : '',
      modules: Array.isArray(house.modules) ? house.modules.filter((key): key is string => typeof key === 'string') : [],
    };
  });
}

export async function loadOffers(): Promise<OffersPayload> {
  return commercialFetch<OffersPayload>('/api/commercial/pricing/offers');
}

export async function loadContractCatalog(): Promise<CatalogItem[]> {
  const config = await commercialFetch<{ demo: boolean }>('/api/commercial/config');
  const path = config.demo ? '/api/commercial/demo/catalog' : '/api/commercial/catalog';
  const payload = await commercialFetch<{ items: CatalogItem[] }>(path);
  return payload.items || [];
}

export async function previewHouses(houses: House[]): Promise<PreviewQuote> {
  return commercialFetch<PreviewQuote>('/api/commercial/pricing/preview', {
    method: 'POST',
    body: JSON.stringify({ establishments: housesToPayload(houses) }),
  });
}

export async function saveDraftSelection(draftId: string, houses: House[], keys: string[]): Promise<void> {
  const establishments = housesToPayload(houses);
  try {
    await commercialFetch(`/api/commercial/drafts/${draftId}/selection`, {
      method: 'PUT',
      body: JSON.stringify({ keys, establishments }),
    });
  } catch (error) {
    const failure = error as CommercialError;
    const retryLegacy = failure.status === 400
      || failure.status === 422
      || (failure.status === 409 && failure.code === 'jornada_nova_desligada');
    if (!retryLegacy) throw error;
    await commercialFetch(`/api/commercial/drafts/${draftId}/selection`, {
      method: 'PUT',
      body: JSON.stringify({ keys }),
    });
  }
}
