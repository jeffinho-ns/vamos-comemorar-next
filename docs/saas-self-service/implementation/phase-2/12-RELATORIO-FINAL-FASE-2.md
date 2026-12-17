# 12 — Relatório final da Fase 2

Data da execução local: 5 e 6 de dezembro de 2026.  
Branches: `saas-fase-2` nos dois repositórios, criadas a partir de `saas-fase-1.6` sem descartar o trabalho local ainda não commitado.  
Não houve commit, push, merge, deploy, acesso a banco de produção, migration fora de `agilizai_saas_test`, mensagem real, e-mail real ou cobrança.

## Resumo executivo

O portal comercial foi implementado como um grupo de rotas `/comercial` no Next atual e como rotas `/api/commercial` na API existente. A identidade comercial é separada da tabela `users`. A vitrine pública continua vazia, porque nenhum item do catálogo está com disponibilidade pública. Em desenvolvimento, uma vitrine de demonstração permite selecionar cardápio e reservas, cotar e revisar, sem ativar módulo e sem criar organização, mesa, reserva ou cardápio operacional.

A Fase 3 não foi iniciada.

## Arquitetura escolhida

Portal isolado dentro do Next.js atual, na mesma API operacional.

Justificativa: um segundo backend duplicaria regra de preço e de catálogo. Um terceiro repositório exigiria infraestrutura nova, que não foi autorizada. O grupo `/comercial` não altera o visual do painel administrativo. O servidor de desenvolvimento comercial não sobe `server.js` nem os workers. O token comercial carrega `token_use: commercial_portal` e é recusado pelo autenticador operacional. A base do cliente comercial só usa `NEXT_PUBLIC_COMMERCIAL_API_URL` ou `http://127.0.0.1:3016`, de propósito, para não herdar a URL de produção do `.env.local`.

A extração para um deploy independente continua possível depois, porque as páginas comerciais não importam o painel operacional. Essa extração não foi feita.

## Funcionalidades implementadas

- Landing, marketplace, detalhe de módulo, construtor, cadastro, verificação simulada, empresa preliminar, revisão e portal do cliente.
- Catálogo lido do Postgres isolado. Preço em centavos, vindo da versão vigente.
- Cotação versionada. O total enviado pelo cliente é ignorado.
- Máquina de estados no backend. O frontend não define o estado.
- Conta comercial com senha em bcrypt, token de e-mail com hash, uso único e validade de 30 minutos.
- Rascunho com identificador e segredo, validade de 7 dias, vínculo à conta só com o segredo.
- Idempotência no cadastro. Limite de 30 pedidos por minuto em cadastro, login e esqueci a senha.
- CEP local para dois códigos fictícios. Documento opcional, só formato.
- Revisão termina em `awaiting_checkout`, com `activatesModules: false` e `provisionsOperations: false`.

## Funcionalidades demonstrativas

- A vitrine com cardápio e reservas só existe com `SAAS_COMMERCIAL_DEMO_ENABLED`. A cotação dessa vitrine tem propósito `demonstration`. Não é contrato publicável.
- O código de verificação aparece no adaptador simulado e, em desenvolvimento, na caixa `GET /api/commercial/dev/outbox`. Nenhum e-mail sai da máquina.
- Financeiro, onboarding e suporte do portal são estrutura visual. Não há fatura, wizard operacional nem mensagem enviada.
- Itens em consulta ou indisponíveis aparecem na demonstração e não podem ser selecionados para cotação.

## Arquivos criados

API:

- `commercial/catalogQuery.js`
- `commercial/quoteBuilder.js`
- `commercial/journeyState.js`
- `commercial/commercialMail.js`
- `commercial/commercialJourney.js`
- `commercial/portalGuard.js`
- `routes/commercialPortal.js`
- `scripts/saas/commercial_dev_server.js`
- `migrations/saas/027_commercial_journey.sql`
- `tests/unit/journeyState.test.js`
- `tests/integration/phase2Commercial.test.js`

Front:

- `app/comercial/page.tsx`
- `app/comercial/layout.tsx`
- `app/comercial/lib/api.ts`
- `app/comercial/components/Shell.tsx`
- `app/comercial/components/Marketplace.tsx`
- `app/comercial/components/Journey.tsx`
- `app/comercial/modulos/page.tsx`
- `app/comercial/modulos/[key]/page.tsx`
- `app/comercial/contratar/page.tsx`
- `app/comercial/entrar/page.tsx`
- `app/comercial/portal/page.tsx`
- `docs/saas-self-service/implementation/phase-2/01` a `12`

## Arquivos modificados nesta fase

API: `server.js` (monta `/api/commercial`), `commercial/flags.js`, `middleware/auth.js`, `middleware/optionalAuth.js`, `.env.commercial.example`.

Front: `docs/saas-self-service/implementation/08-STATUS-DA-IMPLEMENTACAO.md` e `00-PLANO-DIRETOR.md`, só com acréscimo. O histórico anterior permanece.

A branch também carrega, ainda sem commit, a correção local da Fase 1.6: `security/socialLogin.js`, `routes/auth.js`, `routes/users.js`, `tenancy/jwtClaims.js`, `tenancy/requireAccountAdmin.js`, `tenancy/tenantScope.js`, `tests/integration/phase16Gates.test.js` e os documentos da pasta `phase-1.6`. Essa correção de login social não faz parte do lançamento comercial e continua sem deploy.

Não entram no escopo: `.env.local`, `.cursor/`, `.DS_Store`, `app/components/justino360/SaturdayMeta.tsx`.

## Migration local

`027_commercial_journey.sql`, aditiva. Tabelas: `commercial_accounts`, `commercial_email_tokens`, `commercial_businesses`, `commercial_drafts`, `commercial_quotes`, `commercial_quote_lines`, `commercial_idempotency_keys`. Aplicada duas vezes no teste de integração, com `CREATE` condicional. Não altera a disponibilidade do catálogo. RLS continua desligado. O schema operacional não está homologado.

## APIs

Prefixo `/api/commercial`. Com a flag do portal desligada, a resposta é 404 antes do banco. Com a flag ligada, o pool precisa ser `127.0.0.1:54329/agilizai_saas_test` com usuário `saas_test`; caso contrário, 503.

| Método | Caminho | Acesso |
| --- | --- | --- |
| GET | `/config` | público da flag |
| GET | `/catalog` | público; hoje vazio |
| GET | `/demo/catalog` | só com flag de demonstração |
| GET | `/cep/:postalCode` | mock local |
| POST | `/drafts` | anônimo |
| GET | `/drafts/:publicId` | segredo do rascunho |
| PUT | `/drafts/:publicId/selection` | segredo do rascunho |
| POST | `/drafts/:publicId/preview` | segredo do rascunho |
| POST | `/drafts/:publicId/review` | conta verificada |
| POST | `/signup` | público, com limite e idempotência |
| POST | `/email/verify` | token de uso único |
| POST | `/login` | conta verificada |
| POST | `/password/forgot` | resposta uniforme |
| POST | `/password/reset` | token de uso único |
| GET | `/dev/outbox` | só demonstração local |
| GET | `/me` | sessão comercial |
| PUT | `/me/password` | sessão comercial |
| PUT | `/business` | sessão comercial |

## Rotas do frontend

- `/comercial`
- `/comercial/modulos`
- `/comercial/modulos/[key]`
- `/comercial/contratar`
- `/comercial/entrar`
- `/comercial/portal`

O login operacional continua em `/login`. O rodapé do portal aponta para ele. O cliente comercial não é enviado ao painel.

## Feature flags

Continuam desligadas por omissão, inclusive no exemplo `.env.commercial.example`.

Novas: `SAAS_COMMERCIAL_PORTAL_ENABLED` e `SAAS_COMMERCIAL_DEMO_ENABLED`. As duas só ficam ligadas no processo local `commercial_dev_server.js`. Checkout, provisionamento, onboarding, signup operacional e entitlements permanecem desligados. Flag de tela não libera endpoint.

## Testes executados e aprovados

No Postgres isolado, com `SAAS_TEST_DATABASE_URL`:

- `tests/unit/journeyState.test.js`: 1 aprovado. Salto de `draft` para `awaiting_checkout` e de `email_pending` para `quote_ready` recusado.
- `tests/integration/phase2Commercial.test.js`: 2 aprovados.

Coberto: catálogo público vazio; Justino360 ausente; cardápio selecionável só na demonstração; eventos não selecionável; total 60000 e, após troca do cardápio para 16000, 61000; total do cliente ignorado; módulo interno recusado; senha curta recusada; cadastro idempotente; e-mail duplicado sem segunda conta; token de verificação reutilizado recusado; isolamento entre contas; CEP mock; revisão sem ativar módulo e sem criar organização ou `subscription_items`; token comercial recusado na sonda operacional; JWT com outra chave recusado; flag desligada responde 404; recuperação de senha com mensagem uniforme, token de uso único e troca efetiva; 429 após o limite.

O preço do cardápio foi restaurado para 15000 no `finally`. Contas `fase2-%@example.test` foram apagadas.

Build isolado do Next 15.5.9: saída 0, checagem de tipos aprovada, rotas `/comercial` presentes. Lint do Next ignorado pela configuração já existente. A cópia usada no build é anterior a dois ajustes de texto (aviso do código simulado e rótulo do estado no portal).

## Testes pendentes

- Suíte inteira da API.
- E2E automatizado de navegador.
- Tablet, teclado e contraste formal.
- E2E do app Flutter.
- Regressão operacional completa desta branch, além da sonda da Fase 2 e do que a Fase 1.6 já registrou.
- Homologação de schema, RLS, backup e restore.

A jornada manual no navegador local percorreu landing em desktop e em 390×844, marketplace, detalhe de cardápio, seleção, cadastro, verificação simulada, empresa, revisão e portal. Usuário sintético `visual@example.test`, empresa “Ana Visual Eventos”, estabelecimento “Casa Visual”. Cotação de demonstração versão 1, R$ 150 + R$ 450 = R$ 600, estado `awaiting_checkout`, acesso operacional não, nenhuma cobrança. Não há arquivo de imagem versionado; a evidência foi a sessão local do navegador, com dados fictícios.

## Riscos e limitações

- Produção continua NO-GO. RLS desligado. Schema operacional não homologado. `JWT_SECRET` de produção não foi lido. Outros sockets privados seguem sem a autenticação da inbox. A correção do login social está só na branch e precisa de um plano de implantação separado, com autorização humana.
- A revisão comercial não cobra e não liga módulo. Tratar `awaiting_checkout` como assinatura ativa seria um erro de leitura.
- O limite de taxa e a caixa de saída simulada estão em memória do processo.
- CEP e documento não são verificação oficial.
- Não há preços inventados para os outros doze itens do catálogo.

## Como executar localmente

Postgres já isolado em `127.0.0.1:54329`, banco `agilizai_saas_test`, usuário `saas_test`.

Na API:

```bash
SAAS_TEST_DATABASE_URL='postgres://saas_test:saas_test_local_only@127.0.0.1:54329/agilizai_saas_test' node scripts/saas/commercial_dev_server.js
```

Esse processo escuta em `127.0.0.1:3016` e liga portal e demonstração só nele. Não usar `node server.js`.

No front:

```bash
npx next dev -H 127.0.0.1 -p 3020
```

Abrir `http://127.0.0.1:3020/comercial`. Não apontar esse fluxo para `api.agilizaiapp.com.br`. Não usar contas reais.

Testes:

```bash
SAAS_TEST_DATABASE_URL='postgres://saas_test:saas_test_local_only@127.0.0.1:54329/agilizai_saas_test' node --test tests/unit/journeyState.test.js tests/integration/phase2Commercial.test.js
```

## Veredito

Desenvolvimento isolado da Fase 2: entregue para revisão do proprietário.

Início da Fase 3, mesmo em desenvolvimento: NO-GO até essa revisão.

Produção: NO-GO.
