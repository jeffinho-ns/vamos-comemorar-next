# Homologação Mercado Pago

## Comprovado com a aplicação de teste do Agilizaiapp

- POST `/preapproval` sem plano e sem `end_date`.
- Status inicial `pending` e `init_point` presente.
- Três assinaturas de R$ 150 criadas e canceladas. Nenhuma cobrança.
- Consulta da assinatura não confirma pagamento.
- Busca por referência não escolhe o primeiro resultado. No sandbox ela não devolveu a assinatura recém-criada.
- Timeout de 15 segundos no adaptador.
- Evolução pendente para aprovado apenas no simulador local.

## Não comprovado

- Checkout hospedado concluído pelo comprador de teste.
- Pagamento aprovado conciliado na fatura, na assinatura e no portal.
- Webhook externo. A URL antiga do túnel está encerrada.

## Proposta de webhook, ainda sem abertura

Expor só `POST /api/commercial/webhooks/mercadopago` em HTTPS, com limite de corpo, taxa por IP, assinatura HMAC, tolerância de 5 minutos e sem rota de caixa de saída, login ou admin. Encerrar o processo ao fim do teste. Não apontar para Render ou Vercel. Abrir só com autorização explícita.

Gate da Fase 3B: NO-GO.
