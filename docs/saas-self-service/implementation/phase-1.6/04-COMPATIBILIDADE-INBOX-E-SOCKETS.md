# 04 — Inbox e sockets

## Combinações

| Par | Evidência | Compatível |
| --- | --- | --- |
| Front novo + servidor novo | Teste no Postgres: socket com JWT entrou em `whatsapp_inbox_est_8702` e não em `8701` | Sim, neste teste |
| Front antigo + servidor novo | Socket sem token não entrou em sala | Não. A inbox ao vivo para de atualizar. Não vaza evento |
| Front novo + servidor antigo | Executado em processo local. O cliente enviou `auth.token`. O servidor do commit `08db4972` ignorou o token, entrou em `whatsapp_inbox` e entregou o evento, inclusive `wa_id` | Compatível com o servidor antigo. A exposição global desse servidor permanece até o corte da API |
| Front antigo + servidor antigo | Executado no mesmo processo. `socket.join('whatsapp_inbox')` veio da linha do `server.js` daquele commit, e o emit veio de `processInboundTurn.js` do mesmo commit. Os dois clientes receberam `wa_id` | Comportamento original: atualiza, e o evento não fica restrito à casa |

No par novo/novo, ainda neste processo local e com casas sintéticas 8811 e 8812:

- token válido da casa 8811 recebe `{ type: 'refresh' }` e não recebe o `wa_id`
- cliente sem token não recebe o evento
- cliente da outra organização não recebe o evento
- token expirado não recebe o evento
- reconexão com token válido volta a receber
- membership desativada, com o cache de escopo invalidado, deixa de receber
- o cliente não escolhe a sala; a sala sai do escopo do JWT

Nenhum cliente antigo foi apontado para um backend real. A sala global não foi recolocada no servidor novo. Sessões da Meta, da Wame e do WhatsApp não foram alteradas.

## Rollout e rollback

1. Publicar primeiro o frontend que envia o token. O servidor antigo ignora `auth` e segue na sala global, então a aba nova continua atualizando. Cache de frontend e abas antigas ainda abertas continuam no comportamento antigo até o corte da API.
2. Publicar o backend novo só depois dessa propagação. Aba antiga, sem token, deixa de entrar na sala. A atualização ao vivo para. O evento privado não vaza.
3. Não usar broadcast global para manter o cliente antigo.

Rollback independente: o frontend novo funciona no backend antigo, então dá para voltar só a API. Voltar só o frontend deixa o backend novo no ar e as abas antigas sem atualização, o que é seguro e visível. Não desligar a verificação do JWT como rollback. Deploy simultâneo não é atômico.

Sessões da Meta, da Wame e do WhatsApp não foram alteradas. Nenhuma mensagem foi enviada.

## Outros sockets

Lidos em `server.js`, sem teste de penetração:

- `join_guest_list` — operacional, identificador de lista. Tratar como privado até prova em contrário. Não foi fechado nesta fase.
- `join_rooftop_flow` — fluxo interno do rooftop. Privado. Não foi fechado.
- `join_cardapio` — atualização de cardápio. Pode ser público de propósito na página do cliente. Não foi reclassificado com o consumidor na mão.
- salas de agenda, OS e BI — administrativas. Não foram fechadas.

Não transformei sala pública em correção, e também não deixei dado de inbox em broadcast global.
