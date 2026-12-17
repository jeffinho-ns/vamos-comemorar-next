# Relatório final — Fase 3B

Data: 6 de dezembro de 2026. Branch local `saas-fase-3`. Sem commit, push, merge ou deploy. Sem chamada a `api.mercadopago.com`. Sem túnel. Sem alteração no AgilizaiTickets. O hotfix de login social permanece no working tree, separado.

## O que fechou em local

- Concorrência com conexões independentes, descrita no documento 04.
- Flags de sandbox e de produção separadas. Produção proibida. `MERCADO_PAGO_SAAS_LIVE` não autoriza.
- Contrato de preapproval pendente conferido com a documentação oficial e coberto por transporte injetado.
- Conciliação que consulta o adaptador e ignora o status do corpo da notificação.
- Migration aditiva `031`, só no Postgres isolado.
- Contrato da Fase 4 escrito e não implementado.

## Testes

Aprovados nesta rodada, em processos separados:

- Concorrência, duas execuções.
- Fase 3A simulada, 1 suíte.
- Contratos do adaptador e cobrança manual: 6 testes, mais o de transição da jornada no mesmo arquivo.
- Fundação e jornada: 21. Fase 2: 2. Revisão da Fase 2: 1. Gates da Fase 1.6: 2.
- Jornada E2E no Chrome, até aguardando provisionamento: exit 0. A primeira tentativa mostrou o portal ainda em checkout porque o id simulado `mock_pay_approved_1` já existia de outra conta e a confirmação respondia sucesso sem aplicar. O id passou a incluir o checkout e a resposta 409 quando o pagamento não é aplicado. A segunda execução passou.
- Build isolado do Next, sem `.env.local`: exit 0, cerca de 255 s.

Não executados: os vinte passos reais de sandbox, webhook público, Flutter, `server.js` operacional, carga.

## Vereditos

- Aceite final da Fase 3A simulada, em desenvolvimento isolado: **GO**. A corrida paralela que faltava foi executada.
- Executar o sandbox: **NO-GO** até credencial exclusiva de teste do Agilizaiapp e autorização para a chamada.
- Aceite da Fase 3B: **NO-GO**. Mock e fixture não homologam o fornecedor.
- Desenvolvimento isolado da Fase 4: **NO-GO**. O contrato está escrito. A implementação não começa com este documento.
- Produção: **NO-GO**.

## Revisão do adaptador, ainda sem nova chamada ao fornecedor

As credenciais de teste do Agilizaiapp continuam só no arquivo local ignorado pelo Git. Nenhuma flag de sandbox foi gravada como ligada. Não houve túnel. Houve três criações de assinatura pendente de cardápio, de R$ 150, pelo adaptador do produto, cada uma cancelada em seguida. Nenhuma cobrança foi autorizada e nenhuma fatura local foi gravada.

Correções cobertas por teste local:

- A busca por referência externa só aceita correspondência exata. Dois resultados iguais interrompem a recuperação em vez de escolher o primeiro.
- Pagamento sem `currency_id` não vira BRL e não confirma a fatura.
- Pagamento sem referência `saas:` só se associa se a consulta autenticada do preapproval indicado nos metadados devolver a mesma referência. Valor coincidente não associa.
- O mesmo pagamento pode evoluir de pendente para aprovado. A repetição do mesmo evento continua duplicada. Evento anterior a um pagamento já aprovado continua fora de ordem.
- Checkout mock não é reutilizado como Mercado Pago. Chave de idempotência de outro rascunho, outro provedor ou outro valor é recusada.
- `init_point` passa a ser gravado na migration aditiva `032` e devolvido na reabertura do checkout.
- A requisição externa usa timeout de 15 segundos. O corpo do preapproval continua sem `end_date` e sem `notification_url`, salvo quando existir uma URL HTTPS configurada.

Testes desta revisão, no Postgres isolado: 8 testes de contrato do adaptador; suíte de billing simulado; suíte de concorrência. Todos passaram.

O Mercado Pago aceitou o preapproval do produto sem `end_date`: status `pending`, `init_point` presente e a consulta da assinatura não confirmou pagamento. O cancelamento respondeu HTTP 200 com status `cancelled`. A busca por `external_reference`, imediata e após dois segundos, não devolveu a assinatura recém-criada; a resposta trouxe outras assinaturas. A recuperação não escolheu nenhuma delas.

A homologação dos 17 passos com o Mercado Pago continua **NO-GO**. O pagamento de R$ 5 feito antes desta revisão não pertence à jornada do catálogo e não gravou fatura local. Sem URL pública autorizada, o webhook real não pode ser recebido, e o checkout hospedado ainda precisa do comprador de teste no navegador. A Fase 4 não começa enquanto esse gate estiver NO-GO. Produção permanece **NO-GO**.

## Adendo — primeiro pagamento do catálogo, 6 de dezembro de 2026

O checkout hospedado de R$ 600 (`0bef7ee62d334341a4287af35ac829d9`) foi pago na janela anônima, com a conta de comprador de teste e o Visa de teste terminado em 5682. A conta real não foi usada. A página de retorno não foi tratada como confirmação.

A consulta autenticada devolveu o pagamento `193766305056` com status `approved`, detalhe `accredited`, R$ 600, moeda BRL e referência `saas:ed5a5167-0fb2-4f6b-8370-05458c44ad53`. A assinatura passou a `authorized`, com uma cobrança de R$ 600. A conciliação, feita pelo adaptador do produto contra o Postgres isolado, aplicou esse pagamento: fatura do ciclo 1 `paid`, pagamento local `approved` de 60000 centavos em BRL, assinatura `active`, rascunho `awaiting_provisioning`. Os itens locais são cardápio (15000) e reservas (45000). `grants_entitlement` e `provisions_operations` continuam falsos. Nenhum vínculo de identidade e nenhum estabelecimento foram criados por esse passo.

A Fase 3B continua **NO-GO**. Falta a entrega real de webhook, a busca imediata por referência ainda não recupera a assinatura recém-criada, e os 17 passos do sandbox não foram percorridos. Produção permanece **NO-GO**.

O passo seguinte, ainda só no banco isolado, está em `implementation/16-CONTINUIDADE-LOCAL.md`. Ele não altera este veredito.
