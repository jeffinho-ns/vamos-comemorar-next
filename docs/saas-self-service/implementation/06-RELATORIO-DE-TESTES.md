# 06 — Relatório de testes

Ambiente: Node `v22.21.1`, sem `DATABASE_URL` consultada, sem Meta, OpenAI, e-mail, WhatsApp ou gateway.

## Executados e aprovados

API, primeira leva junto com a caracterização existente:

`node --test tests/unit/commercialFoundation.test.js tests/unit/accountAdminEntitlements.test.js`

- `accountAdminEntitlements.test.js`: 6 aprovados, 0 falhas. Inclui org admin sem `allowAll`, casa só de cardápio e o comportamento legado em que casa sem módulo ligado não zera o contrato.
- `commercialFoundation.test.js`: 19 aprovados e 1 falha nessa leva.

A falha foi a assertion `sql.includes("'public'")`, que esbarrava no CHECK da coluna `availability`, não numa semente publicada. A assertion foi trocada para recusar o valor inserido `'active', 'public'`.

Segunda execução:

`node --test tests/unit/commercialFoundation.test.js`

- 20 aprovados, 0 falhas.

Front:

`node --experimental-strip-types --test tests/selfServiceNavPolicy.test.ts`

- 4 aprovados, 0 falhas.
- O Node avisou `MODULE_TYPELESS_PACKAGE_JSON` porque o teste é ESM e o `package.json` do front não declara `"type": "module"`. O `package.json` não foi alterado, para não mudar o build.

## O que esses testes provam

Equivalência do modelo gerenciado, negação de Self-Service sem pagamento, catálogo público vazio, ciclo rejeitado, dependência que não se auto-libera, cache por usuário, flags default off, shadow que não substitui módulo, migration sem `DROP`, `DELETE` ou `UPDATE` de `organization_modules` / `subscriptions`, e nav que só muda com flag e modo self-service.

## Não executados

- `npm test` da API (lista longa; não foi o alvo e parte dos arquivos não foi aberta para garantir que nenhum importe cliente externo).
- Suíte de SOL, WhatsApp, campanhas, eventos, check-in, promoters e relatórios.
- `next build`.
- Migration 026 em qualquer banco.
- `assert_isolated_database.js` como script contra o `.env` real. A função foi testada com strings fictícias.
- Teste de login, impersonação, WebSocket e worker.
- Qualquer teste em homologação ou produção.

Não há falha restante conhecida nos arquivos novos. Não há cobertura de regressão dos fluxos de produção além dos 6 testes de entitlement que já existiam.
