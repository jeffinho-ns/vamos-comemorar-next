# 06 — Provisionamento e publicação

## Provisionamento

`commercial/provisioningPolicy.js` separa os modos:

- gerenciado com lista ausente: mantém `null`, que hoje habilita os módulos ativos do contrato atual
- self-service com lista nula ou vazia: recusa
- self-service com lista explícita: só essas chaves, sem mesa inicial e sem FAQ

`provisionEstablishmentInOrganization` lê `commercial_mode` quando a coluna existe. Se a coluna não existe, trata como gerenciado. Self-service passa `skipOperationalSeeds`, então não cria as mesas 1–4 nem copia FAQ. Registros já existentes não são atualizados por essa função.

Não há checkout nem gateway.

## Publicação

`commercial/publicationGate.js` roda em cardápio e reservas antes do restante da rota, só para pedido sem usuário.

- casa gerenciada, ou coluna ainda inexistente: o link público segue
- self-service sem `config.publication.<canal> = true`: 404
- self-service suspensa ou cancelada: 404 no acesso público
- pedido sem id nem slug: não decide, para não derrubar formulário que resolve a casa depois

Pagamento não publica. Suspensão não apaga reserva. A política nova não foi aplicada às casas atuais porque o modo delas não é self-service e a coluna ainda não existe em banco nenhum desta execução.
