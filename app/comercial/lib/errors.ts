import type { CommercialError } from './api';

const MESSAGES: Record<string, string> = {
  sem_conexao: 'Não conseguimos falar com o servidor. Confira sua conexão e tente de novo.',
  muitas_tentativas: 'Muitas tentativas em pouco tempo. Aguarde um minuto e tente novamente.',
  nome_invalido: 'Informe seu nome completo.',
  contato_invalido: 'Confira o e-mail e o telefone com DDD.',
  senha_invalida: 'A senha precisa ter pelo menos 10 caracteres, com letras e números, e a confirmação deve ser igual.',
  termos_obrigatorios: 'É preciso aceitar os termos para continuar.',
  email_fora_da_allowlist: 'A contratação online ainda está liberada só para contas convidadas. Fale com nossa equipe.',
  token_invalido: 'Código inválido. Copie o código do e-mail mais recente, sem espaços.',
  token_reutilizado: 'Este código já foi usado. Peça um novo.',
  token_expirado: 'O código expirou. Peça um novo.',
  credenciais_invalidas: 'E-mail ou senha incorretos.',
  email_nao_verificado: 'Seu e-mail ainda não foi verificado. Use o código que enviamos.',
  sessao_invalida: 'Sua sessão expirou. Entre novamente no portal comercial.',
  empresa_incompleta: 'Preencha o nome empresarial, o segmento e o nome do estabelecimento.',
  documento_invalido: 'Confira o número do CPF ou CNPJ.',
  cep_invalido: 'CEP inválido. Use 8 dígitos.',
  rascunho_nao_encontrado: 'Não encontramos sua seleção. Recarregue a página para começar de novo.',
  rascunho_expirado: 'Sua seleção expirou. Recarregue a página para começar de novo.',
  selecao_vazia: 'Escolha pelo menos um módulo.',
  modulo_nao_contratavel: 'Um dos módulos escolhidos não está disponível para contratação online.',
  modulo_indisponivel: 'Um dos módulos escolhidos não está disponível para contratação online.',
  preco_ausente: 'Um dos módulos escolhidos ainda não tem preço publicado. Fale com nossa equipe.',
  dependencia_nao_resolvida: 'Um dos módulos escolhidos depende de outro que não foi selecionado.',
  identidade_nao_verificada: 'Confirme seu e-mail antes de continuar.',
  empresa_pendente: 'Preencha os dados da empresa antes de confirmar a cotação.',
  checkout_indisponivel: 'O pagamento ainda não pode ser aberto. Confirme a cotação primeiro.',
  cotacao_ausente: 'Confirme a cotação antes de pagar.',
  cotacao_expirada: 'A cotação expirou. Confirme a cotação de novo.',
  cotacao_desatualizada: 'Os valores mudaram. Confirme a cotação de novo.',
  contratacao_pausada: 'Novas contratações estão pausadas no momento. Tente mais tarde.',
  mercado_pago_recusou: 'O Mercado Pago recusou a abertura do pagamento. Tente novamente em instantes.',
  timeout_fornecedor: 'O Mercado Pago demorou para responder. Tente novamente em instantes.',
  pagamento_sem_link: 'O pagamento foi registrado, mas o Mercado Pago não devolveu o link. Tente novamente.',
  pagamento_nao_confirmado: 'O pagamento ainda não foi confirmado pelo servidor. Acompanhe no portal comercial.',
  pagamento_nao_aplicado: 'O gateway simulado não registrou este resultado. Confira o portal e tente de novo.',
  pricing_unavailable: 'A tabela comercial vigente está indisponível no momento.',
  invalid_pricing_selection: 'Confira os nomes das casas e as dependências dos módulos.',
  assinatura_ausente: 'Ainda não há assinatura comercial nesta conta.',
  alteracao_ausente: 'Não há alteração pendente para cancelar.',
  checkout_nao_encontrado: 'Não encontramos este checkout. Confira o portal comercial.',
  jornada_nova_desligada: 'A contratação por estabelecimento ainda não está ligada neste ambiente.',
  jornada_nova_exige_estabelecimentos: 'Informe os estabelecimentos e o pacote ou os módulos de cada casa.',
  estabelecimentos_invalidos: 'Confira o nome de cada casa. Não pode haver nomes repetidos.',
  selecao_ambigua: 'Cada casa precisa de um pacote ou de módulos avulsos, nunca os dois juntos.',
  modulos_invalidos: 'Escolha pelo menos um módulo avulso nesta casa.',
};

const UNAVAILABLE = 'Este serviço está indisponível no momento. Tente novamente em instantes.';

export function commercialErrorMessage(error: unknown, fallback: string): string {
  const candidate = error as CommercialError | null;
  const code = candidate?.code || (candidate instanceof Error ? candidate.message : '');
  if (code && MESSAGES[code]) return MESSAGES[code];
  if (candidate?.status && candidate.status >= 500) return UNAVAILABLE;
  return fallback;
}
