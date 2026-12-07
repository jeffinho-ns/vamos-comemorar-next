# Plano de deploy por lotes

Nenhum lote está autorizado a ser executado agora.

| Lote | Conteúdo | Estado |
| --- | --- | --- |
| 0 | Backup, restore e métricas reais | Bloqueado. Não comprovado |
| 1 | Migrations 026–033 em produção | Bloqueado. Só homologadas no banco isolado |
| 2 | API com Self-Service off | Bloqueado. Compatibilidade não testada |
| 3 | Frontend compatível | Bloqueado. Build desta leva não foi reexecutado |
| 4 | Piloto em allowlist | Bloqueado. Provisionamento de produção recusado pelo código |
| 5 | Mercado Pago de produção | Bloqueado. O adaptador responde `producao_proibida` |
| 6 | Primeiro cliente | Bloqueado. Sem pagamento conciliado |
| 7 | Abertura de cardápio e reservas | Bloqueado |

A ordem proposta continua 0 → 7. Não inverter para ativar cobrança antes do backup.
