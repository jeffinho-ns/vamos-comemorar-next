# Idempotência e concorrência

- Um checkout por rascunho. A segunda chamada devolve `reused: true` dentro da transação que trava o rascunho.
- Chave de idempotência do checkout, quando enviada, tem índice único parcial por conta.
- `external_reference` é único.
- Fatura única por `(subscription_id, cycle)`.
- Pagamento único por `(provider, external_id)`.
- Webhook único por `(provider, external_event_id)`, com `ON CONFLICT DO NOTHING`.
- Timeout simulado confirma a transação local e devolve o checkout para a retentativa reutilizar, em vez de criar outra assinatura.

O `POST /preapproval` receberia `X-Idempotency-Key` igual à referência externa. Essa chamada não foi feita. Se no sandbox o fornecedor não honrar a chave, a deduplicação interna pelo checkout existente continua valendo antes de repetir a criação.

Concorrência coberta pelo `FOR UPDATE` do rascunho e do checkout na aplicação do evento. Não há rotina local que cobre de novo um ciclo que o fornecedor já administra. `openNextCycle` só abre a fatura interna do ciclo seguinte quando a assinatura está ativa e a fatura anterior está paga. Não chama o Mercado Pago.
