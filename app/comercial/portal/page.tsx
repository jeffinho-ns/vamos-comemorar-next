'use client';

import { FormEvent, useEffect, useState } from 'react';
import { commercialFetch, formatCents } from '../lib/api';
import { commercialErrorMessage } from '../lib/errors';
import OnboardingPanel from '../components/OnboardingPanel';

type Snapshot = {
  account: { full_name: string; email: string; phone: string };
  business: { legal_name: string; establishment_name: string; segment: string; city: string | null } | null;
  draft: { status: string; selection: string[] } | null;
  checkout: { public_id: string; status: string; provider: string } | null;
  quote: { total_cents: number; purpose: string; version: number } | null;
  billing: {
    invoices: { cycle?: number; status?: string; amount_cents?: number }[];
    payments?: { status?: string; amount_cents?: number }[];
    note: string;
    subscription?: { status: string; amount_cents: number; current_period_end: string | null } | null;
    items?: { item_key: string; unit_cents: number; status: string }[];
    simulated?: boolean;
  };
  onboarding: {
    available: boolean;
    note: string;
    establishment?: { slug: string; name: string } | null;
    flows?: {
      flowKey: string;
      title: string;
      steps: { stepKey: string; title: string; status: string; payload: Record<string, unknown> }[];
    }[];
  };
  operationalAccess: boolean;
};

const STATUS_LABEL: Record<string, string> = {
  draft: 'Rascunho',
  email_pending: 'E-mail pendente',
  business_pending: 'Empresa pendente',
  business_completed: 'Empresa informada',
  awaiting_checkout: 'Aguardando checkout',
  awaiting_provisioning: 'Aguardando provisionamento',
};

export default function PortalPage() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    commercialFetch<Snapshot>('/api/commercial/me')
      .then(setData)
      .catch(() => setError('Entre com a conta comercial para ver o portal.'));
  }, []);

  async function reload() {
    const next = await commercialFetch<Snapshot>('/api/commercial/me');
    setData(next);
  }

  async function confirmPayment() {
    if (!data?.checkout?.public_id) return;
    setNotice('');
    try {
      const result = await commercialFetch<{ confirmed?: boolean }>(
        `/api/commercial/checkouts/${data.checkout.public_id}/return`,
        { method: 'POST', body: JSON.stringify({}) },
      );
      await reload();
      setNotice(result.confirmed
        ? 'Pagamento confirmado pelo Mercado Pago. A liberação do painel aparece nesta tela assim que terminar.'
        : 'O Mercado Pago ainda não confirmou uma cobrança aprovada. Se você acabou de pagar, aguarde alguns minutos e confira de novo.');
    } catch (err) {
      setNotice(commercialErrorMessage(err, 'Não foi possível consultar o pagamento.'));
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const result = await commercialFetch<{ token?: string }>('/api/commercial/me/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword: form.get('current'), nextPassword: form.get('next') }),
      });
      if (result.token) sessionStorage.setItem('comercialToken', result.token);
      setNotice('Senha alterada. A sessão anterior foi encerrada.');
    } catch (err) {
      setNotice(commercialErrorMessage(err, 'Não foi possível alterar a senha.'));
    }
  }

  if (error) return <p className="mx-auto max-w-3xl px-5 py-16" role="alert">{error}</p>;
  if (!data) return <div className="mx-auto max-w-3xl px-5 py-16"><div className="h-40 animate-pulse rounded-3xl bg-orange-100" /></div>;

  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-5 py-12 md:grid-cols-2">
      <section className="rounded-3xl bg-white p-6 md:col-span-2">
        <h1 className="text-3xl font-semibold">Olá, {data.account.full_name}</h1>
        <p className="mt-2 text-slate-600">Estado da contratação: {data.operationalAccess ? 'Casa provisionada' : (STATUS_LABEL[data.draft?.status || ''] || data.draft?.status || 'sem rascunho')}.</p>
        <p className="text-sm text-slate-500">Acesso ao painel operacional: {data.operationalAccess ? 'sim' : 'não'}.</p>
        {data.checkout && data.draft?.status === 'awaiting_checkout' ? (
          <button type="button" onClick={confirmPayment} className="mt-4 rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white">
            Conferir pagamento
          </button>
        ) : null}
        {notice ? <p className="mt-3 text-sm" role="status">{notice}</p> : null}
      </section>
      <section className="rounded-3xl bg-white p-6">
        <h2 className="text-xl font-semibold">Minha conta</h2>
        <p className="mt-2">{data.account.email}</p>
        <p>{data.account.phone}</p>
        <form className="mt-4 space-y-2" onSubmit={changePassword}>
          <label className="block text-sm">Senha atual<input name="current" type="password" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
          <label className="block text-sm">Nova senha<input name="next" type="password" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
          <button type="submit" className="rounded-full bg-slate-900 px-4 py-2 text-sm text-white">Alterar senha</button>
        </form>
        {notice ? <p className="mt-2 text-sm">{notice}</p> : null}
      </section>
      <section className="rounded-3xl bg-white p-6">
        <h2 className="text-xl font-semibold">Minha empresa</h2>
        {data.business ? (
          <p className="mt-2">{data.business.legal_name} · {data.business.establishment_name} · {data.business.segment}{data.business.city ? ` · ${data.business.city}` : ''}</p>
        ) : <p className="mt-2 text-slate-500">Cadastro empresarial ainda não enviado.</p>}
      </section>
      <section className="rounded-3xl bg-white p-6">
        <h2 className="text-xl font-semibold">Meus módulos</h2>
        <p className="mt-2 text-slate-600">{(data.draft?.selection || []).join(', ') || 'Nenhum módulo selecionado.'}</p>
        <p className="mt-2 text-sm text-slate-500">{data.operationalAccess ? 'Os módulos contratados abrem no admin do Agilizaiapp.' : 'Seleção comercial. Nenhum módulo pago foi ativado.'}</p>
      </section>
      <section className="rounded-3xl bg-white p-6">
        <h2 className="text-xl font-semibold">Minha assinatura</h2>
        {data.billing.subscription ? (
          <div className="mt-2 space-y-1">
            <p>Status: {data.billing.subscription.status}. Mensalidade: {formatCents(data.billing.subscription.amount_cents)}.</p>
            <p>Próximo vencimento: {data.billing.subscription.current_period_end ? new Date(data.billing.subscription.current_period_end).toLocaleDateString('pt-BR') : 'definido após a confirmação'}.</p>
            <ul>{(data.billing.items || []).map((item) => <li key={item.item_key}>{item.item_key}: {formatCents(item.unit_cents)} · {item.status}</li>)}</ul>
          </div>
        ) : data.quote ? <p className="mt-2">Cotação v{data.quote.version}: {formatCents(data.quote.total_cents)}. Finalidade: {data.quote.purpose}.</p> : <p className="mt-2">Sem cotação.</p>}
        <p className="mt-2 text-sm text-slate-500">{data.operationalAccess ? 'O painel operacional desta casa já pode ser aberto.' : 'Nenhum módulo operacional foi liberado.'}</p>
      </section>
      <section className="rounded-3xl bg-white p-6">
        <h2 className="text-xl font-semibold">Financeiro</h2>
        {data.billing.simulated ? <p className="mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-950">Registros simulados. Não são comprovantes nem documentos fiscais.</p> : null}
        <p className="mt-2 text-slate-600">{data.billing.note}</p>
        <ul className="mt-2 text-sm text-slate-600">
          {data.billing.invoices.map((invoice) => (
            <li key={`${invoice.cycle}-${invoice.status}`}>Fatura comercial {invoice.cycle}: {invoice.status} · {formatCents(invoice.amount_cents || 0)}</li>
          ))}
        </ul>
        <p className="text-sm text-slate-500">Pagamentos: {(data.billing.payments || []).map((payment) => payment.status).join(', ') || 'nenhum'}.</p>
      </section>
      <section className="rounded-3xl bg-white p-6">
        <h2 className="text-xl font-semibold">Onboarding</h2>
        <p className="mt-2 text-slate-600">{data.onboarding.note}</p>
        {data.onboarding.available && data.onboarding.flows ? (
          <OnboardingPanel flows={data.onboarding.flows} slug={data.onboarding.establishment?.slug} onDone={async (message) => { setNotice(message); await reload(); }} />
        ) : <p className="mt-2 text-sm text-slate-500">O pedido de ajuda fica nesta tela. Nenhuma mensagem é enviada.</p>}
      </section>
    </div>
  );
}
