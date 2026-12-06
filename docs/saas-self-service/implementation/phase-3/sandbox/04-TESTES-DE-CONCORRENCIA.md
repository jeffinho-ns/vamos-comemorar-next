# Testes de concorrência

Arquivo: `tests/integration/phase3Concurrency.test.js`. Dois pools com `max: 1`, além do pool da jornada. A suíte passou duas vezes seguidas.

Cenários:

- Dois checkouts ao mesmo tempo no mesmo rascunho: uma assinatura, um checkout, uma chamada ao mock, a outra resposta com `reused`.
- Timeout simultâneo com uma criação normal: uma assinatura e uma chamada ao fornecedor simulado.
- Falha depois que o mock devolveu o identificador e antes de gravá-lo: a retentativa reaproveita a linha e preenche `mock_sub_saas:` sem segunda criação.
- Dois eventos do mesmo pagamento, com ids de evento diferentes: um aplica, o outro fica duplicado ou fora de ordem. Uma linha de pagamento.
- Reprocessamento simultâneo do mesmo evento: as duas respostas são duplicadas.
- Duas aberturas do ciclo seguinte: duas respostas no ciclo 2, uma com `reused`, duas faturas.
- Consulta de assinatura autorizada, por transporte falso: `confirmed: false` e o rascunho continua em `awaiting_checkout`.
- Pagamento pendente consultado depois da aprovação: não desfaz `awaiting_provisioning`.

A contagem de organizações não mudou.
