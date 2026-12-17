# 08 — Relatório final e recomendação

Análise apenas. AgilizaiTickets não foi modificado. Não houve commit, push, deploy, migration, cobrança nem uso de credencial real. A Fase 2 local permanece como estava, fora destes documentos.

## Respostas

1. O gateway é o Mercado Pago, `https://api.mercadopago.com`, Orders API `/v1/orders` para Pix e cartão avulsos (`apps/api/src/services/payments.js`, linhas 1–12).
2. O Mercado Pago documenta assinatura em `/preapproval`. O AgilizaiTickets não implementa assinatura. Não há `preapproval` no repositório.
3. Implementado na ticketeria: Pix avulso, cartão avulso com token efêmero, webhook assinado, idempotência, reprocessamento em `job_queue`, chargeback, reembolso manual sem chamada de estorno, pagamento simulado sem token, antifraude em observação.
4. Dá para reaproveitar o algoritmo de webhook, a disciplina de centavos e de idempotência, e o padrão do provedor simulado. Não dá para reaproveitar a baixa do pedido nem o ledger de ingresso.
5. Falta desenvolver o cliente de assinatura, as tabelas SaaS, o webhook com produto próprio, a inadimplência e a regra de que só o evento autenticado libera a futura entitlement. Upgrade, proporcional e Pix Automático ficam atrás de prova em sandbox.
6. Sim, o mesmo fornecedor. Não o mesmo endpoint nem o mesmo segredo da ticketeria.
7. Não, nesta fase. Credencial de sandbox separada. A mesma conta de produção só depois de o proprietário confirmar o contrato. Token de cartão não atravessa produtos.
8. O serviço pode receber eventos do SaaS em observação, com regras novas. As regras de ingresso não servem para assinatura. Enforce continua desligado.
9. A arquitetura mais segura agora é o adaptador dentro do Agilizaiapp (estratégia A), com webhook e segredo próprios. Não usar a API da ticketeria como caixa. Não abrir um serviço novo ainda.
10. A Fase 3 passa a ser: adaptador Mercado Pago de assinatura em sandbox separado, mais adaptador simulado, mais estados de fatura e pagamento ligados à cotação da Fase 2, sem entitlement e sem provisionar. Pix avulso da ticketeria não é o checkout da mensalidade.
11. Risco para o AgilizaiTickets: acoplar webhook, fila ou chargeback e um evento SaaS suspender ingresso ou um Pix de ingresso liberar módulo. A recomendação não altera o código da ticketeria, então esse risco só aparece se alguém apontar o mesmo webhook ou a mesma credencial.
12. Esforço evitado, sem percentual e sem horas inventadas: não reescrever do zero a confiança do webhook, a idempotência e a conversão de valor. Não se evita o domínio de assinatura, que não existe no código. A Fase 3B de recorrência não fica menor por causa do Pix de ingresso; fica menor só na borda de integração com o Mercado Pago.
13. Desenvolvimento isolado: **GO condicionado**. Condição: o proprietário autoriza o Mercado Pago como gateway do SaaS e uma credencial de sandbox que não é a da ticketeria. Sem essa autorização, a implementação não começa. Produção permanece **NO-GO**.

Aguardar a aprovação do proprietário.
