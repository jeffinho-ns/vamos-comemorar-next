# Baseline de produção

Verificado em 6 de dezembro de 2026 a partir do código local. O painel do Render e do Vercel não foi consultado. Nenhum segredo foi lido para este documento.

## Versões no repositório

- Frontend: Next.js `^15.5.9`, Node `22.x` em `package.json`. Node local desta máquina: 22.
- API: Node, `render.yaml` com `npm start` e health check `/health`.
- Branch de trabalho: `saas-fase-3` nos dois repositórios. Não é a branch operacional.
- Não há workflow em `.github/workflows` na API. O blueprint do Render não desliga deploy automático. Push na branch ligada ao serviço pode publicar. Não fazer esse push.

## O que já pode afetar produção se a branch for implantada

- Hotfix de login social em `security/socialLogin.js`, já presente em `saas-fase-3`. Exige plano próprio e não deve ir junto com o SaaS.
- Flags comerciais nascem desligadas, mas código de tenancy, entitlements e sockets das fases 1.5 e 1.6 também está na branch. Isolamento por flag não foi revalidado contra o artefato que está no ar.
- Migrations `026` a `033` são aditivas e não foram aplicadas em produção.

## Serviços externos citados no blueprint

Postgres, FTP, JWT, OpenAI, WhatsApp/Meta. Os valores ficam no painel, não no arquivo. Não foram alterados.
