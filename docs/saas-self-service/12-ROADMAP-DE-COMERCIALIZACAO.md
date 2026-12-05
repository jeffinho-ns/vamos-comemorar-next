# 12 — Roadmap de comercialização

Ordem por maturidade de código, dependência, risco para a produção atual e custo variável. Potencial comercial não fura um item sem isolamento. Prioridade 1 é a única que pode ir para avaliação de venda depois da aprovação de implementação. Nada aqui autoriza essa implementação.

Classificações usadas: pronto para avaliação comercial; necessita pequenos ajustes; necessita ajustes estruturais; necessita desenvolvimento significativo; necessita aprovação externa; não recomendado para Self-Service neste momento; recurso interno da plataforma.

Nenhum item está “pronto para avaliação comercial” hoje, porque não existe checkout nem grant legado. Cardápio e reservas são os que chegam nessa classe com pequenos ajustes.

## Matriz

| Módulo | Cat. | Estado técnico | Pronto operacional no grupo | Pronto comercial | Multi-tenant | Independente | Provisionamento automático | Onboarding | Segurança | Dependências | Custo variável | Cobrança sugerida | Risco se mexer na produção | Esforço | Prioridade | Classe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Cardápio | A | Em uso, RLS desenhada | Sim, nas casas atuais | Não | Parcial (bar legado + RLS 021) | Sim no seed, não na nav | Casa sim, wizard não | Manual na tela | Média | Casa, Cloudinary | Baixo | Fixa R$ 150 ref. | Médio se reseed de módulos | Médio no ciclo comercial, baixo no CRUD | 1 | Pequenos ajustes |
| Reservas | A | O mais completo, com testes de tenant | Sim | Não | O melhor da base | Sim, sem WhatsApp | Área/mesa padrão sim | Checklist estático | Média/alta nas rotas novas; hardcodes de casa | Casa, áreas | Baixo | Fixa R$ 450 ref. | Alto se alterar regra da Highline ou link público | Médio | 1 | Pequenos ajustes |
| Plataforma (casa, equipe, acesso) | D | Funciona via superadmin e UEP | Sim | Não se vende | Parcial em users | Base de todos | Papéis sim | Uma vez | Superadmin e impersonação são sensíveis | — | Baixo | Incluso | Alto se reseed de papel | Médio para desacoplar a nav | 1 | Recurso interno da plataforma |
| Relatórios do produto | D | Rotas e tela existem; gate de módulo incompleto | Parcial | Não | Não comprovado por dataset | Não | n/a | n/a | Fraca | Módulos de origem | Baixo/médio | Incluso | Baixo se só esconder menu | Médio para filtrar dataset | 3 | Recurso interno da plataforma |
| Eventos e listas | B | Em uso no grupo | Sim | Não | RLS 022/023 no desenho | Sem ticketeria, sim | Não | Não | Promoters ainda frouxos | Casa | Baixo | Fixa, sob consulta | Alto: listas e check-in de porta | Alto | 3 | Ajustes estruturais |
| Check-in | B | Em uso, sem tabela própria | Sim | Não | Via guests/listas | Não | Não | Não | QR público | Eventos ou reservas | Baixo | Add-on | Alto em dia de evento | Médio | 3 | Ajustes estruturais |
| Promoters | B | Em uso; RBAC fino ausente | Sim | Não | RLS após incidente de julho | Não | Não | Não | Gap de permissão | Eventos | Baixo | Add-on | Alto | Médio | 4 | Ajustes estruturais |
| Cortesias | C | Regras de brinde | Sim no grupo | Não | gift-rules sem tenant no plano | Não | Não | Não | Fraca | Promoters/reservas | Baixo | Add-on | Médio | Médio | 4 | Não recomendado agora |
| WhatsApp / Meta / Wame | B | Em produção no grupo, operação delicada | Sim, com histórico de incidente de roteamento | Não | Linha por casa incompleta como produto | Não sem Meta | Não | Assistido | Alta (webhook, número) | Meta, Wame | Alto | Híbrido | Muito alto | Alto | 5 | Aprovação externa; não Self-Service agora |
| SOL | C | Madura para as casas do grupo, acoplada a elas | Sim | Não | Perfil por casa ainda com catálogo hardcoded | Não | Não | Curadoria | Prompt injection e FAQ errada são risco de marca | WhatsApp, OpenAI | Alto | Consumo | Muito alto | Alto | 5 | Não recomendado agora |
| Campanhas | C | Lotes e aniversário implementados | Parcial, sujeita a política Meta | Não | Não como produto | Não | Não | Meta | Opt-in imaturo | WhatsApp | Alto | Por mensagem | Muito alto | Alto | 5 | Aprovação externa; não Self-Service agora |
| Justino360 | E | Em uso na casa 1 | Sim | Não se aplica | De propósito, uma casa | Não | Não | Interno | Ok para o grupo | Place 1 | Médio (operações) | Não vender | Alto se generalizar | — | — | Recurso interno |
| Ideia RH | E | Em uso na org do grupo | Sim | Não se aplica | Allowlist da org | Não | Não | Interno | Ok para o grupo | Slug do grupo | Baixo | Não vender | Alto se generalizar | — | — | Recurso interno |
| BI Justino | E | Amplo, muitos testes | Sim para a diretoria da casa | Não se aplica | Não | Não | Não | Não | Dados financeiros do grupo | Zig e planilhas | Médio | Não vender | Alto | — | — | Recurso interno |
| Instagram, staff agent, rooftop, páginas de marca, reservas legadas de camarote, eventos executivos | F | Desigual | Alguns em uso local | Não | Fraco ou específico | Não | Não | Não | Variável | Casas do grupo | Variável | Não vender | Alto se misturar com tenant novo | — | — | Não recomendado |
| Ticketeria, antifraude, chargeback, CRM, financeiro genérico | — | Não implementados | — | — | — | — | — | — | — | Fora do repo quando há link externo | — | — | — | Desenvolvimento significativo, e nem deve começar | — | Não recomendado |
| App Flutter | externo | Não auditado | Places filtradas segundo o plano | Não | Incompleto segundo o plano | — | — | — | Desconhecida aqui | Repositório `agilizaiapp` | — | — | — | Auditoria complementar | — | Não recomendado |

Esforço é faixa de engenharia a partir do tamanho do gap, não de cronograma medido. “Médio” = o ciclo de catálogo, nav e política de suspensão, na ordem de semanas. “Alto” = Meta, metering ou reescrita de conteúdo por casa.

## Sequência

1. Aprovação deste pacote de documentos e revalidação do estado real de produção (o plano interno pode estar defasado desde julho de 2026).
2. Grant legado congelado. Catálogo aditivo. Nav desacoplada de `reservas`. Sem abrir vitrine.
3. Org de teste, não uma casa do grupo: cardápio sozinho, depois reservas sozinhas, depois os dois. Pagamento ainda pode ser manual, nomeado como venda assistida.
4. Só então Self-Service, se o gateway e a despublicação de link estiverem fechados.
5. Eventos, check-in e promoters como “sob consulta”, no mesmo catálogo, sem novo checkout.
6. WhatsApp, SOL e campanhas somente com metering, número por tenant e runbook de aprovação Meta. Até lá, continuam operação do grupo.
7. Itens E permanecem ligados como hoje, fora do resolvedor público.

Não há segundo módulo, além de cardápio e reservas, com baixo esforço e baixo risco para entrar no primeiro Self-Service. Eventos estão maduros para o grupo e arriscados para um estranho por causa de lista, promoter e check-in de porta. WhatsApp está maduro operacionalmente e é o pior candidato para ligar sozinho: custo variável, terceiro e histórico de incidente.

## Preservação na hora de executar

A fase 2 não pode alterar `organization_modules` do `grupo-ideia-um`, `monthly_amount_cents`, linhas WhatsApp, settings da SOL, reservas, eventos, campanhas nem links públicos. O teste comercial nasce em organização nova.

Fim da auditoria. Implementação somente após aprovação explícita.
