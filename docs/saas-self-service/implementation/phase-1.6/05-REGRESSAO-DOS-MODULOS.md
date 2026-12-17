# 05 — Regressão dos módulos

Não houve E2E dos módulos operacionais. A tabela abaixo separa o que rodou do que só foi lido.

| Módulo | Executado | Resultado |
| --- | --- | --- |
| Token e escopo de cardápio | Endpoint local no Postgres de teste | Gerenciado 200, self-service sem item 403, cruzamento 403 |
| Navegação Self-Service | 5 testes de unidade | Aprovados |
| Entitlements, tenant, fundação, hardening | 43 testes de unidade, sem banco real | Aprovados na execução anterior desta fase; o de integração foi repetido depois e passou |
| Login com senha, contexto e impersonação | HTTP no Postgres de teste, pool injetado | Senha certa 200, senha errada 401, token falso e expirado 403, uma org automática, duas orgs 409 e depois 200, cruzamento 403, impersonação só com superadmin |
| Usuários, equipes, estabelecimentos | Não como fluxo | Schema mínimo não tem o restante das tabelas |
| Reservas, áreas, mesas, eventos, check-in | Não | |
| Promoters | A rota de listagem exige usuário e, com entitlements carregados, exige `promoters:read` ou a leitura já semeada (`eventos:read` ou `reservas:read`) | Sem teste HTTP da rota |
| Cortesias, relatórios, WhatsApp real, atendimento, SOL, campanhas | Não | Relatórios já exigem JWT desde a fase 1.5; o consumidor do front não foi clicado |
| Justino360, Ideia RH, BI | Não | |

Um teste de função não substitui o fluxo da tela.

Reservas, promoters, relatórios, cardápio real, WhatsApp, SOL, campanhas, check-in, eventos, Justino360, Ideia RH e BI não tiveram HTTP de ponta a ponta nesta leva. Permanecem risco residual de produção. O caminho usado pela Fase 2 — login, JWT, organização, catálogo e o probe de módulo — foi o que rodou.
