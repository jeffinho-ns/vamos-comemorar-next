# Continuidade local — 6 de dezembro de 2026

Registro do que foi feito depois do adendo da Fase 3B. Tudo abaixo rodou no Postgres isolado `127.0.0.1:54329/agilizai_saas_test` e nos processos locais das portas 3016 e 3020. Esses processos foram encerrados a pedido. Não houve commit, push, merge, deploy, túnel nem escrita no banco de produção.

Produção permanece NO-GO.

## Pagamento do catálogo

A assinatura de teste `0bef7ee62d334341a4287af35ac829d9` foi paga com o comprador de teste e o cartão de teste. O pagamento `193766305056` está `approved`, R$ 600, BRL, referência `saas:ed5a5167-0fb2-4f6b-8370-05458c44ad53`. A assinatura local é `27237f9a-7b47-4cfa-9cba-c46ea072b363`. A sonda de R$ 5 não faz parte do catálogo e foi cancelada. Esta assinatura de R$ 600 não deve ser cancelada por este registro.

A volta do navegador não confirma o pagamento. A rota de retorno consulta o pagamento aprovado pela referência exata `saas:`. Mais de um resultado exato interrompe a conciliação. A Fase 3B continua NO-GO: o webhook público não foi entregue e os 17 passos do sandbox não foram percorridos.

## Provisionamento da casa paga

A assinatura paga gerou, só no banco isolado, a organização `self-service-27237f9a-7b47-4cfa-9cba-c46ea072b363` (`self_service`, id 43) e o estabelecimento `casa-homologacao-27237f9a` (id 37). Os grants são exatamente `cardapio` e `reservas`. Uma segunda chamada reutiliza a organização. `allowProduction: true` responde `producao_proibida`.

## Onboarding e páginas que já existem

O horário 18h–23h do onboarding agora volta em `restaurant-reservation-settings` como a grade semanal que o formulário de reserva já lê. Casas conhecidas, como Highline e Seu Justino, continuam com as janelas próprias.

A página paralela foi removida. Os dados foram gravados nas tabelas que o Agilizaiapp já usa: `bars`, `menu_categories`, `menu_items`, `places`, `restaurant_areas`, `restaurant_tables` e `restaurant_reservations`. O lugar isolado foi movido para o id 900001 para não colidir com o evento de outro estabelecimento que usava o id 1.

No localhost, estas rotas leem a API isolada. Em qualquer outro host, inclusive `www.agilizaiapp.com.br`, continuam na API de produção:

- público `/cardapio/casa-homologacao-27237f9a`
- público `/reservar/casa-homologacao-27237f9a`, que redireciona para a reserva com o estabelecimento selecionado
- admin `/admin/cardapio`
- admin `/admin/restaurant-reservations`

Foi conferido no navegador local: cardápio com Chopp a R$ 18 e Batata a R$ 22; reserva com a área Salão; admin de reservas com a reserva de Ana Souza em 12 de dezembro de 2026, 19h, 2 pessoas, Mesa 1, status Nova. O texto “10 mesas disponíveis” é o marcador que a tela já tinha. Não é a contagem da Mesa 1.

## Identidade

Depois do pagamento, a conta comercial pode abrir o admin operacional. Se o e-mail já existe em `public.users` e não é o usuário deste vínculo, a API responde `email_ja_operacional` e não junta as contas. Se o e-mail é novo, a senha já verificada da conta comercial é copiada para um usuário `gerente`, sem torná-lo superadmin, e nasce um membership.

A Casa Homologação ficou com o usuário operacional 58, módulos `cardapio` e `reservas`. O token dessa sessão tem `token_use` `operations` e não serve como token do portal comercial. O teste `tests/integration/phase8Identity.test.js` passou no banco isolado. No portal, os botões de admin pedem essa sessão antes de abrir a página.

## Isolamento

Gravação de item, categoria e reserva na API local exige a sessão operacional e a casa dona do bar ou do lugar. A casa A não grava item no bar da casa B e o entitlement dela não inclui o estabelecimento da outra. O teste `tests/integration/phase8Isolation.test.js` passou. A leitura pública sem sessão continua devolvendo o que está visível, porque o cardápio e a reserva públicos são páginas abertas.

## Menu do contrato

No admin, a casa `self_service` vê só a página do módulo contratado: cardápio em `/admin/cardapio` e reservas em `/admin/restaurant-reservations`. Brindes, guia, funcionamento e o painel geral saem desse menu. O cliente `managed` conserva o menu anterior. Isso foi conferido no navegador local com a sessão da Casa Homologação.

## Migrations só no banco isolado

Aplicadas neste Postgres de teste, não em staging e não em produção:

- `032` coluna `init_point`
- `033` provisionamento e vínculo de identidade
- `034` passos de onboarding
- `035` tabelas operacionais de cardápio e reservas, criadas só se não existirem
- `036` `restaurant_reservations` local
- `037` `commercial_identity_links.user_id`

O backup e a restauração comprovados são deste banco isolado. A coluna `init_point` foi revertida só numa cópia restaurada, que depois foi descartada. O banco isolado de trabalho manteve a coluna. Isso não é backup de produção.

## Checklist visível

No checklist do navegador, 9 de 16 critérios estão marcados: pagamento conciliado, provisionamento, identidade, onboarding, cardápio e reservas, isolamento, hotfix de login social no código, backup isolado e rollback isolado.

Continuam abertos: webhook externo, regressão dos clientes atuais, build e testes finais, staging, migrations homologadas fora do isolado, monitoramento e piloto. O funil de reserva do Highline continua em `confirm_summary` e não foi alterado.

## O que não foi feito

Não houve publicação em `www.agilizaiapp.com.br` nem em `api.agilizaiapp.com.br`. A URL de webhook de produção não foi cadastrada. Nenhum lote de deploy foi executado. O servidor local foi encerrado.

## Adendo — 7 de dezembro de 2026

O Postgres continua o Docker local `127.0.0.1:54329/agilizai_saas_test`. O Render recusou um segundo Postgres gratuito porque o `ciro-certo-db` já ocupa a única vaga free. Nenhum banco novo foi criado e o `agilizai-db` não foi usado. O proprietário decidiu seguir no Docker e, mais tarde, levar só o código e as migrations vazias ao banco principal, nunca os registros de teste.

Nesta data, no banco isolado, as suítes de portal, billing, concorrência, provisionamento, onboarding, publicação, identidade e isolamento passaram: 33 testes, 0 falhas. A suíte `npm test` da API tinha 1 falha: o funil parava em `confirm_summary` quando o cliente dizia “pode confirmar”. Essa confirmação agora grava a reserva e o passo vai para `completed`. As casas conhecidas e as travas de área do Highline continuam no mesmo caminho.

O build isolado do Next, sem `.env.local`, terminou com exit 0. O preview da Vercel do commit `ec5dd6c` na branch `saas-fase-3` ficou Ready. A produção do frontend continua no commit `9a7a719` da branch `main`. Produção permanece NO-GO.
