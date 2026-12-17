# 07 — Gates de avanço

| Gate | Resultado |
| --- | --- |
| 1. Postgres isolado | Aprovado. `agilizai_saas_test` em `127.0.0.1:54329`, usuário `saas_test` |
| 2. Migration 026 | Aprovado. Aplicada e reaplicada no banco de teste |
| 3. Integridade do catálogo | Aprovado. 14 itens, zero públicos, preços 15000 e 45000, constraint recusando valor inválido |
| 4. Isolamento em banco | Aprovado no filtro por organização e no HTTP 403. RLS das tabelas comerciais continua desligado |
| 5. Entitlement self-service no endpoint | Aprovado com a flag de teste ligada. Sem item, 403. Com item ativo, 200 |
| 6. Cliente gerenciado | Aprovado no mesmo endpoint: 200 com a flag ligada, sem virar self-service |
| 7. Build | Aprovado. Next 15.5.9, tipos e 134 páginas, sem `.env.local` |
| 8. Autenticação crítica | Aprovado no HTTP local. Login, senha errada, token falso, token expirado, login social sem confiar no e-mail, impersonação e 409 de várias organizações passaram. E2E do Flutter continua pendente |
| 9. Inbox | Aprovado nas quatro combinações, em processos locais. Novo/novo isola a casa. Cliente sem token e cliente de outra organização não recebem o evento |
| 10. P0 de desenvolvimento | O segredo fixo não autentica mais no código. O valor de produção segue desconhecido. Outros sockets privados continuam sem JWT |
| 11. Serviço real | Aprovado nesta execução: só o Postgres local e o build isolado |
| 12. Contratos do portal | Não escritos como API do portal, porque a fase não avançou |

O gate 10 continua aberto para produção: o segredo do Render não foi lido e outros sockets privados seguem sem JWT. O gate 12 não é contrato de portal, porque a Fase 2 não foi iniciada.

Para o desenvolvimento isolado da Fase 2, o caminho exigido é autenticação, catálogo e acesso. Esse caminho passou no Postgres local, e o buraco do login social foi fechado no código desta branch. A Fase 2 pode ser desenvolvida isolada. Ela não foi iniciada nesta execução.

Produção continua NO-GO. O schema operacional não está homologado, o segredo de produção não foi conferido, o aplicativo não rodou e nenhum deploy foi feito.
