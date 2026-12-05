# 05 — Segurança, suspensão e compatibilidade

## Isolamento que já existe

- Postgres RLS em 25 tabelas, lista em `tenancy/rlsTables.js`, migrations 008 e 014–023. O plano registra aplicação em produção; esta sessão não reexecutou `scripts/saas/validate_rls_operational.sql`.
- `tenantMiddleware` + `queryScope` nas rotas de reserva e em parte de eventos, cardápio, WhatsApp, check-in e promoters.
- JWT com `organization_id`, `organization_ids`, `is_super_admin` (`tenancy/jwtClaims.js`).
- Fail-open de anônimo nas rotas públicas.
- Soft delete de casa e de organização (`archiveEstablishment`, `deleteOrganization`): status `archived` / `canceled`, memberships desativados, histórico declarado como preservado no comentário das linhas 512–516 de `billingService.js`.

## Isolamento que não fecha venda para terceiro

- IDs e e-mails de casas do grupo ainda orientam regras. O plano cita `routes/users.js` (listas de e-mail), `config/whatsappHighlineAccess.js`, `defaultWeeklySchedule.js`, prompts com `id === 7`, `app/config/establishmentIds.ts`, `establishmentAccessRules.ts`, `promoter-bars.ts`.
- Justino360 só é semeado em `legacy_place_id = 1`. Ideia RH só em places 1, 7, 8, 9 e slug `grupo-ideia-um`. BI Justino (`/api/bi`, `app/admin/bi-justino`) é painel da casa, com collector próprio (`workers/biJustinoCollector.js`).
- Número de WhatsApp por organização segue decisão pendente no plano (item 5). Linhas existem (`migrations/2026-11-06_whatsapp_phone_lines.sql`, `routes/whatsappPhoneLinesAdmin.js`), mas o próprio plano ainda marca “número WA por org” como parcial.
- App Flutter fora deste workspace não isola cardápio, eventos e reservas. Tratar como dependência externa não auditada.
- Rotas sem tenant middleware continuam no `server.js` (places, bars, gift-rules, rooftop, executive-events, users, parte de admin).

Enquanto esses acoplamentos existirem, Self-Service de um terceiro no mesmo banco é risco operacional, mesmo com RLS nas tabelas centrais.

## Cenários de contratação

| Cenário | Comportamento atual | Comportamento necessário |
|---|---|---|
| Contratação inicial | Superadmin cria org e fatura manual. | Checkout + pagamento aprovado antes de ligar módulo. |
| Pagamento pendente | Fatura `pending`. Módulos não se desligam sozinhos. | Item fica `pending_payment`, sem entitlement. |
| Pagamento aprovado | Superadmin lança `payments` e a operação segue manual. | Webhook ou confirmação liga só os itens pagos. |
| Provisionamento parcial | Não há transação de “pedido”. Casa pode nascer sem onboarding. | Estado `provisioning` visível; retry sem duplicar place/bar. |
| Falha de onboarding | Checklist JSON não bloqueia o módulo. | Módulo ativo e onboarding incompleto são estados diferentes. A casa opera o que já configurou. |
| Módulo adicional | PUT de superadmin. | Novo item de assinatura + onboarding só daquele módulo. |
| Upgrade / downgrade | Troca de plano inteiro (`PUT /organizations/:id/plan`). | Diff de itens, preço da versão vigente, sem regravar o que não mudou. |
| Inadimplência | `past_due` e `suspend` são manuais e valem a org inteira. | Régua por item. Plataforma (login, exportação) permanece. |
| Cancelamento | Org `canceled` + casas arquivadas. | Item `canceled`. Dados ficam. Link público sai do ar. |
| Reativação | `reactivateOrganization` volta status `active`. | Reativa item se a dependência ainda estiver ativa. Não reabre campanha nem reserva sozinho. |
| Expiração | `current_period_end` existe na tabela e não há job de expiração encontrado nesta leitura. | Job interno, não cron de terceiro pago, que suspende o item no fim do período. |

## Efeito colateral que a suspensão não pode ter

Não apagar, e não cancelar em cascata sem regra explícita:

- Reservas futuras: permanecem consultáveis para a casa e para o consumidor; o link público deixa de aceitar novas.
- Eventos ativos e listas: leitura interna permanece; check-in em porta precisa de política própria (ver abaixo).
- Ingressos: não há bilheteria dentro destes repositórios. Venda apontada pela SOL vai para Ingresse ou Zig (`services/agent/seuJustinoFaqCatalog.js`, `reservaRooftopFaqCatalog.js`). Cancelar um módulo Agilizaiapp não cancela ingresso vendido fora. Registrar isso no texto de cancelamento.
- Atendimentos abertos: conversa WhatsApp não deve ser apagada. Envio pela API deve parar se o módulo WhatsApp suspender. A janela de 24 horas e o número na Meta continuam existindo.
- Campanhas agendadas: devem ir para `paused`, não para delete.
- Financeiro do grupo (BI) e histórico de faturas Agilizaiapp: somente leitura.
- Obrigações com consumidor (reserva confirmada, convite já enviado): a suspensão não as desfaz. A casa exporta e opera por fora até encerrar.

Check-in no dia de um evento já vendido ou já divulgado é o caso mais sensível. Recomendação: suspensão de `checkin` bloqueia criação de novo evento e novo QR, e mantém uma janela de operação somente leitura + validação das listas já emitidas até a data do evento, definida no contrato. Isso não está implementado.

## Compatibilidade retroativa

Mecanismo proposto, ainda não construído:

1. Tabela `legacy_entitlement_grants` (nome conceitual) preenchida uma vez com o snapshot de `organization_modules` e `establishment_modules`.
2. Resolvedor: se a org tem grant legado e não aderiu ao catálogo novo, o entitlement continua o de hoje.
3. Adesão ao catálogo novo é opt-in por organização, feita no superadmin, nunca por deploy.
4. Mensalidade em `monthly_amount_cents` segue sendo a fonte do MRR dessa org até a migração.
5. Config JSON da casa, linhas WhatsApp, `ai_assistant_settings`, sessões Wame e links públicos ficam fora do job de catálogo.

Impersonação (`POST /api/superadmin/impersonate/:userId`) é ferramenta interna. Não entra no Self-Service e precisa continuar restrita a `is_super_admin`.

LGPD: existe `routes/privacyLgpd.js` e migration `2026-05-18_conversation_metrics_lgpd_phase4.sql`. Exportação por módulo ainda não é um fluxo de cancelamento. A política de retenção deve oferecer exportação antes de qualquer arquivamento adicional, e nunca delete automático por inadimplência.
