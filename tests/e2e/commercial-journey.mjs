/**
 * Jornada comercial local. Usa o Chrome já instalado.
 * Exige o Next em 127.0.0.1:3020 e a API comercial em 127.0.0.1:3016.
 * Não envia e-mail, não cobra e não usa conta real.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'docs/saas-self-service/implementation/phase-3/evidencias');
const base = process.env.COMMERCIAL_WEB_URL || 'http://127.0.0.1:3020';
const email = `e2e-${Date.now()}@example.test`;
const password = 'SenhaFase2-10';

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

async function shot(name) {
  await page.screenshot({ path: path.join(outDir, name), fullPage: true });
}

try {
  await page.goto(`${base}/comercial`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /monte o sistema/i }).waitFor();
  await shot('01-landing-desktop.png');

  await page.setViewportSize({ width: 390, height: 844 });
  await shot('02-landing-mobile.png');
  await page.setViewportSize({ width: 768, height: 1024 });
  await shot('03-landing-tablet.png');
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto(`${base}/comercial/modulos`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Cardápio digital', exact: true }).waitFor();
  await shot('04-marketplace.png');
  await page.setViewportSize({ width: 768, height: 1024 });
  await shot('04b-marketplace-tablet.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('04c-marketplace-mobile.png');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('link', { name: 'Ver detalhes' }).first().click();
  await page.waitForURL(/\/comercial\/modulos\//);
  await shot('05-detalhe-modulo.png');

  await page.goto(`${base}/comercial/contratar`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Escolha os módulos' }).waitFor();
  await page.getByRole('checkbox', { name: /Cardápio digital/ }).check();
  await page.getByRole('checkbox', { name: /Reservas de mesas/ }).check();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByText('Mensalidade cotada pelo servidor:').waitFor();
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Crie sua conta' }).waitFor();
  await page.getByText('Mensalidade cotada pelo servidor:').waitFor();
  await shot('06-construtor.png');

  await page.getByLabel('Nome completo').fill('Eva E2E');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Telefone').fill('11944443333');
  await page.getByLabel('Senha', { exact: true }).fill(password);
  await page.getByLabel('Confirmação').fill(password);
  await page.getByRole('checkbox', { name: /Aceito os termos/ }).check();
  await shot('07-cadastro.png');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByRole('button', { name: 'Mostrar código simulado' }).click();
  const banner = page.getByText('Código simulado:');
  await banner.waitFor();
  await shot('08-verificacao.png');
  const code = (await banner.textContent()).replace('Código simulado:', '').trim();
  await page.getByLabel('Código').fill(code);
  await page.getByRole('button', { name: 'Verificar' }).click();

  await page.getByLabel('Nome empresarial').waitFor();
  await page.getByLabel('Nome empresarial').fill('Eva E2E Eventos');
  await page.getByLabel('Nome do estabelecimento').fill('Casa E2E');
  await page.getByLabel('CEP').fill('01310-100');
  await shot('09-empresa.png');
  await page.getByRole('button', { name: 'Salvar empresa' }).click();

  await page.getByRole('heading', { name: 'Revisão' }).waitFor();
  await page.getByText('R$ 600,00', { exact: true }).waitFor();
  await shot('10-revisao.png');
  await page.getByRole('button', { name: 'Confirmar cotação' }).click();
  await page.getByText('Aguardando checkout').waitFor();
  await page.getByRole('button', { name: 'Ir para o checkout de teste' }).click();
  await page.getByRole('heading', { name: 'Checkout de teste' }).waitFor();
  await shot('11-checkout-simulado.png');
  await page.getByRole('button', { name: 'Pagar com gateway simulado' }).click();
  await page.getByText('Pagamento simulado aprovado').waitFor();

  await page.goto(`${base}/comercial/portal`, { waitUntil: 'networkidle' });
  await page.getByText(email).waitFor();
  await page.getByText('Aguardando provisionamento').waitFor();
  await page.getByText('Fatura comercial. Não é documento fiscal.').waitFor();
  await page.getByText('Acesso ao painel operacional: não.').waitFor();
  await shot('12-portal-financeiro.png');
  await page.setViewportSize({ width: 768, height: 1024 });
  await shot('11b-portal-tablet.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('11c-portal-mobile.png');
  console.log('e2e comercial ok');
} finally {
  await browser.close();
}
