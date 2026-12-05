# 09 — Catálogo comercial e modelos de cobrança

Não há preço fechado aqui, fora das referências já decididas para o primeiro corte: cardápio R$ 150 por mês e reservas R$ 450 por mês. Os valores precisam viver em versão de preço, não no código.

## O que o catálogo precisa ser

Uma linha por item vendável ou incluído. O checkout lista as linhas com `commercially_available = true` e `availability = public` ou allowlist da organização. Incluir uma linha nova não altera o pipeline de fatura: a fatura soma itens cuja versão de preço está vigente.

Campos: `key`, nome comercial, descrição, categoria A–D, preços versionados, modelo de cobrança, dependências, incompatibilidades, pacote, add-on de qual pai, limites, franquia, trial, cupom aplicável, modo de provisionamento, onboarding `flow_key`, suspensão e cancelamento próprios.

Itens E e F não entram na vitrine. Podem existir no catálogo interno com `availability = internal` para o superadmin continuar ligando Justino360 e Ideia RH sem passarem pelo checkout.

## Itens propostos

| Key | Nome comercial | Categoria | Pai | Modelo sugerido | Disponível no MVP |
|---|---|---|---|---|---|
| `platform` | Conta e casas | D | — | Incluso, sem linha de preço | sim, implícito |
| `cardapio` | Cardápio digital | A | — | Mensalidade fixa | sim, referência R$ 150 |
| `reservas` | Reservas de mesas | A | — | Mensalidade fixa | sim, referência R$ 450 |
| `eventos` | Eventos e listas | B | — | Mensalidade fixa, sob consulta | não |
| `checkin` | Check-in | B | `eventos` ou `reservas` | Add-on fixo | não |
| `promoters` | Promoters | B | `eventos` | Add-on fixo | não |
| `cortesias` | Cortesias | C | `promoters` ou `eventos` | Add-on fixo | não |
| `whatsapp` | Canal WhatsApp | B | — | Híbrido: base + conversas/templates | não |
| `sol` | Agente SOL | C | `whatsapp` | Consumo de tokens com franquia | não |
| `campanhas` | Campanhas WhatsApp | C | `whatsapp` | Consumo de mensagens de template | não |
| `relatorios` | Relatórios | D | módulos ativos | Incluso | não vender à parte |

Pacote inicial opcional, só depois dos dois avulsos funcionarem: cardápio + reservas com preço menor que a soma, gravado como pacote de catálogo (`bundle_items`), não como plano hardcoded `full`. O plano `full` a R$ 0 permanece legado da org piloto.

Incompatibilidade real encontrada: nenhuma técnica entre cardápio e reservas. Não inventar incompatibilidade. Justino360 e Ideia RH são incompatíveis com a vitrine pública por serem de uma org, não porque o código impeça dois módulos.

Limites que o catálogo deve prever mesmo sem número fechado:

- Cardápio: quantidade de casas, itens publicados e armazenamento de imagem.
- Reservas: casas, usuários de salão, reservas no mês só como métrica, não como bloqueio no MVP.
- WhatsApp: números conectados e conversas.
- SOL: tokens de entrada e saída por mês.
- Campanhas: templates enviados e destinatários únicos.
- Equipe: usuários ativos como eixo de volume, se um dia a conta crescer. Hoje não há medição de cobrança por assento.

Trial, cupom e desconto: não existem. O desenho aceita os três como atributos da versão de preço e do pedido. Não implementar no MVP se o gateway ainda não existe; cupom sem cobrança só confunde o grant legado.

Upgrade e downgrade: diff de itens. Downgrade de reservas com reservas futuras não apaga a agenda; tira o link público e a criação nova, e mantém leitura pelo período de retenção do contrato.

Cada item pode ter ciclo de vida próprio (`trialing`, `pending_payment`, `active`, `past_due`, `suspended`, `canceled`) sem uma assinatura técnica separada por módulo, desde que a fatura tenha linhas e o entitlement leia o status da linha. A assinatura-mãe continua uma por organização para MRR e inadimplência da conta. Consistência: não marcar a linha como `active` sem pagamento confirmado ou sem grant legado; não cancelar a mãe sem definir o que acontece com cada linha; não deixar linha ativa de add-on se o pai suspendeu.

## O que não fazer

- Não criar um plano “Cardápio”, outro “Reservas” e um terceiro “Completo” como únicos caminhos. Plano pode continuar existindo como pacote, mas o átomo é o item.
- Não reaproveitar o seed `has_ops => todos os módulos` como regra comercial.
- Não colocar BI, RH, Justino360, rooftop, Instagram, staff agent nem ticketeria na vitrine.
- Não definir franquia numérica de token ou de mensagem sem medição de um mês real (documento 11). Esta auditoria não mediu.

## Referência de preço já dada

R$ 150 e R$ 450 são âncoras do primeiro teste comercial, para uma casa, mensalidade fixa, sem consumo de Meta e sem SOL. Segunda casa, usuários extras e imagem além de um teto ainda sem número ficam para a versão seguinte de preço. Enquanto o campo `monthly_amount_cents` for a mensalidade negociada da org inteira, essas âncoras não podem sobrescrever o valor do Grupo Ideia Um.
