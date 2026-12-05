# 10 — Onboarding modular

## O que existe

`billing/onboardingTemplates.js` grava, ao provisionar:

- materiais com link para `/documentacao`, `/admin`, `/admin/restaurant-reservations` (se o conceito de módulo reservas estiver no template) e `/admin/cardapio`;
- `establishments.config.onboarding` com `completedSteps: []`, `template: 'default'` e um checklist fixo de equipe, horários, áreas e mesas (linhas 73–80).

Não há API de “concluir passo”, não há versão de fluxo, não há retomada por usuário e o checklist não muda quando a org ganha um módulo depois. Treinamentos de Justino360 e Ideia RH são conteúdo daquelas casas, não o onboarding do SaaS.

## Desenho

Um registro por organização (e por estabelecimento, quando o passo é da casa):

- `flow_key` igual à key do catálogo;
- `flow_version`;
- `step_key`;
- status `pending`, `done`, `blocked`, `skipped`;
- quem concluiu e quando;
- payload mínimo (ids criados naquele passo).

O wizard pede só os fluxos dos itens em estado `active` ou `provisioning` cuja versão ainda não está `done`. Contratar reservas seis meses depois do cardápio abre só o fluxo `reservas`. Não repete documento da empresa nem identidade visual se o passo de conta já estiver `done`.

Passos automatizáveis rodam no provisionamento e entram como `done`. Passos com terceiro ficam `blocked` até o webhook ou a conferência humana.

## Fluxos alinhados ao que o código já faz

### Conta (sempre, uma vez)

Automatizável: criar org, usuário admin, casa com place e bar legados (`provisioningOperational.js`), papéis de fábrica.  
Humano: conferir documento e nome comercial. Não há integração com Receita Federal no código.

### Cardápio

1. Identidade visual — campos que `app/admin/cardapio/page.tsx` já edita (cores, logo, sidebar mobile).
2. Categorias e produtos — CRUD existente.
3. Preços — coluna e faixa já migradas.
4. Publicação — hoje é o slug público `app/cardapio/[slug]`. O passo novo é marcar o slug como publicado, para a suspensão futura conseguir desfazer.

Quase tudo é self-service depois que a casa existe. Ninguém de fora precisa aprovar.

### Reservas

1. Áreas — `restaurantAreas`.
2. Mesas e capacidade — `restaurantTables`.
3. Horários — settings e `establishments.config`.
4. Bloqueios e políticas — blocks e regras. Turnos não aparecem como entidade própria; o que existe é horário e bloqueio. Não desenhar “turno” como passo obrigatório até haver entidade.
5. Publicação do `/reservar/[slug]`.

Automatizável: área e mesa padrão que o provisionamento já cria. O cliente substitui. Humano Agilizaiapp: só se a casa quiser migrar agenda antiga. Não é obrigatório.

### Eventos (quando sair do modo sob consulta)

Dados do evento, lista, link público `app/eventos/[slug]`, papéis de porta. Check-in é fluxo separado e opcional. Não pedir dados de organizador financeiro nem lote de ingresso: isso não existe no produto.

### Check-in

Equipe de porta, permissão `checkin:update`, teste de QR `app/checkin/[token]`. Depende de lista já criada em reservas ou eventos.

### Atendimento WhatsApp

1. Time e quem tem `whatsapp:update`.
2. Departamentos e filas: não foram encontrados como entidade de produto. Não colocar no wizard. Distribuição hoje é operacional da casa, não um módulo de fila.
3. Horário de atendimento humano versus SOL: flag de pausa de IA já existe; vira passo simples.

### WhatsApp técnico

1. Vincular WABA e número — Meta, aprovação externa, impossível automatizar de ponta a ponta.
2. Webhook Meta e, se coexistência, instância Wame — conferência humana e teste de mensagem real, sem disparo em massa durante o setup.
3. Validação: uma mensagem de teste entra no inbox da casa certa. O histórico do grupo mostra que esse roteamento por casa é exatamente o ponto que já quebrou em produção; o passo não pode ser pulado.

### SOL

1. Nome e tom em `ai_assistant_settings`.
2. FAQ da casa (`establishment_faq`), vazia por padrão. Proibido copiar `seuJustinoFaqCatalog` ou equivalentes.
3. Regras da casa (`establishmentRules` / custom rules).
4. Teto de tokens — só depois do metering. Até lá, o passo é “limite combinado fora do sistema”, assistido.
5. Bateria de perguntas numa conversa de teste, não na linha de cliente.

### Campanhas

Contatos já existentes no inbox, registro de consentimento (não há um módulo de opt-in maduro; o passo fica `blocked` até haver base legal registrada), template aprovado na Meta, limite de envio. Envio de teste para um número interno. Não faz parte do onboarding automatizado.

### O que não entra

Justino360, RH, BI, ticketeria, antifraude, lote de ingresso, gateway de consumidor. O exemplo de “eventos e ticketeria” do pedido de auditoria não tem respaldo no código; o fluxo de eventos para por lista, promoter e check-in.

## Propriedades exigidas

- Modular: um `flow_key` por item de catálogo.
- Dinâmico: a lista de fluxos sai dos itens ativos, não de um `if` de cardápio/reservas.
- Reutilizável: o mesmo runner para o MVP e para WhatsApp no futuro.
- Persistente e retomável: status no banco, não em memória de wizard.
- Versionado: mudar um passo não reabre quem já concluiu a versão anterior; abre só o passo novo.
- Independente: concluir cardápio não marca reservas.

Complexidade de onboarding por item, para a matriz: conta e cardápio baixas; reservas média; eventos média; WhatsApp e campanhas altas por causa da Meta; SOL média se o canal já estiver no ar, alta se incluir curadoria de FAQ.
