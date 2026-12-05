# 04 — Candidatos iniciais: cardápio e reservas

Cardápio e reservas continuam os melhores primeiros produtos de Self-Service. A auditoria integral não encontrou outro módulo com a mesma combinação de superfície pública, módulo próprio, isolamento parcial e baixo custo variável. Isso não autoriza desenhar o billing só para esses dois.

Referências comerciais iniciais, não preços de tabela fechados: cardápio R$ 150/mês e reservas R$ 450/mês.

## Cardápio — `cardapio`

Categoria A. Estado: operando nas casas do grupo e com seed que já distingue casa só de cardápio (Sítio Ilha / Tio Jacques no comentário de `007_establishment_modules.sql`).

Superfície:

- Admin: `app/admin/cardapio/page.tsx` (arquivo grande, inclui tema, itens, pausa, curtidas).
- Público: `app/cardapio/[slug]/page.tsx`, `app/cardapio/page.tsx`, rotas nomeadas (`galpao`, `samba-do-justino`).
- API: `routes/cardapio.js` com `requireModule('cardapio')` (linha 51). Mount `/api/cardapio`.
- Dados: `menu_items` (RLS na migration `021_rls_cardapio_whatsapp.sql`), `cardapio_images`, backups (`2026-10-05_cardapio_backups_postgresql.sql`), pausas, curtidas, faixa de preço.
- Permissões: `cardapio:read`, `cardapio:update`. UEP: `can_view/create/edit/delete_cardapio`.
- Vizinhos de menu tratados como o mesmo módulo: galeria (`/admin/galeria`) e commodities (`/admin/commodities`) em `adminNavModules.ts` linhas 28 e 42.

Independência: o seed permite cardápio sem reservas. A sidebar não. Esse é o ajuste pequeno que separa “funciona para o grupo” de “dá para vender sozinho”.

Provisionamento: a casa nova já pode nascer com bar legado, que é o que o cardápio lê (`barid`). Onboarding real (identidade, categorias, itens, publicação) é manual dentro da tela admin. Não há wizard.

Custo variável: armazenamento de imagem (Cloudinary, usado também por WhatsApp e flyer) e tráfego do cardápio público. Não há franquia. Mensalidade fixa é adequada se a publicação de imagem tiver um teto simples.

Não validado nesta sessão: publicação ao vivo de um cardápio de org que não seja do grupo. O plano marca o checklist de UI de `/admin/cardapio` para a org demo como pendente.

## Reservas — `reservas`

Categoria A, com subfunções que não devem virar produtos separados no MVP.

O que o mesmo `requireModule('reservas')` cobre:

- Calendário de restaurante: `routes/restaurantReservations.js`.
- Áreas, mesas, bloqueios, configurações: `restaurantAreas.js`, `restaurantTables.js`, `restaurantReservationBlocks.js`, `restaurantReservationSettings.js`.
- Fila, walk-in, grupos, aniversário: `waitlist.js`, `walkIns.js`, `largeReservations.js`, `birthdayReservations.js`.
- Listas ligadas à reserva: `guestListsAdmin.js` também exige `reservas` (linha 47), não `eventos`.
- Legado de camarote: `routes/reservas.js`.
- Front: `app/admin/restaurant-reservations/page.tsx`, `app/admin/reservas/page.tsx`, `app/reservar/page.tsx`, `app/reservar/[slug]/page.tsx`, páginas por casa (`reserva-rooftop`, `reserva-pinheiros`, `highline`, `pracinha`, `justino`, `ohfregues`).

Permissões: `reservas:read|create|update|delete`, com `reservasPermissionMiddleware` nas rotas principais. Testes: `tests/unit/reservasPermissionMiddleware.test.js`, `tenantMiddleware.test.js`, `queryScope.test.js`.

A reserva pública anônima é de propósito e não consulta entitlement (`requireModule.js`). Um cliente Self-Service com o módulo suspenso continuaria recebendo reserva no link público até o link ser despublicado. Isso é regra de suspensão, não detalhe.

Dependência de WhatsApp: não é obrigatória no código. A SOL cria reserva por ferramenta, mas o painel e o formulário `/reservar` gravam sem passar pela Meta. Há migrations de casa que restringem canal (`2026-05-20_reservas_highline_whatsapp_only_postgresql.sql`); isso é regra de estabelecimento, não arquitetura do módulo.

Custo: predominante de banco e de operação humana da casa. Mensalidade fixa é coerente. IA e mensagem não entram nessa mensalidade.

Onboarding mínimo já esboçado no template: horários, áreas, mesas. Falta turnos, políticas e publicação do link como passos persistidos.

Risco de produção se alguém “ligar reservas” numa casa do grupo por catálogo novo: baixo se o grant legado não for recalculado. Alto se um seed regravar `establishment_modules` ou se regras hardcoded por ID (Highline 7, Justino 1, Sítio 10 em `app/config/establishmentIds.ts`) passarem a valer para um terceiro.

## O que falta para os dois virarem MVP comercial

1. Catálogo com preço versionado e dependências, mesmo que só estes dois itens estejam `commercially_available`.
2. Checkout único adiando os demais módulos.
3. Sidebar e dashboard que não exijam `reservas` para operar cardápio e equipe.
4. Suspensão do módulo despublica o link público sem apagar item nem reserva.
5. Grant legado congelado para o grupo atual.
6. Onboarding retomável só do módulo contratado.
7. Gateway ou, no primeiro corte, pagamento manual com estado `pending_payment` explícito para o cliente — ainda assim isso é venda assistida, não Self-Service completo.

Esforço desse corte, a partir dos gaps de código: médio. A fundação de tenant e de superadmin já existe; o que não existe é o ciclo comercial. Estimativa de engenharia: várias semanas, não um ajuste de dias, por causa de gateway, despublicação e nav. A estimativa não foi medida em sprint.

Outros módulos e a ordem de abertura estão em `12-ROADMAP-DE-COMERCIALIZACAO.md`.
