# 06 — Arquitetura financeira proposta

Nenhum gateway foi escolhido. Nenhum adaptador novo foi implementado. `billing/PaymentProvider.js` continua a interface com `createCharge` e `handleWebhook`, sem Stripe, Asaas, Mercado Pago ou Pagar.me.

## Provedores a comparar depois, em sandbox

Asaas, Stripe, Mercado Pago e Pagar.me. A escolha é do proprietário. Critérios: assinatura recorrente em BRL, cartão, Pix e boleto, webhook assinado, estorno, disputa, ambiente de teste e custo. PCI: o Agilizaiapp não guarda número completo de cartão, CVV nem validade. Só identificadores e a marca devolvidos pelo provedor.

## Evolução do PaymentProvider

Manter um único contrato e um adaptador por provedor. Não criar um segundo billing. O adaptador de teste devolve eventos locais, sem rede. O manual que já existe no desenho da Fase 5 continua para fatura lançada pelo superadmin.

Cada cobrança nasce com chave de idempotência, valor em centavos calculado no servidor e a versão da cotação. O retorno do navegador só mostra “aguardando confirmação”. Ele não grava pagamento aprovado.

Webhook: conferir assinatura, gravar o evento bruto uma vez, processar em ordem lógica e permitir reprocessar o mesmo evento sem efeito duplo. Conciliação diária compara o provedor com as faturas locais.

LGPD: o payload do webhook não entra em log. Documento da empresa permanece o dado preliminar já coletado, até haver base legal para consulta oficial.

Não há preço novo para os módulos que hoje estão sem valor público.
