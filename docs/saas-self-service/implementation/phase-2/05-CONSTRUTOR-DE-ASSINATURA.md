# 05 — Construtor de assinatura

A seleção é salva no rascunho. O preview ignora `totalCents` enviado pelo navegador e recalcula com a versão de preço vigente em `catalog_price_versions`.

Cardápio e reservas, na demonstração, somam os centavos do banco. No teste, a troca do cardápio de 15000 para 16000 fez o preview passar de 60000 para 61000. O valor antigo enviado pelo cliente não foi aceito.

A revisão grava `commercial_quotes` e `commercial_quote_lines`, com versão, moeda, periodicidade, quantidade, valor unitário e total. A finalidade desta fase é `demonstration` enquanto a flag de demonstração está ligada. Isso não cria `subscription_items` e não marca módulo como ativo.

Não há custo de configuração no catálogo atual, então a revisão não inventa essa linha.
