# 03 — Compatibilidade com assinaturas SaaS

Duas colunas: o que a documentação atual do Mercado Pago descreve e o que o AgilizaiTickets executa. A documentação foi consultada em 6 de dezembro de 2026. O código da ticketeria não chama esses endpoints.

## O que o Mercado Pago documenta

Referência de assinaturas: [visão geral](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/overview).

- Criar assinatura: `POST /preapproval`.
- Plano: `POST /preapproval_plan`.
- Atualizar assinatura: `PUT /preapproval/{id}` (status, valor ou meio de pagamento, segundo a referência).
- Faturas da assinatura: `GET /authorized_payments/{id}` e busca.
- A referência diz que o Mercado Pago cobra de novo quando o pagamento é recusado.
- Pagamento autorizado sem plano usa `card_token_id`, `auto_recurring.frequency` e `status: authorized`. Há um pagamento mínimo de validação do cartão, depois estornado pelo próprio Mercado Pago: [pagamento autorizado](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/authorized-payments).
- Plano associado também exige `card_token_id` na criação da assinatura. O exemplo de plano traz `billing_day_proportional`: [plano associado](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-associated-plan).

Pix avulso é outro produto. A ticketeria já o usa em `/v1/orders`.

Pix Automático aparece no material comercial do Mercado Pago como serviço a contratar, com valor fixo e autorização no banco ([artigo de 11 de junho de 2026](https://www.mercadopago.com.br/blog/pix-automatico-vender-pacotes-assinaturas)). Os exemplos oficiais de `/preapproval` lidos nesta auditoria usam cartão, não Pix Automático. Tratar Pix Automático como capacidade de sandbox a confirmar, não como recurso já integrado.

Boleto recorrente não apareceu nessa referência de assinatura nem no código da ticketeria.

## O que já está no AgilizaiTickets

Só cobrança avulsa de ingresso: Pix e cartão em `/v1/orders`, webhook de pagamento e de chargeback. Token de cartão de uso único naquela cobrança. Sem guardar cartão para o mês seguinte.

## Conta e contrato

Não dá para concluir, só lendo o código, que a mesma conta recebedora e o mesmo contrato podem vender ingresso e assinatura SaaS. Tokens de cartão não devem ser copiados de um produto para o outro. A recomendação é uma aplicação e um access token de sandbox só do SaaS, com webhook próprio. A conta de produção da ticketeria fica fora desta fase.

Confirmação humana ainda necessária, no painel, sem colar segredo em documento: se o recebedor está habilitado para assinaturas e, à parte, para Pix Automático.
