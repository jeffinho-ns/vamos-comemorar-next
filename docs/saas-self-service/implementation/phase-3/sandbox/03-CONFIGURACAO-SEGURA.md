# Configuração segura

Credenciais de teste do Agilizaiapp não estavam no ambiente do processo nem nas chaves `MERCADO_PAGO_SAAS_*` de `.env` e `.env.local`. Nenhum valor foi impresso. Nenhuma credencial foi inventada. A chamada externa parou neste gate.

Separação:

- `SAAS_COMMERCIAL_MP_SANDBOX_ENABLED`: escolhe o adaptador na jornada. Sozinha não autoriza HTTP.
- `MERCADO_PAGO_SAAS_ENABLED` e `MERCADO_PAGO_SAAS_SANDBOX_ENABLED`: as duas precisam estar `on` para o adaptador sair do processo.
- `MERCADO_PAGO_SAAS_ENVIRONMENT` precisa ser exatamente `sandbox`.
- `MERCADO_PAGO_SAAS_PRODUCTION_ENABLED=on` ou ambiente `production` responde `producao_proibida`.
- `MERCADO_PAGO_SAAS_LIVE` não autoriza mais nada.
- Token igual a `MP_ACCESS_TOKEN` responde `credencial_de_outro_produto`.
- O prefixo da credencial não define o ambiente.
- Mock e Mercado Pago juntos na jornada respondem `409 provedor_ambiguo`.

Access token e segredo do webhook ficam só na API. A public key não vai ao browser nesta fase. O exemplo versionado continua sem segredo.

Proposta de webhook público, ainda sem autorização para abrir:

- Túnel temporário só até `POST /api/commercial/webhooks/mercadopago` em `127.0.0.1:3016`.
- Não publicar catálogo, login, caixa de saída, portal, banco nem rotas administrativas.
- O endpoint já limita 60 notificações por minuto por endereço.
- Encerramento: derrubar o túnel e voltar `MERCADO_PAGO_SAAS_SANDBOX_ENABLED` para `off`.

Isso espera autorização específica. Nenhum túnel foi aberto.
