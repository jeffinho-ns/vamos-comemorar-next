# 03 — Decisões arquiteturais

## Núcleo operacional

A API atual continua sendo o sistema de reservas, cardápio, WhatsApp e eventos. A fundação comercial mora em `vamos-comemorar-api/commercial/` e numa migration aditiva. Não há segundo backend.

O portal comercial não foi criado. O contrato que ele vai usar é o catálogo e o resolvedor, não o menu do admin.

## Reaproveitar em vez de duplicar

Continuam valendo `modules`, `organization_modules`, `establishment_modules`, `subscriptions` e `permissions` para o cliente gerenciado. Eles são a fonte de verdade enquanto `commercial_mode` for `managed`.

Não deu para guardar preço versionado, dependência, item de assinatura e grant nessas tabelas sem sobrecarregar colunas que o superadmin já usa. Por isso a migration 026 cria:

- `organizations.commercial_mode`, default `managed`;
- `commercial_catalog_items`;
- `catalog_price_versions`;
- `catalog_dependencies`;
- `subscription_items`;
- `commercial_grants`.

`commercial_orders` ficou de fora até a fase de checkout. Criar pedido agora seria tabela sem fluxo.

RLS não foi ligada nas tabelas novas. Não há request de cliente lendo essas tabelas, e uma policy pela metade pode quebrar o runner no dia em que alguém aplicar a migration. O isolamento desta fase é a coluna `organization_id` mais o predicado `sameOrganization` / `selectOrganizationScope`. RLS entra antes do enforcement real.

## Self-Service versus gerenciado

`managed` devolve o conjunto legado, com ou sem assinatura nova. `self_service` só libera item em `active` ou `trialing`. Pendente, suspenso, lista vazia e erro de consulta negam. Nenhuma org existente muda de modo, porque a coluna nasce `managed` e a migration não foi aplicada.

## Shadow

`annotateCommercialDecision` roda só se `SAAS_COMMERCIAL_CATALOG_ENABLED` ou `SAAS_COMMERCIAL_ENTITLEMENTS_SHADOW_ENABLED` estiver `on`. Copia o resultado, pode acrescentar `commercialMode`, compara e escreve no log o id numérico da org e as chaves de módulo. Não grava e-mail. Não substitui `modules`.

`SAAS_COMMERCIAL_ENTITLEMENTS_ENABLED` é lida pela documentação das flags, e `isCommercialEntitlementsEnforced()` devolve `false` sempre nesta fase. Assim um ambiente com a variável ligada por engano não troca o `requireModule`.

## Navegação

`filterNavByEntitlements` não foi reescrito. `resolveAdminNav` chama esse filtro e só devolve outro conjunto quando a flag pública está `on` e `commercialMode === 'self_service'`. Sem o campo na API, o modo é tratado como gerenciado. A flag de tela não libera rota na API.

## Publicação

`evaluatePublicChannel` não é chamado por `/reservar` nem por `/cardapio`. URLs atuais permanecem. A decisão fica pronta para a Fase 6.

## Preço

15000 e 45000 centavos estão em `commercial/catalogDefinition.js` e na semente da migration, com `ON CONFLICT DO NOTHING`. Disponibilidade de cardápio e reservas é `unavailable`, não `public`.

## Alternativa rejeitada

Ligar o resolvedor novo dentro de `hasModule` agora. Isso mudaria cliente gerenciado no dia em que a flag vazasse e misturaria correção de P0 com a fundação. A trava explícita é a decisão mais segura.
