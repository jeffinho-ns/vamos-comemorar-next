# 05 — Catálogo e entitlements

## Itens

A definição está em `commercial/catalogDefinition.js` e repetida na migration 026 para o dia em que ela for aplicada de propósito.

| Key | Disponibilidade | Modelo | Essencial de plataforma |
|---|---|---|---|
| platform | internal | included | sim |
| cardapio | unavailable | fixed, 15000 centavos | não |
| reservas | unavailable | fixed, 45000 centavos | não |
| eventos, checkin, promoters | consult | fixed | não |
| cortesias | unavailable | fixed, add-on de promoters | não |
| whatsapp | consult | hybrid | não |
| sol, campanhas | unavailable | usage | não |
| relatorios | internal | included | sim |
| justino360, rh_ideia, bi_justino | internal | included | não |

`listPublicCatalog()` devolve lista vazia. Nenhum módulo foi publicado.

## Dependências confirmadas no código e no grafo

- Cardápio não exige reservas. Reservas não exigem WhatsApp. O grafo marca WhatsApp como dependência opcional de reservas, não obrigatória.
- SOL e campanhas exigem WhatsApp no modelo comercial. O código operacional ainda usa a chave única `whatsapp`.
- Promoters exigem eventos.
- Cortesias são add-on de promoters. O código de `gift-rules` ainda não tem chave própria.
- Check-in exige reservas ou eventos (`alternative_group = checkin_channel`). Selecionar só check-in é inválido. Selecionar o pai não liga o check-in sozinho.

Ciclo no catálogo real: não há. Ciclo artificial no teste: rejeitado.

## Acesso

`resolveCommercialAccess`:

- `managed`: repete módulos e permissões recebidos.
- `self_service` sem assinatura, com item `pending_payment`, com lista vazia ou com `queryFailed`: módulos vazios.
- Item `active` ou `trialing`: entra. Item `suspended`: não entra. A política de suspensão mantém leitura e proíbe apagar histórico, mas isso ainda não está ligado nas rotas.
- Permissão do usuário só permanece se o módulo correspondente ficou ativo. Usuário sem permissão não ganha ação nova.
- `selectOrganizationScope` recusa id que não está na lista do usuário. O carregador antigo, que usa o primeiro id, não foi trocado.

## Cache

A anotação comercial roda depois do cache e não grava o modo dentro do valor cacheado quando as flags estão off. Com as flags on, o objeto devolvido é uma cópia. Duas chaves de usuário no mesmo pool não trocam resultado, coberto por teste. Invalidação por versão de entitlement continua pendente (risco R4).

## Flags

Todas em `commercial/flags.js`, default desligado se a env não for exatamente `on`:

- `SAAS_COMMERCIAL_CATALOG_ENABLED`
- `SAAS_COMMERCIAL_ENTITLEMENTS_SHADOW_ENABLED`
- `SAAS_COMMERCIAL_ENTITLEMENTS_ENABLED` (não enforce nesta fase)
- `SAAS_SELF_SERVICE_NAV_ENABLED`
- `SAAS_SELF_SERVICE_SIGNUP_ENABLED`
- `SAAS_SELF_SERVICE_CHECKOUT_ENABLED`
- `SAAS_SELF_SERVICE_PROVISIONING_ENABLED`
- `SAAS_SELF_SERVICE_ONBOARDING_ENABLED`

O front só olha `NEXT_PUBLIC_SAAS_SELF_SERVICE_NAV_ENABLED`, e mesmo assim só muda menu e gate se a API mandar `commercialMode: "self_service"`.

O gate já liberava `/admin`, `/admin/users` (account admin) e `/admin/contausuariopage` sem o módulo de reservas. A flag, quando ligada, também libera `/admin/enterprise`, `/admin/estabelecimentos` e `/admin/permissions` para o account admin, e devolve o link Empresa no menu. `/admin/equipe` e `/admin/reservas` continuam só para superadmin: o `middleware.ts` redireciona qualquer outro papel para `/acesso-negado`, então o menu Self-Service não mostra Equipe. Guia, brindes e funcionamento seguem presos a reservas.
