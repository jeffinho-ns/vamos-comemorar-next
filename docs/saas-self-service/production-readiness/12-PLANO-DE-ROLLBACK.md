# Plano de rollback

Não foi testado contra produção.

Antes de qualquer lote:

- Guardar o identificador do deploy atual da API e do frontend.
- Guardar um backup do Postgres e restaurá-lo em instância vazia, sem sobrescrever a produção.

Se um lote futuro falhar antes de migration:

- Voltar o deploy anterior.
- Não desligar autenticação de socket para “fazer funcionar”.

Se a migration já tiver rodado:

- Desligar as flags comerciais.
- Não apagar `commercial_payments` nem organizações criadas por clientes.
- Não restaurar backup antigo por cima de pagamentos novos.

O código atual ainda não tem um interruptor separado para pausar só contratação nova e continuar conciliação. Isso é pré-requisito do lote 4.
