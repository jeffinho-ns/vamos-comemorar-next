# Galeria de mídia por estabelecimento

Branch correspondente na API: feat/establishment-media-gallery.

## Contrato proposto (ainda não implementado)
- GET /api/media/establishments/:establishmentId/assets?page=1&limit=30&search=
- POST /api/media/establishments/:establishmentId/assets (multipart image)
- Autenticação obrigatória; autorização por casa e módulo de origem, validada no servidor.
- establishmentId é o ID canônico; barId e placeId legados precisam de resolução explícita.
- Listagem privada, sem cache compartilhado. Upload retorna o registro persistido, com ID, caminho estável e URLs de preview.
- Nenhuma exclusão física ou substituição global na primeira versão.

## Integração
1. Cardápio: item, logo, capa, popup, parceiros e anúncios (app/admin/cardapio/page.tsx).
2. Galeria administrativa (app/admin/galeria/page.tsx).
3. AddEvent, EditEvent, DuplicateEvent e ExecutiveEventModal.
4. Revisar comodidades, estabelecimentos, detalhes operacionais e flyers; manter anexos privados separados.

Componente compartilhado deverá exigir estabelecimento resolvido antes de abrir; limpar resultados ao trocar de casa, cancelar requisições antigas, inserir upload confirmado na lista e preservar seleção/crop existentes. Não usar fallback global quando a API negar acesso.

## Aceitação em staging
- Sítio Ilha: upload, cancelar criação do item, reabrir galeria, reutilizar sem novo upload.
- Segundo colaborador autorizado da mesma casa vê a imagem.
- Outra casa não lista nem altera o asset, inclusive por requisição manual.
- Troca de casa durante upload/listagem não mistura resultados.
- Imagens legadas continuam renderizando no cardápio público e eventos.
- Falhas de rede, permissão e upload não são exibidas como galeria vazia.
- Validar mapeamento canônico/legado e permissões de leitura/escrita por módulo.
- Conferir regras reais do Firebase, consumidores legados e deploy automático antes de liberar.

## Rollout
API aditiva primeiro; backfill auditável sem mover arquivos; seletor novo sob flag, piloto em staging; depois expansão gradual. Nenhum merge ou migration de produção sem aprovação. A documentação não ativa nenhuma funcionalidade.
