/**
 * Jornada comercial local versionada. Usa o Chrome já instalado.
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
  await page.getByRole('link', { name: 'Ver mais planos' }).waitFor();
  await page.getByText('Sob consulta').first().waitFor();
  await shot('01-landing-desktop.png');

  await page.setViewportSize({ width: 390, height: 844 });
  await shot('02-landing-mobile.png');
  await page.setViewportSize({ width: 768, height: 1024 });
  await shot('03-landing-tablet.png');
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto(`${base}/comercial/planos`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Mais planos' }).waitFor();
  await page.getByText('R$ 150,00').first().waitFor({ timeout: 20000 });
  await shot('03b-planos.png');

  await page.goto(`${base}/comercial/modulos`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Cardápio digital', exact: true }).waitFor();
  await shot('04-marketplace.png');
  await page.setViewportSize({ width: 768, height: 1024 });
  await shot('04b-marketplace-tablet.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('04c-marketplace-mobile.png');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('link', { name: 'Ver telas e detalhes' }).first().click();
  await page.waitForURL(/\/comercial\/modulos\//);
  await shot('05-detalhe-modulo.png');

  await page.goto(`${base}/comercial/contratar?pacote=essencial`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Monte sua assinatura' }).waitFor();
  await page.getByRole('button', { name: 'Calcular mensalidade' }).waitFor();
  await page.waitForFunction(() => {
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent?.includes('Calcular mensalidade'));
    return Boolean(button && !button.disabled);
  });
  await page.getByLabel('Nome do estabelecimento').fill('Casa E2E');
  await page.getByRole('button', { name: 'Calcular mensalidade' }).click();
  await page.getByText('R$ 150,00').first().waitFor();
  await page.getByText('Implantação: gratuita.').waitFor();
  await shot('06-construtor.png');
  await page.getByRole('button', { name: 'Confirmar proposta' }).click();
  await page.getByRole('heading', { name: 'Crie sua conta' }).waitFor();

  await page.getByLabel('Nome completo').fill('Eva E2E');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Telefone com DDD').fill('11944443333');
  await page.getByLabel('Senha', { exact: true }).fill(password);
  await page.getByLabel('Confirme a senha').fill(password);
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
  await page.getByText('R$ 150,00').first().waitFor();
  await shot('10-revisao.png');
  await page.getByRole('button', { name: 'Confirmar cotação' }).click();
  await page.getByText('Cotação confirmada:').waitFor();
  await page.getByRole('button', { name: 'Ir para o pagamento' }).click();
  await page.getByRole('heading', { name: 'Checkout de teste' }).waitFor();
  await shot('11-checkout-simulado.png');
  await page.getByRole('button', { name: 'Abrir checkout simulado' }).click();
  await page.getByText('Pagamento pendente. O acesso operacional só é liberado depois da confirmação no servidor.').waitFor();
  await page.getByRole('button', { name: 'Simular recusado' }).click();
  await page.getByText('Pagamento recusado. Nenhum módulo foi liberado.').waitFor();
  await shot('11b-pagamento-recusado.png');
  await page.getByRole('button', { name: 'Simular aprovado' }).click();
  await page.getByText('Pagamento aprovado pelo servidor.').waitFor();

  await page.goto(`${base}/comercial/portal`, { waitUntil: 'networkidle' });
  await page.getByText(email).waitFor();
  await page.getByText('Casa provisionada').waitFor();
  await page.getByText('Acesso ao painel operacional: sim.').waitFor();
  await page.getByText('Fatura comercial. Não é documento fiscal.').waitFor();
  await shot('12-portal-financeiro.png');
  await page.setViewportSize({ width: 768, height: 1024 });
  await shot('11b-portal-tablet.png');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('11c-portal-mobile.png');
  console.log('e2e comercial ok');
} finally {
  await browser.close();
}
