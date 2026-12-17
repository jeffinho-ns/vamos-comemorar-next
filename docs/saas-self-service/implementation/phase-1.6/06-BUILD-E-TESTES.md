# 06 — Build e testes

## Build

Cópia em `/tmp/agilizai-next-build`, sem `.env.local`, sem `.next` e sem o git. `node_modules` apontou para o projeto. Ambiente limpo, `NEXT_PUBLIC_API_URL=http://127.0.0.1:9`, telemetria desligada.

Next.js 15.5.9 compilou em cerca de 2,3 min. A checagem de tipos do build passou. 134 páginas estáticas foram geradas. Não apareceu chamada à API de produção nessa saída.

Não há `generateStaticParams` nem `generateMetadata` no frontend.

## Lint

`next lint --max-warnings 0` saiu com código 1. Os avisos estão em arquivos que esta fase não editou: `Reservas.tsx`, `app/page.tsx`, promoter, `reserva-aniversario` e `ReservationForm.tsx`. São avisos de hook e de `<img>`. Não foram tratados como regressão desta fase e também não foram “corrigidos” para zerar o lint.

## Testes

- Integração `tests/integration/phase16IsolatedPg.test.js`: 1 aprovação, contra `127.0.0.1:54329` apenas.
- Unidade da API na leva anterior: 43 aprovações.
- Navegação do frontend: 5 aprovações.
- E2E: não executado.
- `npm test` completo da API: não executado.
- API `server.js`: não iniciada. Ela sobe workers.
