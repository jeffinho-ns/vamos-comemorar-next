# 03 — Segurança comercial

## Controles verificados no código e nos testes

- IDOR da revisão: conta B com o segredo do rascunho de A recebe 404.
- Rascunho sem segredo ou com segredo errado recebe 404. A comparação do hash é `timingSafeEqual`. O segredo em claro só sai na criação. No banco fica SHA-256.
- Token de verificação e de senha: hash SHA-256, 30 minutos, uso único, inclusive com duas requisições simultâneas.
- Rascunho vencido: 410 `rascunho_expirado`.
- Cotação vencida: 409 `cotacao_expirada`, estado intacto.
- Preço enviado pela tela é ignorado. Módulo interno na revisão recebe 403 e o estado permanece `business_completed`.
- Cadastro duplicado responde a mesma frase e não cria segunda linha.
- Senha errada: 401, sem dizer se o e-mail existe. Esqueci a senha usa a mesma frase para e-mail desconhecido.
- JWT comercial na sonda operacional: 403. JWT com outra chave: 403.
- Sessão antiga depois da troca de senha: 401. A sessão nova funciona.
- Catálogo público: 0 itens, mesmo com `?demo=1`. Demonstração e caixa de saída não ligam por query string, `localStorage` ou flag só de tela.
- Caixa de saída: flag própria, flag de demonstração e loopback. Fora disso, 404. A tela só mostra o botão quando `config.demo` é verdadeiro.

## Limites por minuto, por IP e caminho

- Cadastro: 10.
- Login: 5.
- Esqueci a senha: 5.
- Redefinição: 8.
- Verificação de e-mail: 8.

O mapa é do processo. Não serve para várias instâncias. É suficiente para o servidor local. Em produção precisaria de limite compartilhado. O teste de recuperação confirmou 429 em esqueci a senha.

## Itens avaliados sem exploração ofensiva

- CSRF: a sessão comercial vai em `Authorization`, não em cookie. Um site externo não anexa esse header.
- XSS: a interface usa texto do React, sem `dangerouslySetInnerHTML` no portal. O código simulado aparece só no ambiente local.
- SQL injection: as consultas comerciais usam parâmetros. Não houve suíte dedicada de payloads.
- Logs: erro 500 não devolve o detalhe. O teste de revisão conferiu que o corpo da cotação não traz a senha. Não houve varredura de todos os logs do processo.
- Fixação: login e verificação emitem JWT novo. A troca de senha invalida o `sv` anterior.

Nenhuma chamada saiu para Google, Meta, Wame, OpenAI, CEP externo ou gateway.
