# Arquitetura financeira — Fase 3

A API do Agilizaiapp continua sendo o núcleo financeiro. Não há microserviço novo, repositório novo nem chamada à API do AgilizaiTickets.

O domínio comercial fica em `commercial_*`. O billing gerenciado (`billing/billingService.js` e `ManualPaymentProvider`) permanece para organizações já operadas e não cobra a mensalidade SaaS.

Separação desta fase:

- Contratação e cotação: jornada e `commercial_quotes`.
- Checkout: `commercial_checkouts`.
- Assinatura e itens: `commercial_subscriptions` e `commercial_subscription_items`.
- Fatura, pagamento, reembolso e contestação: tabelas comerciais próprias.
- Entitlement e provisionamento: bloqueados por `CHECK`. `grants_entitlement` e `provisions_operations` só podem ser falsos. `fiscal_document` só pode ser falso. Alteração proporcional só pode ser falsa.

Os registros financeiros ficam na conta comercial. Nenhuma organização é criada para satisfazer chave estrangeira.

O prefixo `saas:` em `external_reference` separa um pagamento do Agilizaiapp de um pedido da ticketeria. Um pagamento sem esse prefixo é ignorado e não muda a jornada.
