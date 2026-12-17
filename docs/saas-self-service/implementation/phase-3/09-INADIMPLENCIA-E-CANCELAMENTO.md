# Inadimplência e cancelamento

Inadimplência simulada: se a assinatura não está ativa ou a última fatura não está paga, `POST /api/commercial/billing/cycle` marca `past_due` e não abre cobrança nova.

Cancelamento (`POST /api/commercial/billing/cancel`) muda só o estado financeiro comercial para `canceled`. Não apaga dados operacionais e não altera cliente gerenciado.

Regularização simulada: uma nova confirmação `approved` na fatura em aberto volta a assinatura para `active`. Isso foi exercido na renovação do ciclo 2, não como reativação no Mercado Pago.

Retentativas do fornecedor não foram implementadas. A documentação do Mercado Pago descreve retentativa de cobrança recorrente recusada. Sem sandbox, o Agilizaiapp não repete a cobrança por conta própria.

Nenhum estabelecimento, mesa, cardápio ou módulo pago é suspenso ou apagado por esses estados.
