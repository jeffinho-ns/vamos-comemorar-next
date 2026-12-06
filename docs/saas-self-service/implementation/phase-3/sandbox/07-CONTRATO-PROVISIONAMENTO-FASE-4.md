# Contrato de provisionamento — Fase 4

Documento apenas. Nenhum provisionador foi implementado. Nenhuma organização, estabelecimento, mesa, cardápio ou entitlement foi criado.

Evento elegível: o primeiro pagamento cuja consulta ao fornecedor, ou o evento simulado equivalente na 3A, esteja `approved`, com valor e moeda iguais à cotação, referência `saas:` e fatura do ciclo 1. A jornada já está em `awaiting_provisioning`. Autorização da assinatura, volta do navegador e pagamento pendente não são elegíveis.

Identificador único futuro: `commercial_subscriptions.public_id`. Uma tentativa de provisionamento por esse identificador. Retentativa reencontra a mesma linha e não cria outra organização.

Entradas: conta comercial, assinatura, itens (`item_key` e centavos), empresa já salva na jornada e o pagamento conciliado. O e-mail igual ao de um usuário operacional não vincula as contas. A identidade unificada continua para uma fase posterior, com prova explícita, audiências separadas e sem junção automática.

Idempotência: gravar a chave antes de criar recurso operacional. Se a criação falhar no meio, a retentativa continua a mesma chave. Compensação não apaga dado operacional já entregue; registra a falha e deixa o recurso incompleto visível para auditoria.

Revogação e cancelamento durante o provisionamento: se a assinatura deixar de estar ativa antes do fim, o provisionamento não concede módulo. O que já tiver sido criado fica para compensação explícita, fora desta fase.

Falhas parciais previstas: organização criada e estabelecimento ausente; estabelecimento criado e módulo ausente. Cada passo precisa ser retomável. Nada disso foi codificado.
