# PaymentProvider

`billing/PaymentProvider.js` segue como contrato do billing gerenciado. O comentário aponta os adaptadores SaaS em `commercial/`. `ManualPaymentProvider` não teve o comportamento alterado: `createCharge` continua `awaiting_manual`.

Três caminhos de assinatura:

- `manual`: billing gerenciado, fora da jornada comercial.
- `mock`: `commercial/mockPaymentProvider.js`. Só entra se a flag do gateway simulado estiver ligada e a do Mercado Pago estiver desligada. Timeout simulado devolve 504 com `maybeCreated`, sem apagar o checkout já gravado.
- `mercadopago`: `commercial/mercadoPagoSubscriptionProvider.js`. Único ponto que conhece a URL do fornecedor.

As duas flags de gateway ligadas ao mesmo tempo respondem `409 provedor_ambiguo`. Nenhuma delas ligada responde `404`. Falha do adaptador real não cai no simulado.

O mock está proibido quando a flag está desligada. O servidor de desenvolvimento local liga o mock só no processo `commercial_dev_server.js`.
