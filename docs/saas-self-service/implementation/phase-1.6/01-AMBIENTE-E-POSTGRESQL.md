# 01 — Ambiente e PostgreSQL

Data: 5 de dezembro de 2026.

## O que subiu

O daemon do Docker respondeu. Compose v2.40.3. A porta 54329 estava livre.

Subiu somente o serviço `saas-test-postgres` de `docker-compose.saas-test.yml`.

- imagem `postgres:16`
- usuário `saas_test`
- senha fictícia
- banco `agilizai_saas_test`
- publicação `127.0.0.1:54329`
- volume nomeado `saas_test_pg_data`, criado vazio nesta execução

Não há outro container desta fase. O `.env.local` do frontend não entrou nos testes nem no build.

## Identidade comprovada

Dentro do container, `current_database()` é `agilizai_saas_test` e `current_user` é `saas_test`. O teste Node conectou em `127.0.0.1:54329` e a guarda `assert_isolated_database.js` aceitou esse alvo. `inet_server_addr()` pela conexão interna do container veio vazio, porque o `psql` de dentro usa socket local. A prova de rede é o bind publicado só em loopback e o hostname usado pelo driver no teste.

## O que a guarda ainda não faz

Ela não abre uma sessão e compara `inet_server_addr()` com a URL. Quem for aplicar outra migration precisa continuar passando a URL do teste, não o ambiente da aplicação.
