# 09 — Matriz de riscos atualizada

| Item | Estado | Evidência |
| --- | --- | --- |
| 1 JWT inválido | corrigido no código, testado na classificação do segredo | `phase15Hardening` |
| 2 segredo inseguro | corrigido no código, não verificado no ambiente real | `jwtSecret.js` |
| 3 usuário suspenso em escrita | corrigido para escrita; leitura segue | `tenantMiddleware.js`; sem teste de HTTP |
| 4 membership revogada | parcial: sem membership múltipla ambígua o acesso cai em `context_required`; token antigo de uma org ainda vale até expirar | não há versão de sessão |
| 5 e 6 duas organizações e ordem | corrigido e testado | `phase15Hardening` |
| 7 e 8 isolamento | middleware de tenant segue 403; relatório passou a filtrar escopo | `tenantMiddleware.test.js`; relatório sem teste HTTP |
| 9 lista vazia | corrigido quando há linhas desligadas | teste da casa com módulos desligados |
| 10 falha de billing | corrigido: a consulta que falha não concede | teste de rejeição |
| 11 e 12 assinatura ausente e pagamento pendente | só no caminho self-service com a flag de enforcement | flag continua off |
| 13 cache entre organizações | chave inclui organização ativa; teste anterior de outro usuário segue verde | sem Redis |
| 14 invalidação | suspensão de escrita não usa o cache; módulo ainda espera TTL | pendente |
| 15 e 16 socket | sala global removida; sem teste com dois processos socket | teste do emissor |
| 17 relatórios | código filtra escopo | sem teste HTTP |
| 18 diagnósticos | 404 por padrão | sem teste HTTP |
| 19 promoter | listagem exige login; permissão fina não está na rota | teste da política |
| 20 e 21 provisionamento | self-service recusa lista vazia e não pede mesa | teste da política; função de banco não rodou |
| 22 e 23 publicação e suspensão pública | testado com pool falso | não rodou na rota real |
| 24 histórico | suspensão pública não executa delete | revisão do código |
| 25 cliente gerenciado | publicação não se aplica; módulos gerenciados seguem | teste de publicação |
| 26 flags off | enforcement comercial não entra em `requireModule` | teste de flags |
| 27 migration 026 | revisada, não executada | documento 07 |
| 28 build | não executado | documento 08 |
| 29 integração externa | não foi chamada por estes testes | sem prova do build |
| 30 rollback com schema aditivo | não executado | sem Postgres |

Não há declaração de segurança absoluta nem de regressão zero.
