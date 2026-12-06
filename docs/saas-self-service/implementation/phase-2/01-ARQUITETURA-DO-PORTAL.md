# 01 — Arquitetura do portal

## Decisão

O portal comercial fica dentro do Next.js atual, no caminho `/comercial`, e consome a mesma API. Não há segundo backend e não há terceiro repositório.

Uma aplicação separada facilitaria um deploy independente, mas exigiria outro projeto, outra fila de build e cópia de componentes. O isolamento desta fase é de rotas, layout e conta: o painel operacional não muda de identidade e a conta comercial não autentica nas rotas operacionais.

Quando houver autorização de infraestrutura, o grupo `/comercial` pode ser extraído. Até lá, nenhuma dependência nova de hospedagem é assumida.

## Limites

- A API comercial só aceita o pool cujo destino é `127.0.0.1:54329/agilizai_saas_test`, usuário `saas_test`.
- Com `SAAS_COMMERCIAL_PORTAL_ENABLED` ausente ou diferente de `on`, as rotas respondem 404 e não consultam o banco.
- A conta comercial usa `token_use: commercial_portal`. O middleware operacional recusa esse token.
- A jornada não cria organização, `subscription_items`, mesa, cardápio, campanha ou sessão de WhatsApp.
- O servidor de demonstração é `scripts/saas/commercial_dev_server.js`. Ele não carrega `server.js` nem `config/database.js`.

## Baseline

Branch `saas-fase-2`, criada a partir de `saas-fase-1.6` sem descartar as alterações locais.

- Web, commit de origem: `9f768a54700f92895710ada5e4f61ab902512460`
- API, commit de origem: `f844297ae0329365adfd598e5e70978bb4224f65`

A correção do login social da Fase 1.6 permanece na árvore da API e não faz parte do lançamento comercial.
