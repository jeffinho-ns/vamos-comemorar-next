# 07 — Plano revisado da Fase 3

A Fase 3 não foi implementada. O adaptador simulado do Agilizaiapp continua obrigatório para teste sem rede.

## Sai do escopo, porque já existe na ticketeria e não deve ser reconstruído às cegas

O desenho de HMAC, a conversão para centavos, a chave de idempotência e a ideia de consultar o pagamento antes de confirmar. Isso se adapta. Não se importa a função que dá baixa em ingresso.

## Sai do escopo por não ser o caminho

Escolher Stripe, Asaas ou Pagar.me como primeiro gateway. O ecossistema já opera Mercado Pago. Outro fornecedor só volta se o sandbox de assinatura do Mercado Pago for insuficiente. Boleto recorrente não entra até a documentação de assinatura mostrar esse meio.

## Reaproveitar com adaptação

- Padrão de `payments.js` para um cliente `/preapproval` novo, no Agilizaiapp.
- Padrão de `webhooks.js` numa rota nova, sem `fulfillPaidOrder`.
- Padrão de chargeback só se a assinatura passar a receber contestação de cartão. Sem suspender ingresso.
- Provedor simulado, no estilo de quando `MP_ACCESS_TOKEN` está ausente.

## Desenvolver

- Adaptador de assinatura: criar, cancelar, trocar método, ler fatura autorizada.
- Tabelas de checkout, pagamento, fatura e assinatura do SaaS, ligadas à cotação da Fase 2. Não são as tabelas `orders` da ticketeria nem a fatura manual já existente, embora o lançamento manual continue para o cliente gerenciado.
- Webhook de assinatura e de pagamento, com evento duplicado e fora de ordem.
- Retentativa e inadimplência conforme o estado que o Mercado Pago devolver, sem liberar módulo em `pending`.
- Upgrade, downgrade e proporcional só depois do sandbox mostrar `billing_day_proportional` no plano que formos usar. Não prometer isso na primeira entrega.
- Pix Automático só depois de o painel de sandbox confirmar o produto. A primeira entrega de cartão recorrente não depende disso.
- Entitlement continua negado até pagamento `approved` vindo do webhook ou da conciliação. A Fase 4 é que provisiona.

## Permanece independente

Ticketeria, antifraude em observação com as regras atuais, billing manual do superadmin, clientes gerenciados, flags de produção desligadas.

## Sandbox

Uma aplicação Mercado Pago só do SaaS. Teste de assinatura autorizada, webhook assinado, pagamento recusado, evento repetido e retorno do browser sem baixa. Sem token de produção e sem webhook real contra a ticketeria.
