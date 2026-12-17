# 08 — Plano de implementação da Fase 3

A Fase 3 não foi iniciada.

## Pré-condição

O proprietário escolhe o gateway ou autoriza um sandbox específico. Até lá, o único adaptador permitido é o local, sem rede e sem cartão.

## Escopo proposto, ainda sem código

- Pedido e fatura ligados à cotação vigente, em centavos, com a versão do preço.
- Sessão de checkout no sandbox escolhido.
- Webhook assinado, idempotente, com registro do evento.
- Confirmação só pelo evento ou pela conciliação.
- Tela financeira do portal passa a ler faturas reais do sandbox, sem apresentar cobrança fictícia como paga.
- Flags de checkout continuam desligadas fora do processo de teste.
- Nenhuma mudança em Render, Vercel, banco de produção ou clientes gerenciados.

## Fora da Fase 3

Provisionamento de organização, mesas, cardápio operacional, entitlement pago, upgrade, cupom, consumo, WhatsApp, SOL e AgilizaiTickets. Isso permanece na Fase 4 ou depois, conforme o plano diretor.

## Rollback

Desligar `SAAS_SELF_SERVICE_CHECKOUT_ENABLED`. Faturas manuais do superadmin permanecem. Tabelas novas, se um dia forem aplicadas, não apagam dado de cliente.
