# 08 — Portal do cliente

Rotas: `/comercial/entrar` e `/comercial/portal`.

O portal mostra conta, empresa preliminar, módulos selecionados, cotação, financeiro vazio, onboarding indisponível e um texto de suporte que não envia mensagem. A alteração de senha exige a senha atual.

Não há faturas fictícias apresentadas como cobrança. O texto do financeiro é “Nenhuma cobrança foi criada.”

`operationalAccess` vem falso. O token dessa sessão não passa no middleware do cardápio operacional.
