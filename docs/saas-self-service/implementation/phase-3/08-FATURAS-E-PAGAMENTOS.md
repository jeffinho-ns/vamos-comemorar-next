# Faturas e pagamentos

Fatura comercial: `commercial_invoices`. Estados `open`, `paid`, `void`, `uncollectible`. `fiscal_document` é obrigatoriamente falso. A interface diz “Fatura comercial. Não é documento fiscal.”

Pagamento: `pending`, `approved`, `refused`, `refunded`, `chargeback`, `failed`. O valor gravado é o da cotação, não o valor enviado pelo cliente.

Reembolso simulado (`POST /api/commercial/billing/refund`) marca o pagamento `refunded`, anula a fatura e cancela a assinatura. A coluna `simulated` nasce verdadeira. Não chama estorno no Mercado Pago.

Contestação simulada (`POST /api/commercial/billing/dispute`) abre `commercial_disputes`, marca o pagamento `chargeback` e a assinatura `past_due`. Não suspende ingresso nem cliente gerenciado. O efeito de suspensão de ingresso do AgilizaiTickets não foi reutilizado.
