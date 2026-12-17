# 10 — Plano de deploy por lotes

Nenhum lote foi executado. A ordem abaixo é proposta para revisão humana.

## Lote A — JWT

Arquivos: `security/jwtSecret.js` e os emissores/validadores listados no documento 03. Dependência: confirmar em produção, sem exibir o valor, que `JWT_SECRET` existe, tem pelo menos 32 caracteres e não é previsível, e que as instâncias usam o mesmo valor. Ordem: API antes do front. Risco: 503 no login se a confirmação estiver errada. Teste: login de um usuário de homologação e um token antigo. Métrica: taxa de 401/503. Interromper se o login de cliente gerenciado falhar. Rollback: voltar o build anterior. Não rotacionar chave neste lote. Janela: curta, com alguém acompanhando o login.

## Lote B — Multi-tenant

Arquivos: `tenancy/activeOrganization.js`, `tenantMiddleware.js`, `entitlements.js`. Dependência: o Lote A não é obrigatório, mas os dois mudam request autenticada. Compatibilidade: usuário de uma organização segue igual. Risco: usuário de duas organizações sem `organization_id` no token recebe 409. Teste: duas orgs fictícias em homologação. Interromper se uma casa de uma organização perder o painel. Rollback: build anterior. Não desligar RLS.

## Lote C — Rotas administrativas

Arquivos: `routes/relatorios.js`, `security/diagnosticGate.js`, `server.js`. Dependência: o front de relatórios precisa enviar `Authorization`. Confirmar isso antes. Risco: relatório do admin quebrar. Rollback: build anterior.

## Lote D — WebSocket da inbox

Arquivos: `security/inboxRealtime.js`, emissores, `server.js`, `app/admin/whatsapp/page.tsx`. Ordem: API e front no mesmo lote. Se só a API subir, o cliente antigo entra sem token e deixa de receber evento. Risco: atraso de atualização da inbox quando não houver `establishment_id`. Não mexer em sessão Meta/Wame. Interromper se a Highline deixar de receber mensagem nova na operação, não só no socket. Rollback: os dois builds anteriores juntos.

## Lote E — Revogação e cache

Arquivo principal: `tenantMiddleware.js`. Dependência: coluna `organizations.status`. Métrica: latência das escritas. O login fail-open fica de fora até o schema estar confirmado. Rollback: build anterior. Não apagar sessão em massa.

## Lote F — Fundação e migration 026

Dependência: Postgres isolado já exercitado, backup e restore. A API antiga deve subir com a coluna nova presente. Rollback da aplicação mantém o schema. Não dropar tabela em produção.

## Lote G — Provisionamento e publicação

Só para organização `self_service` criada depois. Casas gerenciadas não entram. Dependência dos lotes B e F. Rollback: não chamar o provisionador novo; links gerenciados permanecem porque o gate ignora `managed`.

## Verificação futura, sem executar agora

Somente leitura, com autorização explícita e sem envio de segredo: presença de `JWT_SECRET`, `SAAS_MODE`, `SAAS_RLS_MODE`, lista de migrations, roles, status das organizações, quantidade de sockets, saúde do WhatsApp, existência de backup. Restore, deploy e rotação são operações que mudam estado e exigem outra autorização.
