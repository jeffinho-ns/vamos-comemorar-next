'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { commercialFetch } from '../lib/api';

export default function EntrarPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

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
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
    }
  }

  async function forgot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await commercialFetch<{ message: string }>('/api/commercial/password/forgot', {
      method: 'POST',
      body: JSON.stringify({ email: form.get('email') }),
    });
    setInfo(result.message);
  }

  return (
    <section className="mx-auto grid max-w-5xl gap-8 px-5 py-16 md:grid-cols-2">
      <form className="space-y-4 rounded-3xl bg-white p-6" onSubmit={login}>
        <h1 className="text-3xl font-semibold">Entrar no portal comercial</h1>
        <p className="text-sm text-slate-500">Esta conta não abre o painel operacional.</p>
        {error ? <p className="text-red-700" role="alert">{error}</p> : null}
        <label className="block">E-mail<input name="email" type="email" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
        <label className="block">Senha<input name="password" type="password" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
        <button type="submit" className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Entrar</button>
      </form>
      <form className="space-y-4 rounded-3xl border border-dashed border-orange-200 bg-white p-6" onSubmit={forgot}>
        <h2 className="text-2xl font-semibold">Esqueci a senha</h2>
        <p className="text-sm text-slate-500">A instrução fica no simulador local. Nenhum e-mail real sai daqui.</p>
        {info ? <p>{info}</p> : null}
        <label className="block">E-mail<input name="email" type="email" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
        <button type="submit" className="rounded-full border border-slate-300 px-5 py-3">Pedir recuperação</button>
      </form>
    </section>
  );
}
