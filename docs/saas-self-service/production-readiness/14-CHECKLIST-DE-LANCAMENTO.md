# Checklist de lançamento

Conferido em 6 de dezembro de 2026 contra os 16 critérios visíveis no navegador, em “Checklist para autorizar a produção”. Nenhum item abaixo autoriza deploy, túnel, banco de produção ou piloto.

- [x] Primeiro pagamento do catálogo conciliado no sandbox: pagamento `193766305056`, R$ 600, BRL, fatura do ciclo 1 paga e rascunho `awaiting_provisioning` no Postgres isolado.
- [ ] Webhook externo homologado. A assinatura inválida é recusada no teste local. O portal agora consulta o pagamento aprovado pela referência `saas:` quando o cliente volta, sem tratar o endereço de retorno como prova. O Mercado Pago ainda não entregou notificação, porque não há URL pública.
- [x] Provisionamento automático no banco isolado, para a assinatura paga: organização `self-service-27237f9a-7b47-4cfa-9cba-c46ea072b363`, estabelecimento `casa-homologacao-27237f9a`, grants só de cardápio e reservas, vínculo `owner_explicit`. `allowProduction` responde `producao_proibida`.
- [x] Identidade unificada no isolado. E-mail que já existe em `public.users` responde `email_ja_operacional` e não é ligado. E-mail novo vira usuário `gerente` com a senha já verificada. A Casa Homologação ficou no usuário 58. Não publicado.
- [x] Onboarding de cardápio e reservas no isolado. A Casa Homologação concluiu nome, Chopp a R$ 18, Batata a R$ 22, Salão, Mesa 1 e horário 18h–23h. O site real não foi usado.
- [x] Cardápio e reservas no localhost, nas páginas que o Agilizaiapp já tem. O site público continua na API de produção.
- [x] Isolamento no banco isolado: a casa A não grava item no bar da casa B e o entitlement não inclui o outro estabelecimento. Não foi homologado em staging.
- [x] Hotfix de login social no código da branch: sessão só com `emailVerified === true`. Não está publicado.
- [ ] Regressão dos clientes atuais. A suíte da API passou 78 testes, e o funil agora grava a reserva quando o cliente confirma. A matriz ao vivo de Highline, Seu Justino e das outras casas não foi reexecutada no WhatsApp.
- [x] Build do frontend compilou (`next build`, Next.js 15.5.9). O botão “Conferir pagamento” foi acrescentado ao portal comercial e ainda não foi exercido no navegador, porque o servidor comercial de desenvolvimento força o gateway simulado.
- [ ] Staging homologado. Não existe staging.
- [x] Migrations 026–037 presentes no Postgres isolado. Não aplicadas em staging nem em produção.
- [x] Backup e restauração do Postgres isolado: dump, restauração em `agilizai_saas_restore_check` e descarte dessa cópia. O backup de produção não foi feito.
- [x] Rollback da coluna `init_point` testado só na cópia restaurada: os checkouts continuaram legíveis e a cópia foi descartada. O banco isolado de homologação manteve a coluna.
- [ ] Monitoramento e alertas de produção configurados.
- [ ] Piloto controlado. Nenhuma allowlist foi ligada e nenhum cliente real entrou.

O lançamento não começa. Produção permanece NO-GO.
