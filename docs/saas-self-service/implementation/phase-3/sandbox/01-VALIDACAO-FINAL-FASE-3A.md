# Validação final da Fase 3A

A lacuna registrada no relatório 15 era a corrida paralela. Ela foi executada com dois pools PostgreSQL independentes, no banco `agilizai_saas_test` em `127.0.0.1:54329`.

O checkout agora grava a contratação e só depois chama o fornecedor. O rascunho fica travado com `FOR UPDATE` durante a gravação. A migration `031` impede um segundo checkout do mesmo rascunho. Se a inserção concorrente esbarra na unicidade, a tentativa perdedora reaproveita a linha vencedora e não cria outra assinatura.

Timeout e falha entre a resposta do fornecedor e a gravação do identificador externo deixam a linha local. A retentativa não chama `createSubscription` de novo. No mock, o identificador determinístico é preenchido na reparação. No Mercado Pago, a reparação só consulta `GET /preapproval/search` e não faz outro `POST`.

`MERCADO_PAGO_SAAS_LIVE=on` deixou de autorizar chamada. Sandbox e produção passaram a ter chaves próprias. Produção responde `producao_proibida` mesmo com as flags de sandbox ligadas.

A suíte simulada da 3A foi executada de novo depois dessas mudanças e passou.
