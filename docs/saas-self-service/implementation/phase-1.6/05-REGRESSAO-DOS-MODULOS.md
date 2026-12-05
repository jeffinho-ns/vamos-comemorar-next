# 05 — Regressão dos módulos

Não houve E2E dos módulos operacionais. A tabela abaixo separa o que rodou do que só foi lido.

| Módulo | Executado | Resultado |
| --- | --- | --- |
| Token e escopo de cardápio | Endpoint local no Postgres de teste | Gerenciado 200, self-service sem item 403, cruzamento 403 |
| Navegação Self-Service | 5 testes de unidade | Aprovados |
| Entitlements, tenant, fundação, hardening | 43 testes de unidade, sem banco real | Aprovados na execução anterior desta fase; o de integração foi repetido depois e passou |
| Login, superadmin, impersonação | Não | O login abre o pool do ambiente da máquina |
| Usuários, equipes, estabelecimentos | Não como fluxo | Schema mínimo não tem o restante das tabelas |
| Reservas, áreas, mesas, eventos, check-in | Não | |
| Promoters | A rota de listagem exige usuário e, com entitlements carregados, exige `promoters:read` ou a leitura já semeada (`eventos:read` ou `reservas:read`) | Sem teste HTTP da rota |
| Cortesias, relatórios, WhatsApp real, atendimento, SOL, campanhas | Não | Relatórios já exigem JWT desde a fase 1.5; o consumidor do front não foi clicado |
| Justino360, Ideia RH, BI | Não | |

Um teste de função não substitui o fluxo da tela.
