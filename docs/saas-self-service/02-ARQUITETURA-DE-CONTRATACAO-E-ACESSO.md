# 02 — Arquitetura de contratação e controle de acesso

Este documento descreve o que o código faz hoje e o desenho alvo para um catálogo que aceite módulos novos sem reconstruir checkout, billing e acesso. A proposta de catálogo, preços e pacotes está em `09-CATALOGO-COMERCIAL-E-MODELOS-DE-COBRANCA.md`.

## Como o acesso é decidido hoje

Há quatro mecanismos convivendo:

1. **Entitlement de receita.** `organization_modules` e `establishment_modules` cruzados em `loadEstablishmentModuleKeys` (`tenancy/entitlements.js`, linhas 37–61). `requireModule` devolve 403 só com `SAAS_MODE=on`.
2. **RBAC `modulo:acao`.** Tabela `permissions` semeada em `005` (linhas 138–152) e matriz de fábrica em `020_role_permissions_seed.sql`. Papéis: `account_admin`, `gerente_bar`, `promoter`, `hostess`, `recepcao`.
3. **UEP legado.** `user_establishment_permissions` com dezenas de flags booleanas. `billing/uepFlagsForModules.js` traduz chave de módulo nessas flags na hora de provisionar.
4. **Menu legado por rota.** `tenancy/menuAccess.js` e `biMenuAccess.js` ainda recortam páginas, em especial BI.

`account_admin` recebe todas as permissions existentes no momento do seed (`020`, linhas 26–31). Um módulo incluído depois no catálogo de permissions não entra sozinho nos papéis já gravados.

Superadmin (`users.is_super_admin`) ignora contrato: `ALLOW_ALL` em `entitlements.js` linhas 18 e 68–74.

Usuário autenticado sem tenant, com `SAAS_MODE=on`, recebe módulos vazios (linhas 99–108). Anônimo nas rotas públicas não passa pelo gate de módulo (`requireModule.js` linhas 20–21). Reserva e cardápio públicos continuam abertos por desenho.

## Acoplamento que impede vender módulo a módulo

`app/config/adminNavModules.ts` amarra capacidades de plataforma ao módulo `reservas`:

- `/admin/users` está em `CORE_ORG_ADMIN_HREFS`, mas o mapa ainda declara `module: "reservas"` (linhas 15–16 e 44).
- `/admin/equipe`, `/admin/permissions`, `/admin/estabelecimentos`, `/admin/enterprise`, `/admin/gifts` e `/admin/guia` também apontam para `reservas` (linhas 40–56).

Efeito: um contrato só de cardápio, se o filtro de entitlements estiver ligado, esconde gestão de equipe e de estabelecimento, embora o cardápio precise de usuários e de uma casa. O seed de `establishment_modules` já prevê casa só de cardápio (`007`, regra `cardapio = has_menu OR NOT has_ops`). A navegação não acompanha essa regra.

`/admin` (dashboard) também exige `reservas` (linha 19). Uma org só de cardápio cairia num painel que o mapa trata como operação de reservas.

Promoters têm `requireModule('promoters')` e não têm `requirePermission` fino. O plano interno marca isso como gap da Fase 3.

Várias rotas administrativas seguem sem `tenantMiddleware`. A lista registrada no plano (e ainda visível pelos mounts em `server.js`) inclui `gift-rules`, `establishment-permissions`, `rooftop`, FAQ/IA admin, `admin-dashboard`, `executive-events` e `users` sem gate global de tenant.

## Ciclo de vida comercial hoje

Unidade de contratação = organização, não módulo.

- Uma linha em `subscriptions`.
- Status da org (`active`, `suspended`, `canceled`) em `suspendOrganization` / `reactivateOrganization` / `deleteOrganization`.
- `past_due` é ação explícita de superadmin (`POST /organizations/:id/past-due`), não um webhook de gateway.
- Ligar ou desligar módulo é `PUT` de superadmin em org ou em estabelecimento (`routes/superadmin.js`, por volta das linhas 189–287). Não há pedido, pagamento nem onboarding associados a essa troca.
- Mensalidade negociada vive em `subscriptions.monthly_amount_cents`, override do `plans.price_cents` (`009_subscription_monthly_amount.sql`).

Não há tabela de preço por módulo, versão de preço, dependência, incompatibilidade, pacote, franquia, cupom, trial por módulo nem item de fatura.

## Arquitetura alvo (sem implementar)

O checkout, o billing e o gate de acesso devem depender de um catálogo, não de uma lista fixa de produtos.

Campos mínimos de cada item de catálogo, ausentes hoje em `modules`:

- `key` estável (já existe, `VARCHAR(40)`).
- Nome e descrição comerciais.
- Categoria A–E deste inventário (comercial independente, dependente, add-on, plataforma, interno). Itens F não entram no catálogo vendável.
- Preço versionado (vigência, moeda, modelo: fixo, consumo, volume, transação, híbrido).
- Dependências obrigatórias e opcionais por `key`.
- Incompatibilidades.
- Limites e franquias.
- Modo de provisionamento: automático ou assistido.
- Se exige aprovação de terceiro (Meta, gateway, documento).
- Disponibilidade global e allowlist por organização.
- Onboarding `flow_key` + versão.

Contrato do cliente passa a ser um conjunto de **assinaturas de item** (ou itens de uma assinatura-mãe), cada uma com status próprio: `trialing`, `pending_payment`, `active`, `past_due`, `suspended`, `canceled`. A assinatura-mãe só existe para identidade fiscal e inadimplência da conta. O entitlement efetivo é a interseção:

`item ativo` ∩ `dependências ativas` ∩ `establishment_modules` ∩ `papel do usuário`.

Regra de compatibilidade: organizações já existentes recebem um **grant legado** explícito, gravado uma vez, igual ao conjunto que elas já têm em `organization_modules` + `establishment_modules`. O catálogo novo não recalcula esse grant. A org piloto permanece no plano `full` e na mensalidade manual já negociada até alguém alterar isso de propósito no superadmin.

Novos módulos entram por linha de catálogo. Checkout, fatura e `requireModule` leem a linha. Não se adiciona `if (module === 'cardapio')` no fluxo de pagamento.

## O que não muda no acesso até haver aprovação

- Não reseed de `role_permissions`.
- Não reescrever UEP das casas em produção.
- Não mover Justino360 nem Ideia RH para o catálogo público.
- Não tratar `allowAll` de superadmin como modelo de cliente.

Dependências entre módulos: `08-MAPA-DE-DEPENDENCIAS.md`.
