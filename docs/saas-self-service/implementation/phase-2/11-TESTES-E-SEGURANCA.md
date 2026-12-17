# 11 — Testes e segurança

Executado em `agilizai_saas_test`:

- `tests/unit/journeyState.test.js`: 1 aprovado.
- `tests/integration/phase2Commercial.test.js`: 2 aprovados.

Coberto pelo teste de integração:

- catálogo público vazio;
- Justino360 ausente da demonstração;
- cardápio selecionável só na demonstração e eventos não selecionáveis;
- total 60000 e, depois da troca de preço, 61000, ignorando o total do cliente;
- módulo interno recusado na cotação;
- senha `1234` recusada;
- cadastro, repetição idempotente e conta duplicada sem segunda linha;
- token de e-mail reutilizado recusado;
- conta A não recebe os dados da conta B;
- CEP mock;
- revisão em `awaiting_checkout` sem ativar módulo e sem provisionar;
- contagem de organizações e de `subscription_items` estável;
- token comercial recusado na rota operacional;
- flag desligada responde 404.

O segundo teste de integração cobre recuperação de senha (mensagem idêntica para e-mail inexistente, token de uso único, senha anterior recusada, senha nova aceita) e o limite de 30 tentativas por minuto, que respondeu 429 `muitas_tentativas`.

Build isolado do Next 15.5.9, sem `.env.local`, com `NEXT_PUBLIC_COMMERCIAL_API_URL=http://127.0.0.1:3016`: compilou, passou na checagem de tipos e gerou as rotas `/comercial`, `/comercial/contratar`, `/comercial/entrar`, `/comercial/modulos`, `/comercial/modulos/[key]` e `/comercial/portal`. Código de saída 0. Duração aproximada de 4,8 minutos. O lint do Next foi ignorado pela configuração já existente do projeto. A cópia do build foi feita antes de dois ajustes só de texto na jornada e no portal (limpar o aviso do código simulado e traduzir o estado da contratação). Esses ajustes não entram na checagem de tipos.

Não executado nesta leva: suíte inteira da API, E2E automatizado de navegador, tablet, navegação só por teclado e auditoria formal de contraste. A jornada foi percorrida manualmente no navegador local, em desktop e em viewport de 390×844.

Não houve chamada a Google, Meta, Wame, OpenAI, CEP externo ou gateway.
