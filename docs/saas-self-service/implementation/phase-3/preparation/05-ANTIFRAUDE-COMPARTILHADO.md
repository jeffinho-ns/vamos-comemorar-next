# 05 — Antifraude compartilhado

O serviço está em `apps/antifraud`. O README e `src/riskEngine.js` (comentário das linhas 10–26 e `POLICY_VERSION = AF-OBS-7`) definem o modo `observation`: a ação efetiva permanece `ALLOW`. `enforce` existe no código e não está autorizado. Sem `ANTIFRAUD_URL` ou sem chave, a ticketeria segue sem chamar. Timeout não corta o pagamento (`antifraudClient.js`).

Sinais atuais, no README: falha de login, quantidade a partir de 10, valor a partir de R$ 5.000, transferência, cupom estourado. Isso mede ingresso e transferência de ingresso. Não mede renovação de assinatura.

Chargeback no motor é parcial. O README diz que AF-06 continua `partial`. A contestação de verdade está na API da ticketeria (`chargebacks.js`), não como bloqueio do antifraude.

## Pode atender o Agilizaiapp?

O processo pode receber outro produto se o payload trouxer `product: saas` e as regras desse produto forem outras. Não ligar as regras de ingresso na assinatura. Não mudar `RISK_MODE` da ticketeria. Não apontar o SaaS para o banco `agilizai_antifraud` de produção nesta fase.

Três decisões separadas, todas em observação até haver política escrita:

- Primeira contratação: tentativa repetida de cartão, documento inconsistente, valor diferente da cotação.
- Renovação: falha do cartão já autorizado, não quantidade de ingressos.
- Upgrade ou downgrade: diferença proporcional e troca de método, sem reutilizar o score de um pedido de evento.

Histórico de risco da ticketeria não deve reduzir nem aumentar sozinho o score de uma assinatura. Alertas e auditoria podem usar o mesmo formato de evento, com correlation id `saas:invoice:{id}`.

Preservar o serviço atual. Qualquer regra nova nasce ao lado, com teste próprio, sem alterar os limiares de `DEFAULT_THRESHOLDS` usados pelos ingressos.
