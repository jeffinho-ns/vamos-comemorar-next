# 03 — Billing, provisionamento e checkout

## O que está implementado

Billing é um MVP manual de superadmin, descrito no próprio plano como Fase 5 concluída e gateway adiado.

Código:

- `billing/billingService.js` — métricas de MRR, organizações, faturas, provisionamento, suspensão, reativação, cancelamento lógico, uso agregado por casa.
- `billing/ManualPaymentProvider.js` — único provedor.
- `billing/PaymentProvider.js` — `createCharge` e `handleWebhook` ainda são contrato vazio na classe base. Nenhum arquivo da API importa Stripe, Asaas ou Pagar.me (busca por esses nomes em `*.js` da API: zero ocorrências).
- `billing/provisioningOperational.js` — ao criar casa operacional, cria place, bar, IDs legados, área, mesas e FAQ.
- `billing/onboardingTemplates.js` — grava links de documentação, painel, reservas e cardápio em `training_materials`, mais um checklist JSON em `establishments.config.onboarding`.
- `routes/superadmin.js` — dashboard, planos, organizações, módulos, faturas, pagamentos, suspensão, impersonação, materiais, config da casa, usage.

Uso medido hoje, em `getEstablishmentUsage` (`billingService.js` por volta das linhas 1436–1442): usuários com UEP, memberships ativos, contagem de `restaurant_reservations`, `whatsapp_conversations` e `menu_items`. É um snapshot para o superadmin. Não gera fatura, franquia nem excedente.

`openai_usage_events` (`migrations/2026-08-05_openai_usage_events.sql`) grava tokens por estabelecimento e conversa. Não há coluna `organization_id` nessa tabela e não há job que transforme token em item de cobrança.

## O que o provisionamento automático já faz

Para uma organização criada pelo superadmin, o fluxo operacional (Bloco A do plano, marcado como feito) consegue:

- criar a casa com IDs legados compatíveis com o código antigo;
- semear módulos da casa;
- semear cinco papéis e a matriz `role_permissions`;
- gravar flags UEP conforme os módulos (`uepFlagsForModules.js`);
- apontar materiais de treinamento.

Isso é provisionamento assistido por funcionário Agilizaiapp, não Self-Service. Não há página pública de cadastro de empresa ligada a pagamento. `app/register/page.tsx` existe como rota de usuário do produto antigo, não como contratação de plano.

O checklist de onboarding em `onboardingTemplates.js` (linhas 73–80) é uma lista fixa dentro do JSON da casa: convidar equipe, horários, áreas e mesas. Não é um fluxo retomável, versionado e por módulo. Não há estado `completedSteps` preenchido por um wizard de produto; o template só inicializa o array vazio.

## Checkout alvo

Um único pipeline, independente de qual módulo foi escolhido:

1. Identidade da organização (documento, responsável, estabelecimento inicial).
2. Seleção no catálogo, com o resolvedor de dependências (documento 08).
3. Cotação a partir da versão de preço vigente. Cardápio R$ 150 e reservas R$ 450 entram só como preço inicial de referência, configurável, não como constante de código.
4. Fatura de ativação ou primeira mensalidade.
5. Pagamento. Enquanto não houver gateway, o estado fica `pending_payment` e o módulo não liga.
6. Provisionamento automático ou fila assistida, conforme o catálogo.
7. Onboarding só dos módulos novos (documento 10).
8. Entitlement efetivo.

Itens de fatura devem referenciar `catalog_item_key` + `price_version_id`. Assim um módulo incluído no catálogo em 2027 gera linha de fatura sem migração do checkout.

## Lacunas que bloqueiam Self-Service

| Lacuna | Evidência |
|---|---|
| Sem cobrança de verdade | Só `ManualPaymentProvider`. |
| Sem item de módulo na fatura | `invoices.amount_cents` é um valor único. |
| Sem preço por módulo | `plans.price_cents` e override de mensalidade da org. Plano semeado `full` custa 0. |
| Sem trial, cupom, pacote | Nenhuma tabela. |
| Sem suspensão por módulo | `suspendOrganization` altera `organizations.status`. |
| Sem metering de cobrança | Usage é contagem; tokens de IA não fecham fatura. |
| Onboarding não é fluxo | Checklist estático em JSON. |

## Preservação

Criar tabelas novas de catálogo e de item de assinatura, aditivas, é o caminho compatível com o que já foi feito nas migrations SaaS (comentário explícito de aditividade em `002` e `007`). Não reescrever `subscriptions` das orgs atuais. Não rodar seed que dê `ON CONFLICT DO UPDATE` em `organization_modules` de produção: o seed do Justino360 e do RH já usa `DO UPDATE` e isso é aceitável só porque esses módulos são internos e já foram aplicados. Um catálogo comercial novo não deve repetir esse padrão sobre módulos que o cliente desligou de propósito.

Nenhuma dessas tabelas deve ser criada antes da aprovação. Este documento só define o desenho.
