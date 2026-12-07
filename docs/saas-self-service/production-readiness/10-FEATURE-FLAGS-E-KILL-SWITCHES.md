# Feature flags e interrupção

As flags comerciais continuam desligadas por padrão. Ligar `SAAS_COMMERCIAL_MP_SANDBOX_ENABLED` não autoriza HTTP. A chamada exige também `MERCADO_PAGO_SAAS_ENABLED` e `MERCADO_PAGO_SAAS_SANDBOX_ENABLED`, ambiente exatamente `sandbox`, e recusa produção.

`MERCADO_PAGO_SAAS_PRODUCTION_ENABLED=on` ou ambiente `production` responde `producao_proibida`.

O orquestrador não consulta essas flags para decidir o banco. Ele só roda no Postgres isolado. Desligar contratação futura não está separado, no código, do processamento de um pagamento já feito: essa separação ainda precisa ser implementada antes do piloto.

Nesta execução nenhuma flag foi gravada como ligada no arquivo de credenciais.
