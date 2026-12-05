# 08 — Mapa de dependências

As setas abaixo descrevem o que o código exige para a função operar, não o que o menu sugere. “Obrigatória” significa que o fluxo principal quebra sem o alvo. “Opcional” significa que existe integração, mas o módulo grava e lê sem ela.

## Grafo comercial

```mermaid
flowchart TD
  plataforma["D Plataforma: auth, casa, equipe, permissão"]
  cardapio["A cardapio"]
  reservas["A reservas"]
  eventos["B eventos"]
  checkin["B checkin"]
  promoters["B promoters"]
  cortesias["C cortesias"]
  whatsapp["B whatsapp"]
  sol["C SOL e FAQ"]
  campanhas["C campanhas"]
  relatorios["D relatorios"]
  billing["E superadmin e billing"]

  plataforma --> cardapio
  plataforma --> reservas
  plataforma --> eventos
  plataforma --> whatsapp
  plataforma --> relatorios

  reservas --> checkin
  eventos --> checkin
  eventos --> promoters
  promoters --> cortesias
  reservas --> cortesias

  whatsapp --> sol
  whatsapp --> campanhas
  reservas -. opcional .-> whatsapp
  eventos -. opcional .-> whatsapp
  reservas -. opcional .-> sol

  cardapio --> relatorios
  reservas --> relatorios
  eventos --> relatorios
  whatsapp --> relatorios

  billing -. não é dependência de runtime .-> plataforma
```

## Grafo interno do grupo (não vender junto)

```mermaid
flowchart TD
  grupo["Org grupo-ideia-um"]
  j360["E justino360 place 1"]
  rh["E rh_ideia places 1, 7, 8, 9"]
  bi["E BI Justino"]
  rooftop["F condução Rooftop"]
  marcas["F páginas /highline /pracinha /justino /ohfregues /reserva-rooftop"]
  zig["Externo Zig"]
  ingresse["Externo Ingresse"]
  wame["Externo Wame"]
  meta["Externo Meta"]
  openai["Externo OpenAI"]
  cloudinary["Externo Cloudinary"]
  flutter["Externo app Flutter não auditado"]

  grupo --> j360
  grupo --> rh
  grupo --> bi
  grupo --> rooftop
  grupo --> marcas
  bi --> zig
  marcas --> ingresse
  whatsapp["whatsapp das casas"] --> meta
  whatsapp --> wame
  sol["SOL"] --> openai
  cardapio["cardapio e mídia"] --> cloudinary
  flutter --> grupo
```

## Respostas às hipóteses

| Hipótese | Evidência | Conclusão |
|---|---|---|
| Reservas dependem de WhatsApp? | `requireModule('reservas')` não consulta WhatsApp. Formulário `/reservar` e o painel gravam direto. A migration `2026-05-20_reservas_highline_whatsapp_only` é regra de uma casa. | Não é dependência obrigatória do módulo. É opcional e, na Highline, política local. |
| Atendimento opera sem IA? | Inbox e webhook existem com pausa de IA por casa (`resumeHouseAi.js`). O entitlement único `whatsapp` não desliga só a SOL. | O código operacional permite. O comercial ainda não separa. |
| SOL pode ser add-on do atendimento? | SOL está em `services/agent` e no motor de conversa, atrás do canal. Não há chave `sol`. | Sim como desenho futuro. Hoje está fundida em `whatsapp`. |
| Campanhas dependem de CRM ou da central? | Campanhas e aniversário usam contatos WhatsApp, reservas e Zig. Não há CRM. O gate é `requireModule('whatsapp')`. | Dependem do canal WhatsApp. Não dependem de um CRM inexistente. |
| Eventos dependem da ticketeria? | Não há ticketeria interna. Evento, lista e check-in funcionam sem venda de ingresso. | Não. |
| Ticketeria depende do financeiro? | Não há os dois módulos. Ingresso é link externo na FAQ da SOL. | Não se aplica. Não criar dependência fictícia. |
| Relatórios mostram só o contratado? | A sidebar esconde `/admin/relatorios-gerador` se `relatorios` estiver off. Não há evidência de que cada dataset olhe o entitlement de origem. | Parcial e insuficiente para multi-produto. |
| Cancelar um módulo derruba outro? | Suspensão atual é da organização inteira (`suspendOrganization`). Não existe cancelamento por módulo. No desenho atual, desligar `reservas` na nav também esconde equipe e estabelecimentos por causa de `adminNavModules.ts`. | Hoje o risco é o acoplamento da nav e o interruptor único da org, não uma cascata de dados. |

## Outras dependências

Obrigatórias de plataforma, para qualquer item A ou B: organização, pelo menos um estabelecimento, usuário account admin, papel e o resolvedor de entitlement. Sem isso o módulo até abre para superadmin (`allowAll`) e não abre para um cliente.

Opcionais:

- Cardápio → Cloudinary (imagem). O item em texto pode existir sem mídia.
- Reservas → listas de convidados e QR. A mesa existe sem lista.
- Eventos → promoters e cortesias.
- WhatsApp → Instagram (código paralelo, não integrado como dependência).
- SOL → FAQ da casa. Sem FAQ a SOL ainda responde pelo prompt, com mais alucinação operacional. Para vender, FAQ mínima deve ser obrigatória de onboarding, mesmo não sendo obrigatória no código.

Circulares: não há ciclo de `requireModule`. Há ciclo de produto indesejado na navegação: reservas apontam para usuários e usuários só aparecem no mapa como reservas. Isso é acoplamento de UI, não ciclo de dados.

Desnecessárias para um cliente novo:

- Seed que liga check-in, eventos, WhatsApp, promoters e relatórios sempre que `has_ops` (`007_establishment_modules.sql`, linhas 45–48). Uma casa com reserva ganha o pacote inteiro. Isso impede venda avulsa se o seed for reutilizado.
- Páginas e catálogos FAQ nomeados por casa.
- BI, RH e Justino360 no mesmo sidebar “People & Ops” de um terceiro.

Dados compartilhados que atravessam módulos:

- `establishments` / `places` / `bars` e o par `legacy_place_id` / `legacy_bar_id`. Cardápio lê bar; reserva lê place. Os dois IDs precisam nascer juntos no provisionamento (`provisioningOperational.js`) mesmo quando o cliente só compra um módulo.
- `organization_id` em tabelas RLS. Insert sem org falha ou some (regra crítica do plano, incidente de julho de 2026 em promoters e listas).
- `guests` e `guest_lists` servem reserva e check-in.
- Contato de WhatsApp pode ser a mesma pessoa da reserva, sem um cadastro único de CRM.

Infraestrutura compartilhada: um processo Node (`server.js`) sobe API, workers por `setInterval` e webhooks. Não há isolamento de fila por tenant. Um bug de campanha ou de collector do BI disputa o mesmo processo das reservas.

Permissões: `account_admin` copia todas as permissions no seed (`020`). Papéis estreitos não incluem `promoters:*` porque essa permission não existe. `relatorios:read` não está no papel `recepcao` nem `hostess`.

Serviços externos por módulo:

| Serviço | Quem usa | Se cair |
|---|---|---|
| Meta Graph | Envio e webhook WhatsApp | Inbox para de enviar; reserva de painel continua. |
| Wame | Coexistência / histórico | Espelho para; API oficial pode seguir se a linha estiver em Cloud API. |
| OpenAI | SOL, FAQ prefetch, flyers | Atendimento humano segue; resposta automática para. Há circuit breaker (`openaiCircuitBreaker`). |
| Cloudinary | Cardápio, mídia de WhatsApp, flyer | Upload de imagem falha; texto permanece. |
| Zig | BI, sync de aniversário, links de ingresso do Rooftop | Módulos centrais de reserva/cardápio não dependem. |
| Ingresse | Texto de FAQ Justino/Pracinha | Só o conteúdo da SOL. |
| Postgres único | Tudo | Tudo. |
| Flutter | App do consumidor do grupo | Fora desta auditoria. |

Nenhuma dessas integrações foi chamada durante a auditoria.
