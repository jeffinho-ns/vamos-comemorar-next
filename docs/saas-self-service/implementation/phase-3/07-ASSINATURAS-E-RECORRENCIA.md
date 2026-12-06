# Assinaturas e recorrência

Cada assinatura guarda o total e os itens. Cardápio 15000 centavos, reservas 45000, ambos 60000. Os itens nascem `pending` e passam a `active` só com pagamento aprovado. O total sozinho não decide o módulo: a linha `item_key` é a fonte.

Estados da assinatura: `incomplete`, `active`, `past_due`, `canceled`.

O primeiro pagamento aprovado ativa a assinatura e completa o checkout. Recusa no ciclo 1 mantém `incomplete`. Recusa com ciclo maior que 1 marca `past_due`.

Renovação simulada: com relógio controlável (`commercial/billingClock.js`), `POST /api/commercial/billing/cycle` abre a fatura do ciclo seguinte. A confirmação simulada paga essa fatura. O Mercado Pago, quando configurado, é quem cobraria a recorrência. Esta fase só registra o ciclo interno e não dispara segunda cobrança no fornecedor.

`current_period_end` nasce 30 dias após a abertura, no relógio do billing. Não é comprovação de calendário do Mercado Pago.
