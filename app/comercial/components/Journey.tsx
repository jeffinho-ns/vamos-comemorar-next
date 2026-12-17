'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { CatalogItem, CommercialError, clearCommercialDraft, commercialFetch } from '../lib/api';
import { commercialErrorMessage } from '../lib/errors';
import { ModulesStep } from './journey/ModulesStep';
import { AccountForm, BusinessForm, VerifyForm } from './journey/AccountSteps';
import { Gateway, PaymentStep, Quote, Review, ReviewStep } from './journey/PaymentSteps';

const STEPS = ['Módulos', 'Conta', 'E-mail', 'Empresa', 'Revisão', 'Pagamento'];
const MERCADO_PAGO_HOST = /(^|\.)mercadopago\.com(\.[a-z]{2})?$/;

type Config = { demo: boolean; mockGateway?: boolean; mercadoPago?: boolean };
type SignupPayload = Record<string, unknown>;

function coded(code: string): CommercialError {
  const error = new Error(code) as CommercialError;
  error.code = code;
  return error;
}

/** Só redireciona para um endereço https do Mercado Pago. */
function mercadoPagoUrl(raw: string | null | undefined): string | null {
  try {
    const url = new URL(String(raw || ''));
    return url.protocol === 'https:' && MERCADO_PAGO_HOST.test(url.hostname) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Reaproveita o rascunho da aba; se ele sumiu ou expirou, começa um novo. */
async function loadOrCreateDraft(): Promise<{ selection: string[]; fresh: boolean }> {
  const id = sessionStorage.getItem('comercialDraftId');
  const secret = sessionStorage.getItem('comercialDraftSecret');
  if (id && secret) {
    try {
      const draft = await commercialFetch<{ selection: string[] }>(`/api/commercial/drafts/${id}`);
      return { selection: Array.isArray(draft.selection) ? draft.selection : [], fresh: false };
    } catch (error) {
      const status = (error as CommercialError).status;
      if (status !== 404 && status !== 410) throw error;
      clearCommercialDraft();
    }
  }
  const draft = await commercialFetch<{ public_id: string; secret: string }>('/api/commercial/drafts', { method: 'POST' });
  sessionStorage.setItem('comercialDraftId', draft.public_id);
  sessionStorage.setItem('comercialDraftSecret', draft.secret);
  return { selection: [], fresh: true };
}

function draftPath(suffix: string): string {
  return `/api/commercial/drafts/${sessionStorage.getItem('comercialDraftId')}${suffix}`;
}

export function Journey() {
  const [step, setStepState] = useState(0);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(false);
  const [gateway, setGateway] = useState<Gateway>('none');
  const [paid, setPaid] = useState(false);
  const [email, setEmail] = useState('');
  const signupPayload = useRef<SignupPayload | null>(null);

  function setStep(next: number) {
    sessionStorage.setItem('comercialStep', String(next));
    setStepState(next);
    setError('');
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const config = await commercialFetch<Config>('/api/commercial/config');
        const payload = await commercialFetch<{ items: CatalogItem[] }>(config.demo ? '/api/commercial/demo/catalog' : '/api/commercial/catalog');
        if (cancelled) return;
        setDemo(Boolean(config.demo));
        setGateway(config.mercadoPago ? 'mercadopago' : config.mockGateway ? 'mock' : 'none');
        setItems(payload.items || []);
        setEmail(sessionStorage.getItem('comercialEmail') || '');
      } catch (err) {
        if (!cancelled) setError(commercialErrorMessage(err, 'Não foi possível carregar os módulos agora. Recarregue a página em instantes.'));
        return;
      } finally {
        if (!cancelled) setReady(true);
      }
      try {
        const draft = await loadOrCreateDraft();
        if (cancelled) return;
        const saved = Number(sessionStorage.getItem('comercialStep') || '0');
        setStepState(!draft.fresh && saved >= 0 && saved <= 5 ? saved : 0);
        if (!draft.selection.length) return;
        setSelected(draft.selection);
        const priced = await commercialFetch<Quote>(draftPath('/preview'), { method: 'POST', body: JSON.stringify({}) });
        if (!cancelled) setQuote(priced);
      } catch (err) {
        if (!cancelled) setError(commercialErrorMessage(err, 'Não foi possível iniciar a contratação agora. Recarregue a página em instantes.'));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function run(fallback: string, action: () => Promise<void>) {
    setLoading(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(commercialErrorMessage(err, fallback));
    } finally {
      setLoading(false);
    }
  }

  function toggle(key: string) {
    setSelected((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  }

  const saveModules = () => run('Não foi possível calcular o valor. Tente novamente.', async () => {
    await commercialFetch(draftPath('/selection'), { method: 'PUT', body: JSON.stringify({ keys: selected }) });
    setQuote(await commercialFetch<Quote>(draftPath('/preview'), { method: 'POST', body: JSON.stringify({}) }));
    setReview(null);
    setStep(1);
  });

  const sendSignup = (payload: SignupPayload) => commercialFetch<{ message: string }>('/api/commercial/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  function signup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload: SignupPayload = {
      fullName: form.get('fullName'),
      email: form.get('email'),
      phone: form.get('phone'),
      password: form.get('password'),
      passwordConfirmation: form.get('passwordConfirmation'),
      acceptTerms: form.get('terms') === 'on',
    };
    return run('Não foi possível criar a conta. Confira os dados.', async () => {
      await sendSignup(payload);
      signupPayload.current = payload;
      const address = String(form.get('email') || '');
      sessionStorage.setItem('comercialEmail', address);
      setEmail(address);
      setMessage('');
      setStep(2);
    });
  }

  const resendCode = () => run('Não foi possível reenviar o código.', async () => {
    if (!signupPayload.current) return;
    await sendSignup(signupPayload.current);
    setMessage('Enviamos um novo código. O anterior continua valendo até expirar.');
  });

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = String(new FormData(event.currentTarget).get('token') || '').trim();
    return run('Código recusado.', async () => {
      const result = await commercialFetch<{ token: string }>('/api/commercial/email/verify', { method: 'POST', body: JSON.stringify({ token }) });
      sessionStorage.setItem('comercialToken', result.token);
      setMessage('');
      setStep(3);
    });
  }

  const loadSimulatedCode = () => run('Simulador indisponível.', async () => {
    const outbox = await commercialFetch<{ messages: { purpose: string; token: string }[] }>(`/api/commercial/dev/outbox?email=${encodeURIComponent(email)}`);
    const token = outbox.messages.find((item) => item.purpose === 'verify')?.token;
    setMessage(token ? `Código simulado: ${token}` : 'Nenhum código simulado para este e-mail.');
  });

  function saveBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    return run('Não foi possível salvar a empresa. Confira os dados.', async () => {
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
    });
  }

  const finishReview = () => run('Não foi possível confirmar a cotação.', async () => {
    const result = await commercialFetch<{ status: string; quote: { total_cents: number } }>(draftPath('/review'), { method: 'POST', body: JSON.stringify({}) });
    setReview({ status: result.status, total: result.quote.total_cents });
  });

  const payMercadoPago = () => run('Não foi possível abrir o pagamento. Tente novamente.', async () => {
    const opened = await commercialFetch<{ initPoint?: string | null }>(draftPath('/checkout'), { method: 'POST', body: JSON.stringify({}) });
    const url = mercadoPagoUrl(opened.initPoint);
    if (!url) throw coded('pagamento_sem_link');
    window.location.assign(url);
  });

  const paySimulated = () => run('Checkout recusado.', async () => {
    await commercialFetch(draftPath('/checkout'), { method: 'POST', body: JSON.stringify({}) });
    const confirmed = await commercialFetch<{ applied?: boolean; paymentStatus?: string }>('/api/commercial/billing/mock/confirm', {
      method: 'POST',
      body: JSON.stringify({ outcome: 'approved' }),
    });
    if (!confirmed.applied || confirmed.paymentStatus !== 'approved') throw coded('pagamento_nao_confirmado');
    setPaid(true);
    setMessage('Pagamento simulado aprovado. A contratação aguarda provisionamento.');
  });

  return (
    <section className="mx-auto max-w-3xl px-5 py-16">
      <ol className="flex flex-wrap gap-2" aria-label="Progresso">
        {STEPS.map((label, index) => (
          <li key={label}>
            <button type="button" aria-current={index === step ? 'step' : undefined} className={`rounded-full px-3 py-1 text-sm ${index === step ? 'bg-orange-600 text-white' : index < step ? 'bg-white text-slate-700' : 'bg-white text-slate-400'}`} onClick={() => index < step && setStep(index)}>
              {index + 1}. {label}
            </button>
          </li>
        ))}
      </ol>
      {error ? <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p> : null}
      {message ? <p className="mt-6 rounded-2xl bg-orange-50 px-4 py-3 text-orange-900" role="status">{message}</p> : null}

      {step === 0 ? <ModulesStep items={items} selected={selected} ready={ready} loading={loading} onToggle={toggle} onContinue={saveModules} /> : null}
      {step === 1 ? <AccountForm loading={loading} onSubmit={signup} /> : null}
      {step === 2 ? <VerifyForm loading={loading} onSubmit={verify} email={email} demo={demo} canResend={Boolean(signupPayload.current)} onResend={resendCode} onShowSimulated={loadSimulatedCode} /> : null}
      {step === 3 ? <BusinessForm loading={loading} onSubmit={saveBusiness} /> : null}
      {step === 4 ? <ReviewStep quote={quote} review={review} loading={loading} onConfirm={finishReview} onGoToPayment={() => setStep(5)} /> : null}
      {step === 5 ? <PaymentStep gateway={gateway} quote={quote} loading={loading} paid={paid} onPayMercadoPago={payMercadoPago} onPaySimulated={paySimulated} /> : null}
    </section>
  );
}
