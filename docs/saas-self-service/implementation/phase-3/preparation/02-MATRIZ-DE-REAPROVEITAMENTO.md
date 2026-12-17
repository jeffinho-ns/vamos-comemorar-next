# 02 — Matriz de reaproveitamento

Classificação para o Agilizaiapp. Nenhum componente foi copiado nesta execução.

| Componente | Classe | Onde está | Maturidade | Adaptação | Risco se reutilizado cru |
| --- | --- | --- | --- | --- | --- |
| Cliente HTTP do Mercado Pago, Pix e cartão avulsos | Adaptação | `apps/api/src/services/payments.js` | Em uso na ticketeria | Trocar `orderId` de ingresso por fatura SaaS e prefixo de idempotência | Um pagamento de ingresso pode ser lido como assinatura se o `external_reference` não tiver produto |
| Verificação de webhook | Reaproveitamento direto do algoritmo, não do endpoint | `payments.js` 496–557 e `webhooks.js` | Testada em `webhook.signature.test.js` | Outra URL e outro segredo | O endpoint atual dá baixa em `orders` e emite ingresso |
| Fila de reprocessar webhook | Adaptação | `jobQueue.js` | `webhook` implementado; e-mail e alerta são stub | Fila no banco do Agilizaiapp, kind próprio | A fila da ticketeria também expira hold de ingresso |
| Chargeback | Adaptação | `chargebacks.js`, migration `034_chargebacks.sql` | Implementado para pedido de ingresso | Caso ligado à fatura SaaS, sem suspender ingresso | `suspendUnusedTickets` corta ingresso |
| Pedido de reembolso | Não recomendado como estorno SaaS | `orders.js` e `admin.js` 1077–1118 | Solicitação local; estorno no MP é manual | Implementar estorno de assinatura à parte | Marca `orders.status = refunded` sem chamar o gateway |
| Antifraude | Adaptação, regras novas | `apps/antifraud` | Observação, enforce não autorizado | Produto `saas` e regras próprias | Limiares de ingresso (quantidade 10, transferência, cupom) |
| Checkout Brick | Adaptação | `MpCardPaymentBrick.tsx` | Cartão avulso | Só se a assinatura pedir `card_token_id` no browser | O componente nasce no fluxo de pedido de ingresso |
| Pagamento simulado | Reaproveitamento do padrão | `simulatedPayments.js` e a flag sem token | Usado em teste | Manter um adaptador simulado no Agilizaiapp | Não apontar o simulado da ticketeria para o portal |
| Ledger e taxa da plataforma | Não recomendado | testes `ledger.fee.test.js` e docs da phase E | Taxa de ingresso | Não misturar com mensalidade | Relatório de evento dentro de assinatura |
| `PaymentProvider` do Agilizaiapp | Implementação nova do adaptador | `vamos-comemorar-api/billing/PaymentProvider.js` | Interface de uma cobrança | Ganhar métodos de assinatura sem quebrar o manual | O comentário ainda cita Stripe/Asaas; o gateway do ecossistema é Mercado Pago |
| `ManualPaymentProvider` | Permanece | `billing/ManualPaymentProvider.js` | Cobrança lançada pelo operador | Nenhuma nesta fase | Não substitui webhook |
| Billing gerenciado | Permanece | `billing/billingService.js` | Fatura e pagamento manuais do superadmin | A assinatura nova não grava na mesma linha como se fosse ingresso | Mudar mensalidade legada ao confirmar Pix de evento |
| Cotação comercial | Permanece a fonte do valor | `commercial/quoteBuilder.js` e `reviewDraft.js` | Fase 2 | A fatura copia centavos e `price_version_id` | Confiar no total enviado pelo browser |

Não há biblioteca interna para extrair hoje. Extrair HMAC e a conversão de centavos só vale depois que o segundo chamador existir. Até lá, copiar o algoritmo mínimo para o adaptador do Agilizaiapp evita acoplar os dois deploys.

Esforço de adaptação, sem percentual: o transporte de uma cobrança e a confiança do webhook já têm desenho e teste. O ciclo de assinatura não tem código. A Fase 3 não herda um motor de recorrência pronto.
