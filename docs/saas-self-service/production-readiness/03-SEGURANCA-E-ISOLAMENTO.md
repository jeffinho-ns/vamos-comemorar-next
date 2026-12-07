# Segurança e isolamento

## Barreiras já comprovadas no banco isolado

- Portal comercial recusa token operacional e o inverso, nas suítes anteriores.
- Checkout mock não é reutilizado como Mercado Pago.
- Valor e moeda divergentes não aprovam fatura.
- Provisionamento recusa qualquer pool que não seja `127.0.0.1:54329/agilizai_saas_test`, usuário `saas_test`. Nenhuma flag desliga essa checagem.
- `allowProduction` no orquestrador responde `producao_proibida`.
- Organização nova nasce `self_service`. Organização `managed` não é reescrita.

## Ainda não homologado

- RLS das tabelas comerciais.
- IDOR e BOLA no painel operacional dos módulos novos.
- WebSocket privado com troca de organização.
- Login social no artefato que está em produção. O código da branch exige `emailVerified === true`, mas isso não foi implantado.
- Rate limit do webhook Mercado Pago contra a internet. A rota existe só em loopback.
