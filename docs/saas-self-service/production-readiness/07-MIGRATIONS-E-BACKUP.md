# Migrations e backup

Migrations comerciais existentes: `026` a `033`. São aditivas. `033` cria tabela de provisionamento e vínculo de identidade. Nenhuma coluna usada pelos clientes atuais foi removida.

`033` foi aplicada apenas em `agilizai_saas_test`.

Backup e restauração de produção não foram executados. Sem essa prova, o lote de migration em produção permanece bloqueado.

Rollback de banco desta leva é não aplicar as migrations ainda não rodadas. Depois de aplicadas, o rollback seguro é desligar flags, não apagar tabelas com pagamentos.
