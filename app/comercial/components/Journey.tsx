'use client';

import { FormEvent, useEffect, useState } from 'react';
import { CatalogItem, commercialFetch, formatCents } from '../lib/api';

const STEPS = ['Módulos', 'Conta', 'E-mail', 'Empresa', 'Revisão', 'Checkout'];

type Quote = { totalCents: number; lines: { itemKey: string; name: string; unitCents: number }[]; activatesModules: boolean };

async function ensureDraft() {
  const existing = sessionStorage.getItem('comercialDraftId');
  const secret = sessionStorage.getItem('comercialDraftSecret');
  if (existing && secret) return;
  const draft = await commercialFetch<{ public_id: string; secret: string }>('/api/commercial/drafts', { method: 'POST' });
  sessionStorage.setItem('comercialDraftId', draft.public_id);
  sessionStorage.setItem('comercialDraftSecret', draft.secret);
}

export function Journey() {
  const [step, setStepState] = useState(0);
  function setStep(next: number) {
    sessionStorage.setItem('comercialStep', String(next));
    setStepState(next);
  }
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<{ status: string; total: number } | null>(null);
  const [demo, setDemo] = useState(false);
  const [mockGateway, setMockGateway] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = Number(sessionStorage.getItem('comercialStep') || '0');
        if (saved >= 0 && saved <= 5) setStepState(saved);
        await ensureDraft();
        const config = await commercialFetch<{ demo: boolean; mockGateway?: boolean; mercadoPago?: boolean }>('/api/commercial/config');
        setDemo(Boolean(config.demo));
        setMockGateway(Boolean(config.mockGateway) && !config.mercadoPago);
        const payload = await commercialFetch<{ items: CatalogItem[] }>(config.demo ? '/api/commercial/demo/catalog' : '/api/commercial/catalog');
        setItems(payload.items);
        const id = sessionStorage.getItem('comercialDraftId');
        if (!id) return;
        const draft = await commercialFetch<{ selection: string[] }>(`/api/commercial/drafts/${id}`);
        if (Array.isArray(draft.selection) && draft.selection.length) {
          setSelected(draft.selection);
          const priced = await commercialFetch<Quote>(`/api/commercial/drafts/${id}/preview`, {
            method: 'POST',
            body: JSON.stringify({ totalCents: 1 }),
          });
          setQuote(priced);
        }
      } catch {
        setError('A contratação comercial não está ligada neste ambiente.');
      }
    })();
  }, []);

  function toggle(key: string) {
    setSelected((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  }

  async function saveModules() {
    setLoading(true);
    setError('');
    try {
      const id = sessionStorage.getItem('comercialDraftId');
      await commercialFetch(`/api/commercial/drafts/${id}/selection`, {
        method: 'PUT',
        body: JSON.stringify({ keys: selected }),
      });
      const priced = await commercialFetch<Quote>(`/api/commercial/drafts/${id}/preview`, {
        method: 'POST',
        body: JSON.stringify({ totalCents: 1 }),
      });
      setQuote(priced);
      setStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível cotar.');
    } finally {
      setLoading(false);
    }
  }

  async function signup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError('');
    try {
      const result = await commercialFetch<{ message: string }>('/api/commercial/signup', {
        method: 'POST',
        body: JSON.stringify({
          fullName: form.get('fullName'),
          email: form.get('email'),
          phone: form.get('phone'),
          password: form.get('password'),
          passwordConfirmation: form.get('passwordConfirmation'),
          acceptTerms: form.get('terms') === 'on',
        }),
      });
      sessionStorage.setItem('comercialEmail', String(form.get('email')));
      setMessage(result.message);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cadastro recusado.');
    } finally {
      setLoading(false);
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError('');
    try {
      const result = await commercialFetch<{ token: string }>('/api/commercial/email/verify', {
        method: 'POST',
        body: JSON.stringify({ token: form.get('token') }),
      });
      sessionStorage.setItem('comercialToken', result.token);
      setMessage('');
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Código recusado.');
    } finally {
      setLoading(false);
    }
  }

  async function loadSimulatedCode() {
    if (!demo) {
      setMessage('O simulador de e-mail não está disponível neste ambiente.');
      return;
    }
    const email = sessionStorage.getItem('comercialEmail');
    const outbox = await commercialFetch<{ messages: { purpose: string; token: string }[] }>(`/api/commercial/dev/outbox?email=${encodeURIComponent(email || '')}`);
    const token = outbox.messages.find((item) => item.purpose === 'verify')?.token;
    setMessage(token ? `Código simulado: ${token}` : 'Nenhum código simulado para este e-mail.');
  }

  async function saveBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError('');
    try {
      await commercialFetch('/api/commercial/business', {
        method: 'PUT',
        body: JSON.stringify({
          legalName: form.get('legalName'),
          tradeName: form.get('tradeName'),
          documentKind: form.get('documentKind') || null,
          documentNumber: form.get('documentNumber') || null,
          segment: form.get('segment'),
          postalCode: form.get('postalCode'),
          establishmentName: form.get('establishmentName'),
        }),
      });
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Empresa recusada.');
    } finally {
      setLoading(false);
    }
  }

  async function paySimulated() {
    setLoading(true);
    setError('');
    try {
      const id = sessionStorage.getItem('comercialDraftId');
      await commercialFetch(`/api/commercial/drafts/${id}/checkout`, {
        method: 'POST',
        body: JSON.stringify({ totalCents: 1 }),
      });
      const confirmed = await commercialFetch<{ applied?: boolean; paymentStatus?: string }>('/api/commercial/billing/mock/confirm', {
        method: 'POST',
        body: JSON.stringify({ outcome: 'approved' }),
      });
      if (!confirmed.applied || confirmed.paymentStatus !== 'approved') {
        throw new Error('pagamento_nao_confirmado');
      }
      setPaid(true);
      setMessage('Pagamento simulado aprovado. A contratação aguarda provisionamento. Nenhum módulo foi liberado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout recusado.');
    } finally {
      setLoading(false);
    }
  }

  async function finishReview() {
    setLoading(true);
    setError('');
    try {
      const id = sessionStorage.getItem('comercialDraftId');
      const result = await commercialFetch<{ status: string; quote: { total_cents: number }; activatesModules: boolean }>(
        `/api/commercial/drafts/${id}/review`,
        { method: 'POST', body: JSON.stringify({ totalCents: 1 }) },
      );
      setReview({ status: result.status, total: result.quote.total_cents });
      if (result.activatesModules) setError('A revisão não deveria ativar módulos.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Revisão recusada.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-16">
      <ol className="flex flex-wrap gap-2" aria-label="Progresso">
        {STEPS.map((label, index) => (
          <li key={label}>
            <button type="button" className={`rounded-full px-3 py-1 text-sm ${index === step ? 'bg-orange-600 text-white' : 'bg-white text-slate-600'}`} onClick={() => index < step && setStep(index)}>
              {index + 1}. {label}
            </button>
          </li>
        ))}
      </ol>
      {error ? <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p> : null}
      {message ? <p className="mt-6 rounded-2xl bg-orange-50 px-4 py-3 text-orange-900">{message}</p> : null}
      {quote ? <p className="mt-4 text-sm font-medium text-slate-700">Mensalidade cotada pelo servidor: {formatCents(quote.totalCents)}.</p> : null}

      {step === 0 ? (
        <div className="mt-8 space-y-3">
          <h1 className="text-3xl font-semibold">Escolha os módulos</h1>
          {items.length === 0 ? <p className="text-slate-600">Nenhum módulo selecionável. A vitrine pública está vazia.</p> : null}
          {items.map((item) => (
            <article key={item.key} className={`rounded-2xl border bg-white p-4 ${item.selectable ? 'border-orange-100' : 'border-slate-200 opacity-80'}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex min-w-0 flex-1 items-center gap-3">
                  <input type="checkbox" disabled={!item.selectable} checked={selected.includes(item.key)} onChange={() => toggle(item.key)} />
                  <span className="font-semibold">{item.name}</span>
                </label>
                <span className="text-sm font-semibold">{item.price ? formatCents(item.price.unitCents) + ' / mês' : 'Sob consulta'}</span>
              </div>
              <p className="mt-2 pl-6 text-sm text-slate-600">{item.summary}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 pl-6">
                <a href={`/comercial/modulos/${item.key}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-orange-700 underline">Ver demonstração e como funciona</a>
                {!item.selectable ? <span className="text-xs text-slate-500">Não disponível para contratação nesta etapa</span> : null}
              </div>
            </article>
          ))}
          <button type="button" disabled={loading || selected.length === 0} onClick={saveModules} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50">
            {loading ? 'Calculando…' : 'Continuar'}
          </button>
        </div>
      ) : null}

      {step === 1 ? (
        <form className="mt-8 space-y-4" onSubmit={signup}>
          <h1 className="text-3xl font-semibold">Crie sua conta</h1>
          <label className="block">Nome completo<input name="fullName" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">E-mail<input name="email" type="email" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">Telefone<input name="phone" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">Senha<input name="password" type="password" required minLength={10} className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">Confirmação<input name="passwordConfirmation" type="password" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="flex gap-2 text-sm"><input name="terms" type="checkbox" required /> Aceito os termos e a política de privacidade.</label>
          <button type="submit" disabled={loading} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">{loading ? 'Enviando…' : 'Criar conta'}</button>
        </form>
      ) : null}

      {step === 2 ? (
        <form className="mt-8 space-y-4" onSubmit={verify}>
          <h1 className="text-3xl font-semibold">Verifique o e-mail</h1>
          <p className="text-slate-600">Nenhum e-mail real é enviado.</p>
          {demo ? <button type="button" onClick={loadSimulatedCode} className="text-orange-700 underline">Mostrar código simulado</button> : null}
          <label className="block">Código<input name="token" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <button type="submit" disabled={loading} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Verificar</button>
        </form>
      ) : null}

      {step === 3 ? (
        <form className="mt-8 space-y-4" onSubmit={saveBusiness}>
          <h1 className="text-3xl font-semibold">Dados da empresa</h1>
          <p className="text-sm text-slate-500">CPF ou CNPJ é opcional. A consulta de CEP é um mock e não valida a identidade na Receita.</p>
          <label className="block">Nome empresarial<input name="legalName" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">Nome fantasia<input name="tradeName" className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">Documento
            <select name="documentKind" className="mt-1 w-full rounded-2xl border px-4 py-3">
              <option value="">Não informar agora</option>
              <option value="cpf">CPF</option>
              <option value="cnpj">CNPJ</option>
            </select>
          </label>
          <label className="block">Número<input name="documentNumber" className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">Segmento
            <select name="segment" required className="mt-1 w-full rounded-2xl border px-4 py-3">
              <option value="restaurante">Restaurante</option>
              <option value="bar">Bar</option>
              <option value="casa_noturna">Casa noturna</option>
              <option value="eventos">Espaço de eventos</option>
            </select>
          </label>
          <label className="block">CEP<input name="postalCode" placeholder="01310-100" className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <label className="block">Nome do estabelecimento<input name="establishmentName" required className="mt-1 w-full rounded-2xl border px-4 py-3" /></label>
          <button type="submit" disabled={loading} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Salvar empresa</button>
        </form>
      ) : null}

      {step === 4 ? (
        <div className="mt-8 space-y-4">
          <h1 className="text-3xl font-semibold">Revisão</h1>
          {quote ? (
            <ul className="rounded-3xl bg-white p-5">
              {quote.lines.map((line) => <li key={line.itemKey} className="flex justify-between py-2"><span>{line.name}</span><span>{formatCents(line.unitCents)}</span></li>)}
              <li className="flex justify-between border-t pt-3 font-semibold"><span>Mensalidade</span><span>{formatCents(quote.totalCents)}</span></li>
            </ul>
          ) : null}
          <p className="text-slate-600">A confirmação gera uma cotação. O pagamento acontece no checkout, separado desta revisão.</p>
          <button type="button" onClick={finishReview} disabled={loading} className="rounded-full bg-slate-950 px-5 py-3 font-semibold text-white">
            {loading ? 'Revisando…' : 'Confirmar cotação'}
          </button>
          {review ? <p role="status">Estado {review.status === 'awaiting_checkout' ? 'Aguardando checkout' : review.status}. Total do servidor: {formatCents(review.total)}. Nenhum módulo foi ativado.</p> : null}
          {review && mockGateway ? (
            <button type="button" onClick={() => setStep(5)} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Ir para o checkout de teste</button>
          ) : null}
        </div>
      ) : null}

      {step === 5 ? (
        <div className="mt-8 space-y-4">
          <h1 className="text-3xl font-semibold">Checkout de teste</h1>
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-amber-950">Pagamento simulado. Não é uma cobrança real e não gera documento fiscal.</p>
          {quote ? <p>Mensalidade a cobrar: {formatCents(quote.totalCents)}.</p> : null}
          <button type="button" onClick={paySimulated} disabled={loading || paid || !mockGateway} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50">
            {paid ? 'Pagamento simulado registrado' : loading ? 'Processando…' : 'Pagar com gateway simulado'}
          </button>
          {paid ? <a href="/comercial/portal" className="inline-block text-orange-700 underline">Abrir o portal financeiro</a> : null}
        </div>
      ) : null}
    </section>
  );
}
