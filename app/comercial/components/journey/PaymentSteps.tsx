import { formatCents } from '../../lib/api';
import { JourneyQuote, PreviewQuote } from '../../lib/pricing';

export type Quote = JourneyQuote;
export type Review = { status: string; total: number };
export type Gateway = 'mercadopago' | 'mock' | 'none';
export type PaymentOutcome = 'idle' | 'pending' | 'approved' | 'refused' | 'cancelled';

const OUTCOME_COPY: Record<Exclude<PaymentOutcome, 'idle'>, string> = {
  pending: 'Pagamento pendente. O acesso operacional só é liberado depois da confirmação no servidor.',
  approved: 'Pagamento aprovado pelo servidor. A contratação segue para provisionamento.',
  refused: 'Pagamento recusado. Nenhum módulo foi liberado.',
  cancelled: 'Pagamento cancelado. Nenhum módulo foi liberado.',
};

type ReviewProps = {
  quote: Quote | null;
  packagePreview?: PreviewQuote | null;
  review: Review | null;
  loading: boolean;
  onConfirm: () => void;
  onGoToPayment: () => void;
};

export function ReviewStep({ quote, packagePreview, review, loading, onConfirm, onGoToPayment }: ReviewProps) {
  return (
    <div className="mt-8 space-y-4">
      <h1 className="text-3xl font-semibold">Revisão</h1>
      {packagePreview ? (
        <div className="rounded-3xl bg-white p-5">
          <p className="text-sm font-semibold text-slate-500">Proposta por estabelecimento</p>
          <ul className="mt-2">
            {packagePreview.lines.map((line) => (
              <li key={line.reference} className="flex justify-between py-2">
                <span>{line.reference}{line.packageKey ? ` · pacote ${line.packageKey}` : ' · avulso'}</span>
                <span>{formatCents(line.monthlyCents)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t pt-3 font-semibold"><span>Mensalidade da proposta</span><span>{formatCents(packagePreview.totalCents)}</span></p>
        </div>
      ) : null}
      {quote ? (
        <ul className="rounded-3xl bg-white p-5">
          {quote.lines.map((line) => <li key={line.itemKey} className="flex justify-between py-2"><span>{line.name}</span><span>{formatCents(line.unitCents)}</span></li>)}
          <li className="flex justify-between border-t pt-3 font-semibold"><span>Mensalidade cotada pelo servidor</span><span>{formatCents(quote.totalCents)}</span></li>
        </ul>
      ) : null}
      {packagePreview && quote && packagePreview.totalCents !== quote.totalCents ? (
        <p className="text-sm text-slate-600">A proposta por casa e a cotação do rascunho ainda podem divergir até a API gravar pacotes por estabelecimento. O valor cobrado será o confirmado pelo servidor na revisão.</p>
      ) : null}
      <p className="text-slate-600">Confirme os valores. Nada é cobrado nesta etapa: o pagamento acontece na próxima.</p>
      {!review ? (
        <button type="button" onClick={onConfirm} disabled={loading} className="rounded-full bg-slate-950 px-5 py-3 font-semibold text-white disabled:opacity-50">
          {loading ? 'Confirmando…' : 'Confirmar cotação'}
        </button>
      ) : (
        <>
          <p role="status" className="rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-950">Cotação confirmada: {formatCents(review.total)} por mês.</p>
          <button type="button" onClick={onGoToPayment} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Ir para o pagamento</button>
        </>
      )}
    </div>
  );
}

type PaymentProps = {
  gateway: Gateway;
  quote: Quote | null;
  packagePreview?: PreviewQuote | null;
  loading: boolean;
  outcome: PaymentOutcome;
  onPayMercadoPago: () => void;
  onOpenMockCheckout: () => void;
  onSimulateOutcome: (outcome: 'approved' | 'pending' | 'refused') => void;
  onConsultPayment: () => void;
};

export function PaymentStep({
  gateway,
  quote,
  packagePreview,
  loading,
  outcome,
  onPayMercadoPago,
  onOpenMockCheckout,
  onSimulateOutcome,
  onConsultPayment,
}: PaymentProps) {
  const paid = outcome === 'approved';
  const monthlyCents = packagePreview?.totalCents ?? quote?.totalCents;
  return (
    <div className="mt-8 space-y-4">
      <h1 className="text-3xl font-semibold">{gateway === 'mock' ? 'Checkout de teste' : 'Pagamento'}</h1>
      {monthlyCents != null ? <p className="text-lg font-semibold">Mensalidade da proposta: {formatCents(monthlyCents)}</p> : null}
      {packagePreview && quote && packagePreview.totalCents !== quote.totalCents ? (
        <p className="text-sm text-slate-600">A cotação do rascunho no servidor pode divergir até a API gravar pacotes por estabelecimento. A cobrança simulada usa o valor confirmado na revisão.</p>
      ) : null}
      {outcome !== 'idle' ? <p role="status" className="rounded-2xl bg-slate-50 px-4 py-3 text-slate-800">{OUTCOME_COPY[outcome]}</p> : null}

      {gateway === 'mercadopago' ? (
        <>
          <ul className="space-y-2 rounded-3xl bg-white p-5 text-slate-700">
            <li>• Assinatura mensal, cobrada pelo Mercado Pago.</li>
            <li>• Você será levado ao ambiente seguro do Mercado Pago para concluir.</li>
            <li>• Depois do pagamento, você volta ao portal comercial para acompanhar a liberação.</li>
            <li>• Os módulos só são liberados depois que o Mercado Pago confirmar o pagamento no servidor.</li>
          </ul>
          <button type="button" onClick={onPayMercadoPago} disabled={loading} className="rounded-full bg-orange-600 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 disabled:opacity-50">
            {loading ? 'Abrindo o Mercado Pago…' : 'Pagar com Mercado Pago'}
          </button>
        </>
      ) : null}

      {gateway === 'mock' ? (
        <>
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-amber-950">Pagamento simulado. Não é uma cobrança real e não gera documento fiscal.</p>
          <button type="button" onClick={onOpenMockCheckout} disabled={loading || paid} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50">
            {loading ? 'Processando…' : 'Abrir checkout simulado'}
          </button>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={loading || paid} onClick={() => onSimulateOutcome('approved')} className="rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold disabled:opacity-50">Simular aprovado</button>
            <button type="button" disabled={loading || paid} onClick={() => onSimulateOutcome('pending')} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50">Simular pendente</button>
            <button type="button" disabled={loading || paid} onClick={() => onSimulateOutcome('refused')} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50">Simular recusado</button>
          </div>
          <button type="button" disabled={loading} onClick={onConsultPayment} className="text-sm font-semibold text-orange-700 underline">
            Consultar confirmação no servidor
          </button>
          {paid ? <a href="/comercial/portal" className="inline-block text-orange-700 underline">Abrir o portal financeiro</a> : null}
        </>
      ) : null}

      {gateway === 'none' ? (
        <p className="rounded-2xl bg-amber-50 px-4 py-3 text-amber-950">
          O pagamento online não está disponível agora. Sua cotação ficou salva no <a href="/comercial/portal" className="font-semibold underline">portal comercial</a>.
        </p>
      ) : null}
    </div>
  );
}
