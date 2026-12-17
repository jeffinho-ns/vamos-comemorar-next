# Fase 4 — provisionamento isolado

Data: 6 de dezembro de 2026. Sem commit, push, merge ou deploy.

## O que foi implementado

- Migration aditiva `033_commercial_provisioning.sql`: `commercial_provisioning_runs` e `commercial_identity_links`.
- `commercial/provisioningOrchestrator.js`.
- Teste `tests/integration/phase4Provisioning.test.js`, executado no Postgres isolado, exit 0.

## Comportamento comprovado

- Pagamento aprovado, fatura do ciclo 1 paga, empresa cadastrada e jornada em `awaiting_provisioning` criam uma organização `self_service` e um estabelecimento com `config` vazio.
- A segunda chamada e duas chamadas paralelas reutilizam a mesma organização.
- Pagamento pendente fica `blocked` e não cria organização.
- Cancelar a assinatura antes dos grants deixa a organização sem módulo. Reativar e retomar concede o módulo na mesma organização.
- `allowProduction: true` responde `producao_proibida` antes de gravar.
- Cliente `managed` inserido no teste permanece `managed`.
- Não há membership criado por coincidência de e-mail. O vínculo é `owner_explicit`.
- Na data deste relatório o banco isolado ainda não tinha `places` nem `bars`. A migration `035`, posterior, criou essas tabelas só nesse Postgres. O registro está em `implementation/16-CONTINUIDADE-LOCAL.md`.

## Gate

- Provisionamento em fixture isolada: GO.
- Provisionamento em produção: NO-GO.
- A identidade e o menu do contrato, posteriores a este relatório, estão em `implementation/16-CONTINUIDADE-LOCAL.md`. Produção continua NO-GO.
