# Estratégia de staging

Staging ainda não existe e não foi criado.

Recursos necessários, sem criação nesta execução:

- Serviço de API separado do serviço de produção.
- Projeto de frontend separado.
- Postgres novo, sem cópia de dados pessoais.
- Credenciais Mercado Pago de teste, diferentes das da ticketeria.
- Flags comerciais independentes, todas off no primeiro boot.
- Sem número real de WhatsApp, sem Meta, sem Wame, sem Cloudinary operacional.

Aguardar aprovação do proprietário antes de criar qualquer recurso no Render ou na Vercel.

Em 7 de dezembro o formulário gratuito do Render foi preenchido e recusado: o workspace já tem um Postgres free, o `ciro-certo-db`. O proprietário manteve o desenvolvimento no Docker local. Staging continua inexistente.
