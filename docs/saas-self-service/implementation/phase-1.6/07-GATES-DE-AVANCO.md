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
| 8. Autenticação crítica | Reprovado como fluxo completo. Token inválido, expirado, de outra chave e ausente passaram. Login com senha, impersonação e mobile não rodaram |
| 9. Inbox | Parcial. Front novo com servidor novo e front antigo com servidor novo foram exercitados. Os dois pares com servidor antigo não foram executados |
| 10. P0 de desenvolvimento | O segredo fixo não autentica mais no código. O valor de produção segue desconhecido. Outros sockets privados continuam sem JWT |
| 11. Serviço real | Aprovado nesta execução: só o Postgres local e o build isolado |
| 12. Contratos do portal | Não escritos como API do portal, porque a fase não avançou |

A regra desta fase é não afrouxar gate. Com o 8 incompleto e o 9 sem os pares do servidor antigo, a Fase 2 não começa.
