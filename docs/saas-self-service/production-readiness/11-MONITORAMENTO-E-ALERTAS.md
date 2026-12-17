# Monitoramento e alertas

Não há métricas de produção coletadas nesta execução. Não foram inventados limites numéricos.

Sinais que a implantação precisa observar, quando o proprietário autorizar o acesso ao painel:

- HTTP 5xx e latência da API.
- Falha de login e de reserva.
- Queda de sessão WhatsApp.
- Webhook Mercado Pago com assinatura inválida.
- Dois pagamentos aprovados para a mesma fatura.
- Duas organizações para a mesma assinatura comercial.
- Provisionamento com `last_error` preenchido.

Os limites de alerta devem sair do comportamento observado no painel atual, não de um valor sugerido aqui.
