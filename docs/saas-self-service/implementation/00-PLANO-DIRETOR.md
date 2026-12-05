# 00 — Plano diretor SaaS Self-Service

Data: 5 de dezembro de 2026.  
Fases 0 e 1 estão autorizadas e foram executadas em código local. A Fase 1.5 está em `implementation/phase-1.5/`. A Fase 1.6 está em `implementation/phase-1.6/` e não liberou a Fase 2. Fases 2 a 10 estão planejadas e não foram implementadas. Não houve commit, push, merge, deploy nem migration em banco.

A auditoria histórica permanece em `docs/saas-self-service/01` a `12`. Este diretório é o registro da implementação.

## Estado desta entrega

Implementado e testado em memória, com flags desligadas:

- Catálogo comercial em definição de código e na migration aditiva `026`, não aplicada.
- Preço versionado em centavos (cardápio 15000, reservas 45000) como dado, não como regra espalhada.
- Resolvedor de dependência, de acesso comercial e de grant legado.
- Anotação shadow que não troca a resposta operacional.
- Navegação Self-Service isolada por flag e por `commercialMode`.
- Contratos de publicação e suspensão, sem mexer em URL pública.

Não implementado de propósito: portal, checkout, gateway, provisionamento novo, onboarding persistido, enforcement que substitua `requireModule`.

## Fases futuras

Esforço é faixa de engenharia, não prazo medido. Rollback de cada fase: desligar a flag correspondente e, se a migration daquela fase já tiver ido a um banco, não apagar dado de cliente; dropar só tabela nova vazia em ambiente que não seja produção, com backup.

### Fase 2 — Portal comercial

Objetivo: página pública, catálogo, cadastro e conta. Depende da Fase 1 e de e-mail de verificação (há `nodemailer` e `resend` no `package.json` da API; não foram usados aqui). Arquivos previstos: rotas novas no front, sem reaproveitar o admin operacional como vitrine. Migration: nenhuma obrigatória se o catálogo da 026 já existir. Esforço alto. Risco: indexar módulo interno. Aceite: vitrine só com `availability = public`. GO: catálogo público continua vazio até decisão. NO-GO: qualquer item E na lista pública. Rollback: remover a rota nova; a API operacional segue.

### Fase 3 — Billing e checkout

Objetivo: pedido, fatura por item, webhook, inadimplência. Depende de escolha de gateway. A interface `billing/PaymentProvider.js` continua sem Stripe/Asaas. Migration: `commercial_orders` e `commercial_order_items`, ainda não criadas. Esforço alto. Risco: webhook sem idempotência. Aceite: pagamento pendente não liga módulo; mensalidade legada intacta. GO: homologação com gateway de teste. NO-GO: cobrança no mesmo fluxo de ingresso. Rollback: flag `SAAS_SELF_SERVICE_CHECKOUT_ENABLED` off; faturas manuais do superadmin permanecem.

### Fase 4 — Provisionamento automático

Objetivo: org, casa, papéis e módulos idempotentes. Depende das fases 2 e 3. Arquivo existente a não reutilizar cru: `billing/provisioningOperational.js`, que cria quatro mesas ativas e, com `enabledModuleKeys = null`, liga todos os módulos ativos. Esforço alto. Risco P1 já confirmado nesse arquivo. Aceite: casa só de cardápio não nasce com mesa reservável. GO: teste de concorrência com duas requisições iguais. NO-GO: seed `has_ops => todos os módulos`. Rollback: não chamar o provisionador novo; casas já criadas ficam.

### Fase 5 — Onboarding modular

Objetivo: fluxos versionados e retomáveis. Depende da Fase 4. Hoje só existe checklist JSON em `billing/onboardingTemplates.js`. Esforço médio. Aceite: contratar reservas depois não refaz o cadastro da empresa. NO-GO: copiar FAQ de casa do grupo. Rollback: flag de onboarding off; telas admin atuais continuam.

### Fase 6 — Cardápio e reservas no Self-Service

Objetivo: contratar, configurar, publicar, suspender. Depende das fases 3 a 5 e da correção dos bloqueadores P0/P1 da matriz. Esforço alto. Aceite: suíte E2E em banco local e um piloto que não seja o grupo atual. NO-GO: link público no ar antes de áreas, horários e publicação. Rollback: `published = false` sem apagar item nem reserva.

### Fase 7 — Eventos, check-in, promoters, relatórios

Objetivo: abrir esses itens sob consulta. Depende de RBAC de promoters, hoje só com `requireModule`. Esforço alto. Risco: check-in de porta em evento já divulgado. Aceite: suspensão não invalida QR já emitido no dia do evento sem regra de janela. NO-GO: vender promoters sem permissão fina. Rollback: item de assinatura suspenso; listas permanecem legíveis.

### Fase 8 — WhatsApp, SOL, campanhas

Objetivo: separar entitlements e medir custo. Depende de número por tenant, Meta e metering. Esforço muito alto. Risco: mensagem real e token sem teto. Aceite: nenhum teste fala com a Meta. NO-GO: abrir Self-Service antes do agregador de consumo. Rollback: desligar envio do item, sem apagar conversa.

### Fase 9 — Ecossistema

`AgilizaiTickets` existe ao lado, em `/Users/preto/Documents/GitHub/AgilizaiTickets`, com workspaces `apps/api`, `apps/web` e `apps/antifraud`. Não foi alterado nem auditado por dentro. O app `agilizaiapp` também está no disco e não entrou nesta fase. Objetivo futuro: decidir se ticketeria, antifraude e chargeback entram por integração, não por cópia. NO-GO: tratar ausência nos dois repositórios principais como ausência no ecossistema.

### Fase 10 — Lançamento

Homologação, carga, segurança, backup restaurado de verdade, canário e piloto. GO só com os bloqueadores da matriz encerrados e com `SAAS_MODE` revalidado no ambiente, não inferido do código. Rollback: flags off, schema aditivo mantido, grant legado intocado.

## Prioridade

A próxima aprovação, se houver, não deve ser o portal. Deve ser corrigir os bloqueadores P0/P1 no caminho operacional, ainda em shadow ou em org de teste, antes de qualquer cliente novo.
