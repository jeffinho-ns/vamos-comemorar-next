# 03 — Compatibilidade de autenticação

## O que o teste exercitou

Segredo fictício com letras, número e símbolo, acima de 32 caracteres.

No endpoint de prova, contra o Postgres de teste e com a flag de enforcement ligada:

- cliente gerenciado com módulo de cardápio: HTTP 200
- self-service com item `active`: HTTP 200
- self-service sem item: HTTP 403, mesmo com `organization_modules` ligado
- casa gerenciada pedindo o estabelecimento da outra: HTTP 403
- token expirado: HTTP 403
- token de outra chave: HTTP 403
- pedido sem token no middleware `auth`: HTTP 403

Unidade: segredo ausente, curto, previsível e de baixa entropia são recusados.

## O que não rodou

- `routes/auth.js` e `routes/users.js` de login. Esses arquivos abrem o pool de `config/database.js`, que lê o ambiente da máquina. Não foram importados.
- Impersonação ponta a ponta.
- Aplicativo Flutter e AgilizaiTickets.
- Refresh token. Não há esse fluxo no código inspecionado.
- Valor real de `JWT_SECRET` no Render. Continua sem confirmação. Não foi lido.

## Procedimento manual, sem colar o segredo

No painel do Render, em Environment, conferir só isto: a variável `JWT_SECRET` existe, o comprimento é de pelo menos 32, não é uma palavra conhecida, e as instâncias do mesmo serviço mostram o mesmo indicador de “valor definido”. Não copiar o valor para o chat, para o git nem para este documento.

## Multi-organização

A API responde 409 `context_required` quando há mais de uma membership e nem o token nem `x-organization-id` apontam para uma delas. Uma membership segue automática. O painel ainda não tem seletor visual para o 409. Quem tem uma organização não precisa dele. Quem tem duas, com token antigo sem organização válida, vê erro até o cliente enviar o header. Isso não foi ligado na interface nesta fase.

## Billing e suspensão

Com a flag de enforcement desligada, falha ao ler `subscriptions` não tira o módulo do cliente gerenciado. Com a flag ligada, a falha não concede módulo. Self-service só substitui o conjunto de módulos dentro de `requireModule` quando a flag está `on` e `commercial_mode` é `self_service`.

Organização `suspended` recebe 403 em leitura operacional. `GET /api/me/export` de encerramento passou no teste. A trava não depende só do método: o status é lido na requisição. Workers e sockets que não passam pelo middleware continuam fora dessa política, exceto a inbox autenticada, que só entra na sala da própria casa.
