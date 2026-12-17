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

Registro em `implementation/phase-1.6/`. O fechamento dos gates aprovou o desenvolvimento isolado da Fase 2. Naquele momento a Fase 2 ainda não tinha sido iniciada. Produção continua NO-GO. O veredito e as evidências estão no documento 08 dessa pasta.

## Fase 2

Registro em `implementation/phase-2/`. O portal comercial foi implementado em desenvolvimento isolado, na branch local `saas-fase-2`, sem push, merge ou deploy. A vitrine pública continua vazia. Nenhum módulo pago foi ativado e nenhum recurso operacional foi provisionado. A revisão final está em `implementation/phase-2/review/`. Produção continua NO-GO. O relatório da fase está no documento 12. O da revisão está no documento 09 da pasta `review`.

## Fase 3

A Fase 3A simulada está na branch `saas-fase-3`. O primeiro pagamento do catálogo, R$ 600, foi conciliado no Postgres isolado. A homologação dos 17 passos e o webhook público continuam NO-GO. O registro está em `implementation/phase-3/sandbox/08-RELATORIO-FINAL-FASE-3B.md`.

## Fase 4 em diante, só no isolado

O que veio depois do pagamento — provisionamento da Casa Homologação, onboarding, páginas existentes, identidade, isolamento e menu do contrato — está em `implementation/16-CONTINUIDADE-LOCAL.md`. Produção continua NO-GO.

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

O parágrafo abaixo é o registro da entrega das fases 0 e 1. A Fase 2 e a Fase 3A depois foram autorizadas só em desenvolvimento isolado e estão nas seções próprias. A Fase 3B e as fases 4 a 10 continuam sem implementação aceita.

Fases 3 a 10, commit e push desta branch, merge, deploy, migration em banco que não seja o Postgres isolado de teste, alteração de cliente real, WhatsApp, SOL, cobrança, feature flag de produção, `SAAS_MODE`.
