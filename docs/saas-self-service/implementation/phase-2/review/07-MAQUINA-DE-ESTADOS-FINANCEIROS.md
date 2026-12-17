# 07 — Máquina de estados financeiros

Estados separados. Um não substitui o outro.

## Contratação

Os estados atuais da jornada, de `draft` até `awaiting_checkout`, mais `abandoned` e `expired`. `awaiting_checkout` não é assinatura ativa.

## Checkout

`not_started`, `session_open`, `returned`, `expired`. `returned` só registra que o navegador voltou.

## Pagamento

`pending`, `approved`, `refused`, `refunded`, `chargeback`, `failed`. `approved` só nasce de evento autenticado do provedor ou de conciliação. Evento duplicado não muda o estado de novo. Evento fora de ordem fica guardado até a transição permitida existir. Falha de webhook deixa o pagamento em `pending` e entra na conciliação.

## Fatura

`open`, `paid`, `void`, `uncollectible`. Estorno aprovado leva a fatura paga de volta conforme a regra do provedor, sem apagar o histórico.

## Assinatura

`incomplete`, `active`, `past_due`, `canceled`. Inadimplência é `past_due`, não exclusão. Cancelamento não apaga cotação nem fatura.

## Item de assinatura

`pending`, `active`, `suspended`. Upgrade, downgrade e proporcional são itens ou ajustes futuros, não um estado da jornada comercial.

## Entitlement

`absent`, `granted`, `revoked`. `granted` exige assinatura `active` e pagamento `approved` do período. A Fase 2 não grava entitlement.

## Provisionamento

`not_requested`, `queued`, `succeeded`, `failed`. Falha permite reprocessar. Sucesso é idempotente. A Fase 4 só começa depois de entitlement concedido. Esta revisão não implementa nenhuma dessas transições.
