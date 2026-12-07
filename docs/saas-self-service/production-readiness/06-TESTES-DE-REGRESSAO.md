# Testes de regressão

Executados nesta continuação, no Postgres isolado:

- `tests/unit/mercadoPagoSubscription.test.js`: 8 aprovados.
- `tests/integration/phase3Billing.test.js`: aprovado, incluindo pendente para aprovado.
- `tests/integration/phase3Concurrency.test.js`: aprovado.
- `tests/integration/phase4Provisioning.test.js`: aprovado.

Não executados nesta continuação:

- Suítes da Fase 2, da Fase 1.6 e E2E do portal.
- Build e lint do frontend.
- Carga, rollback, segurança ofensiva, WebSocket e matriz de clientes A–M.
- Regressão de reservas, cardápio, WhatsApp, campanhas e IA SOL dos clientes atuais.

Nenhum teste foi ocultado. Ausência de execução não conta como aprovação.
