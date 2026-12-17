'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { commercialFetch } from '../lib/api';
import { commercialErrorMessage } from '../lib/errors';

const INPUT = 'mt-1 w-full rounded-2xl border px-4 py-3';

export default function EntrarPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [codeRequested, setCodeRequested] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    try {
      const result = await commercialFetch<{ token: string }>('/api/commercial/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      sessionStorage.setItem('comercialToken', result.token);
      router.push('/comercial/portal');
    } catch (err) {
      setError(commercialErrorMessage(err, 'Não foi possível entrar.'));
    }
  }

  async function forgot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setRecoveryError('');
    try {
      await commercialFetch('/api/commercial/password/forgot', {
        method: 'POST',
        body: JSON.stringify({ email: form.get('email') }),
      });
      setCodeRequested(true);
      setInfo('Se a conta existir, enviamos um código para o e-mail. Ele vale por 30 minutos.');
    } catch (err) {
      setRecoveryError(commercialErrorMessage(err, 'Não foi possível pedir a recuperação.'));
    }
  }

  async function reset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setRecoveryError('');
    try {
      await commercialFetch('/api/commercial/password/reset', {
        method: 'POST',
        body: JSON.stringify({ token: String(form.get('token') || '').trim(), password: form.get('password') }),
      });
      setCodeRequested(false);
      setInfo('Senha alterada. Entre com a nova senha.');
    } catch (err) {
      setRecoveryError(commercialErrorMessage(err, 'Não foi possível alterar a senha.'));
    }
  }

  return (
    <section className="mx-auto grid max-w-5xl gap-8 px-5 py-16 md:grid-cols-2">
      <form className="space-y-4 rounded-3xl bg-white p-6" onSubmit={login}>
        <h1 className="text-3xl font-semibold">Entrar no portal comercial</h1>
        <p className="text-sm text-slate-500">Acompanhe sua assinatura, pagamentos e a liberação dos módulos.</p>
        {error ? <p className="text-red-700" role="alert">{error}</p> : null}
        <label className="block">E-mail<input name="email" type="email" required autoComplete="email" className={INPUT} /></label>
        <label className="block">Senha<input name="password" type="password" required autoComplete="current-password" className={INPUT} /></label>
        <button type="submit" className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Entrar</button>
      </form>
      <div className="space-y-4 rounded-3xl border border-dashed border-orange-200 bg-white p-6">
        <h2 className="text-2xl font-semibold">Esqueci a senha</h2>
        {info ? <p className="rounded-2xl bg-orange-50 px-4 py-3 text-orange-900" role="status">{info}</p> : null}
        {recoveryError ? <p className="text-red-700" role="alert">{recoveryError}</p> : null}
        {!codeRequested ? (
          <form className="space-y-4" onSubmit={forgot}>
            <p className="text-sm text-slate-500">Informe o e-mail da conta para receber um código de recuperação.</p>
            <label className="block">E-mail<input name="email" type="email" required autoComplete="email" className={INPUT} /></label>
            <button type="submit" className="rounded-full border border-slate-300 px-5 py-3 font-semibold">Enviar código</button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={reset}>
            <label className="block">Código recebido por e-mail<input name="token" required autoComplete="one-time-code" className={INPUT} /></label>
            <label className="block">Nova senha<input name="password" type="password" required minLength={10} autoComplete="new-password" className={INPUT} /></label>
            <p className="-mt-2 text-xs text-slate-500">Pelo menos 10 caracteres, com letras e números.</p>
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" className="rounded-full bg-slate-950 px-5 py-3 font-semibold text-white">Definir nova senha</button>
              <button type="button" onClick={() => { setCodeRequested(false); setInfo(''); }} className="text-sm text-orange-700 underline">Pedir outro código</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
