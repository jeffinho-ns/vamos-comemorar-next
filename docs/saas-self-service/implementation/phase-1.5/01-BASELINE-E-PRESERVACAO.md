# 01 — Baseline e preservação

Data: 5 de dezembro de 2026.

## SHAs

- Frontend `vamos-comemorar-next`, branch `main`: `9a7a719e62cb1867d19efcc32f7e488ae7c7cc64`
- Backend `vamos-comemorar-api`, branch `master`: `08db497299b9ba373acf855d319dfa18cb72d3e2`

Nenhum dos dois SHAs mudou nesta fase. Não houve commit, branch nova, worktree, reset ou clean.

## O que já estava sujo e foi preservado

Frontend do proprietário, não faz parte da fundação comercial:

- `.env.local`
- `.DS_Store`
- `.cursor/`
- `app/components/justino360/SaturdayMeta.tsx`

Fundação das fases 0 e 1, mantida:

- `app/admin/layout.tsx`, `AdminPageGate.tsx`, `EntitlementsContext.tsx`, `adminRouteModules.ts`
- `app/config/selfServiceNavPolicy.ts` e o teste correspondente
- `docs/saas-self-service/implementation/00` a `09`
- na API: `commercial/`, migration `026`, fixtures, `.env.commercial.example`, testes da fundação e a alteração anterior de `tenancy/entitlements.js`

## Recuperação local

O trabalho continua no working tree. A recuperação é o próprio diff não commitado. Não foi gerado patch com segredo. `.env.local` não foi aberto nem copiado.

## Separação

Alteração desta fase no frontend operacional: `app/admin/whatsapp/page.tsx`, que passa o token da sessão no handshake do socket. O restante do frontend comercial continua sendo das fases 0 e 1.
