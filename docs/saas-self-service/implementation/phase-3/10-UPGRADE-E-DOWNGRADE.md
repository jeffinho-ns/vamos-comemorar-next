# Upgrade e downgrade

`POST /api/commercial/billing/changes` exige a flag de alteração de assinatura. Recalcula o preço no servidor para as chaves pedidas e grava `commercial_change_requests` com `apply_at = next_cycle` e `proportional = false`.

A restrição do banco impede proporcional verdadeiro. O valor corrente da assinatura não muda. Nenhum módulo operacional é concedido ou removido. Não há aplicação imediata.

Cancelar a alteração pendente ainda não tem endpoint. O registro fica `pending` até uma fase posterior, com a política comercial e o sandbox.

Pedido de só cardápio, na suíte, ficou em 15000 centavos para o próximo ciclo, com o total atual de 60000 intacto.
