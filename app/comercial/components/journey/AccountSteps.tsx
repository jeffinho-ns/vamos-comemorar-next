import { FormEvent } from 'react';

const INPUT = 'mt-1 w-full rounded-2xl border px-4 py-3';
const SUBMIT = 'rounded-full bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50';

type FormProps = { loading: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void };

export function AccountForm({ loading, onSubmit }: FormProps) {
  return (
    <form className="mt-8 space-y-4" onSubmit={onSubmit}>
      <h1 className="text-3xl font-semibold">Crie sua conta</h1>
      <p className="text-slate-600">Esta conta dá acesso ao portal comercial, onde você acompanha a assinatura e o pagamento.</p>
      <label className="block">Nome completo<input name="fullName" required minLength={3} autoComplete="name" className={INPUT} /></label>
      <label className="block">E-mail<input name="email" type="email" required autoComplete="email" className={INPUT} /></label>
      <label className="block">Telefone com DDD<input name="phone" type="tel" required autoComplete="tel" placeholder="(11) 99999-9999" className={INPUT} /></label>
      <label className="block">Senha<input name="password" type="password" required minLength={10} autoComplete="new-password" className={INPUT} /></label>
      <p className="-mt-2 text-xs text-slate-500">Pelo menos 10 caracteres, com letras e números.</p>
      <label className="block">Confirme a senha<input name="passwordConfirmation" type="password" required minLength={10} autoComplete="new-password" className={INPUT} /></label>
      <label className="flex gap-2 text-sm"><input name="terms" type="checkbox" required /> Aceito os termos e a política de privacidade.</label>
      <button type="submit" disabled={loading} className={SUBMIT}>{loading ? 'Enviando…' : 'Criar conta'}</button>
    </form>
  );
}

type VerifyProps = FormProps & {
  email: string;
  demo: boolean;
  canResend: boolean;
  onResend: () => void;
  onShowSimulated: () => void;
};

export function VerifyForm({ loading, onSubmit, email, demo, canResend, onResend, onShowSimulated }: VerifyProps) {
  return (
    <form className="mt-8 space-y-4" onSubmit={onSubmit}>
      <h1 className="text-3xl font-semibold">Verifique seu e-mail</h1>
      {demo ? (
        <p className="text-slate-600">Ambiente de demonstração: nenhum e-mail real é enviado.</p>
      ) : (
        <p className="text-slate-600">
          Enviamos um código para <strong>{email || 'o e-mail informado'}</strong>. Cole o código abaixo. Ele vale por 30 minutos — confira também a caixa de spam.
        </p>
      )}
      {demo ? <button type="button" onClick={onShowSimulated} className="text-orange-700 underline">Mostrar código simulado</button> : null}
      <label className="block">Código<input name="token" required autoComplete="one-time-code" className={INPUT} /></label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={loading} className={SUBMIT}>{loading ? 'Verificando…' : 'Verificar'}</button>
        {!demo ? (
          canResend
            ? <button type="button" disabled={loading} onClick={onResend} className="text-sm font-semibold text-orange-700 underline disabled:opacity-50">Reenviar código</button>
            : <span className="text-sm text-slate-500">Não recebeu? Volte para a etapa Conta e envie o cadastro de novo.</span>
        ) : null}
      </div>
    </form>
  );
}

export function BusinessForm({ loading, onSubmit }: FormProps) {
  return (
    <form className="mt-8 space-y-4" onSubmit={onSubmit}>
      <h1 className="text-3xl font-semibold">Dados da empresa</h1>
      <p className="text-sm text-slate-500">CPF ou CNPJ é opcional nesta etapa.</p>
      <label className="block">Nome empresarial<input name="legalName" required minLength={2} className={INPUT} /></label>
      <label className="block">Nome fantasia<input name="tradeName" className={INPUT} /></label>
      <label className="block">Documento
        <select name="documentKind" className={INPUT}>
          <option value="">Não informar agora</option>
          <option value="cpf">CPF</option>
          <option value="cnpj">CNPJ</option>
        </select>
      </label>
      <label className="block">Número do documento<input name="documentNumber" inputMode="numeric" className={INPUT} /></label>
      <label className="block">Segmento
        <select name="segment" required className={INPUT}>
          <option value="restaurante">Restaurante</option>
          <option value="bar">Bar</option>
          <option value="casa_noturna">Casa noturna</option>
          <option value="eventos">Espaço de eventos</option>
        </select>
      </label>
      <label className="block">CEP<input name="postalCode" inputMode="numeric" placeholder="01310-100" className={INPUT} /></label>
      <label className="block">Nome do estabelecimento<input name="establishmentName" required minLength={2} className={INPUT} /></label>
      <button type="submit" disabled={loading} className={SUBMIT}>{loading ? 'Salvando…' : 'Salvar empresa'}</button>
    </form>
  );
}
