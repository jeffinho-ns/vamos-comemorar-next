# 01 — Auditoria financeira do AgilizaiTickets

Leitura local do repositório `AgilizaiTickets` em 6 de dezembro de 2026. Nenhum arquivo desse repositório foi alterado. Nenhum segredo foi lido. `.env` real não foi aberto.

Workspaces em `package.json`: `apps/api`, `apps/web`, `apps/antifraud`. Não há pasta `packages/` de biblioteca compartilhada.

## Gateway

Mercado Pago. A base é `https://api.mercadopago.com`.

Evidência: `apps/api/src/services/payments.js`, linhas 1–12 e 192–199. Pix usa `POST /v1/orders`. Cartão usa o mesmo endpoint, com o token do Card Payment Brick (`apps/web/src/components/MpCardPaymentBrick.tsx`). Sem `MP_ACCESS_TOKEN`, o pedido fica no provedor `simulated` (`apps/api/src/routes/orders.js`, por volta da linha 1227).

Não há chamada a Stripe, Asaas ou Pagar.me no código da API.

A versão pinada da API do Mercado Pago não está num SDK. O cliente é `fetch` para `/v1/orders`, `/v1/payments/{id}` e `/v1/chargebacks/{id}` (`payments.js`, `getPayment` a partir da linha 356 e `getChargeback` por volta da linha 407).

## O que está implementado

- Pix avulso de um pedido de ingresso, com chave `pix:{orderId}` (`payments.js`, linhas 26–28 e 198).
- Cartão avulso no site. O token entra na cobrança e só o hash curto entra na chave `card:{orderId}:{digest}` (linhas 31–38 e 241–314). O comentário do arquivo diz que o token não entra em log.
- Consulta do pagamento para o webhook não confiar só na notificação.
- Assinatura HMAC do webhook, tolerância de 5 minutos, recusa em produção se `MP_WEBHOOK_SECRET` faltar (`payments.js`, linhas 496–515; `apps/api/src/routes/webhooks.js`, linhas 1–4 e 81–96).
- Idempotência da cobrança no header `X-Idempotency-Key`.
- Fila `job_queue` para reprocessar webhook. E-mail e alerta dessa fila continuam stub (`apps/api/src/services/jobQueue.js`, linhas 1–4 e 10).
- Contestação: lê o chargeback no Mercado Pago, grava `chargeback_cases` e ignora evento duplicado ou fora de ordem (`apps/api/src/services/chargebacks.js`, linhas 20–50). Pode suspender ingressos não usados.
- Recusa de pagamento registrada à parte (`paymentDecline.js`).
- Pedido de reembolso do comprador e conclusão manual no admin. O próprio código diz que o estorno no Mercado Pago fica manual (`apps/api/src/routes/admin.js`, linhas 1077–1079). Não há `POST /v1/refunds`.
- Antifraude em observação, serviço separado. Ver o documento 05.
- Testes de pagamento, assinatura de webhook, chargeback, integridade e pagamento simulado em `apps/api/tests/`. O antifraude tem `tests/riskEngine.test.js`.

## O que não está implementado

Busca no repositório por `preapproval`, `subscription` e `boleto` em `.js`, `.sql` e `.md`: nenhuma ocorrência.

Não há assinatura, plano recorrente, Pix Automático, boleto, cliente financeiro reutilizável, token de cartão guardado para a próxima cobrança, retentativa de assinatura, upgrade, downgrade nem cobrança proporcional.

O webhook trata `payment`, `order` e `chargeback` (`webhooks.js`, linhas 60–78). Não trata notificação de assinatura.

Conciliação automática de extrato não aparece como serviço. O webhook marca `payment.needs_reconciliation` quando a conferência do valor falha (`webhooks.js`, por volta das linhas 150 e 191). Isso é uma fila de exceção, não um fechamento diário.

## Credenciais

Os nomes usados são `MP_ACCESS_TOKEN` e `MP_WEBHOOK_SECRET`. Há uma credencial de aplicação da ticketeria. Este documento não afirma que o contrato ou a conta de produção autorizam vender assinatura SaaS no mesmo recebedor. Isso precisa de confirmação humana no painel do Mercado Pago, sem usar o token de produção nesta fase.
