# 04 — Testes E2E e de jornada

O Playwright já estava em `devDependencies`. O script `tests/e2e/commercial-journey.mjs` usa o Chrome instalado na máquina. Não houve instalação de navegador nem de ferramenta de sistema.

Ambiente: Next em `http://127.0.0.1:3020` e API comercial em `127.0.0.1:3016`, banco `agilizai_saas_test`.

## Jornada no navegador

Um caso, aprovado, com e-mail `e2e-<timestamp>@example.test`:

1. Landing.
2. Marketplace.
3. Detalhe do primeiro módulo.
4. Seleção de cardápio digital e reservas de mesas.
5. Total cotado pelo servidor, R$ 600,00.
6. Atualização da página ainda na etapa da conta, com a mensalidade de volta.
7. Cadastro fictício.
8. Código simulado.
9. Empresa com CEP mock `01310-100`.
10. Revisão.
11. Estado Aguardando checkout.
12. Portal com o e-mail, sem cobrança e com acesso operacional não.

Capturas em `evidencias/`: landing desktop, mobile e tablet; marketplace desktop, tablet e mobile; detalhe; construtor; cadastro; verificação; empresa; revisão; portal desktop, tablet e mobile.

## Casos cobertos na API, não no navegador

Arquivo `tests/integration/phase2Review.test.js`, 1 caso de `node:test`, aprovado. Dentro dele:

- 14 itens no catálogo e nenhum `public`.
- `?demo=1` não publica a vitrine nem a caixa de saída.
- Cotação de R$ 600,00 ignorando `totalCents: 1`.
- Revisão sem ativar módulo e sem criar organização ou `subscription_items`.
- Cotação vencida não muda o estado, nem quando ele ainda é `business_completed`.
- Conta cruzada, módulo interno, token concorrente, senha errada, cadastro duplicado, sessão revogada e rascunho vencido.

`tests/integration/phase2Commercial.test.js`: 2 casos aprovados, incluindo idempotência, preço alterado no servidor (60000 para 61000) e recuperação de senha.

`tests/unit/journeyState.test.js`: 1 caso aprovado.

## Não executado no navegador

Submissões simultâneas da tela, senha incorreta na interface, sessão expirada na interface e teclado como único meio de navegação. A concorrência, a senha incorreta e o rascunho vencido foram exercidos na API.
