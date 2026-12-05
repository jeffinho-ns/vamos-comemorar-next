# 06 — Plano de execução e gates de aprovação

Nada deste plano está autorizado a ir para código, migration ou produção por causa desta auditoria. O gate é aprovação explícita depois da leitura dos doze documentos.

## Princípio

Implementar a plataforma de catálogo uma vez. Ligar produtos aos poucos. Cardápio e reservas são a primeira leva comercial. O grupo atual permanece no grant legado.

## Fase 0 — Congelar o desenho (sem código de produto)

- Aceitar a classificação do documento 07.
- Aceitar que Justino360, Ideia RH e BI Justino ficam de fora do catálogo público.
- Aceitar o preço de referência só de cardápio e reservas; os outros módulos ficam sem preço.
- Decidir o primeiro meio de pagamento (continuar manual com estado visível ao cliente, ou gateway). Sem essa decisão não há Self-Service real.
- Revalidar em produção, fora desta sessão: `SAAS_MODE`, grants das orgs atuais, números WhatsApp, e se as migrations 001–025 estão aplicadas. O plano interno para em 2026-07-06.

## Fase 1 — Catálogo e entitlement, ainda sem cliente novo

Trabalho futuro, após aprovação:

- Tabelas aditivas de catálogo, versão de preço, dependência, item de assinatura e grant legado.
- Resolvedor único usado por `requireModule` e pela sidebar.
- Desacoplar navegação de plataforma do módulo `reservas` (`adminNavModules.ts`).
- Testes do resolvedor: cardápio sem reservas; reservas sem WhatsApp; suspensão de um item não apaga dado; org legada não muda de módulo num deploy.

Não incluir seed que regrave módulos de `grupo-ideia-um`.

## Fase 2 — MVP comercial assistido e depois self-service

Ordem:

1. Cardápio sozinho, com publicação e despublicação.
2. Reservas, com áreas, mesas e link público no mesmo item de catálogo.
3. Pagamento. Se o gateway atrasar, vender com fatura manual e estado `pending_payment`, e não chamar isso de Self-Service.
4. Onboarding retomável desses dois fluxos (documento 10).

Gate de abertura: org de teste isolada, smoke de tenant, nenhum ID de Highline/Justino no caminho novo, checklist de UI executado de verdade (o de `docs/FASE-4-CHECKLIST-UI.md` ainda está desmarcado no plano).

## Fase 3 — Módulos maduros, ainda não self-service

Eventos, check-in, promoters e relatórios do próprio produto (não o BI Justino) podem entrar no catálogo como “sob consulta” quando o resolvedor existir. Exigem ajuste estrutural de permissão (promoters) e de definição do que é lista de reserva versus lista de evento.

WhatsApp, campanhas e SOL ficam atrás de aprovação Meta e de metering. Não entram no MVP.

## Fase 4 — O que não comercializar neste ciclo

- Ticketeria, antifraude, chargeback, CRM como produto, financeiro genérico: não há módulo.
- Justino360, Ideia RH, BI, condução Rooftop, reservas com página por casa (`/highline`, `/pracinha`): operação ou legado do grupo.
- App Flutter: auditoria complementar no repositório `agilizaiapp` antes de qualquer promessa comercial mobile.

## Critérios para começar a implementar

Todos precisam estar verdadeiros ao mesmo tempo:

- Aprovação explícita do escopo da fase.
- Backup e janela definidos por quem opera a produção.
- Migrations novas apenas aditivas, no mesmo estilo de `migrations/saas/`, sem `NOT NULL` em tabela quente até backfill comprovado.
- Nenhuma chamada a API da Meta, OpenAI ou gateway durante o desenvolvimento além do que a produção já faz para as casas atuais.
- Teste automatizado do grant legado: fixture com os módulos atuais não perde `whatsapp` nem `reservas` ao subir o catálogo.

## O que esta auditoria não fez

- Não abriu o banco de produção.
- Não percorreu o admin no navegador.
- Não mediu token, mensagem ou fatura reais.
- Não auditou o repositório Flutter.
- Não conferiu se o texto de `docs/PLANO-SAAS-MULTI-TENANT.md` ainda bate com o Render em dezembro de 2026.

Por isso as classificações de prontidão dizem “pronto para avaliação comercial” só quando o código mostra o fluxo principal e o isolamento mínimo. Nenhuma classificação afirma que o módulo foi recertificado em produção nesta data.
