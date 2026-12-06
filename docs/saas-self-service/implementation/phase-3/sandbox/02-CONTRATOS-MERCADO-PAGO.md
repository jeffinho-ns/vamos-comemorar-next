# Contratos Mercado Pago consultados

Consulta em 6 de dezembro de 2026. Nenhuma chamada foi feita a `api.mercadopago.com`.

Referências:

- Assinatura sem plano e pagamento pendente: `https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/pending-payments`
- Assinatura sem plano e pagamento autorizado: `https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/authorized-payments`
- Referência `POST /preapproval`: `https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/create-preapproval/post`
- Notas de integração de assinatura, atualizadas em 26 de agosto de 2026 no repositório público do Mercado Pago (`products.md`, produtos de assinatura).

O que a página oficial de pagamento pendente mostra: `POST /preapproval` com `status: pending`, `reason`, `external_reference`, `payer_email`, `back_url` e `auto_recurring` (`frequency`, `frequency_type`, `transaction_amount`, `currency_id`). Não envia `card_token_id` nem `preapproval_plan_id`. O exemplo inclui `end_date`. O corpo do Agilizaiapp ainda não envia `end_date`. Isso fica como lacuna até o sandbox dizer se o campo é obrigatório.

A página de pagamento autorizado exige `card_token_id` e `status: authorized`. O Mercado Pago faz uma cobrança mínima de validação e a devolve. Esse fluxo não foi adotado. Não há formulário de cartão.

A página pendente fala em link de pagamento ou em `PUT /preapproval/{id}`. O campo `init_point` aparece na nota de integração de 26 de agosto de 2026, não no trecho capturado da página pendente. O adaptador guarda `init_point` se a resposta trouxer. A presença desse campo no sandbox do Agilizaiapp não foi comprovada.

Tópicos de notificação citados na mesma nota de integração: `subscription_preapproval`, `subscription_authorized_payment` e `payment`. Assinatura autorizada não confirma pagamento. Cobrança autorizada sem `payment.id` também não confirma. Só a consulta de `GET /v1/payments/{id}` com status `approved`, valor e referência `saas:` pode seguir para `applyEvent`.

O contrato da API Orders da ticketeria não foi usado como contrato de assinatura.

Idempotência: o `POST` envia `X-Idempotency-Key` igual à referência externa. A busca por referência, se o sandbox estiver autorizado, é `GET /preapproval/search?external_reference=`. Essa busca não foi executada contra o fornecedor.
