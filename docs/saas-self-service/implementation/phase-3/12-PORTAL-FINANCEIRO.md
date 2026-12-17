# Portal financeiro

`/comercial/portal` lê `/api/commercial/me`. Com a flag do portal financeiro e uma assinatura existente, a resposta inclui assinatura, itens, faturas e pagamentos. Sem assinatura, o texto continua “Nenhuma cobrança foi criada.”

A tela mostra status, mensalidade, itens com valor, próximo vencimento, faturas comerciais e o estado da jornada, inclusive “Aguardando provisionamento”. Registros simulados levam a faixa de que não são comprovante nem documento fiscal.

Cancelamento e pedido de alteração existem na API. A tela desta entrega mostra o estado e o histórico. Não oferece formulário de cartão nem atualização de meio de pagamento: o Mercado Pago ainda não foi exercitado e o mock não armazena método.

Acesso operacional permanece falso.
