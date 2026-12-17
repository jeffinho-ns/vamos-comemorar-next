# Configuração do sandbox

Variáveis, sem valor, em `.env.commercial.example`:

- `MERCADO_PAGO_SAAS_ACCESS_TOKEN`
- `MERCADO_PAGO_SAAS_PUBLIC_KEY`
- `MERCADO_PAGO_SAAS_WEBHOOK_SECRET`
- `MERCADO_PAGO_SAAS_ENVIRONMENT` (esperado: `sandbox`)
- `MERCADO_PAGO_SAAS_LIVE` (permanece `off` até autorização)

Access token e segredo ficam só na API. A public key não é enviada ao browser nesta fase porque o checkout hospedado ainda não foi aberto. Não usar credencial do AgilizaiTickets. Não usar credencial operacional no ambiente local. O código recusa token igual a `MP_ACCESS_TOKEN`.

## Adendo — autorização separada

`MERCADO_PAGO_SAAS_LIVE` não autoriza chamada. Para uma futura saída ao sandbox são necessárias `MERCADO_PAGO_SAAS_ENABLED=on`, `MERCADO_PAGO_SAAS_SANDBOX_ENABLED=on` e `MERCADO_PAGO_SAAS_ENVIRONMENT=sandbox`, com token e segredo exclusivos. `MERCADO_PAGO_SAAS_PRODUCTION_ENABLED=on` ou ambiente `production` responde `producao_proibida`. O detalhe está em `sandbox/03-CONFIGURACAO-SEGURA.md`.

Para uma futura Fase 3B, o proprietário precisa entregar credenciais exclusivas de teste do Agilizaiapp e autorizar a chamada. Só então `MERCADO_PAGO_SAAS_LIVE=on` e `SAAS_COMMERCIAL_MP_SANDBOX_ENABLED=on`, com o mock desligado. As duas flags juntas são erro, não fallback.

Webhook público: não foi aberto. Se o sandbox exigir URL acessível, a proposta é um túnel temporário só para o host local `127.0.0.1:3016`, com segredo exclusivo, sem apontar para o servidor operacional. Isso espera autorização. Nesta entrega a rota responde `consulta_bloqueada` e não busca o pagamento no fornecedor.

Compradores e cartões, quando houver autorização, devem ser os de teste do Mercado Pago. Nenhum cenário de sandbox foi declarado aprovado.
