# 07 — Rollout e rollback

Nada desta fase está em produção. O plano abaixo é para uma aprovação futura.

## Agora

Não há rollout. As flags nascem off. O código novo no processo da API só acrescenta uma chamada que retorna na hora quando a flag está off. O front só troca o menu no mesmo caso, e ainda exige `commercialMode`.

## Quando for a hora de um banco que não seja produção

1. Backup.
2. `node scripts/saas/assert_isolated_database.js` com `DATABASE_URL` local. Se recusar, parar.
3. Dry-run do runner só nesse banco. O dry-run atual conecta e garante a tabela de controle: não usar o `DATABASE_URL` de produção nem para listar.
4. `SAAS_MIGRATE_CONFIRM=apply` somente depois do backup local.
5. Conferir que nenhuma linha de `organizations` ficou diferente de `managed` e que `list` público continua vazio.
6. Ligar shadow numa org fictícia, nunca no grupo atual.
7. Comparar log `[commercial:shadow]` sem e-mail.

## Rollback de código

Reverter os arquivos desta entrega. O schema, se já tiver sido aplicado num banco local, pode permanecer: a versão anterior da API não lê as tabelas novas. Se a coluna `commercial_mode` existir e o código antigo não a citar, não há efeito.

Não há down migration automática, para ninguém apagar dado com um script. Se for preciso remover a fundação de um banco local vazio:

```sql
DROP TABLE IF EXISTS commercial_grants, subscription_items, catalog_dependencies, catalog_price_versions, commercial_catalog_items;
ALTER TABLE organizations DROP CONSTRAINT IF EXISTS organizations_commercial_mode_check;
ALTER TABLE organizations DROP COLUMN IF EXISTS commercial_mode;
```

Isso não deve ser executado em produção. Não faz parte desta entrega.

## Rollback de flag

Apagar a variável ou pôr qualquer valor diferente de `on`. Não é necessário deploy de schema.

## Monitoração futura

Log `[commercial:shadow]` com `organizationId`, `extra`, `missing`, `failClosed`. Alerta se `extra` não estiver vazio: o resolver novo teria dado módulo que o legado não tinha. Nesta fase o shadow não altera a resposta, mas `extra` não vazio seria bug de modelo e bloquearia o enforce.
