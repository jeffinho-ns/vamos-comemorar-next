# Galeria de mídia por estabelecimento

Branch correspondente na API: `feat/establishment-media-gallery`.

A flag pública `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED` permanece **desligada por padrão**. A flag **não** é mecanismo de segurança. Mesmo com ela desligada, as telas admin de gestão de galeria/upload enviam `Authorization` (`authHeaders()` / cookie) e `x-organization-id` quando houver organização ativa. O layout `/admin` também injeta esses cabeçalhos nas chamadas `/api/*` que já saem autenticadas, e recarrega a página ao trocar a organização ativa.

Com a flag off, o seletor novo e o POST `/api/media/.../assets` não entram no fluxo da UI. Uploads do acervo compartilhado (galeria, eventos, cardápio, Places) vão para `POST /api/images/upload` autenticado. A galeria legado lista via `/api/cardapio/gallery/images` e `/api/images/list`. Perfil, detalhes operacionais e campanhas WhatsApp permanecem fora da biblioteca compartilhada.

A API só responde em `/api/media/*` quando `ESTABLISHMENT_MEDIA_ENABLED=true`. Sem isso, o front com flag ligada recebe 404.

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

`establishmentId` é o ID canônico. `barId` e `placeId` legados exigem resolução explícita. Sem mapeamento único, a API devolve 404. O front **não** faz fallback para acervo global.

Persistência: gravar `storage_path` (object path). Preview autenticado/admin pode usar `/public/images/:storage_path`. Não persistir URL absoluta do proxy quando o path existir.

Erros relevantes:
- 401 sessão
- 403 permissão/módulo/casa
- 404 flag off, casa ou mapeamento ausente
- 409 `context_required` (organização ativa)

Autorização de escrita: `cardapio:update` ou `eventos:update` (e equivalentes UEP). Leitura não habilita o botão Enviar.

## Módulos e superfícies

Integrado quando a flag está ligada:
1. Cardápio (`app/admin/cardapio/page.tsx`): item, logo, capa, popup, parceiros e anúncios — picker **e** crop/upload direto registram no catálogo.
2. Galeria administrativa (`app/admin/galeria/page.tsx`). Menu visível para o mesmo conjunto de `/admin/cardapio` (admin, gerente, recepção, promoter). Super admin mantém atalho da galeria legada.
3. Eventos: `AddEvent`, `EditEvent`, `DuplicateEvent`, `ExecutiveEventModal`. Uploads diretos passam pelo catálogo da casa.
4. Places/comodidades: logo e fotos da casa, resolvendo `placeId` → estabelecimento canônico. Sem mapeamento, erro claro.

Fora do acervo compartilhado nesta entrega:
- Flyers da Sol / WhatsApp
- Detalhes operacionais privados
- Perfil, RH, evidências e documentos internos
- Galeria legada compartilhada — permanece com flag off ou atalho de super admin; prefixos privados (`users/`, RH, detalhes operacionais, flyers) ficam fora da UI

## Flags

| Flag | Onde | Padrão |
| --- | --- | --- |
| `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED` | Next | desligada |
| `ESTABLISHMENT_MEDIA_ENABLED` | API | desligada |

As duas precisam estar ligadas no ambiente de piloto.

## Rollout

1. API aditiva primeiro (rotas + tabela), ainda com flag off.
2. Backfill auditável de mapeamento `legacy_bar_id` / `legacy_place_id`, sem mover arquivos.
3. Front com seletor novo sob flag, piloto em staging.
4. Aceite: upload, reabrir galeria, reutilizar; segundo colaborador da mesma casa vê a imagem; outra casa não lista nem altera; troca de casa não mistura resultados; imagens legadas continuam no cardápio público e eventos; falha de rede/permissão não aparece como galeria vazia.

Nenhum merge ou migration de produção sem aprovação.

## Rollback

1. Desligar `NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED` no front — fluxos legados voltam imediatamente.
2. Desligar `ESTABLISHMENT_MEDIA_ENABLED` na API — `/api/media/*` volta 404.
3. Imagens já gravadas como `storage_path` em `media/establishments/:id/...` continuam resolvíveis por `/public/images/` se o objeto existir no Storage.
4. Não apagar fisicamente assets no rollback da primeira versão.
5. Frontend: restaurar `main` em `694cbb46f22c6481958d3ce62e31acec5de53867` se o deploy da galeria precisar ser revertido.
6. Backend: restaurar `master` em `0599aec73414e94a3fb32fae9c833b2b9074ca5d`. O rollback não depende de dropar `media_assets`.

## Aceitação em staging

- Sítio Ilha: upload, cancelar criação do item, reabrir galeria, reutilizar sem novo upload.
- Crop permanece aberto até o upload confirmar; blob recortado acima de 5 MB é recusado.
- Crop abre acima de modais (`z-[80]`, portal em `document.body`).
- Conferir regras reais do Firebase, consumidores legados e deploy automático antes de liberar.
