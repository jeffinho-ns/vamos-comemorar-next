# 08 — Testes e regressão

## Executado

Na API, `node --test` destes arquivos, sem `npm test` e sem abrir o pool real:

- `tests/unit/phase15Hardening.test.js`
- `tests/unit/accountAdminEntitlements.test.js`
- `tests/unit/commercialFoundation.test.js`
- `tests/unit/tenantMiddleware.test.js`

Resultado: 42 testes, 42 aprovações.

No frontend:

- `node --experimental-strip-types --test tests/selfServiceNavPolicy.test.ts`
- Resultado: 5 aprovações. O aviso de `type: module` permanece. O `package.json` não foi alterado.

## Não executado

- `npm test` da API
- `test-db` e `check-db`
- runner de migrations
- Postgres de integração
- `next build`, `next lint` e `tsc`
- E2E
- regressão manual de cardápio, reservas, check-in, eventos, WhatsApp real, SOL, campanhas, Justino360, Ideia RH e BI
- subida da API

`next build` não foi rodado porque a geração de páginas pode consultar serviços externos e esta fase não autoriza essa chamada. Não foi comprovado se o build atual faz essa consulta.

Falhas preexistentes fora dessa lista não foram reclassificadas.
