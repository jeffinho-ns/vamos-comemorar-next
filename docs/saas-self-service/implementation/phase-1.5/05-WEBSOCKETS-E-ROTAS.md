# 05 — WebSockets e rotas

## Inbox

O evento `join_whatsapp_inbox` não entra mais na sala global. O servidor verifica o JWT do handshake e, com o escopo do banco, coloca o socket nas salas `whatsapp_inbox_est_<id>` das casas permitidas. Superadmin entra só em `whatsapp_inbox_admin`.

Os emissores deixaram de publicar `wa_id` na sala global. O evento leva apenas `type`. Sem `establishment_id`, o aviso vai só para a sala de superadmin. A página `app/admin/whatsapp/page.tsx` envia o token da sessão em `auth.token`.

Conexões da Meta, da Wame e do WhatsApp não foram alteradas. Sessão de provedor e autenticação da tela são caminhos diferentes.

Sockets de guest list, rooftop, cardápio, agenda, OS e BI Justino continuam sem JWT. Não foram fechados nesta fase para não quebrar página pública e fluxo já em uso. Ficam como pendência do Lote D.

## Rotas alteradas

- `GET /health` permanece público.
- `GET /test-cloudinary` e `GET /test-firebase-storage` respondem 404, salvo `ENABLE_DIAGNOSTIC_ROUTES=on` com JWT de superadmin. O padrão não chama o provedor.
- `/api/relatorios` exige JWT e escopo. Quem não é superadmin não lista nem gera relatório de outra casa. O padrão antigo de período sem id, que caía na casa 7, só permanece para superadmin.
- `GET /api/promoter-eventos/:evento_id` exige usuário. A listagem pública de convidado em `/api/promoter` não foi fechada.

## Inventário

Os mounts de `server.js` foram listados. A classificação completa de cada handler, com consumidor de frontend, não foi terminada. Ausência de `tenantMiddleware` não foi tratada como vulnerabilidade por si. Rotas públicas de cardápio e reserva continuam anônimas, com a trava de publicação descrita no documento 06.

## Promoters

`commercial/promoterActionPolicy.js` recusa ação quando o módulo existe e a permissão fina não existe. A função não está ligada na rota: a role semeada não tem `promoters:read`. Ligá-la agora bloquearia promoters reais. O teste negativo cobre a função, não um usuário de produção.
