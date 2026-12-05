# 07 — Inventário completo dos módulos

Leitura estática em 5 de dezembro de 2026, nos repositórios `vamos-comemorar-next` e `vamos-comemorar-api`. Não é recertificação de produção. Onde o texto diz “validado em produção”, a fonte é `docs/PLANO-SAAS-MULTI-TENANT.md` até 2026-07-06, não uma consulta feita nesta sessão.

Categorias: **A** comercial independente, **B** comercial dependente, **C** add-on, **D** plataforma, **E** interno Agilizaiapp / grupo, **F** legado ou experimental.

Chaves que existem na tabela `modules`: `reservas`, `checkin`, `cardapio`, `whatsapp`, `eventos`, `promoters`, `relatorios`, `justino360`, `rh_ideia`. Tudo o mais abaixo é funcionalidade sem chave comercial própria.

## Mapa rápido

| Item | Chave hoje | Cat. | No menu admin | API com `requireModule` |
|---|---|---|---|---|
| Cardápio digital | `cardapio` | A | sim | sim |
| Galeria e commodities | herda `cardapio` | C | sim | não unificado |
| Reservas de mesas, fila, walk-in, grupos, aniversário, áreas, mesas, bloqueios | `reservas` | A (subfunções) | sim | sim |
| Reservas / camarote legado | `reservas` | F acoplado | `/admin/reservas` | sim |
| Listas de convidados da operação de reserva | `reservas` | B | sim | sim (`guestListsAdmin`) |
| Check-in e QR | `checkin` | B | sim | sim |
| Condução Rooftop | nenhuma | F | `/admin/checkins/rooftop-fluxo` mapeado como check-in | `/api/rooftop` sem o gate |
| Eventos e painel | `eventos` | A com ressalvas | sim | sim em `events` e `eventos` |
| Eventos executivos | nenhuma | F | mapeado como `eventos` | `/api/executive-events` sem gate de módulo |
| Promoters | `promoters` | B | sim | sim, sem RBAC fino |
| Cortesias / gift rules | nenhuma (`reservas` no menu) | C | `/admin/gifts` | `/api/gift-rules` sem `requireModule` |
| Relatórios do produto | `relatorios` | D ou C | logs e gerador | não há `requireModule` em `routes/relatorios.js` |
| WhatsApp, Meta, Wame, inbox | `whatsapp` | B | `/admin/whatsapp` | sim |
| Campanhas e aniversário | `whatsapp` | C | dentro do admin WhatsApp | `birthdayCampaignsAdmin` exige `whatsapp` |
| SOL, FAQ, flyers, métricas de conversa | `whatsapp` | C | estabelecimentos / admin | rotas `/api/admin` de FAQ e IA sem `requireModule` na lista de gates |
| Instagram | nenhuma | F | não está em `NAV_MODULE_BY_HREF` | `/api/admin` instagram |
| CRM / leads / perfil operacional | nenhuma | F | não | tabelas de conversa, sem produto |
| Gestão de casas | nenhuma (menu aponta `reservas`) | D | estabelecimentos | `/api/establishments` regras; places/bars públicos |
| Usuários, equipe, permissões | nenhuma (menu aponta `reservas`) | D | sim | `/api/org`, `/api/users` |
| Superadmin, billing manual, impersonação | nenhuma | E | `/superadmin` | `/api/superadmin` |
| Treinamento | nenhuma | D / E | `/superadmin/training`, `/documentacao` | materiais no billing |
| Justino360 | `justino360` | E | sim | sim, casa 1 |
| Ideia RH | `rh_ideia` | E | sim | sim, org do grupo |
| BI Justino | nenhuma | E | People & Ops | `/api/bi` |
| Agente de equipe | nenhuma | F | não no mapa de módulos | `/api/staff-agent` |
| Bilheteria, antifraude, chargeback, financeiro SaaS, e-mail transacional | inexistentes | — | — | — |
| App Flutter | externo | não auditado | — | repositório `agilizaiapp` citado no plano |

Rotas de página admin descobertas e que não estão em `NAV_MODULE_BY_HREF` (somem quando o filtro de entitlement não está em `allowAll`): `permissions`, `events`, `users` é exceção de account admin, `eventos/configurar`, `eventos/aniversarios`, `eventos/hostess`, `executive-events`, `relatorios-gerador`, `guia`, `gifts`, `enterprise`, `workdays`, `detalhes-operacionais`, `qrcode`, `galeria`, `commodities`, subpáginas Justino360 e RH. Várias delas têm meta no mapa e entram se o link pai existir; o grupo da sidebar em `adminNavGrouping.ts` não lista todas as folhas (promoters de eventos entra; configurar/hostess/aniversário não estão no grupo “Eventos”).

## Fichas

Os campos repetidos “entitlement / feature flag” valem para quase todos: entitlement = linha em `modules` quando há chave; feature flag global = `SAAS_MODE` (`off` / `observe` / `on`) e `SAAS_RLS_MODE`. Não há feature flag por módulo além de `is_enabled` em `organization_modules` e `establishment_modules`. Testes automatizados concentram-se em tenancy, reservas, SOL e BI Justino (`tests/unit`, 173 arquivos `*.test.js` / simulações na API). O front não mostrou suíte equivalente nesta leitura. Nenhum módulo tem provisionamento Self-Service. Intervenção humana hoje = superadmin. Custos variáveis estão detalhados no documento 11.

### Cardápio digital — `cardapio` — A

- Objetivo comercial: cardápio público por slug, com a casa editando item, preço, categoria e visual.
- Estado: implementado e usado pelo grupo. Isolamento RLS previsto em `021`. Não recertificado aqui.
- Disponível: CRUD de cardápio, tema, imagem, curtida, pausa programada, backup, páginas públicas.
- Incompleto: wizard de publicação; commodities e galeria sem contrato próprio; app Flutter sem filtro de org (plano, Bloco F).
- Front: `app/admin/cardapio/page.tsx`, `app/cardapio/[slug]/page.tsx`, `app/admin/galeria/page.tsx`, `app/admin/commodities/page.tsx`.
- Back: `routes/cardapio.js` (gate na linha 51), `routes/images.js`, `routes/publicImages.js`, `services/cloudinaryService.js`.
- Tabelas: `menu_items`, `cardapio_images`, tabelas de pausa e curtida citadas nas migrations de 2026, `bars` / `establishments`.
- Permissão: `cardapio:read`, `cardapio:update`.
- Dependência interna: uma casa com `legacy_bar_id`. Não depende de reservas nem de WhatsApp.
- Externa: Cloudinary para mídia.
- Configuração obrigatória: bar/casa e ao menos uma categoria para publicar de forma útil. Opcional: cores, logo, parceiros (`add_partner_logos_to_bars`, `add_ad_images_to_bars`).
- Multi-tenant: RLS da migration 021 no desenho; places/bars ainda têm caminho legado (`ESTABLISHMENTS_READ_SOURCE`).
- Independência: sim no seed (`007`). Não na sidebar.
- Self-service: não. Onboarding humano médio. Manutenção média (página admin muito grande).
- Esforço para vender: pequeno no produto, médio no ciclo comercial (documentos 03 e 04).
- Prontidão: necessita pequenos ajustes (nav + despublicar no cancelamento).

### Reservas — `reservas` — A

- Objetivo: agenda de mesas, capacidade, fila e pedido público ou por WhatsApp.
- Disponível: calendário, áreas, mesas, bloqueio, configuração, waitlist, walk-in, reserva grande, aniversário, permissão por verbo, formulário `/reservar`.
- Incompleto: páginas públicas por marca (`/highline`, `/pracinha`, `/reserva-rooftop`, `/reserva-pinheiros`) presas a casas; regras por ID; “só WhatsApp” em migration específica da Highline, que não deve vazar para cliente novo.
- Front: `app/admin/restaurant-reservations/page.tsx`, componentes de calendário citados no plano, `app/reservar/`.
- Back: `restaurantReservations.js` linha 44, `restaurantAreas.js` 135, `restaurantTables.js` 18, `waitlist.js` 63, `walkIns.js` 19, `largeReservations.js` 25, `birthdayReservations.js` 17, `restaurantReservationBlocks.js` 29, `restaurantReservationSettings.js` 14, `reservas.js` 22.
- Tabelas: `restaurant_reservations`, `restaurant_areas`, `restaurant_tables`, `waitlist`, `walk_ins`, `large_reservations`, `birthday_reservations`, `restaurant_reservation_blocks`, `reservas` legada. RLS no lote operacional e na migration 017.
- Permissão: `reservas:*`. UEP de reservas e de detalhe operacional.
- Dependência obrigatória de WhatsApp: não. A SOL é cliente opcional da mesma API.
- Dependência interna obrigatória: casa, áreas e mesas (mesmo módulo). Guest list de reserva é vizinha.
- Externa: nenhuma para o fluxo de painel. Zig aparece em sync de aniversário (`services/birthday/zigClientesSync.js`), opcional e do grupo.
- Configuração: horários e capacidade obrigatórios para operar; perfil em `establishments.config` e `establishmentRules`.
- Multi-tenant: o trecho mais maduro (middleware, query scope, testes).
- Link público anônimo ignora entitlement. Suspensão precisa desligar o link à parte.
- Custo variável baixo. Cobrança fixa coerente.
- Esforço comercial: médio, pelo acoplamento de nav, pelos hardcodes e pela política do link público.
- Prontidão: necessita pequenos ajustes para avaliação comercial, desde que páginas de marca não sejam copiadas para o cliente novo.

### Gestão de mesas, áreas e capacidade

Não é módulo. É o miolo de `reservas` (`restaurantAreas`, `restaurantTables`, settings, blocks). Comercializar separado quebraria a reserva. Categoria: parte de A, não add-on.

### Check-in — `checkin` — B

- Depende de lista (`guest_lists` / `guests` / `listas_convidados`). O plano registra que não existe tabela `checkins`.
- Front: `app/admin/checkins/page.tsx`, tablet, `app/checkin/[token]/page.tsx`, `app/admin/qrcode/page.tsx`.
- Back: `routes/checkin.js` linha 49, `checkinsSelfValidate.js` linha 34, `routes/qrcode.js` sem gate de módulo na busca de `requireModule`.
- Permissão: `checkin:read`, `checkin:update`.
- Sozinho não produz valor: sem evento ou reserva não há quem validar.
- Rooftop fluxo (`routes/rooftopConduction.js`, `/admin/checkins/rooftop-fluxo`) é regra de uma casa. Categoria F acoplada. Não vender.
- Suspensão: não invalidar QR já emitido para evento em curso sem janela de graça (documento 05).
- Prontidão: ajustes estruturais; comercializar só como dependente de eventos ou de reservas.

### Eventos — `eventos` — B tendendo a A

- Front: `app/admin/eventos/page.tsx`, dashboard, listas, configurar, aniversários, hostess, `[id]`, painel, `app/eventos/[slug]/page.tsx`, `app/admin/events/page.tsx`.
- Back: `routes/eventos.js` (gate na linha 91), `routes/events.js` linha 31, `guestListPublic.js`, `promoterPublic.js`.
- Tabelas: `eventos`, `listas`, `listas_convidados` (RLS 022/023), mais o legado de reservas de evento.
- Permissão: `eventos:read`, `eventos:update`.
- Não inclui bilheteria. Preço de ingresso na SOL é texto de FAQ ou link Ingresse/Zig, não checkout.
- Pode operar sem promoters e sem ticketeria. Check-in é o complemento natural.
- `executive-events` não deve ir no mesmo produto.
- Prontidão: ajustes estruturais antes de Self-Service (separar lista de reserva vs lista de evento; não herdar páginas de aniversário do grupo).

### Promoters — `promoters` — B

- Depende de eventos (`promoter_eventos`).
- Front: `app/admin/eventos/promoters/page.tsx`, `app/promoter/[codigo]/`.
- Back: `promotersAdvanced.js` linha 21, `promoterEventos.js` linha 10, `promoterPublic.js`.
- RLS em `promoters`, `promoter_eventos`, `promoter_convidados`.
- Gap registrado no plano e ainda visível: não há `requirePermission` nesses routers.
- UEP de promoters em `uepFlagsForModules.js` é lista vazia.
- Prontidão: ajustes estruturais. Não é candidato de MVP.

### Cortesias — C

- `app/admin/gifts/page.tsx`, `routes/giftRules.js`, migration `add_promoter_entry_config_to_gift_rules.sql`.
- Menu classificado como `reservas`. API de gift-rules está na lista de rotas sem tenant middleware do plano.
- Add-on futuro de eventos ou promoters, depois de fechar o gate. Hoje F para venda.

### WhatsApp, Meta e coexistência — `whatsapp` — B

- Um único entitlement cobre inbox, linha, webhook Meta, Wame e a SOL.
- Front: `app/admin/whatsapp/page.tsx`, `app/admin/estabelecimentos/[id]/page.tsx` (contexto de casa no atendimento; o agrupamento de nav marca estabelecimentos como ativo junto do WhatsApp em `adminNavGrouping.ts` linhas 146–150).
- Back: `routes/whatsappAdmin.js` linha 61, `whatsappWebhook.js`, `wameWebhook.js`, `whatsappPhoneLinesAdmin.js`, `services/whatsappService.js` (Graph `v20.0`), `services/wame/*`, `services/campaignDeliveryService.js`.
- Tabelas: `whatsapp_*` (inbox, contatos, linhas, mídia; RLS 021), conversas por casa (`2026-11-24_whatsapp_conversation_per_house.sql`).
- Permissão: `whatsapp:read`, `whatsapp:update`. UEP `can_manage_whatsapp`, `can_configure_ia`.
- Dependência externa obrigatória: conta Meta (WABA), número, webhook e, no modo coexistência, Wame. Aprovação de terceiro é estrutural. Documento interno de campanha: `docs/WHATSAPP-CAMPANHAS-META.md`.
- Custo variável alto (conversa, template, mídia). Mensalidade fixa ilimitada pode dar prejuízo.
- Provisionamento automático de número: não. Onboarding assistido.
- Prontidão: não recomendado para Self-Service agora. Necessita aprovação externa.

### Campanhas — C de `whatsapp`

- `services/campaignDeliveryService.js`, migrations `2026-07-01_whatsapp_campaign_rich.sql`, `2026-04-14_whatsapp_campaign_batches.sql`, `routes/birthdayCampaignsAdmin.js` (gate `whatsapp`, linha 73), worker `workers/birthdayMonthlyWorker.js`.
- Não depende de um CRM. Segmenta contatos e aniversariantes já no ecossistema WhatsApp / Zig / reservas.
- Depende de template aprovado na Meta e de opt-in. Políticas da Meta não estão automatizadas como produto.
- Prontidão: não recomendado para Self-Service. Pode ser add-on assistido depois do canal estável e do metering.

### SOL e base de conhecimento — C de `whatsapp`

- Código em `services/agent/*`, `services/conversationEngine/*`, settings em `routes/aiAssistantSettingsAdmin.js`, `aiAssistantConfigAdmin.js`, `establishmentFaqsAdmin.js`, flyers `aiFlyersAdmin.js`.
- Workers: `workers/conversationCommercialScheduler.js` (follow-up, recovery, stuck), `workers/whatsappMaintenanceScheduler.js` (mídia e flyer pós-visita).
- Medição: `openai_usage_events` sem fechamento financeiro.
- A SOL opera sobre o canal. Sem WhatsApp (ou outro canal não construído) não há produto. O atendimento humano no inbox pode existir sem a SOL: o código tem pausa de IA por casa (`services/whatsapp/resumeHouseAi.js` e flags de casa). Isso responde à hipótese: atendimento sem IA é possível; IA sem canal não é.
- FAQ de produção está cheia de texto das casas do grupo (`seuJustinoFaqCatalog.js`, `pracinhaFaqCatalog.js`, `reservaRooftopFaqCatalog.js`). Cliente novo não pode herdar esses catálogos. Há também FAQ por estabelecimento (`establishment_faq`, migration de memória/FAQ em 2026-05-19).
- Testes: a maior parte de `tests/unit` é regressão da SOL por casa. Isso mostra maturidade operacional do grupo e, ao mesmo tempo, acoplamento.
- Prontidão: add-on futuro com metering. Não Self-Service agora. Cobrança por consumo ou híbrida.

### CRM, leads e clientes — F

- Há estado de conversa, temperatura de lead no prompt (`AgentPromptBuilder.js`) e perfil operacional (`2026-05-16_customer_operational_profile.sql`).
- Não há módulo, funil de vendas, pipeline nem permissão `crm:*`.
- Gestão de contatos existe dentro do inbox WhatsApp (`2026-04-13_whatsapp_contacts_stage2.sql`).
- Não transformar isso em produto nesta fase.

### Relatórios — `relatorios` — D

- Permissão `relatorios:read` existe. `routes/relatorios.js` e `routes/adminDashboard.js` não aparecem na lista de `requireModule`.
- Front: `app/admin/relatorios-gerador/page.tsx`, `app/admin/logs/page.tsx` (módulo relatórios na nav).
- O gerador não foi lido linha a linha para provar que filtra só módulos contratados. Pelo desenho atual, o filtro de menu esconde a entrada se o módulo `relatorios` estiver off; não há evidência de que cada gráfico consulte o entitlement do módulo de origem.
- BI Justino não é este módulo. É E.
- Prontidão: recurso de plataforma, liberado conforme os módulos ativos, sem mensalidade própria no MVP. Precisa de filtro por módulo antes de ser vendido à parte.

### Casas, usuários, permissões — D

- Casas: `establishments`, `places`, `bars`, `routes/places.js`, `routes/bars.js`, `routes/establishmentRules.js`, `billing/establishmentConfigService.js`.
- Equipe: `routes/orgTeam.js`, `app/admin/equipe/page.tsx`, `app/admin/users/page.tsx`.
- Permissões: `app/admin/permissions/page.tsx`, `routes/establishmentPermissions.js` (UEP).
- Devem existir para qualquer módulo vendido. Hoje a nav os trata como reservas. Corrigir no resolvedor, não cobrar à parte.
- Multi-tenant de `users` é parcial (RLS no INSERT, sem tenant middleware global — plano e `server.js`).

### Notificações — D incompleto

- Comunicados existem dentro de Justino360 e Ideia RH (`routes/justino360/announcements.js`, `routes/rhIdeia/announcements.js`), não como serviço da plataforma.
- Não há produto de push/e-mail transacional encontrado (busca por `nodemailer`, `sendgrid` e `resend` na API não apareceu entre os usos de Cloudinary/OpenAI/Graph).
- Não comercializar.

### Personalização de estabelecimento — D

- Tema de cardápio na própria tela de cardápio.
- `establishments.config` JSON e editor de superadmin (`/superadmin/organizations/[id]/establishments/[estId]`).
- Regras por casa em `billing/establishmentConfigService.js` e `establishmentRules`. Parte dessas regras ainda codifica o grupo (Fase 7 incompleta no plano).

### Superadmin e billing — E

- Front: `app/superadmin/page.tsx`, `organizations`, `billing`, `training`, `impersonate`, `audit`.
- Back: `routes/superadmin.js` (dashboard, planos, CRUD de org, módulos, fatura, pagamento, suspender, reativar, delete lógico, impersonar, usage, repair de cardápio).
- Não vender. Não expor impersonação a account admin.

### Treinamento — D para o cliente, E para a curadoria

- `migrations/saas/010_training_materials.sql` e `011`.
- Seed em `onboardingTemplates.js` cria links, não um curso.
- Curadoria é tela de superadmin. O cliente só consome.
- Não substitui o onboarding por módulo do documento 10.

### Justino360 — `justino360` — E

- Operação do Seu Justino: tarefas, documentos, comunicados, checklists, manutenção, reuniões, calendário, ocorrências, treinamentos, IA interna, meta de sábado.
- Front admin e público interno: `app/admin/justino360/**`, `app/justino360/**`.
- Back: `routes/justino360/*`, gate em `routes/justino360/middleware.js` linha 148.
- Seed exclusivo `legacy_place_id = 1`.
- Não é SaaS horizontal. Levar para outro cliente exigiria reescrita de conteúdo e de regras (sábado, meta). Categoria E, não F: está em uso, não é experimento abandonado.

### Ideia RH — `rh_ideia` — E

- People ops do grupo: home, setores, documentos, comunicados, treinamentos, playbook, pontos.
- Gate `requireModule('rh_ideia')` em `routes/rhIdeia/middleware.js` linha 201.
- Habilitado só na org `grupo-ideia-um` e places 1, 7, 8, 9.
- Mesma conclusão do Justino360.

### BI Justino — E

- `app/admin/bi-justino/**`, `routes/biJustinoSync.js`, `routes/biJustinoAreas/*`, `workers/biJustinoCollector.js`.
- Financeiro, CMV, escala, marketing e projeção são da operação da casa, alimentados por rotinas do grupo (Zig e planilhas aparecem nos testes `biJustino*`).
- Não é “gestão financeira SaaS” nem antifraude. Não entra no catálogo.

### Instagram — F

- `routes/instagramWebhook.js`, `instagramAccountsAdmin.js`, migration `2026-10-31_instagram_accounts.sql`, testes unitários de parse.
- Sem chave de módulo e sem item de menu no mapa SaaS. Canal experimental ao lado do WhatsApp.

### Agente de equipe — F

- `routes/staffAgent.js`, teste `staffAgentPhase1Catalog.test.js`. Fase 1. Não comercializar.

### Detalhe operacional, workdays, enterprise, guia — F ou D interno

- `operationalDetails`, `app/admin/workdays`, `app/admin/enterprise`, `app/admin/guia`, `app/admin/detalhes-operacionais`.
- Nav os joga em reservas ou eventos. São ferramentas da operação atual. Tratar como capacidade interna até alguém especificar um produto.

### Bilheteria, pagamentos de consumidor, antifraude, chargeback

Não há módulo, tabela de pedido de ingresso nem gateway de consumidor nestes repositórios. A SOL encaminha para Ingresse ou Zig Tickets. Auditoria complementar desses fornecedores não foi feita. Não prometer ticketeria no catálogo.

### App móvel Flutter

Fora do workspace. O plano descreve places filtradas e o resto exposto. Dependência externa. Não auditada aqui.

### Workers, cron e webhooks (serviços, não produtos)

- Workers no processo: `biJustinoCollector`, `birthdayMonthlyWorker`, `conversationCommercialScheduler`, `whatsappMaintenanceScheduler`. São `setInterval`, não um agendador externo visível no código.
- Webhooks: Meta WhatsApp, Wame, Instagram.
- Não há fila dedicada tipo SQS/Bull encontrada como infraestrutura nomeada nesta leitura; o trabalho assíncrono mora no processo da API.

### Front sem back completo, e back sem front

- Back sem UI de catálogo: Instagram admin (rota existe, href SaaS não), staff agent, várias rotas de superadmin que a UI cobre só em parte, usage por casa (endpoint existe em `superadmin.js` linha 90).
- Front com implementação desigual: commodities e enterprise não têm chave nem gate simétrico ao cardápio; páginas de marca (`/justino`, `/highline`, `/pracinha`, `/ohfregues`) são sites do grupo, não o produto multi-tenant.
- Self-service de contratação: ausente nos dois lados.

Nenhuma funcionalidade desta lista deve ser promovida a produto só porque tem rota.
