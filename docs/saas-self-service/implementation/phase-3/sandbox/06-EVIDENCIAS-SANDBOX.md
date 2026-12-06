# Evidências de sandbox

Nenhum cenário real de sandbox foi executado.

Motivo: não havia `MERCADO_PAGO_SAAS_ACCESS_TOKEN`, public key nem segredo de webhook do Agilizaiapp na configuração local. As credenciais da ticketeria não foram procuradas para uso e não foram usadas.

Os vinte passos da seção 10 do pedido permanecem pendentes: criação real de assinatura, autorização, primeiro pagamento, webhook do fornecedor, conciliação consultada no Mercado Pago, cancelamento remoto, ausência de nova cobrança, falha de pagamento do ambiente de teste, alteração de assinatura e conciliação depois de timeout real.

O que existe no lugar é contrato local com resposta fixture e a recusa fechada quando a autorização não está completa. Isso não recebe a classificação de teste de sandbox.
