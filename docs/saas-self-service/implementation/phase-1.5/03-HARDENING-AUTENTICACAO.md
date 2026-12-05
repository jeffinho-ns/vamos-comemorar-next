# 03 — Hardening de autenticação

## Segredo JWT

`security/jwtSecret.js` classifica a configuração como ausente, curta, previsível ou aceitável. O valor não é escrito em log. O mínimo é 32 caracteres. A lista de valores previsíveis inclui o fallback que existia no código.

`getJwtSecret()` é usado na validação e na emissão em:

- `middleware/auth.js`
- `middleware/optionalAuth.js`
- `middleware/passport.js`
- `routes/auth.js`
- `routes/users.js`
- `billing/impersonateService.js`
- handshake da inbox

Configuração insegura responde 503 na autenticação obrigatória e não autentica na opcional. O processo não cai no boot, para o health check continuar. Não houve leitura de `.env`, `.env.local` ou do segredo real. Não houve rotação.

## O que não pode ir a produção ainda

Este código, se publicado antes de confirmar que `JWT_SECRET` existe e não é o valor previsível, impede login. A confirmação é humana e somente leitura: presença, tamanho mínimo e igualdade do valor entre instâncias, sem colar o segredo no chat. Enquanto isso não acontecer, o Lote A não entra.

## Revogação

Escrita autenticada com organização resolvida consulta `organizations.status`. `suspended` e `canceled` recebem 403. GET, HEAD e OPTIONS seguem, para consulta e histórico. Superadmin não entra nessa trava. Falha dessa consulta em escrita devolve 503, não libera a escrita.

O login em `organizationSuspension.js` continua fail-open se a consulta falhar. Mudar isso agora derrubaria o login de todos os clientes num erro de schema. Fica para o lote de revogação, com a confirmação do schema.

Nenhuma sessão real foi invalidada. Cliente gerenciado não é suspenso por regra comercial nova.

## Cache

O cache de escopo continua em memória do processo, TTL padrão de 30 segundos. A chave agora inclui `active_organization_id`. Não há Redis de entitlement. A suspensão de escrita não depende desse cache: a consulta de status é feita na requisição. Leituras de módulo ainda podem ficar defasadas até o TTL ou até `invalidateScopeCaches()`.
