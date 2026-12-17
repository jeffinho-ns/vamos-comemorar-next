# 02 — Validação das migrations

## Ordem aplicada, só no banco de teste

1. `scripts/saas/isolated_predecessor.sql` — schema `meu_backup_db` e `public.users` mínimo. Arquivo de teste, não é migration de produção.
2. `migrations/saas/001_tenant_core.sql`
3. `migrations/saas/002_modules_billing.sql`
4. Tabela `establishment_modules` criada à mão, sem o seed da `007`. A `007` consulta `restaurant_reservations` e `menu_items`, que não existem neste banco e não foram criadas.
5. `migrations/saas/026_commercial_foundation.sql`
6. A mesma `026` de novo.

Não rodei `005`, `011` nem as migrations de RLS operacional. Elas ou semeiam dado de casa ou alteram tabelas que este banco não tem.

## Resultado da 026

Primeira execução: 14 itens de catálogo, preços 15000 e 45000, 7 dependências. Segunda execução: `INSERT 0` e avisos de relação já existente. Nenhum item com `availability = public`.

Constraint de disponibilidade recusou o valor `published` (`23514`).

RLS de `subscription_items` está desligado (`relrowsecurity = false`). Isolamento comprovado no teste foi por `organization_id`, não por policy.

Organizações fictícias `phase16-managed`, `phase16-self` e `phase16-self-empty` foram criadas e apagadas ao final do teste. O item de cardápio da casa self não apareceu na casa gerenciada (`count = 0`).

Migrations históricas não foram editadas.

## Fechamento do schema

Nesta leva, ainda só no banco de teste, entrou a `004` (coluna `organization_id` apenas em tabela que já existe) e um recorte local: senha, papel e `is_super_admin` em `public.users`, `action_logs` e as colunas de UEP usadas pelo código. A `003` não rodou, porque o `UPDATE` dela cita um e-mail real. `permissions` e `role_permissions` existem e têm 0 linhas. Há 26 foreign keys em `meu_backup_db`. RLS segue desligado nas tabelas presentes. A `026` foi aplicada outra vez e devolveu `INSERT 0 0`, com o catálogo ainda em 14 itens.

O schema operacional não está homologado. Reservas, cardápio, WhatsApp e o seed de RBAC continuam ausentes.
