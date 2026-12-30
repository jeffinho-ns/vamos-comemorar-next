import { getPublicApiUrl } from '../../lib/publicApiUrl';

const PLACEHOLDER_IMAGE_URL = '/placeholder-cardapio.svg';

const imageUrlIndex = new Map<string, string>();
let lastCardapioApiBaseUrl: string | null = null;
let warmPromise: Promise<void> | null = null;
const preloadedImages = new Set<string>();
const INDEX_CACHE_KEY = 'cardapio:image-url-index:v2';
const INDEX_CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 horas
let cacheHydrated = false;
export type CardapioImageVariant = 'full' | 'medium' | 'thumb';

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

function isCloudinaryUrl(value: string) {
  return value.includes('res.cloudinary.com') || value.includes('cloudinary.com');
}

/** Extrai objectPath/filename de URL Cloudinary, Firebase ou valor legado. */
export function extractImageStorageKey(value: string): string | null {
  const trimmed = String(value || '').trim();
  if (!trimmed) return null;

  if (trimmed.includes('firebasestorage.googleapis.com')) {
    const match = trimmed.match(/\/o\/([^?]+)(?:\?|$)/);
    if (match?.[1]) {
      try {
        return normalizeKey(decodeURIComponent(match[1]));
      } catch {
        return normalizeKey(match[1]);
      }
    }
  }

  if (isHttpUrl(trimmed)) {
    const withoutQuery = trimmed.split('?')[0];
    const parts = withoutQuery.split('/').filter(Boolean);
    const last = parts[parts.length - 1] || '';
    return last ? normalizeKey(safeDecode(last)) : null;
  }

  return normalizeKey(trimmed);
}

/** Converte valor do banco para exibição: nunca retorna URL Cloudinary. */
export function sanitizeImageValueForDisplay(value?: string | null): string {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return '';

  if (isCloudinaryUrl(trimmed)) {
    const key = extractImageStorageKey(trimmed);
    if (key) {
      const mapped =
        imageUrlIndex.get(key) ||
        imageUrlIndex.get(key.split('/').pop() || '') ||
        null;
      if (mapped) return mapped;
    }
    return '';
  }

  return trimmed;
}

function normalizeKey(value: string) {
  return value.trim().replace(/^\/+/, '');
}

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function extractPublicImagesKey(urlValue: string): string | null {
  const marker = '/public/images/';
  const idx = urlValue.indexOf(marker);
  if (idx < 0) return null;
  const raw = urlValue.slice(idx + marker.length).split('?')[0].trim();
  if (!raw) return null;
  return normalizeKey(safeDecode(raw));
}

function replaceVariantSuffix(value: string, variant: CardapioImageVariant) {
  return value.replace(/_(full|medium|thumb)\.webp$/i, `_${variant}.webp`);
}

function hasWebpVariantSuffix(value: string) {
  return /_(full|medium|thumb)\.webp$/i.test(value);
}

/** Espelha expandBasenameToCardapioItemsObjectPath da API para montar proxy /public/images/. */
export function expandCardapioObjectPath(basename: string): string {
  const clean = normalizeKey(basename);
  if (!clean) return '';
  if (clean.includes('/')) return clean;

  const uuidFile =
    /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(\.[a-z0-9]+)$/i.exec(
      clean,
    );
  if (uuidFile) {
    return `cardapio/items/${uuidFile[1]}${uuidFile[2]}`;
  }

  const nanoidVariants =
    /^([A-Z0-9]{10})((_full)|(_medium)|(_thumb))?(\.[a-z0-9]+)$/i.exec(clean);
  if (nanoidVariants) {
    const id = nanoidVariants[1];
    const explicitVariant = nanoidVariants[3];
    const ext = nanoidVariants[5] || '.webp';
    if (!explicitVariant) {
      return `cardapio/items/${id}${ext}`;
    }
    return `cardapio/items/${id}${explicitVariant}${ext}`;
  }

  return `cardapio/items/${clean}`;
}

function defaultCardapioApiBaseUrl(): string {
  return `${getPublicApiUrl()}/api/cardapio`;
}

function ensureCardapioApiBaseUrl(apiBaseUrl?: string | null) {
  const next = String(apiBaseUrl || '').trim();
  if (next) {
    lastCardapioApiBaseUrl = next.replace(/\/+$/, '');
    return;
  }
  if (!lastCardapioApiBaseUrl) {
    lastCardapioApiBaseUrl = defaultCardapioApiBaseUrl();
  }
}

function buildPublicProxyUrl(reference: string, variant: CardapioImageVariant): string | null {
  ensureCardapioApiBaseUrl();
  if (!lastCardapioApiBaseUrl) return null;
  const origin = lastCardapioApiBaseUrl.replace(/\/api\/cardapio\/?$/i, '');
  const key = extractImageStorageKey(reference) || normalizeKey(reference);
  if (!key) return null;

  let objectPath = expandCardapioObjectPath(key);
  if (hasWebpVariantSuffix(objectPath)) {
    objectPath = replaceVariantSuffix(objectPath, variant);
  }

  return `${origin}/public/images/${encodeURIComponent(objectPath)}`;
}

function applyVariantToPublicImagesUrl(
  urlValue: string,
  variant: CardapioImageVariant,
) {
  const marker = '/public/images/';
  const idx = urlValue.indexOf(marker);
  if (idx < 0) return urlValue;

  const [withoutQuery, queryPart] = urlValue.split('?');
  const raw = withoutQuery.slice(idx + marker.length);
  if (!raw) return urlValue;
  const decoded = normalizeKey(safeDecode(raw));
  const variantPath = replaceVariantSuffix(decoded, variant);
  if (variantPath === decoded) return urlValue;

  const prefix = withoutQuery.slice(0, idx + marker.length);
  const rebuilt = `${prefix}${encodeURIComponent(variantPath)}`;
  return queryPart ? `${rebuilt}?${queryPart}` : rebuilt;
}

function applyVariantToFirebaseDownloadUrl(
  urlValue: string,
  variant: CardapioImageVariant,
) {
  const match = urlValue.match(/\/o\/([^?]+)(?:\?|$)/);
  if (!match?.[1]) return urlValue;
  const decoded = normalizeKey(safeDecode(match[1]));
  const variantPath = replaceVariantSuffix(decoded, variant);
  if (variantPath === decoded) return urlValue;
  return urlValue.replace(match[1], encodeURIComponent(variantPath));
}

function hydrateIndexFromCache() {
  if (cacheHydrated) return;
  cacheHydrated = true;
  if (typeof window === 'undefined') return;

  try {
    const raw = window.localStorage.getItem(INDEX_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as {
      ts?: number;
      entries?: Array<[string, string]>;
    };
    const ts = Number(parsed?.ts || 0);
    const entries = Array.isArray(parsed?.entries) ? parsed.entries : [];
    if (!ts || Date.now() - ts > INDEX_CACHE_TTL_MS || entries.length === 0) return;

    for (const [key, value] of entries) {
      if (typeof key === 'string' && typeof value === 'string' && !isCloudinaryUrl(value)) {
        imageUrlIndex.set(key, value);
      }
    }
  } catch {
    // Ignora cache inválido e continua fluxo normal.
  }
}

function persistIndexToCache() {
  if (typeof window === 'undefined') return;
  try {
    const entries = Array.from(imageUrlIndex.entries());
    window.localStorage.setItem(
      INDEX_CACHE_KEY,
      JSON.stringify({
        ts: Date.now(),
        entries,
      }),
    );
  } catch {
    // Falha de quota/permissão não deve quebrar render.
  }
}

export function indexCardapioImageUrl(filename: unknown, url: unknown) {
  if (typeof filename !== 'string' || typeof url !== 'string') return;
  const key = normalizeKey(filename);
  const u = url.trim();
  if (!key || !u) return;
  if (!isHttpUrl(u)) return;
  if (isCloudinaryUrl(u)) return;

  imageUrlIndex.set(key, u);
  const last = key.split('/').pop();
  if (last) imageUrlIndex.set(last, u);
}

export function resolveCardapioImageUrl(
  value?: string | null,
  variant: CardapioImageVariant = 'full',
): string {
  ensureCardapioApiBaseUrl();
  hydrateIndexFromCache();
  if (!value || typeof value !== 'string') return PLACEHOLDER_IMAGE_URL;

  const trimmed = value.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return PLACEHOLDER_IMAGE_URL;

  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) return trimmed;

  // Se for Cloudinary, não usar. Tenta resolver pelo nome do arquivo no índice.
  if (isCloudinaryUrl(trimmed)) {
    const last = trimmed.split('?')[0]?.split('/').pop()?.trim();
    if (last) {
      const mapped = imageUrlIndex.get(last);
      if (mapped) return mapped;
    }
    const proxyUrl = buildPublicProxyUrl(trimmed, variant);
    if (proxyUrl) return proxyUrl;
    return PLACEHOLDER_IMAGE_URL;
  }

  // URL absoluta (Firebase/Unsplash/etc)
  if (isHttpUrl(trimmed)) {
    // URLs legadas via proxy /public/images/ podem virar 404 em alguns ambientes.
    // Tenta remapear pelo índice (filename/objectPath -> URL real). Se não achar, retorna placeholder
    // para permitir fallback de coverImages nos componentes.
    const publicImagesKey = extractPublicImagesKey(trimmed);
    if (publicImagesKey) {
      const variantKey = replaceVariantSuffix(publicImagesKey, variant);
      const byVariant = imageUrlIndex.get(variantKey);
      if (byVariant) return byVariant;

      const byExact = imageUrlIndex.get(publicImagesKey);
      if (byExact) return byExact;

      const last = publicImagesKey.split('/').pop();
      if (last) {
        const byVariantLast = imageUrlIndex.get(replaceVariantSuffix(last, variant));
        if (byVariantLast) return byVariantLast;
        const byLast = imageUrlIndex.get(last);
        if (byLast) return byLast;
      }

      if (hasWebpVariantSuffix(publicImagesKey)) {
        return applyVariantToPublicImagesUrl(trimmed, variant);
      }
      return trimmed;
    }

    if (trimmed.includes('firebasestorage.googleapis.com')) {
      if (hasWebpVariantSuffix(trimmed)) {
        return applyVariantToFirebaseDownloadUrl(trimmed, variant);
      }
      return trimmed;
    }

    return trimmed;
  }

  // filename/objectPath: tentar resolver no índice
  const key = normalizeKey(trimmed);
  const variantKey = replaceVariantSuffix(key, variant);
  const byVariant = imageUrlIndex.get(variantKey);
  if (byVariant) return byVariant;

  const byExact = imageUrlIndex.get(key);
  if (byExact) return byExact;

  const last = key.split('/').pop();
  if (last) {
    const byVariantLast = imageUrlIndex.get(replaceVariantSuffix(last, variant));
    if (byVariantLast) return byVariantLast;
    const byLast = imageUrlIndex.get(last);
    if (byLast) return byLast;
  }

  const proxyUrl = buildPublicProxyUrl(trimmed, variant);
  if (proxyUrl) return proxyUrl;

  return PLACEHOLDER_IMAGE_URL;
}

export async function warmCardapioImageIndex(apiBaseUrl: string) {
  ensureCardapioApiBaseUrl(apiBaseUrl);
  hydrateIndexFromCache();
  const base = lastCardapioApiBaseUrl || apiBaseUrl;
  if (warmPromise) return warmPromise;
  warmPromise = (async () => {
    // Páginas públicas não enviam token neste aquecimento de índice.
    const res = await fetch(`${base}/gallery/images?limit=2000`, { cache: 'no-store' }).catch(() => null);
    if (!res || !res.ok) return;
    const data = await res.json();
    const images = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.images)
        ? data.images
        : [];
    for (const img of images) {
      const url =
        (typeof img?.url === 'string' && img.url.trim()) ||
        (typeof img?.mediumUrl === 'string' && img.mediumUrl.trim()) ||
        (typeof img?.thumbUrl === 'string' && img.thumbUrl.trim()) ||
        (typeof img?.fullUrl === 'string' && img.fullUrl.trim()) ||
        '';
      if (img?.filename && url) {
        indexCardapioImageUrl(img.filename, url);
      }
    }
    persistIndexToCache();
  })().catch(() => undefined).finally(() => {
    warmPromise = null;
  });
  return warmPromise;
}

export function resetCardapioImageResolverForTests() {
  imageUrlIndex.clear();
  lastCardapioApiBaseUrl = null;
  warmPromise = null;
  cacheHydrated = false;
}

/** Usa URL já resolvida pela API; só re-resolve filename/Cloudinary legado. */
export function resolveBarImageFromApi(
  value?: string | null,
  variant: CardapioImageVariant = 'medium',
): string {
  if (!value || typeof value !== 'string') return PLACEHOLDER_IMAGE_URL;
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
    return PLACEHOLDER_IMAGE_URL;
  }
  if (
    isHttpUrl(trimmed) &&
    !isCloudinaryUrl(trimmed)
  ) {
    return resolveCardapioImageUrl(trimmed, variant);
  }
  return resolveCardapioImageUrl(trimmed, variant);
}

export function getCardapioPlaceholderUrl() {
  return PLACEHOLDER_IMAGE_URL;
}

export function preloadCardapioImages(
  urls: Array<string | null | undefined>,
  max = 8,
  variant: CardapioImageVariant = 'full',
) {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  if (!Array.isArray(urls) || urls.length === 0 || max <= 0) return;

  let loaded = 0;
  for (const raw of urls) {
    if (loaded >= max) break;
    const resolved = resolveCardapioImageUrl(raw || null, variant);
    if (!resolved || resolved === PLACEHOLDER_IMAGE_URL) continue;
    if (preloadedImages.has(resolved)) continue;

    preloadedImages.add(resolved);
    const img = new Image();
    img.decoding = 'async';
    img.loading = 'eager';
    img.src = resolved;
    loaded += 1;
  }
}

export async function preloadCardapioImagesBlocking(
  urls: Array<string | null | undefined>,
  options?: {
    variant?: CardapioImageVariant;
    timeoutMs?: number;
  },
) {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  if (!Array.isArray(urls) || urls.length === 0) return;

  const variant = options?.variant || 'medium';
  const timeoutMs = Math.max(2000, options?.timeoutMs || 12000);

  const uniqueResolvedUrls: string[] = [];
  const seen = new Set<string>();

  for (const raw of urls) {
    const resolved = resolveCardapioImageUrl(raw || null, variant);
    if (!resolved || resolved === PLACEHOLDER_IMAGE_URL) continue;
    if (seen.has(resolved)) continue;
    seen.add(resolved);
    uniqueResolvedUrls.push(resolved);
  }

  if (uniqueResolvedUrls.length === 0) return;

  await Promise.allSettled(
    uniqueResolvedUrls.map(
      (src) =>
        new Promise<void>((resolve) => {
          // Evita travar loading em rede ruim / objeto inacessível.
          const timer = window.setTimeout(() => resolve(), timeoutMs);
          const img = new Image();
          img.decoding = 'async';
          img.loading = 'eager';
          img.onload = () => {
            window.clearTimeout(timer);
            preloadedImages.add(src);
            resolve();
          };
          img.onerror = () => {
            window.clearTimeout(timer);
            resolve();
          };
          img.src = src;
        }),
    ),
  );
}


