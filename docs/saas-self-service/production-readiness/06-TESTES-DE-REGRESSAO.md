# Testes de regressão

Executados nesta continuação, no Postgres isolado:

- `tests/unit/mercadoPagoSubscription.test.js`: 8 aprovados.
- `tests/integration/phase3Billing.test.js`: aprovado, incluindo pendente para aprovado.
- `tests/integration/phase3Concurrency.test.js`: aprovado.
- `tests/integration/phase4Provisioning.test.js`: aprovado.

Reexecutados em 7 de dezembro de 2026, ainda no Postgres isolado:

- Suítes de portal, billing, concorrência, provisionamento, onboarding, publicação, identidade e isolamento: 33 aprovados, 0 falhas.
- `npm test` da API: 78 aprovados, 0 falhas. O funil que parava em `confirm_summary` agora fecha a reserva quando o cliente confirma e o passo fica `completed`.
- Build isolado do Next, sem `.env.local`: exit 0. O preview `ec5dd6c` da branch `saas-fase-3` ficou Ready na Vercel. A produção em `main` não foi atualizada.

Não executados nesta continuação:

- Suítes da Fase 2, da Fase 1.6 e E2E do portal.
- Build e lint do frontend.
- Carga, rollback, segurança ofensiva, WebSocket e matriz de clientes A–M.
- Regressão de reservas, cardápio, WhatsApp, campanhas e IA SOL dos clientes atuais.

Nenhum teste foi ocultado. Ausência de execução não conta como aprovação.
