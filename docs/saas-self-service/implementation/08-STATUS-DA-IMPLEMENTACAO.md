# 08 — Status da implementação

## Concluído

- Baseline dos dois repositórios e da CI do front.
- Riscos P0–P3 cruzados com o código, não só com a auditoria.
- Flags comerciais default off, com trava de enforcement.
- Migration aditiva 026 escrita e não executada.
- Catálogo, preços, dependências, acesso, grant, publicação e shadow.
- Nav Self-Service atrás de flag e de `commercialMode`.
- Fixtures fictícias A–G em memória.
- Guarda de banco local, não apontada para o ambiente real.
- Testes unitários descritos no relatório 06.
- Plano diretor das fases 2–10, sem código dessas fases.

## Fase 1.6

Registro em `implementation/phase-1.6/`. Postgres de teste subiu e a migration 026 rodou só nele. O build do Next passou numa cópia sem `.env.local`. A Fase 2 não começou: login completo e a inbox com servidor antigo ficaram sem execução.

## Fase 1.5

O registro desta fase está em `implementation/phase-1.5/`. O código local foi endurecido. A migration 026 continua não aplicada. Não há GO de produção.

## Pendente

- Aplicar a 026 num Postgres local que ainda não existe no repositório.
- Corrigir R1, R2, R3, R5, R7 e R12 no caminho operacional, com aprovação.
- Revalidar `SAAS_MODE` em produção. Continua não validado.
- Auditoria de `AgilizaiTickets` e do app `agilizaiapp`.
- Invalidação de cache por versão de entitlement.
- RLS das tabelas comerciais, antes do enforce.

## Bloqueado para go-live

R1, R2, R3, R7 e a ausência de validação de produção. Portal, checkout e provisionamento automático também estão bloqueados por falta de aprovação, não só por risco.

## Não autorizado e não feito

Fases 2 a 10, commit, push, merge, deploy, migration em qualquer banco, alteração de cliente real, WhatsApp, SOL, cobrança, feature flag de produção, `SAAS_MODE`.
