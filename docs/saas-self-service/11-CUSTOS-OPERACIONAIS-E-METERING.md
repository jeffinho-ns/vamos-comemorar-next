# 11 — Custos operacionais e metering

Nenhum preço de fornecedor foi consultado e nenhuma API paga foi chamada. Os valores abaixo são natureza do custo, não cotação.

## O que já é medido

| Medida | Onde | Serve para cobrar? |
|---|---|---|
| Contagem de reservas, conversas WhatsApp, itens de cardápio, usuários UEP, memberships | `getEstablishmentUsage` em `billing/billingService.js` ~1436 | Não. É painel de superadmin. Sem `organization_id` no payload de cobrança e sem franquia. |
| Tokens OpenAI (`prompt`, `completion`, `total`, `cached`), modelo, estabelecimento, conversa | `openai_usage_events` (`migrations/2026-08-05_openai_usage_events.sql`) | Não. Sem org obrigatória, sem preço, sem agregação mensal encontrada. |
| MRR | soma de `monthly_amount_cents` ou `plans.price_cents` das assinaturas ativas (`billingService.js` `computeMrrCents`) | Só a mensalidade manual da org inteira. |
| Pagamentos do mês | tabela `payments` | Lançamento manual. |

Não há medição de mensagem Meta, template, armazenamento Cloudinary, tráfego, e-mail, webhook nem tempo de worker por organização.

## Custo por bloco

| Bloco | Custo dominante | Risco se a mensalidade for fixa e ilimitada |
|---|---|---|
| Cardápio | Postgres + Cloudinary + banda do público | Baixo, se houver teto de imagem. Sem teto, um cardápio com milhares de fotos pesa. |
| Reservas | Postgres e CPU de listagem. Pico no fim de semana do grupo. | Baixo para o preço de referência. |
| Check-in | CPU pontual no dia do evento. | Baixo. |
| Eventos e promoters | Postgres. | Baixo. |
| Relatórios do produto | Leitura agregada. | Médio se o gerador fizer varredura ampla sem limite. Não medido. |
| BI Justino | Worker contínuo `biJustinoCollector.js` + integrações do grupo. | Alto para um terceiro, e o módulo nem é vendável. O custo hoje é do grupo. |
| WhatsApp | Meta (conversa e template) + mídia Cloudinary + webhook. | Alto. Ilimitado na mensalidade gera prejuízo. |
| Campanhas | Template em massa. O histórico do produto cita lotes de milhares de contatos. | Alto. Cada envio é custo direto. |
| SOL | Token de entrada e saída, mais de um caminho (`path` na tabela de usage: agente, prefetch de FAQ, flyer). Workers de follow-up podem gerar chamadas mesmo sem mensagem nova. | Alto. É o caso clássico de não vender ilimitado. |
| Flyers de IA | Token + armazenamento. | Médio, incluso no risco da SOL. |
| Instagram | Meta, volume desconhecido, módulo imaturo. | Não vender. |
| Superadmin | Irrelevante. | — |
| E-mail | Provedor transacional não encontrado na API. | Custo hoje ≈ 0. |
| Gateway de pagamento do SaaS | Inexistente. Quando existir, taxa por cobrança da mensalidade, não por reserva. | Não confundir com taxa de ingresso. |
| Flutter e Zig e Ingresse | Custo e contrato fora destes repositórios. | Não ratear dentro do cardápio ou das reservas sem auditoria complementar. |

Infraestrutura compartilhada: um Node no Render (conforme o plano interno) e um Postgres. O custo fixo da API não é atribuído por tenant. Isso é aceitável no MVP de cardápio e reservas. Deixa de ser aceitável quando SOL ou campanha de um cliente puder multiplicar chamada externa.

## Metering necessário

Um escritor único, chamado pelos pontos que já conhecem o estabelecimento:

- resolver `organization_id` pela casa (o usage de OpenAI hoje pode gravar só `establishment_id`);
- `meter_key`: `openai.prompt_tokens`, `openai.completion_tokens`, `whatsapp.session_message`, `whatsapp.template_message`, `cloudinary.bytes`, `cardapio.public_request` se um dia a banda importar;
- quantidade, ocorrência, id externo quando houver (request id da OpenAI já existe na tabela);
- não chamar a Meta nem a OpenAI para “medir”; ler o que o próprio envio já retorna.

Franquia e excedente leem o agregador mensal. O MVP de cardápio e reservas pode lançar sem esse agregador, desde que SOL e campanha permaneçam fora da vitrine. Abrir SOL sem o agregador é a forma mais rápida de vender no prejuízo.

Jobs e webhooks devem contar falha e reprocessamento, senão o follow-up da SOL cobra token duas vezes ou não cobra. Isso é desenho; não há fila com dead-letter visível no código, só `setInterval`.

## Módulos que não devem ter ilimitado

1. SOL.
2. Campanhas e qualquer envio de template.
3. Canal WhatsApp, mesmo no atendimento humano, porque a Meta cobra a conversa.
4. Geração de imagem / flyer.

Cardápio, reservas, eventos, check-in e promoters podem ficar na mensalidade fixa no primeiro ciclo, com limite grosseiro de casas e de usuários se o suporte começar a doer. O número desse limite não foi definido.
