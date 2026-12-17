# 09 — Contratos de API

Prefixo: `/api/commercial`. Exige `SAAS_COMMERCIAL_PORTAL_ENABLED=on` e o Postgres de teste. Caso contrário, 404 ou 503.

| Método | Caminho | Acesso | Função |
| --- | --- | --- | --- |
| GET | `/config` | portal | Diz se a demonstração está ligada. Checkout e provisionamento vêm falsos |
| GET | `/catalog` | portal | Só itens públicos |
| GET | `/demo/catalog` | demonstração | Itens não internos |
| GET | `/cep/:postalCode` | portal | Mock local |
| POST | `/drafts` | portal | Cria rascunho e devolve o segredo uma vez |
| GET | `/drafts/:id` | segredo | Lê estado e seleção |
| PUT | `/drafts/:id/selection` | segredo | Grava chaves, ignora preço do cliente |
| POST | `/drafts/:id/preview` | demonstração e segredo | Cotação sem gravar contratação |
| POST | `/drafts/:id/review` | segredo e conta verificada | Grava cotação versionada |
| POST | `/signup` | portal, limite | Cria conta ou responde de forma genérica |
| POST | `/email/verify` | portal | Token de uso único |
| POST | `/login` | portal, limite | Sessão comercial |
| POST | `/password/forgot` | portal, limite | Pedido simulado |
| POST | `/password/reset` | portal | Troca a senha com token |
| GET | `/dev/outbox` | demonstração | Caixa simulada |
| GET | `/me` | sessão | Portal |
| PUT | `/me/password` | sessão | Troca de senha |
| PUT | `/business` | sessão | Empresa preliminar |

Erros estáveis: `modulo_nao_contratavel`, `modulo_indisponivel`, `dependencia_nao_resolvida`, `senha_invalida`, `token_reutilizado`, `token_expirado`, `transicao_invalida`, `muitas_tentativas`.

Cabeçalho de resposta: `x-correlation-id`. O log não grava senha, token nem corpo de e-mail.
