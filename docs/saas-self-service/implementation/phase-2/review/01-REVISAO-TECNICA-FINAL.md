# 01 — Revisão técnica final da Fase 2

Data: 6 de dezembro de 2026. Branch local `saas-fase-2` nos dois repositórios. Sem commit, push, merge, deploy, cobrança, mensagem ou banco de produção.

## O que foi revisado

Portal `/comercial`, rotas `/api/commercial`, catálogo de 14 itens, cotações, identidade comercial, segurança da jornada e compatibilidade com o login operacional já coberto na Fase 1.6.

## Falhas comprovadas e corrigidas

- A revisão da contratação aceitava o segredo do rascunho sem exigir que a sessão fosse da mesma conta. Agora a rota exige o JWT comercial e recusa conta diferente com 404.
- Uma cotação com `valid_until` no passado seguia para nova confirmação. Agora responde 409 `cotacao_expirada` e não muda o estado.
- O mesmo token de e-mail podia ser consumido duas vezes em paralelo. O consumo passou a ser uma transação com `FOR UPDATE` e `used_at IS NULL`.
- Trocar a senha não invalidava o JWT anterior. A coluna `session_version` (migration 028) entra no token. A senha nova devolve um token novo e o antigo recebe 401.
- O simulador de e-mail respondia só com a flag de demonstração. Agora também exige `SAAS_COMMERCIAL_OUTBOX_ENABLED` e endereço de loopback. Query string `demo=1` não liga a vitrine nem a caixa de saída.
- O JWT comercial passou a ter audience `agilizai-commercial` e issuer `agilizai-commercial`. O autenticador operacional continua recusando `token_use = commercial_portal`.
- A etapa e a cotação sumiam ao atualizar a página. A etapa fica no `sessionStorage`. A cotação é buscada de novo no servidor. Senha e token de verificação não são gravados aí.
- A mensalidade deixava de aparecer depois de avançar a etapa. O total do servidor permanece visível.

## O que não mudou

Nenhum item do catálogo virou público. Nenhuma organização, `subscription_items`, mesa, reserva ou cobrança foi criada pela jornada. Checkout e provisionamento continuam desligados.

## Limites que permanecem

O limite de taxa e a caixa de saída simulada estão na memória do processo. RLS continua desligado. O schema operacional não foi homologado. A correção de login social da Fase 1.6 continua só na branch, sem deploy.
