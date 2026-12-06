# 10 — Schema

Migration aditiva: `migrations/saas/027_commercial_journey.sql`, só no banco `agilizai_saas_test`.

Tabelas: `commercial_accounts`, `commercial_email_tokens`, `commercial_businesses`, `commercial_drafts`, `commercial_quotes`, `commercial_quote_lines`, `commercial_idempotency_keys`.

A migration foi executada duas vezes no teste. A segunda não falhou. Ela não altera `availability` do catálogo e não reescreve a 026.

RLS dessas tabelas novas também fica desligado, como o restante do schema de teste. Isso continua bloqueando produção. O desenho separa a conta comercial de `users` e não cria grant operacional, então uma policy futura pode restringir por `account_id` sem misturar com o tenant das casas.

O schema operacional segue não homologado.
