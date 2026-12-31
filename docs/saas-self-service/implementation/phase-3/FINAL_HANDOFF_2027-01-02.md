# Handoff final — comercial modular Agilizaí

Data da execução local: 31 de dezembro de 2026.  
Retomada prevista pelo proprietário: 02 de janeiro de 2027.

Este documento registra somente o que foi conferido nesta missão. Não inclui segredos, tokens, senhas nem dados pessoais.

Nenhuma alteração de produção foi feita. `master` e `main` não foram modificadas. Não houve merge, deploy, migration em produção, ativação de flags de produção, cobrança real, uso de credencial Mercado Pago LIVE, exclusão de dados ou imagens, nem alteração das regras globais de autenticação.

## Estado dos repositórios

### Backend — `vamos-comemorar-api`

- Branch: `feat/commercial-modules-and-pricing`
- PR: [#19](https://github.com/jeffinho-ns/vamos-comemorar-api/pull/19) — aberto e em draft
- SHA local e remoto no fechamento técnico: `528428ea9d69f4043f80b3e060a42cbcc95d6254`
- Working tree preservado: alteração local pré-existente em `.evn`, não lida e não commitada
- GitHub Actions no SHA `528428ea`: [API SaaS CI](https://github.com/jeffinho-ns/vamos-comemorar-api/actions/runs/52970555265) — `completed` / `success`

### Frontend — `vamos-comemorar-next`

- Branch: `feat/commercial-modules-and-pricing`
- PR: [#22](https://github.com/jeffinho-ns/vamos-comemorar-next/pull/22) — aberto e em draft
- SHA da entrega de código: `f4bed44e3ce36f3bf7a3e2998235bbb7dcb4e310`
- Checks Vercel nesse SHA de código: `Vercel – vamos-comemorar-next` e `Vercel – vamos-comemorar-next-teste` com estado `success`
- SHA do commit que adicionou este relatório: `0257f3e25853f5ee90cea01f4eef490c8f2cc156`
- Working tree preservado: capturas em `docs/saas-self-service/implementation/phase-3/evidencias/`, geradas pelo E2E local e não commitadas
- O HEAD final da branch, depois do commit que registra estes SHAs, deve ser conferido no PR #22. Os checks Vercel do SHA final também devem ser conferidos nesse PR

Os dois repositórios estavam alinhados com `origin/feat/commercial-modules-and-pricing` antes deste relatório. `git pull --ff-only` não trouxe commits novos.

## Funcionalidades concluídas

A jornada comercial versionada permanece no código das duas branches, atrás de flags explícitas.

Backend conferido:

- Migration `038` não remove a UNIQUE legada de `commercial_onboarding_steps`.
- Migration `039` é aditiva para operação de superadmin e contratos personalizados.
- Migration `040` restaura a UNIQUE `(organization_id, flow_key, flow_version, step_key)` se ela faltar, falha fechado se houver duplicata e não apaga registros.
- No Postgres isolado, a UNIQUE legada de onboarding está presente.
- Checkout versionado permanece desligado por padrão e só liga com flags explícitas.
- O preço enviado pelo navegador não é o preço final. O servidor usa a oferta versionada.
- A cotação respeita o estabelecimento contratado.
- Checkout usa chave de idempotência. Replay de webhook mock devolve `duplicate`.
- Pagamento com valor divergente é marcado como divergente. O ledger recusa moeda diferente da do checkout.
- Módulo operacional só é liberado depois do pagamento confirmado no servidor.
- Aprovação, recusa, cancelamento, upgrade e downgrade estão cobertos pelos testes comerciais.
- Colisão de IDs place/bar e leitura cruzada entre organizações falham fechado.
- Contratos e ciclos anteriores preservam o valor já cobrado; o ciclo pendente só muda depois da aplicação.
- Franquias de WhatsApp, SOL e Campanhas nascem com quantidade nula, `unlimited = false` e `overage_billing_enabled = false`.

Frontend conferido no ambiente isolado (`localhost:3020` + API `127.0.0.1:3016`):

- Homepage `/comercial` mantém 3 cards com “Sob consulta” e o atalho “Ver mais planos”.
- `/comercial/planos` mostra os preços da API: Essencial R$ 150,00, Gestão R$ 550,00, Experiência R$ 850,00, Completo R$ 1.200,00.
- Construtor: Essencial R$ 150,00; Completo R$ 1.200,00; dois Completos R$ 2.400,00; Completo + Gestão + Essencial R$ 1.900,00; todos os avulsos R$ 1.950,00.
- Implantação gratuita.
- E2E local cobriu cadastro, verificação simulada, empresa, revisão, checkout simulado, recusa de pagamento, aprovação e portal.
- `/superadmin/billing` sem sessão redireciona para `/acesso-negado`.
- `/login` continua disponível, com e-mail/CPF, senha e entrada social.

Com as flags desligadas, `/comercial/planos` redireciona para `/comercial#planos`. O teste de integração `flags novas desligadas preservam seleção legado por keys` aceita a seleção legado `{ keys }`.

O servidor local `scripts/saas/commercial_dev_server.js` liga o preview e o checkout mock de propósito. Isso não altera o padrão de produção.

## Preços autorizados conferidos

Valores por estabelecimento, em centavos, devolvidos por `GET /api/commercial/pricing/offers` e `POST /api/commercial/pricing/preview` no banco isolado:

| Item | Centavos | Reais |
| --- | ---: | ---: |
| Cardápio / Essencial | 15000 | 150,00 |
| Reservas | 45000 | 450,00 |
| Eventos | 20000 | 200,00 |
| Check-in | 10000 | 100,00 |
| Promoters | 10000 | 100,00 |
| Cortesias | 5000 | 50,00 |
| WhatsApp | 25000 | 250,00 |
| SOL | 35000 | 350,00 |
| Campanhas | 30000 | 300,00 |
| Gestão | 55000 | 550,00 |
| Experiência | 85000 | 850,00 |
| Completo | 120000 | 1.200,00 |
| Todos os avulsos | 195000 | 1.950,00 |
| Dois Completos | 240000 | 2.400,00 |
| Completo + Gestão + Essencial | 190000 | 1.900,00 |

`billingUnit` = `establishment`. `setupCents` = `0`. Moeda `BRL`.

## Testes executados

Node usado: 22.21.1.

Backend:

- `npm test`: 213 pass, 0 fail, 0 skipped.
- Suíte comercial, migrations, checkout, provisionamento, segurança, isolamento e contratos, com `SAAS_TEST_DATABASE_URL` em `127.0.0.1:54329` e preview ausente no processo de teste: 122 pass, 0 fail, 0 skipped.
- Testes restantes de jornada, publicação, identidade, gates e hardening: 16 pass, 0 fail.

Frontend:

- `yarn test`: 44 pass, 0 fail.
- `yarn type-check`: exit 0.
- `yarn build` em cópia isolada `/tmp/vamos-comemorar-next-build`: exit 0, 178 s.
- E2E `node tests/e2e/commercial-journey.mjs`: `e2e comercial ok`.
- Lint da branch: 38 erros e 115 avisos. `origin/main`: 38 erros e 113 avisos. A diferença são 2 avisos `react-hooks/exhaustive-deps` em `Journey.tsx` e `CommercialOffersPanel.tsx`. Não bloqueiam a entrega.

A validação conjunta usou o Postgres isolado, a API mock em `127.0.0.1:3016` e o Next em `localhost:3020`. A API de produção e o Mercado Pago LIVE não foram usados.

## Migrations preparadas

Arquivos no repositório da API, aplicados somente no Postgres descartável `127.0.0.1:54329`, banco `agilizai_saas_test`:

- `migrations/saas/038_commercial_versioned_checkout.sql`
- `migrations/saas/039_commercial_superadmin_ops.sql`
- `migrations/saas/040_restore_onboarding_legacy_unique.sql`

Produção não recebeu essas migrations nesta missão.

No isolado, as políticas de uso ficaram assim: WhatsApp 22, SOL 22, Campanhas 22; quantidade e excedente nulos; ilimitado falso; cobrança de excedente falsa.

## Dependências de produção

A publicação futura depende de decisão e autorização do proprietário. Até lá:

- Não fazer merge dos PRs #19 e #22.
- Não aplicar 038, 039 ou 040 em produção.
- Não apontar o frontend comercial para cobrança real.
- Não alterar contratos existentes nem preços negociados dos clientes atuais.
- Não usar `MERCADO_PAGO_SAAS_LIVE`.
- Manter login, galeria, cardápio e reservas no caminho operacional atual.

O `.env.local` do Next continua com `NEXT_PUBLIC_API_URL` de produção. O preview comercial local só é seguro com `NEXT_PUBLIC_COMMERCIAL_API_URL=http://localhost:3016`.

## Flags que devem permanecer desligadas

No backend, o padrão continua desligado. Permanecem desligadas em produção, entre outras:

- `COMMERCIAL_PRICING_PREVIEW_ENABLED`
- `SAAS_COMMERCIAL_PRODUCTION_ENABLED`
- `SAAS_COMMERCIAL_BILLING_ENABLED`
- `SAAS_COMMERCIAL_CHECKOUT_ENABLED`
- `SAAS_COMMERCIAL_MOCK_GATEWAY_ENABLED`
- `SAAS_COMMERCIAL_MP_SANDBOX_ENABLED`
- `SAAS_COMMERCIAL_WEBHOOKS_ENABLED`
- `SAAS_COMMERCIAL_FINANCE_PORTAL_ENABLED`
- `SAAS_COMMERCIAL_SUBSCRIPTION_CHANGES_ENABLED`
- `SAAS_COMMERCIAL_PORTAL_ENABLED`
- `SAAS_COMMERCIAL_DEMO_ENABLED`
- `SAAS_SELF_SERVICE_ONBOARDING_ENABLED`
- `SAAS_SELF_SERVICE_PROVISIONING_ENABLED`
- `SAAS_SELF_SERVICE_CHECKOUT_ENABLED`
- `MERCADO_PAGO_SAAS_ENABLED`
- `MERCADO_PAGO_SAAS_SANDBOX_ENABLED`
- `MERCADO_PAGO_SAAS_PRODUCTION_ENABLED`
- `MERCADO_PAGO_SAAS_LIVE`

No frontend:

- `NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED`

O checkout versionado de produção só pode ligar com modo `production`, `SAAS_COMMERCIAL_PRODUCTION_ENABLED=on`, Mercado Pago LIVE e mock/sandbox desligados. Essa combinação não foi ativada.

## Bloqueios externos

1. Mercado Pago sandbox: as variáveis `MERCADO_PAGO_SAAS_ACCESS_TOKEN`, `MERCADO_PAGO_SAAS_PUBLIC_KEY`, `MERCADO_PAGO_SAAS_WEBHOOK_SECRET` e `SAAS_COMMERCIAL_MP_SANDBOX_ENABLED` estavam ausentes no processo local. Sem credencial `TEST-` e sem autorização de sandbox, pagamento de teste, webhook público, recorrência e conciliação reais não foram executados. Os testes permaneceram no gateway mock.
2. Franquias de WhatsApp, SOL e Campanhas: não há quantidade aprovada nem preço de excedente. Os campos e as CHECKs estão prontos. Consumo ilimitado e cobrança de excedente continuam proibidos. Esses módulos não devem ser liberados para contratação real enquanto as condições não forem definidas. A vitrine local, com preview ligado, ainda exibe os preços mensais autorizados e o aviso de que a franquia não é ilimitada.
3. GitHub CLI local sem login. Os PRs foram conferidos pela API pública do GitHub. Não foi possível comentar nos PRs por `gh`.
4. Credenciais, flags e janela de publicação dependem do proprietário em 02/01/2027.

## Revisão cruzada

Os dois agentes da missão fizeram uma única revisão cruzada. Não houve achado CRITICAL ou HIGH que exigisse correção de código.

Pontos médios registrados, sem mudança nesta missão:

- 2 avisos de lint de dependências de hook.
- `productionVersionedCheckoutEnabled` exportado; o uso operacional continua atrás de `versionedCheckoutEnabled()`.
- O índice por casa do onboarding fica inerte enquanto a UNIQUE legada existir. Isso preserva o wizard atual.
- Escrita de cardápio segue o isolamento por organização, não por casa.

## Rollback

Enquanto não houver merge nem migration de produção:

1. Manter os PRs #19 e #22 em draft.
2. Não aplicar 038, 039 ou 040 fora do Postgres isolado.
3. Se um ambiente isolado precisar voltar, recriar o banco de teste. Não usar `docker compose down -v` sem autorização, porque isso apaga o volume `saas_test_pg_data`.
4. Se uma publicação futura falhar depois de merge autorizado, reverter o merge nas branches de produção e restaurar o backup anterior às migrations. Esse passo só existe depois de autorização explícita.

## Próximos passos de publicação

Somente depois de 02/01/2027 e com autorização do proprietário:

1. Revisar os PRs #19 e #22, ainda em draft até a decisão.
2. Confirmar checks do SHA final de cada PR.
3. Definir franquias e excedentes de WhatsApp, SOL e Campanhas, ou manter esses módulos fora da contratação real.
4. Entregar credenciais Mercado Pago de teste, exclusivas, e autorizar o sandbox.
5. Só então planejar migrations, flags e publicação. Produção continua NO-GO até essa decisão.

## Como retomar em 02/01/2027

1. Ler este arquivo.
2. Em cada repositório: `git fetch origin --prune`, conferir a branch `feat/commercial-modules-and-pricing` e `git pull --ff-only`.
3. Não usar `git reset --hard`, `git clean` destrutivo nem `push --force`.
4. Não sobrescrever `.env`, `.evn` nem credenciais locais.
5. Subir o Postgres isolado com `docker compose -f docker-compose.saas-test.yml up -d` na API, sem recriar volume se os dados de teste ainda forem necessários.
6. Subir a API local com `SAAS_TEST_DATABASE_URL` apontando só para `127.0.0.1:54329`.
7. Subir o Next em `3020` com `NEXT_PUBLIC_COMMERCIAL_PRICING_PREVIEW_ENABLED=true` e `NEXT_PUBLIC_COMMERCIAL_API_URL=http://localhost:3016`.
8. Não ligar flags de produção e não usar Mercado Pago LIVE.
9. Se o sandbox for autorizado, seguir `14-CONFIGURACAO-DO-SANDBOX.md` e interromper se o token não for de teste.

## Encerramento local desta missão

Depois de gravar este relatório no GitHub:

- Os servidores locais da missão em `3016` e `3020` devem ser encerrados.
- O compose `docker-compose.saas-test.yml` deve ser desligado sem `-v`.
- O container `media-gallery-test-pg` na porta `55432` não é exclusivo desta missão comercial e deve permanecer.
- Docker Desktop permanece ligado enquanto esse outro container existir.
- Volumes, bancos, imagens e dados persistentes são preservados.
- Serviços online no Render e na Vercel não são desligados.
