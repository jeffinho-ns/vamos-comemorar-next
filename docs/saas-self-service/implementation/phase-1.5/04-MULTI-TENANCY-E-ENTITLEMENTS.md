# 04 — Multi-tenancy e entitlements

## Contexto ativo

`tenancy/activeOrganization.js` decide a organização assim:

- uma membership: essa organização
- várias: o id do token, se estiver na lista; senão o id pedido no header `x-organization-id` ou na query, se estiver na lista
- várias e nenhum id válido: 409 `context_required`, sem usar a primeira linha
- superadmin: pode informar a organização; sem isso, segue sem ser limitado pela lista
- sem membership e com `organization_id` no token: o middleware conserva esse id, como o caminho legado de uma organização

A ordem das memberships não escolhe o escopo. O teste com `[10, 20]` e `[20, 10]` confirma a organização 20 quando o token diz 20.

## Entitlements

- Erro ao ler `subscriptions` agora propaga. `requireModule` em modo `on` responde 500 em vez de conceder.
- Lista de módulos da casa com linhas e nenhum `is_enabled` zera os módulos. `null`, quando não há linhas, continua sem restringir a organização.
- Assinatura ausente ou pagamento pendente só nega módulo quando `SAAS_COMMERCIAL_ENTITLEMENTS_ENABLED=on` e `commercial_mode=self_service`.
- Coluna `commercial_mode` inexistente é tratada como gerenciado.
- `isCommercialEntitlementsEnforced()` passa a ler a flag. O padrão segue desligado. `requireModule` não chama essa função.
- Cliente gerenciado não é convertido. `allowAll` não foi usado como compatibilidade.

O teste antigo que esperava herança da organização quando todos os módulos da casa estavam desligados foi atualizado para o contrato novo: essa casa não herda módulo.
