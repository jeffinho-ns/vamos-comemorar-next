# 07 — Jornada

Rota: `/comercial/contratar`.

Ordem: módulos, conta, verificação, empresa, revisão. Dá para voltar às etapas já cumpridas. O rascunho e o segredo ficam em `sessionStorage`, não em `localStorage`. Senha e documento não são gravados no navegador.

Estados do rascunho: `draft`, `account_created`, `email_pending`, `email_verified`, `business_pending`, `business_completed`, `quote_ready`, `awaiting_checkout`, `abandoned`, `expired`. O navegador não escolhe o estado. O servidor recusa salto, como de `draft` para `awaiting_checkout`.

A revisão só ocorre com e-mail verificado e empresa salva. O estado final desta fase é `awaiting_checkout`, que significa fila para um checkout futuro. O checkout não existe.

CEP `01310-100` e `22041-080` vêm de um mapa local. Outro CEP válido de 8 dígitos não consulta serviço externo. CPF e CNPJ são opcionais e só têm checagem de tamanho.

O rascunho expira em 7 dias. Cabeçalho `Idempotency-Key` repete a resposta de cadastro e de revisão.
