# Assinaturas Mercado Pago

Contrato preparado, sem chamada externa nesta entrega.

A assinatura modular usa `POST /preapproval` sem `preapproval_plan_id`. O valor é o total da cotação válida, convertido para reais só no corpo enviado ao fornecedor. O armazenamento interno permanece em centavos. Não se cria um plano por combinação de módulos.

O corpo não envia `card_token_id`. A expectativa documentada do checkout hospedado é `init_point` quando o preapproval fica pendente. Isso não foi exercitado no sandbox.

Consulta, atualização, cancelamento remoto, `/authorized_payments` e identificação do pagamento associado ficam atrás de `assertSandboxReady`. Sem `MERCADO_PAGO_SAAS_LIVE=on`, ambiente exatamente `sandbox`, access token e segredo do webhook, a criação responde `403 sandbox_nao_autorizado` antes do `fetch`.

O token SaaS não pode ser igual a `MP_ACCESS_TOKEN`. O prefixo `TEST-` não autoriza o ambiente.

Não há suporte implementado a Pix Automático, boleto recorrente, cobrança proporcional ou reativação. A documentação consultada em 6 de dezembro de 2026 não foi reproduzida em sandbox, então esses cenários permanecem não comprovados.

Referência de leitura no AgilizaiTickets, sem cópia de fulfillment: `apps/api/src/services/payments.js` (HMAC e centavos) e `apps/api/src/routes/webhooks.js` (tópicos de pedido, não de assinatura).
