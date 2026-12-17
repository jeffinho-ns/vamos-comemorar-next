# 06 — Isolamento e segurança financeira

## Regras

- Toda cobrança SaaS carrega produto `agilizaiapp`. A ticketeria continua `agilizaitickets`.
- `external_reference` do Mercado Pago não é só um UUID. Prefixo obrigatório, por exemplo `saas:{invoiceId}`. O webhook da ticketeria hoje grava em `orders`. Um id de ingresso não pode cair no handler SaaS, nem o contrário.
- Webhook do SaaS em outra URL e outro `MP_WEBHOOK_SECRET`. Não registrar a URL do Agilizaiapp no aplicativo que já notifica a ticketeria.
- Idempotência com escopo `saas` + conta recebedora + id da fatura. A chave `pix:{orderId}` da ticketeria não serve.
- Organização, conta comercial e assinatura são linhas do Agilizaiapp. Não há join com `orders` nem com ingressos.
- Um Pix de ingresso não grava entitlement. Uma assinatura não emite ingresso nem mexe em hold de estoque.
- Relatório de mensalidade não lê o ledger de taxa de evento.
- Segredo de sandbox do SaaS não é o `MP_ACCESS_TOKEN` da ticketeria. Não copiar token de cartão entre aplicações. A documentação de assinatura pede `card_token_id` na criação; isso é token daquela cobrança, não um PAN guardado no Agilizaiapp.
- Permissão de operador da ticketeria não administra a fatura SaaS. O superadmin do Agilizaiapp continua no próprio billing.

## Conta financeira

Recomendação: mesmo fornecedor, credencial distinta. Conta recebedora de produção distinta até o proprietário confirmar o contrato. Sandbox distinto desde o primeiro teste.

Compartilhar a mesma conta e o mesmo webhook mistura contestação de ingresso com inadimplência de assinatura e permite roteamento errado. Isso não é aceitável para a Fase 3.
