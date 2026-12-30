# Galeria de mídia por estabelecimento

Branch correspondente na API: `feat/establishment-media-gallery` / rollout controlado.

A flag pública `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED` permanece **desligada por padrão**. A flag **não** é mecanismo de segurança. Mesmo com ela desligada, as telas admin de gestão de galeria/upload enviam `Authorization` (`authHeaders()` / cookie) e `x-organization-id` quando houver organização ativa. O layout `/admin` também injeta esses cabeçalhos nas chamadas `/api/*` que já saem autenticadas, e recarrega a página ao trocar a organização ativa.

Com a flag off, o seletor novo e o POST `/api/media/.../assets` não entram no fluxo da UI. Uploads do acervo compartilhado (galeria, eventos, cardápio, Places) vão para `POST /api/images/upload` autenticado. A galeria legado lista via `/api/cardapio/gallery/images` e `/api/images/list`. Perfil, detalhes operacionais e campanhas WhatsApp permanecem fora da biblioteca compartilhada.

A API só responde em `/api/media/*` quando `ESTABLISHMENT_MEDIA_ENABLED=true`. Sem isso, o front com flag ligada e allowlist preenchida recebe 404 na lista e permanece no fluxo legado autorizado.

Isolamento de casa vale nas rotas legadas mesmo com a flag desligada: colaborador de uma casa não lista barras, places, itens nem imagens de outra casa da mesma organização. Escrita em `/api/bars` exige autenticação e permissão; `GET /api/bars` continua público para a vitrine. Usuário com duas organizações precisa da organização ativa (`x-organization-id`) para escrever, e a troca não mistura casas da outra empresa. O proxy `/public/images/` recusa prefixos privados (`users/`, `rh/`, `operational-details/`, `flyers/`, `whatsapp/`).

## Contrato real (API)

Autenticação obrigatória nas telas admin (`Authorization: Bearer`, cookie `authToken` no front via `authHeaders()` / `readAuthToken()`), inclusive nas rotas legadas `/api/cardapio/gallery/images`, delete, usage e replace. Se houver organização ativa em `EntitlementsContext.organizationId`, o front envia `x-organization-id`. Troca de organização atualiza o ID ativo. Não se inventa organização. A leitura pública de imagens já publicadas no cardápio/eventos não foi alterada.

Listagens privadas, `Cache-Control: private, no-store`. Upload: multipart campo `image`, limite 5 MB, formatos jpeg/png/webp.

| Método | Rota | Resposta |
| --- | --- | --- |
| GET | `/api/media/establishments?module=cardapio\|eventos` | `{ establishments: [{ id, name }] }` |
| GET | `/api/media/cardapio-bars/:barId/establishment?module=cardapio` | `{ establishmentId }` |
| GET | `/api/media/event-places/:placeId/establishment?module=eventos\|cardapio` | `{ establishmentId }` |
| GET | `/api/media/establishments/:id/assets?module=&page=&limit=&search=` | `{ assets, hasMore, ... }` |
| POST | `/api/media/establishments/:id/assets?module=` | `{ asset }` com `storage_path` |

`establishmentId` é o ID canônico. `barId` e `placeId` legados exigem resolução explícita. Sem mapeamento único, a API devolve 404.

Persistência: gravar `storage_path` (object path). Preview autenticado/admin pode usar `/public/images/:storage_path`. Não persistir URL absoluta do proxy quando o path existir.

Erros relevantes:
- 401 sessão
- 403 permissão/módulo/casa
- 404 flag off, casa ou mapeamento ausente
- 409 `context_required` (organização ativa)

Autorização de escrita: `cardapio:update` ou `eventos:update` (e equivalentes UEP). Leitura não habilita o botão Enviar.

O front **não** faz fallback para acervo global quando a casa já entrou no catálogo novo e a API recusa (401/403/409, ou 404 depois da casa ter sido listada). Casa fora da allowlist, ou mapeamento 404 no piloto misto, permanece no fluxo legado autorizado daquela casa.

## Allowlist do frontend (UX; backend é autoridade)

Flags:
- `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED`
- `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ESTABLISHMENT_IDS` (IDs canônicos, separados por vírgula)

Regras:
1. Flag off: fluxo legado em todas as casas.
2. Flag on e allowlist vazia: **nenhuma** casa entra no fluxo novo.
3. Allowlist inválida (token não numérico, zero, negativo, `1e2`, lista com vírgula sobrando): falha fechado; ninguém no fluxo novo.
4. Flag on e allowlist preenchida: só os IDs canônicos listados podem usar o catálogo novo.
5. A variável pública **não** concede acesso. O front confirma disponibilidade em `GET /api/media/establishments`, no mapeamento legado e em `GET .../assets`.
6. Recusa autenticada da API não abre galeria global.
7. Casas não habilitadas permanecem no fluxo legado autorizado.
8. Não hardcodar casa nem IDs de piloto no código.
9. Backend continua sendo a autoridade; a allowlist do Next só evita UX indevida.

`/admin/galeria` segue o mesmo conjunto de roles do cardápio, inclusive colaboradores sem superadmin. Com o piloto ativo, lista só casas confirmadas pela API e filtradas pela allowlist; auto-seleciona se houver uma casa; permite trocar entre casas autorizadas. Casas fora do piloto continuam acessíveis pela galeria legado autenticada, sem listar acervo de outras organizações.

## Módulos e superfícies

Integrado quando flag, allowlist e API confirmam a casa:
1. Cardápio (`app/admin/cardapio/page.tsx`): item, logo, capa, carrossel, popup, parceiros e anúncios — picker **e** crop/upload direto registram no catálogo da casa habilitada.
2. Galeria administrativa (`app/admin/galeria/page.tsx`). Menu visível para o mesmo conjunto de `/admin/cardapio` (admin, gerente, recepção, promoter).
3. Eventos: `AddEvent`, `EditEvent`, `DuplicateEvent`, `ExecutiveEventModal`. Uploads da biblioteca compartilhada vão ao catálogo quando a casa estiver habilitada.
4. Places/comodidades: logo e fotos da casa, resolvendo `placeId` → estabelecimento canônico. Criação sem `placeId` permanece no upload legado autenticado.

Fora do acervo compartilhado nesta entrega:
- Flyers da Sol / WhatsApp
- Detalhes operacionais privados
- Perfil, RH, evidências, anexos confidenciais e documentos internos
- Prefixos privados (`users/`, RH, detalhes operacionais, flyers) ficam fora da UI

## Flags

| Flag | Onde | Padrão |
| --- | --- | --- |
| `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED` | Next | desligada |
| `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ESTABLISHMENT_IDS` | Next | vazia (ninguém no fluxo novo) |
| `ESTABLISHMENT_MEDIA_ENABLED` | API | desligada |
| `ESTABLISHMENT_MEDIA_ESTABLISHMENT_IDS` | API | alinhar ao piloto; backend autoriza |

As flags de front e API precisam estar ligadas no ambiente de piloto, com a allowlist preenchida nas duas pontas.

## Rollout

1. API aditiva primeiro (rotas + tabela), ainda com flag off.
2. Backfill auditável de mapeamento `legacy_bar_id` / `legacy_place_id`, sem mover arquivos.
3. Front com seletor novo sob flag + allowlist preenchida, piloto em staging.
4. Aceite: upload, reabrir galeria, reutilizar; segundo colaborador da mesma casa vê a imagem; outra casa não lista nem altera; troca de casa não mistura resultados; imagens legadas continuam no cardápio público e eventos; falha de rede/permissão não aparece como galeria vazia; casa fora da allowlist continua no legado.

Nenhum merge ou migration de produção sem aprovação.

## Rollback

1. Desligar `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED` no front — fluxos legados voltam imediatamente.
2. Esvaziar `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ESTABLISHMENT_IDS` com a flag ainda ligada também tira todas as casas do fluxo novo.
3. Desligar `ESTABLISHMENT_MEDIA_ENABLED` na API — `/api/media/*` volta 404.
4. Imagens já gravadas como `storage_path` em `media/establishments/:id/...` continuam resolvíveis por `/public/images/` se o objeto existir no Storage.
5. Não apagar fisicamente assets no rollback da primeira versão.
6. Frontend em produção neste recorte: `7944710d2502d4087c16bb808b93114baa1e204d`.
7. Backend em produção neste recorte: `68cdd607`. Histórico de rollback anterior da API: `0599aec73414e94a3fb32fae9c833b2b9074ca5d`. O rollback não depende de dropar `media_assets`.

## Aceitação em staging

- Casa piloto da allowlist: upload, cancelar criação do item, reabrir galeria, reutilizar sem novo upload.
- Casa fora da allowlist permanece no legado autorizado.
- Crop permanece aberto até o upload confirmar; blob recortado acima de 5 MB é recusado.
- Crop abre acima de modais (`z-[80]`, portal em `document.body`) e permanece utilizável em viewport baixa.
- Conferir regras reais do Firebase, consumidores legados e deploy automático antes de liberar.
