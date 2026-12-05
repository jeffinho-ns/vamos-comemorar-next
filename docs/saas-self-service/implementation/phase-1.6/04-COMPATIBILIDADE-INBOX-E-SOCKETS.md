# 04 — Inbox e sockets

## Combinações

| Par | Evidência | Compatível |
| --- | --- | --- |
| Front novo + servidor novo | Teste no Postgres: socket com JWT entrou em `whatsapp_inbox_est_8702` e não em `8701` | Sim, neste teste |
| Front antigo + servidor novo | Socket sem token não entrou em sala | Não. A inbox ao vivo para de atualizar. Não vaza evento |
| Front novo + servidor antigo | Não executado. O servidor antigo não foi iniciado | Não comprovado |
| Front antigo + servidor antigo | Não executado | Não comprovado |

Ordem segura, quando houver autorização de deploy: publicar o frontend que envia o token antes do backend que exige o token. O servidor antigo ignora o campo `auth` e continua na sala global. O rollback do backend novo precisa voltar junto se o frontend antigo ainda estiver no ar. Deploy simultâneo não é atômico.

Sessões da Meta, da Wame e do WhatsApp não foram alteradas. Nenhuma mensagem foi enviada.

## Outros sockets

Lidos em `server.js`, sem teste de penetração:

- `join_guest_list` — operacional, identificador de lista. Tratar como privado até prova em contrário. Não foi fechado nesta fase.
- `join_rooftop_flow` — fluxo interno do rooftop. Privado. Não foi fechado.
- `join_cardapio` — atualização de cardápio. Pode ser público de propósito na página do cliente. Não foi reclassificado com o consumidor na mão.
- salas de agenda, OS e BI — administrativas. Não foram fechadas.

Não transformei sala pública em correção, e também não deixei dado de inbox em broadcast global.
