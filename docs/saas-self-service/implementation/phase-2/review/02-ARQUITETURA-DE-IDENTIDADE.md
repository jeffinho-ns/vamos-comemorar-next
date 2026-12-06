# 02 — Arquitetura de identidade para as fases 3 e 4

## Situação atual

`commercial_accounts` é uma identidade de prospecção. Ela não é a tabela `users` e o JWT comercial não abre o painel. Isso evita takeover por coincidência de e-mail, telefone, domínio ou CNPJ. O custo é uma segunda senha se nada for unificado depois do pagamento.

## Recomendação

Uma senha só, dois públicos de token, vínculo explícito.

1. Até o pagamento, a conta comercial continua separada. O cadastro não cria `users` e não escolhe organização.
2. Na Fase 4, depois da confirmação financeira, o provisionamento cria ou vincula a identidade operacional.
3. Se não existir `users` com aquele e-mail, criar o usuário operacional copiando o hash já verificado e gravar `commercial_account_links (commercial_account_id, user_id, linked_at, method)`. A pessoa não cadastra outra senha.
4. Se o e-mail já existir em `users`, não vincular. A pessoa precisa autenticar a conta operacional na mesma sessão (senha atual ou token social já verificado, o contrato corrigido na Fase 1.6). Só então nasce o vínculo.
5. Organização existente só entra com escolha explícita de um administrador daquela organização. E-mail, telefone, domínio e CNPJ iguais não bastam.
6. Tokens: audience `agilizai-commercial` no portal e, no futuro, `agilizai-operations` no painel. Issuer `agilizai-commercial` já vale para o portal. O painel não deve aceitar a audience comercial.
7. Recuperação de senha da conta comercial continua na conta comercial até o vínculo. Depois do vínculo, uma alteração incrementa `session_version` dos dois lados no mesmo passo, para revogar as sessões antigas.
8. SSO externo fica para depois do vínculo e reutiliza o verificador de `idToken`. Não volta o fluxo que confiava no e-mail enviado pelo cliente.

Não implementar esse vínculo nesta revisão. Não há provisionamento.
