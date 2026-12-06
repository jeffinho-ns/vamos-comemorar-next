# Webhooks e conciliação

Endpoint exclusivo: `POST /api/commercial/webhooks/mock` e `POST /api/commercial/webhooks/mercadopago`. Não usa a rota da ticketeria.

O mock só responde em loopback, com as flags de webhook e gateway simulado. A assinatura segue o canônico `id:{data.id};request-id:{x-request-id};ts:{ts};` com HMAC SHA-256 e tolerância de cinco minutos. Segredo de teste: constante local, não é credencial.

O webhook do Mercado Pago valida a mesma forma com `MERCADO_PAGO_SAAS_WEBHOOK_SECRET`. Se a assinatura confere, grava o evento com resultado `consulta_bloqueada` e responde `202` com `confirmed: false`. Não lê o status do corpo como pagamento e não consulta a API do fornecedor enquanto o sandbox ao vivo não estiver autorizado.

Eventos:

- referência sem prefixo `saas:` → `produto_ignorado`;
- referência desconhecida → `desconhecido`;
- valor diferente da cotação → `divergencia` e job `reconcile`, sem aprovar;
- sequência menor depois de um pagamento aprovado na mesma fatura → `fora_de_ordem`;
- evento já gravado → `duplicate`.

Só `approved` com valor conferido move a jornada para `awaiting_provisioning`. Autorizar a assinatura, no adaptador, deixa o status `incomplete`.
