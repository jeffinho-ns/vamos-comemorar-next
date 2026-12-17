# 04 — Compatibilidade com o legado

## Fonte de verdade

Enquanto a organização for `managed`, o acesso continua saindo de `organization_modules`, `establishment_modules`, memberships e UEP, do jeito que `resolveEntitlementsUncached` já faz. O catálogo novo não entra nessa conta.

`commercial_grants` existe para um snapshot futuro. Nesta fase não há backfill e nenhum script grava grant. O grant em memória (`buildGrantFromSnapshot`) só devolve chave que já estava habilitada no snapshot. Não promove o cliente a `allowAll`.

## O que não pode mudar sozinho

- Modo comercial: default `managed` quando a coluna passar a existir.
- Mensalidade: a migration não dá `UPDATE` em `subscriptions`.
- Permissões e UEP: nenhum seed de papel.
- Módulos por casa: `ON CONFLICT DO NOTHING` nas sementes do catálogo; zero escrita em `organization_modules`.
- Integrações, WhatsApp, SOL, reservas, eventos e links: nenhum arquivo desses fluxos foi editado, fora o gancho no final de `resolveEntitlements`.

## O gancho em `resolveEntitlements`

Com as flags ausentes, a função devolve o mesmo objeto de antes. O teste `anotação com flags desligadas não consulta o banco` garante que a SQL nova nem roda. O teste existente `accountAdminEntitlements.test.js` passou na mesma sessão (6 testes), inclusive o caso em que casa sem módulo ligado não zera o contrato. Esse caso continua sendo o comportamento legado, não o desejado para Self-Service.

## Uma fonte só, quando o admin mudar um cliente gerenciado

Não há sincronização dupla. Alterar módulo no superadmin continua valendo na hora em que o cache de até 30 segundos expirar, porque o resolver operacional lê `organization_modules`. O grant novo só passaria a importar se uma fase futura copiasse o snapshot de propósito e a org fosse convertida para `self_service` por ação explícita. Conversão automática não existe.

## Navegação dos clientes atuais

`commercialMode` não vem na resposta enquanto o catálogo estiver desligado. O layout cai no filtro antigo. Quem já usa o painel não recebe link novo nem perde link por causa desta entrega.

## Equivalência coberta por teste

Organização A fictícia: módulos, permissões e centavos da mensalidade iguais antes e depois do resolver `managed`. O teste não lê o banco do grupo. É equivalência do modelo, não uma prova contra a org `grupo-ideia-um`.
