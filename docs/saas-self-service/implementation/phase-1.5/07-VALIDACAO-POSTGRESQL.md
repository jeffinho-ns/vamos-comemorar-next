# 07 — Validação PostgreSQL

`migrations/saas/026_commercial_foundation.sql` foi relida como arquivo. Continua aditiva: tabelas comerciais, `organizations.commercial_mode` com padrão `managed`, seeds com `ON CONFLICT DO NOTHING`, sem `DROP` e sem gravar item com disponibilidade pública. Não há RLS nas tabelas novas.

Não há evidência de que a 026 tenha sido aplicada. O arquivo segue não rastreado. Por isso ela não foi reescrita e também não foi executada.

Cenários não executados, todos bloqueados pela ausência de Postgres isolado:

1. banco vazio com schema anterior
2. fixtures de cliente gerenciado
3. organização self-service fictícia
4. reexecução
5. falha no meio
6. API anterior contra o schema novo
7. rollback da aplicação com schema aditivo

Nenhuma migration histórica foi editada. O startup da API não aplica a 026.
