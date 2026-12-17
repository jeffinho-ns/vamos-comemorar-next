# 06 — Cadastro e identidade

A conta comercial vive em `commercial_accounts`, separada de `users`. E-mail igual ao de um cliente operacional não vincula organização, casa nem permissão.

Senha: mínimo de 10 caracteres, com letra e número, hash bcrypt. `1234` é recusada. O token de verificação e o de recuperação são de uso único, duram 30 minutos e ficam só como hash. O adaptador de e-mail guarda a mensagem em memória. `GET /api/commercial/dev/outbox` só responde com a demonstração ligada.

Cadastro repetido do mesmo e-mail devolve a mesma frase genérica e não cria outra conta. A recuperação também não revela se o e-mail existe.

O JWT comercial é recusado pelo `authenticateToken` e pelo `optionalAuth` operacional. Não há login social neste portal.
