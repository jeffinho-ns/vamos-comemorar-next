# Segurança e testes

Autenticação é o JWT comercial (`token_use = commercial_portal`). O middleware operacional rejeita esse token. O checkout exige a conta dona do rascunho. Outra conta recebe 404. O financeiro de outra conta não lista a assinatura alheia.

Preço enviado pelo cliente é ignorado. Webhook sem HMAC válido recebe 401. Replay do mesmo evento não cria segundo pagamento. Referência de pedido da ticketeria (`order:`) é ignorada.

Flags novas, todas desligadas fora do processo local de desenvolvimento:

- `SAAS_COMMERCIAL_BILLING_ENABLED`
- `SAAS_COMMERCIAL_CHECKOUT_ENABLED`
- `SAAS_COMMERCIAL_MOCK_GATEWAY_ENABLED`
- `SAAS_COMMERCIAL_MP_SANDBOX_ENABLED`
- `SAAS_COMMERCIAL_WEBHOOKS_ENABLED`
- `SAAS_COMMERCIAL_FINANCE_PORTAL_ENABLED`
- `SAAS_COMMERCIAL_SUBSCRIPTION_CHANGES_ENABLED`

O frontend lê `/config`. Não liga flag.

O mock de confirmação só aceita loopback. Logs de webhook não gravam segredo nem corpo de cartão. Não há corpo de cartão.

Suíte da Fase 3A: `tests/integration/phase3Billing.test.js` e `tests/unit/mercadoPagoSubscription.test.js`, no Postgres `127.0.0.1:54329/agilizai_saas_test`. A jornada E2E usa Chrome já instalado, sem `playwright install`.

Não foram executados: chamada ao sandbox do Mercado Pago, estorno real, webhook público, suíte Flutter, carga, e a suíte operacional completa do `server.js`.
