# 04 — Arquitetura Agilizai Payments

Nome conceitual. Não criar repositório nem microserviço agora.

## Comparação

| | A. Adaptador no Agilizaiapp | B. Biblioteca compartilhada | C. API da ticketeria como caixa | D. Serviço financeiro novo |
| --- | --- | --- | --- | --- |
| Complexidade agora | Menor | Média, sem segundo consumidor estável | Alta, porque a baixa emite ingresso | Maior |
| Custo | Uma credencial de sandbox | Pacote e versão nos dois deploys | O SaaS passa a depender do uptime da ticketeria | Serviço, banco e plantão |
| Segurança | Segredo e webhook separados | Boa se o pacote não levar regra de ingresso | Ruim: o mesmo processo paga os dois produtos | Boa no longo prazo, ampla superfície agora |
| Acoplamento | Só com o Mercado Pago | Os dois produtos no mesmo pacote | Direto com `orders` | Baixo entre produtos, alto operacional |
| Risco para a ticketeria em produção | Nenhum, se o código dela não mudar | Deploy coordenado | Alto | Médio |
| Isolamento | Pedidos SaaS em tabelas novas | Depende do que for extraído | Fraco | Forte |

## Escolha para este momento

Estratégia A. Um `MercadoPagoSubscriptionProvider` no Agilizaiapp, ao lado de `ManualPaymentProvider`, implementando a evolução de `PaymentProvider`. O valor continua saindo da cotação versionada. O retorno do browser não concede entitlement.

O que copiar como comportamento, não como import da ticketeria: HMAC do webhook, centavos inteiros, chave de idempotência com prefixo `saas:`, consulta do recurso no Mercado Pago antes de mudar estado, provedor simulado quando não houver token.

Estratégia B fica para o dia em que o segundo produto precisar da mesma função pura de assinatura. Estratégia C não serve: `fulfillPaidOrder` libera ingresso. Estratégia D só se A e o billing gerenciado ficarem pequenos demais. Não é o caso agora.

`billingService.js` continua o caixa das organizações gerenciadas e o lançamento manual. A assinatura self-service não reescreve essa mensalidade legada. A fatura nova referencia `commercial_quotes` e a conta comercial, não a tabela `orders` da ticketeria.
