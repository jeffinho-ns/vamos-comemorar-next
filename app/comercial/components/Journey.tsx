'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { CatalogItem, CommercialError, commercialFetch } from '../lib/api';
import { draftPath, loadOrCreateDraft } from '../lib/draft';
import { commercialErrorMessage } from '../lib/errors';
import { House, JourneyQuote, PreviewQuote, asPreviewQuote, flattenModuleKeys, normalizeDraftQuote, persistHouses, previewHouses, pricingPreviewEnabled, readPersistedHouses, saveDraftSelection } from '../lib/pricing';
import { ModulesStep } from './journey/ModulesStep';
import { PricingBuilder } from './journey/PricingBuilder';
import { AccountForm, BusinessForm, VerifyForm } from './journey/AccountSteps';
import { Gateway, PaymentOutcome, PaymentStep, Review, ReviewStep } from './journey/PaymentSteps';

const LEGACY_STEPS = ['Módulos', 'Conta', 'E-mail', 'Empresa', 'Revisão', 'Pagamento'];
const PRICING_STEPS = ['Seleção', 'Conta', 'E-mail', 'Empresa', 'Revisão', 'Pagamento'];
const MERCADO_PAGO_HOST = /(^|\.)mercadopago\.com(\.[a-z]{2})?$/;

type Config = { demo: boolean; mockGateway?: boolean; mercadoPago?: boolean };
type SignupPayload = Record<string, unknown>;
type MeSnapshot = {
  checkout: { public_id: string; status: string; provider: string } | null;
  billing: { subscription?: { status: string } | null; payments?: { status?: string }[] };
  operationalAccess: boolean;
  draft: { status: string } | null;
};

function coded(code: string): CommercialError {
  const error = new Error(code) as CommercialError;
  error.code = code;
  return error;
}

function mercadoPagoUrl(raw: string | null | undefined): string | null {
  try {
    const url = new URL(String(raw || ''));
    return url.protocol === 'https:' && MERCADO_PAGO_HOST.test(url.hostname) ? url.toString() : null;
  } catch {
    return null;
  }
}

function outcomeFromSnapshot(snapshot: MeSnapshot): PaymentOutcome {
  const payment = snapshot.billing.payments?.[snapshot.billing.payments.length - 1]?.status;
  if (payment === 'approved' || snapshot.billing.subscription?.status === 'active') return 'approved';
  if (payment === 'refused' || payment === 'rejected') return 'refused';
  if (payment === 'cancelled' || payment === 'canceled' || snapshot.checkout?.status === 'canceled' || snapshot.checkout?.status === 'cancelled') return 'cancelled';
  if (payment === 'pending' || snapshot.checkout?.status === 'open' || snapshot.checkout?.status === 'returned') return 'pending';
  if (snapshot.draft?.status === 'awaiting_provisioning') return 'approved';
  return 'pending';
}

export function Journey({ pricingEnabled }: { pricingEnabled?: boolean }) {
  const pricing = pricingEnabled ?? pricingPreviewEnabled();
  const steps = pricing ? PRICING_STEPS : LEGACY_STEPS;
  const [step, setStepState] = useState(0);
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [quote, setQuote] = useState<JourneyQuote | null>(null);
  const [packagePreview, setPackagePreview] = useState<PreviewQuote | null>(null);
  const [review, setReview] = useState<Review | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(false);
  const [gateway, setGateway] = useState<Gateway>('none');
  const [paymentOutcome, setPaymentOutcome] = useState<PaymentOutcome>('idle');
  const [email, setEmail] = useState('');
  const signupPayload = useRef<SignupPayload | null>(null);

  function setStep(next: number) {
    sessionStorage.setItem('comercialStep', String(next));
    setStepState(next);
    setError('');
  }

  async function confirmFromBackend() {
    const snapshot = await commercialFetch<MeSnapshot>('/api/commercial/me');
    if (snapshot.checkout?.public_id) {
      await commercialFetch(`/api/commercial/checkouts/${snapshot.checkout.public_id}/return`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
    }
    const fresh = await commercialFetch<MeSnapshot>('/api/commercial/me');
    const outcome = outcomeFromSnapshot(fresh);
    setPaymentOutcome(outcome);
    return { snapshot: fresh, outcome };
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
        const houses = draft.houses?.length ? draft.houses : readPersistedHouses();
        if (pricing && houses?.length) {
          persistHouses(houses);
          const packaged = await previewHouses(houses).catch(() => null);
          if (!cancelled && packaged) setPackagePreview(packaged);
        }
        if (!draft.selection.length && !(pricing && houses?.length)) return;
        if (draft.selection.length) setSelected(draft.selection);
        const priced = await commercialFetch<unknown>(draftPath('/preview'), { method: 'POST', body: JSON.stringify({}) }).catch(() => null);
        const quote = normalizeDraftQuote(priced);
        const versioned = asPreviewQuote(priced);
        if (!cancelled) {
          if (quote) setQuote(quote);
          if (versioned) setPackagePreview(versioned);
        }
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
    setQuote(normalizeDraftQuote(await commercialFetch<unknown>(draftPath('/preview'), { method: 'POST', body: JSON.stringify({}) })));
    setReview(null);
    setStep(1);
  });

  const confirmHouses = (input: { houses: House[]; keys: string[]; preview: PreviewQuote }) => run('Não foi possível salvar a proposta. Tente novamente.', async () => {
    const draftId = sessionStorage.getItem('comercialDraftId');
    if (!draftId) throw coded('rascunho_nao_encontrado');
    persistHouses(input.houses);
    const keys = input.keys.length ? input.keys : flattenModuleKeys(input.houses, []);
    await saveDraftSelection(draftId, input.houses, keys);
    setSelected(keys);
    setPackagePreview(input.preview);
    const priced = await commercialFetch<unknown>(draftPath('/preview'), { method: 'POST', body: JSON.stringify({}) }).catch(() => null);
    setQuote(normalizeDraftQuote(priced));
    const versioned = asPreviewQuote(priced);
    if (versioned) setPackagePreview(versioned);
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

  const openMockCheckout = () => run('Checkout recusado.', async () => {
    await commercialFetch(draftPath('/checkout'), { method: 'POST', body: JSON.stringify({}) });
    const confirmed = await confirmFromBackend();
    setMessage(confirmed.outcome === 'approved'
      ? 'O servidor confirmou o pagamento. A liberação dos módulos continua dependendo do provisionamento.'
      : 'Checkout de teste aberto. O acesso só é liberado depois da confirmação no servidor.');
  });

  const simulateOutcome = (outcome: 'approved' | 'pending' | 'refused') => run('Não foi possível registrar o resultado simulado.', async () => {
    const applied = await commercialFetch<{ applied?: boolean; paymentStatus?: string }>('/api/commercial/billing/mock/confirm', {
      method: 'POST',
      body: JSON.stringify({ outcome }),
    });
    if (!applied.applied) throw coded('pagamento_nao_aplicado');
    const confirmed = await confirmFromBackend();
    if (outcome === 'approved' && confirmed.outcome !== 'approved') throw coded('pagamento_nao_confirmado');
    setMessage(
      confirmed.outcome === 'approved'
        ? 'Pagamento simulado aprovado e confirmado pelo servidor. A contratação aguarda provisionamento.'
        : confirmed.outcome === 'refused'
          ? 'Pagamento simulado recusado. Nenhum módulo foi liberado.'
          : 'Pagamento simulado pendente. Nenhum módulo foi liberado.',
    );
  });

  const consultPayment = () => run('Não foi possível consultar o pagamento.', async () => {
    const confirmed = await confirmFromBackend();
    setMessage(confirmed.outcome === 'approved'
      ? 'Pagamento confirmado pelo servidor. A liberação do painel aparece no portal quando o provisionamento terminar.'
      : 'O servidor ainda não confirmou um pagamento aprovado. Voltar do checkout não libera acesso.');
  });

  return (
    <section className={`mx-auto px-5 py-16 ${pricing && step === 0 ? 'max-w-[1140px]' : 'max-w-3xl'}`}>
      <ol className="flex flex-wrap gap-2" aria-label="Progresso">
        {steps.map((label, index) => (
          <li key={label}>
            <button type="button" aria-current={index === step ? 'step' : undefined} className={`rounded-full px-3 py-1 text-sm ${index === step ? 'bg-orange-600 text-white' : index < step ? 'bg-white text-slate-700' : 'bg-white text-slate-400'}`} onClick={() => index < step && setStep(index)}>
              {index + 1}. {label}
            </button>
          </li>
        ))}
      </ol>
      {error ? <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p> : null}
      {message ? <p className="mt-6 rounded-2xl bg-orange-50 px-4 py-3 text-orange-900" role="status">{message}</p> : null}

      {step === 0 && pricing ? <PricingBuilder embedded busy={loading} onConfirm={confirmHouses} /> : null}
      {step === 0 && !pricing ? <ModulesStep items={items} selected={selected} ready={ready} loading={loading} onToggle={toggle} onContinue={saveModules} /> : null}
      {step === 1 ? <AccountForm loading={loading} onSubmit={signup} /> : null}
      {step === 2 ? <VerifyForm loading={loading} onSubmit={verify} email={email} demo={demo} canResend={Boolean(signupPayload.current)} onResend={resendCode} onShowSimulated={loadSimulatedCode} /> : null}
      {step === 3 ? <BusinessForm loading={loading} onSubmit={saveBusiness} /> : null}
      {step === 4 ? <ReviewStep quote={quote} packagePreview={packagePreview} review={review} loading={loading} onConfirm={finishReview} onGoToPayment={() => setStep(5)} /> : null}
      {step === 5 ? (
        <PaymentStep
          gateway={gateway}
          quote={quote}
          packagePreview={packagePreview}
          loading={loading}
          outcome={paymentOutcome}
          onPayMercadoPago={payMercadoPago}
          onOpenMockCheckout={openMockCheckout}
          onSimulateOutcome={simulateOutcome}
          onConsultPayment={consultPayment}
        />
      ) : null}
    </section>
  );
}
