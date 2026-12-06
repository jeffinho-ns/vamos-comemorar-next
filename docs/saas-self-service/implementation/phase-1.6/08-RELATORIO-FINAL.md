# 08 — Relatório final da Fase 1.6

Fechamento dos gates. A Fase 2 não foi iniciada.

## 1. Testes executados

- `tests/integration/phase16Gates.test.js` no Postgres `agilizai_saas_test` (`127.0.0.1:54329`, usuário `saas_test`, `current_database()` conferido).
- `tests/unit/tenantScope.test.js`, `tests/unit/jwtClaims.test.js`, `tests/unit/accountAdminEntitlements.test.js`.
- Reaplicação da migration `026` no mesmo banco.
- Inspeção de tabelas, foreign keys e `relrowsecurity`.
- Leitura do contrato em `agilizaiapp/lib/services/auth_service.dart`. O aplicativo não foi executado.

A leva anterior desta fase (integração do catálogo, 43 testes de unidade e build do Next) não foi repetida agora.

## 2. Aprovados

Os dois testes de `phase16Gates` e os 18 testes de unidade listados acima. A `026` reaplicada ficou idempotente (`INSERT 0 0`). O catálogo continua com 14 itens.

## 3. Reprovados

Nenhum teste desta leva falhou no resultado final. As falhas intermediárias foram de teste (cliente de socket, papel `admin` entrando na sala administrativa, membership desativada ainda herdando `users.organization_id`) e foram corrigidas no código ou no teste. Não se afrouxou asserção para passar.

## 4. Riscos corrigidos

- Login social deixou de criar sessão a partir do e-mail enviado pelo cliente. Exige identidade verificada.
- Token com várias organizações não grava mais a primeira da lista.
- Membership desativada não recupera a organização pelo `organization_id` de `users`.
- O log de login deixou de imprimir a linha do usuário, que incluía o hash da senha.

## 5. Riscos ainda existentes

- RLS desligado. O isolamento provado é filtro de aplicação e HTTP 403.
- Schema operacional incompleto: sem reservas, cardápio, WhatsApp e sem seed de RBAC (`permissions` e `role_permissions` em 0).
- `JWT_SECRET` de produção não foi lido.
- Sockets de lista, rooftop, agenda, OS e BI continuam sem a trava da inbox.
- Módulos operacionais sem HTTP nesta leva, listados no documento 05.
- `POST /auth/google` responde 503 se `GOOGLE_CLIENT_ID` não existir. O login com senha não depende disso.
- Cliente antigo que ainda faz `POST /auth/login` só com e-mail passa a receber 401. Esse era o buraco.

## 6. Autenticação ponta a ponta

HTTP local, usuários fictícios, pool do banco de teste. Senha certa 200. Senha errada 401. Token de outra chave 403. Token expirado 403. Social sem token do provedor 401. Social com token sintético ignorou o e-mail do corpo. Impersonação de usuário comum 403. Superadmin autenticado 200. Uma organização entra direto. Duas organizações recebem 409 e, com `x-organization-id` autorizado, 200. Casa da outra organização 403.

## 7. Inbox

As quatro combinações rodaram em processos locais, com o código do commit `08db4972` para o servidor antigo e o código atual para o servidor novo. Novo/novo entrega só o evento da própria casa, sem `wa_id`. Sem token e a outra organização não recebem. Reconexão funciona. Token expirado e membership revogada não recebem. O par antigo entrega o evento global, com `wa_id`. Isso ficou documentado como o comportamento original, e a sala global não voltou ao servidor novo.

## 8. Schema representativo

Não homologado. Presentes: fundação `001`/`002`, catálogo `026`, `004` onde a tabela já existia, `users` com senha e papel, `action_logs` e um recorte de UEP. Ausentes: o restante operacional e o seed de papéis. 26 foreign keys no schema `meu_backup_db`. RLS desligado.

## 9. Isolamento

O teste recusou o host que não fosse `127.0.0.1` e o banco que não fosse `agilizai_saas_test`. Nenhuma rota importou `config/database.js`. O cruzamento de estabelecimento e o evento da outra casa foram recusados.

## 10. Mobile

Contrato lido e reproduzido: `POST /api/users/login` com `{ access, password }` e `POST /auth/google` com `{ idToken }`, resposta com `token`. E2E do Flutter pendente. Nenhum arquivo do aplicativo foi alterado.

## 11. Rollout

Primeiro o frontend que envia o token. O backend antigo ignora `auth` e a inbox continua atualizando. Depois o backend que exige o token e usa sala por estabelecimento. Aba antiga para de receber atualização e não recebe evento de outra casa. Não recolocar o broadcast global.

## 12. Rollback

A API pode voltar sozinha: o frontend novo ainda fala com o servidor antigo. O frontend pode voltar sozinho: as abas antigas ficam sem atualização ao vivo, sem vazamento. Não desligar a verificação do JWT para desfazer o deploy.

## 13. Arquivos alterados neste fechamento

API: `security/socialLogin.js`, `routes/auth.js`, `routes/users.js`, `tenancy/jwtClaims.js`, `tenancy/requireAccountAdmin.js`, `tenancy/tenantScope.js`, `tests/integration/phase16Gates.test.js`.

Web: documentos `02`, `03`, `04`, `05`, `07` e `08` desta pasta.

## 14. Build

O build do Next desta fase já estava aprovado (Next 15.5.9, 134 páginas, sem `.env.local`). Não foi repetido. O lint com zero avisos continua vermelho por avisos antigos, fora destes arquivos.

## 15. Fase 2

GO para desenvolvimento isolado. O caminho de autenticação, catálogo e acesso passou, e o bloqueador crítico do login social foi fechado nesta branch. A Fase 2 não foi iniciada. Não há diretório `phase-2`.

## 16. Produção

NO-GO. O schema operacional não está homologado, o segredo de produção não foi conferido, o aplicativo não rodou, outros sockets privados seguem abertos e nada foi para o ambiente real.

Não houve deploy, merge, push para `main`/`master`, migration de produção, acesso a banco real, cobrança, mensagem ou alteração de Render, Vercel, Meta, Wame e OpenAI.
