# 02 — Design do portal

O portal comercial usa fundo claro `#f7f4ef`, texto `slate-950` e laranja `orange-600` como ação principal. O painel operacional não foi reestilizado.

A composição é de página clara, com cards de cantos grandes e uma única superfície translúcida no hero. Não há depoimento, nota de cliente, volume de vendas ou dado de casa existente.

Componentes novos ficam em `app/comercial/`. Tailwind já existia no projeto. Nenhuma dependência foi instalada.

Estados cobertos na interface: carregamento com bloco pulsante, lista vazia, erro de ambiente e formulários com rótulo. O menu em tela estreita é um botão que abre os mesmos links.
