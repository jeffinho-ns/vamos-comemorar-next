# 04 — Marketplace

Rotas: `/comercial/modulos` e `/comercial/modulos/[key]`.

`GET /api/commercial/catalog` devolve só itens `availability = public`. Hoje a lista é vazia. Justino360, Ideia RH, BI Justino, relatórios e a conta da plataforma são `internal` e não entram nem na vitrine de demonstração.

`GET /api/commercial/demo/catalog` só existe com `SAAS_COMMERCIAL_DEMO_ENABLED=on` e com o pool do banco de teste. Ela mostra os itens não internos, com o estado real de cada um. Só cardápio e reservas podem ser marcados na demonstração. Eventos, check-in, promoters, cortesias, WhatsApp, SOL e campanhas aparecem sem contratação.

A tela tem busca, filtro por categoria, preço vindo do servidor e detalhe com dependências e limitação.
