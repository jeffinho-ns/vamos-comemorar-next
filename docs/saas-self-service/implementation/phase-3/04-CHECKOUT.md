# Checkout

O checkout entra na jornada existente, depois da revisão.

Fluxo: módulos, cotação, conta, e-mail, empresa, revisão, checkout, confirmação financeira, aguardando provisionamento.

`POST /api/commercial/drafts/:id/checkout` exige sessão comercial, segredo do rascunho e as flags de billing e checkout. O rascunho precisa estar em `awaiting_checkout`. A cotação precisa ser a última, da mesma conta, não vencida, e o total do cliente é ignorado. Preço, moeda e itens vêm do servidor.

Um segundo checkout do mesmo rascunho reutiliza o primeiro. Não abre outra assinatura.

A volta do navegador é `POST /api/commercial/checkouts/:id/return`. Marca `returned` e `confirmed: false`. Não muda o rascunho.

No gateway simulado, a tela `/comercial/contratar` mostra a faixa “Pagamento simulado”. O botão chama o checkout e depois `POST /api/commercial/billing/mock/confirm` em loopback. Não há formulário de cartão. Nada de cartão vai para a API nem para o `localStorage`.

O checkout hospedado do Mercado Pago fica preparado (`init_point`) e não é exibido enquanto a flag de sandbox estiver desligada.
