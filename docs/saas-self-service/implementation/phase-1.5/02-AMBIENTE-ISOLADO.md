# 02 — Ambiente isolado

## O que existe na máquina

- O binário `docker` está em `/usr/local/bin/docker`.
- `docker info` não conectou ao daemon. O serviço não está no ar.
- `psql` e `pg_isready` não estão instalados.
- Nada foi instalado.

## O que foi preparado e não executado

`vamos-comemorar-api/docker-compose.saas-test.yml` descreve um Postgres 16 só de teste:

- usuário `saas_test`
- senha fictícia `saas_test_local_only`
- banco `agilizai_saas_test`
- porta publicada apenas em `127.0.0.1:54329`

O compose não foi iniciado. A migration 026 não foi aplicada. O runner `scripts/saas/run-saas-migrations.js` não foi executado: no dry-run ele conecta e pode criar a tabela de controle, e não recusa produção.

## Guarda

`scripts/saas/assert_isolated_database.js` agora exige host exatamente `localhost`, `127.0.0.1` ou `::1`. Também recusa `DATABASE_URL`, `POSTGRES_URL`, `INTERNAL_DATABASE_URL`, `RENDER_DATABASE_URL`, `DB_HOST` e `PGHOST` quando qualquer um deles não for local. URL ilegível ou ausência de configuração recusa a execução. A URL não é impressa.

A guarda não consulta `pg_stat_activity`, usuário efetivo do driver nem um `SELECT current_database()`. Sem um Postgres no ar, essa identidade não pôde ser comprovada. Por isso a guarda falha fechada quando o host não é local, mas ainda não prova sozinha que o processo do banco é o de teste.

## Preparação manual, quando houver autorização para subir o daemon

```bash
docker compose -f docker-compose.saas-test.yml up -d
```

A connection string de teste, com credencial fictícia, é:

`postgres://saas_test:saas_test_local_only@127.0.0.1:54329/agilizai_saas_test`

Ela não deve ser colocada em variável de produção. Workers e integrações externas continuam fora desse compose.
