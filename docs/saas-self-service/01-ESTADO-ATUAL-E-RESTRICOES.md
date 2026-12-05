# 01 — Estado atual e restrições de produção

Data da auditoria: 5 de dezembro de 2026.  
Repositórios lidos: `vamos-comemorar-next` e `vamos-comemorar-api`.  
Método: leitura estática de código, migrations, menus e serviços. Esta sessão não alterou código operacional, banco, infraestrutura nem configuração de produção, e não fez chamada paga a serviço externo.

Os seis documentos da base (01 a 06) não estavam no disco quando este complemento chegou. Foram redigidos agora já com o escopo ampliado: cardápio e reservas são candidatos iniciais de Self-Service, não o limite da plataforma.

Evidências de “o que está em produção” citadas abaixo vêm do plano interno `docs/PLANO-SAAS-MULTI-TENANT.md` (última linha de log em 2026-07-06). Esta auditoria não reconectou no banco nem no Render para revalidar esses fatos.

## O que o sistema é hoje

O Agilizaiapp é um produto multi-estabelecimento em migração para SaaS multi-tenant. A operação real continua concentrada no Grupo Ideia Um (Seu Justino, Highline, Pracinha, Oh Freguês, Reserva Rooftop, Sítio Ilha e casas correlatas). A camada comercial existe, mas a contratação é operada por superadmin, com pagamento manual.

Não existe checkout público, catálogo de preços versionado, cupom, trial self-service nem ciclo de vida por módulo.

## Restrições que permanecem

- Nenhuma implementação começa sem aprovação explícita depois desta auditoria.
- Clientes atuais não podem ter entitlements, mensalidades, WhatsApp, SOL, reservas, eventos, ingressos vendidos em sistemas externos, campanhas ou links públicos redefinidos por um catálogo novo.
- Suspensão e cancelamento não podem apagar histórico. O código de arquivo de casa já segue soft delete (`billing/billingService.js`, `archiveEstablishment` e `deleteOrganization`, por volta das linhas 1452–516).
- `SAAS_MODE` continua o interruptor de enforcement (`tenancy/featureFlags.js`, documentado em `tenancy/README.md`).

## Camada SaaS já existente

| Peça | Onde | O que faz de fato |
|---|---|---|
| Catálogo `modules` | `migrations/saas/002_modules_billing.sql` | Chave, nome, descrição, `is_active`. Sem preço, dependência, add-on ou franquia. |
| Plano único `full` a R$ 0 | `migrations/saas/005_backfill_pilot_org.sql` linhas 95–121 | Liga todos os módulos da época na org piloto. |
| Override por org | `organization_modules` | Liga/desliga módulo fora do plano. |
| Override por casa | `establishment_modules` (`007_establishment_modules.sql`) | Seed por evidência operacional, não por contrato comercial. |
| Assinatura | `subscriptions` + `monthly_amount_cents` (`009`) | Uma assinatura por organização. Status `active`, `trialing`, `past_due`, `canceled`. |
| Fatura e pagamento | `invoices`, `payments` | Manual. Método previsto no schema: `manual`, `pix`, `boleto`, `stripe`, `asaas`, `pagarme`. |
| Gateway | `billing/PaymentProvider.js` | Interface. Implementação real: `ManualPaymentProvider`. Não há cliente Stripe, Asaas ou Pagar.me no código da API. |
| Entitlements | `tenancy/entitlements.js`, `GET /api/me/entitlements` | Módulos + permissões do usuário. Superadmin recebe `allowAll`. |
| Enforcement de módulo | `tenancy/requireModule.js` | Só bloqueia com `SAAS_MODE=on` e usuário autenticado. Anônimo segue a política pública da rota. |
| Sidebar | `app/config/adminNavModules.ts` | Filtra href por módulo. Vários hrefs de plataforma estão grudados no módulo `reservas`. |
| Superadmin | `routes/superadmin.js`, `app/superadmin/*` | Cria org, plano, módulos, fatura, pagamento, suspensão, impersonação, materiais. |

Chaves de módulo encontradas no banco de código:

- Núcleo comercial semeado em 005: `reservas`, `checkin`, `cardapio`, `whatsapp`, `eventos`, `promoters`, `relatorios`.
- Depois, só para casas do grupo: `justino360` (`migrations/2026-08-20_justino360_module.sql`, `legacy_place_id = 1`) e `rh_ideia` (`migrations/2026-09-01_rh_ideia_module_postgresql.sql`, places 1, 7, 8 e 9, slug `grupo-ideia-um`).

`whatsapp` no catálogo se chama “WhatsApp/IA”. Atendimento, campanha, coexistência Wame e a SOL não são produtos separados no entitlement.

## O que o plano interno já registrou como estado de produção (não revalidado aqui)

Segundo `docs/PLANO-SAAS-MULTI-TENANT.md`:

- `SAAS_MODE=on` na API e `NEXT_PUBLIC_SAAS_MODE=on` no front, anotados em julho de 2026.
- Migrations SaaS 001–024 aplicadas ao longo de junho e julho de 2026, com RLS em 25 tabelas.
- Org piloto `grupo-ideia-um` e org de demonstração `org-demo-b`.
- Smoke autenticado 24/24 em 2026-07-03.
- Checklist manual de UI da Fase 4 ainda desmarcado.
- Flutter (`agilizaiapp`, fora destes dois repositórios) filtra places; cardápio, eventos e reservas do app não foram fechados no tenant.

Tratar esse plano como registro histórico de engenharia. Antes de qualquer go-live comercial, a validação tem que ser refeita no ambiente atual.

## Achado central para o Self-Service

A fundação de tenant, módulo e fatura manual existe. O fluxo que o cliente percorre sozinho — escolher módulos, pagar, ser provisionado, fazer onboarding e ser suspenso módulo a módulo — não existe.

Cardápio e reservas são os únicos candidatos com superfície pública estável e módulo próprio. Vários outros blocos estão maduros para o grupo atual e imaturos para venda avulsa: WhatsApp/SOL, eventos, check-in e promoters. Justino360, BI Justino e Ideia RH são operação interna do grupo, não catálogo SaaS.

O detalhamento módulo a módulo está em `07-INVENTARIO-COMPLETO-DOS-MODULOS.md`.
