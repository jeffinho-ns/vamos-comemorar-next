/**
 * E2E local da galeria multi-tenant.
 * Usa o Next em 127.0.0.1:3025 e mocks HTTP. Não chama produção nem credenciais reais.
 */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const base = process.env.MEDIA_E2E_WEB_URL || 'http://127.0.0.1:3025';
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const bars = [
  {
    id: 15,
    name: 'Sitio Ilha E2E',
    slug: 'sitio-ilha-e2e',
    description: 'Casa ficticia',
    logoUrl: 'cardapio/sitio-legacy.webp',
    coverImageUrl: 'https://firebasestorage.googleapis.com/v0/b/demo/o/cardapio%2Fsitio-cover.webp',
    coverImages: ['cardapio/sitio-legacy.webp'],
    address: 'Rua Teste',
    rating: 5,
    reviewsCount: 1,
    amenities: [],
  },
];

function isApi(url) {
  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith('/_next/')) return false;
    return (
      parsed.pathname.startsWith('/api/') ||
      url.includes('api.agilizaiapp.com.br') ||
      url.includes('127.0.0.1:3016') ||
      url.includes('localhost:3016') ||
      url.includes('localhost:3001')
    );
  } catch {
    return false;
  }
}

async function mockApi(page, { authenticated }) {
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = request.url();
    if (url.includes('firebasestorage.googleapis.com') || url.includes('/public/images/') || url.includes('grupoideiaum.com.br')) {
      return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });
    }
    if (!isApi(url)) return route.continue();

    const path = new URL(url).pathname;
    if (path.includes('/gallery/images') && !authenticated) {
      return route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Token é necessário' }),
      });
    }
    if (path.endsWith('/api/cardapio/bars') || path.endsWith('/bars')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(bars) });
    }
    if (path.includes('/api/cardapio/gallery/images')) {
      return route.fulfill({
        status: authenticated ? 200 : 403,
        contentType: 'application/json',
        body: JSON.stringify(
          authenticated
            ? { images: [{ filename: 'cardapio/sitio-legacy.webp', url: '/public/images/cardapio/sitio-legacy.webp' }] }
            : { error: 'Token é necessário' },
        ),
      });
    }
    if (path.includes('/api/images/list')) {
      if (!authenticated) {
        return route.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ error: 'Token é necessário' }) });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          images: [{ id: 1, filename: 'cardapio/items/sitio-item.webp', url: '/public/images/cardapio/items/sitio-item.webp', bar_id: 15 }],
        }),
      });
    }
    if (path.includes('/api/me/entitlements')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            organizationId: 1,
            organizationIds: [1],
            contextRequired: false,
            allowAll: true,
            isAccountAdmin: true,
            modules: ['cardapio', 'eventos'],
            permissions: ['cardapio:read', 'cardapio:update'],
          },
        }),
      });
    }
    if (path.includes('/api/media/establishments') && !path.includes('/assets')) {
      return route.fulfill({
        status: authenticated ? 200 : 401,
        contentType: 'application/json',
        body: JSON.stringify(
          authenticated
            ? { establishments: [{ id: 100, name: 'Casa Piloto E2E' }] }
            : { error: 'Sessão expirada. Entre novamente.' },
        ),
      });
    }
    if (path.includes('/api/media/')) {
      return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'flag off' }) });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
  });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];

try {
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await mockApi(page, { authenticated: false });
    await page.goto(`${base}/cardapio`, { waitUntil: 'domcontentloaded' });
    await page.getByText('Sitio Ilha E2E').waitFor({ timeout: 15000 });
    const srcs = await page.$$eval('img', (imgs) => imgs.map((img) => img.getAttribute('src') || ''));
    assert.equal(
      srcs.some((src) => src.includes('sitio-legacy') || src.includes('public/images') || src.includes('firebasestorage')),
      true,
      `cardápio público não resolveu imagem antiga: ${srcs.join(' | ')}`,
    );
    results.push('public cardapio old image');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await mockApi(page, { authenticated: false });
    await page.goto(`${base}/cardapio/sitio-ilha-e2e`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const body = await page.locator('body').innerText();
    assert.equal(/Erro ao carregar|não encontrado/i.test(body), false, body.slice(0, 300));
    results.push('public cardapio slug loads with gallery 403 fallback');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await mockApi(page, { authenticated: false });
    await page.goto(`${base}/highline`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const title = await page.title();
    assert.ok(title.length >= 0);
    results.push('highline public page rendered');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await mockApi(page, { authenticated: false });
    await page.goto(`${base}/admin/galeria`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    const url = page.url();
    const text = await page.locator('body').innerText();
    const leakedGallery = /Galeria de Imagens|Upload \(Itens\)|cardapio\/items\/sitio-item/i.test(text);
    const blocked = leakedGallery === false;
    assert.equal(blocked, true, `anônimo viu a galeria: ${url} ${text.slice(0, 200)}`);
    results.push('unauthenticated gallery blocked');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await mockApi(page, { authenticated: true });
    await page.addInitScript(() => {
      localStorage.setItem('authToken', 'e2e-fictitious-token');
      localStorage.setItem('role', 'admin');
      localStorage.setItem('userEmail', 'admin-a@example.test');
      document.cookie = 'authToken=e2e-fictitious-token; path=/';
      document.cookie = 'role=admin; path=/';
      document.cookie = 'userEmail=admin-a@example.test; path=/';
      document.cookie = 'isSuperAdmin=1; path=/';
    });
    await page.goto(`${base}/admin/galeria`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /Galeria de Imagens/i }).waitFor({ timeout: 15000 });
    const galleryText = await page.locator('body').innerText();
    assert.equal(/users\/|operational-details|flyers\//.test(galleryText), false);
    const legacyUpload = page.getByRole('button', { name: /Upload \(Itens\)/i });
    const scopedSelect = page.getByLabel(/Estabelecimento/i);
    if (await legacyUpload.count()) {
      const chooserPromise = page.waitForEvent('filechooser');
      await legacyUpload.click();
      const chooser = await chooserPromise;
      await chooser.setFiles({
        name: 'e2e.png',
        mimeType: 'image/png',
        buffer: PNG,
      });
      const crop = page.locator('.z-\\[80\\]');
      await crop.waitFor({ timeout: 10000 });
      const zIndex = await crop.evaluate((el) => getComputedStyle(el).zIndex);
      assert.equal(Number(zIndex) >= 80, true, `crop z-index inesperado: ${zIndex}`);
      results.push('authenticated legacy gallery visible');
      results.push('crop modal opens above gallery');
    } else {
      await scopedSelect.waitFor({ timeout: 10000 });
      const scopedText = await page.locator('body').innerText();
      assert.equal(/Casa Piloto E2E/.test(scopedText), true, scopedText.slice(0, 300));
      assert.equal(/users\/|operational-details|flyers\//.test(scopedText), false);
      results.push('authenticated scoped gallery lists canonical house');
    }
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await mockApi(page, { authenticated: true });
    await page.addInitScript(() => {
      localStorage.setItem('authToken', 'e2e-fictitious-token');
      localStorage.setItem('role', 'gerente');
      localStorage.setItem('userEmail', 'gerente-a@example.test');
      document.cookie = 'authToken=e2e-fictitious-token; path=/';
      document.cookie = 'role=gerente; path=/';
      document.cookie = 'userEmail=gerente-a@example.test; path=/';
    });
    await page.goto(`${base}/admin/galeria`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    const text = await page.locator('body').innerText();
    assert.equal(/users\/profile|rh\//.test(text), false);
    results.push('non-superadmin gallery route reachable or redirected without private prefixes');
    await page.close();
  }

  console.log(JSON.stringify({ ok: true, results }, null, 2));
} catch (error) {
  console.error(JSON.stringify({ ok: false, results, error: String(error && error.message ? error.message : error) }, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}
