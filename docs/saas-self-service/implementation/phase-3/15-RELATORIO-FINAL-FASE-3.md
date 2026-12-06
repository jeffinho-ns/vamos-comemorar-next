# Relatório final — Fase 3A simulada e preparação da 3B

Data da execução local: 6 de dezembro de 2026. Branch local `saas-fase-3` nos dois repositórios, sem commit, push, merge ou deploy. Produção não foi acessada. Nenhuma chamada a `api.mercadopago.com` foi feita.

## Arquitetura

A API existente concentra checkout, assinatura, fatura, pagamento, reembolso, contestação e webhook. O adaptador Mercado Pago traduz o contrato interno para `POST /preapproval` sem plano fixo. O mock cobre a Fase 3A. O billing gerenciado e o `ManualPaymentProvider` continuam no caminho operacional.

## Reaproveitado

Da jornada da Fase 2: conta comercial, cotação, preço em centavos, flags desligadas por padrão e isolamento do Postgres de teste.

Do AgilizaiTickets, só como referência: HMAC do webhook, valor em centavos e a ideia de fila de reprocessamento. Não entrou a confirmação de pedido, a emissão de ingresso, credencial, token de cartão ou cliente financeiro da ticketeria.

## Desenvolvido

`MockPaymentProvider`, `MercadoPagoSubscriptionProvider`, núcleo de checkout, ledger de eventos, migration `029`, ampliação do estado `awaiting_provisioning` na `030`, rotas comerciais de billing, passo de checkout simulado e portal com fatura comercial.

## Migrations

`029_commercial_billing.sql` e `030_commercial_provision_status.sql`, aplicadas só em `127.0.0.1:54329`, banco `agilizai_saas_test`, usuário `saas_test`. As migrations 026, 027 e 028 permanecem. Nenhum `INSERT` em `organizations`, estabelecimentos, mesas ou cardápios.

## APIs novas

Sob `/api/commercial`, com sessão comercial, exceto os webhooks:

- `POST /drafts/:id/checkout`
- `POST /checkouts/:id/return`
- `POST /billing/mock/confirm` (loopback e flag do mock)
- `POST /billing/cycle`, `/billing/cancel`, `/billing/refund`, `/billing/dispute`
- `POST /billing/changes`
- `GET /me/finance`
- `POST /webhooks/mock`
- `POST /webhooks/mercadopago` (grava e não confirma)

`GET /config` passa a informar `mockGateway`, `mercadoPago` e `financePortal`. O campo `checkout` segue falso: o browser não liga cobrança.

## Feature flags

Todas desligadas por padrão. O processo local `commercial_dev_server.js` liga billing, checkout comercial, mock, webhooks, portal financeiro e alteração de assinatura. Não liga `SAAS_COMMERCIAL_MP_SANDBOX_ENABLED` nem `MERCADO_PAGO_SAAS_LIVE`.

## Testes executados e aprovados

- `tests/integration/phase3Billing.test.js`: 1 suíte, aprovada. Cobre checkout com preço ignorado (60000), cotação vencida, conta alheia, pagamento aprovado, pendente, recusado, webhook inválido, duplicado, fora de ordem, divergência de valor, referência `order:` ignorada, timeout com reuso, renovação no ciclo 2, inadimplência, reembolso simulado, chargeback simulado, alteração sem proporcional, sandbox bloqueado sem live, e contagem inalterada de organizações e `subscription_items` operacionais. `grants_entitlement` permaneceu falso.
- `tests/unit/mercadoPagoSubscription.test.js`: 3 testes, aprovados. Corpo de 60000 centavos vira 600 reais, sem plano e sem token de cartão. Assinatura HMAC inválida recusada. Sandbox sem `MERCADO_PAGO_SAAS_LIVE` recusado. Salto `quote_ready` → `awaiting_provisioning` recusado.
- Caracterização, em processos separados: 24 testes de fundação, jornada e Mercado Pago; 2 da Fase 2 comercial; 1 da revisão da Fase 2; 2 dos gates da Fase 1.6. Todos aprovados.
- Jornada E2E no Chrome: landing, marketplace, cardápio e reservas, R$ 600,00, cadastro, código simulado, empresa, checkout de teste, pagamento simulado, portal em aguardando provisionamento, acesso operacional não. Exit 0.
- Build isolado do Next, sem `.env.local`: exit 0, cerca de 234 s. Rotas `/comercial`, `/comercial/contratar`, `/comercial/entrar`, `/comercial/modulos`, `/comercial/modulos/[key]`, `/comercial/portal`.

## Testes reprovados

Nenhum na execução final. Durante a construção, a constraint de status da jornada e uma coluna ambígua no SQL do mock foram corrigidas antes do verde.

## Testes não executados

- Qualquer HTTP para o Mercado Pago.
- Os doze passos de sandbox da seção 20 do pedido.
- Duas requisições de checkout disparadas no mesmo instante. O reuso sequencial, o timeout e os índices únicos foram executados. A corrida paralela fica como lacuna.
- Suíte operacional completa via `server.js`, Flutter, carga, backup e webhook em URL pública.
- `next lint --max-warnings 0` continua falhando por avisos anteriores. Não foi usado como aceite.

## Evidências

`docs/saas-self-service/implementation/phase-3/evidencias/`, em especial `11-checkout-simulado.png` e `12-portal-financeiro.png`. As capturas da revisão da Fase 2 não foram sobrescritas.

## Sandbox

Capacidade comprovada: nenhuma. O adaptador monta o corpo e recusa a chamada. Limite: sem credencial exclusiva do Agilizaiapp não há criação, autorização, webhook real, conciliação consultada, cancelamento remoto nem alteração de valor no fornecedor. Pix Automático, boleto recorrente e proporcional seguem não comprovados.

## Configuração necessária, quando autorizada

Preencher no backend, fora do git: `MERCADO_PAGO_SAAS_ACCESS_TOKEN`, `MERCADO_PAGO_SAAS_WEBHOOK_SECRET`, `MERCADO_PAGO_SAAS_ENVIRONMENT=sandbox`, `MERCADO_PAGO_SAAS_LIVE=on`, e ligar só a flag de sandbox, com o mock desligado. A public key só entra no browser se o checkout hospedado for adotado. Token igual ao da ticketeria é recusado.

## Riscos residuais

Pagamento simulado não homologa financeiro. O webhook real não consulta o recurso no fornecedor. A corrida paralela de checkout não foi medida. Antifraude SaaS só observa divergência. Alteração de módulos não se aplica no ciclo. Provisionamento continua fechado. O hotfix de login social segue no working tree, separado desta entrega, e não foi publicado.

## Comandos locais

```bash
# API, na pasta vamos-comemorar-api
SAAS_TEST_DATABASE_URL='postgres://saas_test:saas_test_local_only@127.0.0.1:54329/agilizai_saas_test' \
  node scripts/saas/commercial_dev_server.js

# Teste da Fase 3, outro processo
SAAS_TEST_DATABASE_URL='postgres://saas_test:saas_test_local_only@127.0.0.1:54329/agilizai_saas_test' \
  node --test tests/integration/phase3Billing.test.js tests/unit/mercadoPagoSubscription.test.js

# Web, na pasta vamos-comemorar-next
env -i PATH="$PATH" HOME="$HOME" NEXT_TELEMETRY_DISABLED=1 \
  NEXT_PUBLIC_COMMERCIAL_API_URL=http://127.0.0.1:3016 \
  npx next dev -H 127.0.0.1 -p 3020
```

## Vereditos

- Aceite da Fase 3A simulada, em desenvolvimento isolado: **GO**.
- Executar a Fase 3B no sandbox: **NO-GO** até credenciais exclusivas de teste do Agilizaiapp e autorização explícita.
- Aceite da Fase 3B: **NO-GO**. O sandbox não rodou.
- Desenvolvimento da Fase 4: **NO-GO**.
- Produção: **NO-GO**.
