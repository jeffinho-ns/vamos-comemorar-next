# 01 — Baseline e validação

Leitura em 5 de dezembro de 2026. Nenhum valor de `.env.local` foi aberto nem copiado.

## Repositórios

| Repo | Branch | SHA no início | Worktree preexistente, preservado |
|---|---|---|---|
| `vamos-comemorar-next` | `main`, alinhada a `origin/main` | `9a7a719e62cb1867d19efcc32f7e488ae7c7cc64` | `.DS_Store`, `.env.local`, `app/.DS_Store`, `public/.DS_Store`, `.cursor/`, `app/components/justino360/SaturdayMeta.tsx` |
| `vamos-comemorar-api` | `master`, alinhada a `origin/master` | `08db497299b9ba373acf855d319dfa18cb72d3e2` | `.DS_Store`, `.cursor/**` |

O commit da auditoria é o HEAD do front. A API não tinha esse commit: a auditoria leu a working tree da API, e o SHA acima é o ponto de partida desta fase. Não há evidência, neste baseline, de mudança de produto entre a auditoria e esse SHA além do que já estava commitado.

Node nos dois repositórios: `v22.21.1`. A API declara `"node": "22.x"`.

## Scripts

API (`package.json`): `test` roda uma lista fechada de arquivos com `node --test`, não a pasta inteira. `migrate` aponta para `run_cardapio_migration.js`. `deploy` chama `scripts/deploy-production.sh`. `test-db` e `check-db` abrem banco. Nenhum desses foi executado.

Front: não há script `test`. CI em `.github/workflows/nextjs.yml` dispara em `push` para `main` e em `workflow_dispatch`, e o job só faz checkout, install e `next build`. Não chama Vercel nem Render. A API não tem `.github/workflows/`. `render.yaml` descreve o serviço web e não declara branch nem `autoDeploy`. `vercel.json` do front fixa `framework: nextjs` e região `gru1`, também sem branch. O disparo automático de deploy, se existir, está no painel, fora do git, e permanece **não validado**. O push desta entrega continuou proibido.

`npm test` da API não inclui os testes de tenancy. Eles existem e só rodam se o caminho for passado a `node --test`. Foi o que esta fase fez com `accountAdminEntitlements.test.js`. `test-db` e `check-db` abrem o pool real e não foram executados.

Não há `docker-compose` nem `Dockerfile` nos dois repositórios. O runner `scripts/saas/run-saas-migrations.js` é dry-run por padrão, mas o dry-run já conecta em `config/database`, pode criar `saas_schema_migrations` e **não recusa** host de produção: a trava é só o comentário do arquivo e a env `SAAS_MIGRATE_CONFIRM=apply` para gravar o SQL. Não foi executado. A guarda `scripts/saas/assert_isolated_database.js` fica fora desse runner de propósito, para não mudar o caminho operacional de migration já usado pelo time.

## Flags já existentes

`tenancy/featureFlags.js`: `SAAS_MODE` e `SAAS_RLS_MODE` default `off` no código. O plano interno de julho de 2026 afirma que produção estava `on`. Isso permanece **não validado** nesta sessão. As flags novas não mexem nessas duas.

## Auditoria cruzada com o código

Confirmado no código atual:

- Fail-open de billing em `tenancy/entitlements.js` no `catch` da leitura de `subscriptions`.
- Assinatura ausente não bloqueia: só `past_due` e `canceled` zeram módulos.
- `establishmentModules` com array vazio não filtra o contrato da org. O teste já existente `casa sem módulo ligado não zera o contrato da organização` em `tests/unit/accountAdminEntitlements.test.js` documenta esse comportamento e continua passando.
- Escopo usa `organizationIds[0]`.
- Cache de 30s em `tenancy/scopeCache.js`, chave por usuário, sem versão de entitlement.
- `requireModule` libera anônimo e, fora de `SAAS_MODE=on`, não bloqueia.
- Nav de plataforma acoplada a `reservas` em `app/config/adminNavModules.ts`.
- `seedEstablishmentModules(null)` liga todo módulo ativo. `STARTER_TABLES` cria mesas 1–4 com `is_active TRUE` em `billing/provisioningOperational.js`.
- Promoters têm `requireModule` e não têm `requirePermission`.
- `routes/relatorios.js`, gift-rules, rooftop, executive-events e users seguem sem o gate de módulo na montagem vista em `server.js`.

Correção em relação à auditoria: a API depende de `nodemailer` e `resend`. A auditoria disse que não encontrou provedor de e-mail. O pacote está declarado; esta fase não chamou nenhum dos dois.

## Ecossistema externo, não alterado

- `AgilizaiTickets`: workspaces `apps/api`, `apps/web`, `apps/antifraud`. Ticketeria e antifraude existem fora dos dois repositórios principais. Não auditados por dentro.
- `agilizaiapp`: pasta presente. Sem `package.json` na raiz. Não auditado.

## Ambiente isolado

Não havia Postgres local versionado no repositório. A proposta segura está em `.env.commercial.example` e em `scripts/saas/assert_isolated_database.js`, que recusa host remoto e não imprime a URL. Os testes desta fase não abrem conexão. A migration 026 não foi aplicada em lugar nenhum, nem local.

## O que não foi validado

Produção, Render, Vercel, valor real de `SAAS_MODE`, schema real do banco, WhatsApp, SOL, campanhas, eventos e check-in em execução. Isso bloqueia go-live e não bloqueia a fundação em memória, porque a fundação não é consultada com as flags desligadas.
