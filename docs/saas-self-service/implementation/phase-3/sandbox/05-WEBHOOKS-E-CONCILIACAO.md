# Webhooks e conciliação

`POST /api/commercial/webhooks/mercadopago` valida o HMAC e, em seguida, chama `reconcileMercadoPago`. O status do corpo não entra na decisão.

Sem autorização de sandbox, o resultado é `202` com `confirmed: false` e `consulta_bloqueada`. Nenhum `fetch` sai do processo.

Com autorização, o adaptador consulta:

- `subscription_preapproval` em `GET /preapproval/{id}`: registra `assinatura_sem_pagamento`.
- `subscription_authorized_payment` em `GET /authorized_payments/{id}`: se não houver pagamento associado, também não confirma. Se houver, consulta o pagamento.
- `payment` em `GET /v1/payments/{id}`: só então `applyEvent` usa status, valor, moeda e referência lidos nessa consulta.

Referência que não começa com `saas:` continua ignorada. Valor divergente não aprova. Assinatura autorizada não leva a `awaiting_provisioning`.

Os testes dessa consulta usaram um transporte injetado e um provedor falso. Não são evidência de sandbox.
