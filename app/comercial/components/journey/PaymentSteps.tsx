import { formatCents } from '../../lib/api';

export type Quote = { totalCents: number; lines: { itemKey: string; name: string; unitCents: number }[]; activatesModules: boolean };
export type Review = { status: string; total: number };
export type Gateway = 'mercadopago' | 'mock' | 'none';

type ReviewProps = {
  quote: Quote | null;
  review: Review | null;
  loading: boolean;
  onConfirm: () => void;
  onGoToPayment: () => void;
};

export function ReviewStep({ quote, review, loading, onConfirm, onGoToPayment }: ReviewProps) {
  return (
    <div className="mt-8 space-y-4">
      <h1 className="text-3xl font-semibold">Revisão</h1>
      {quote ? (
        <ul className="rounded-3xl bg-white p-5">
          {quote.lines.map((line) => <li key={line.itemKey} className="flex justify-between py-2"><span>{line.name}</span><span>{formatCents(line.unitCents)}</span></li>)}
          <li className="flex justify-between border-t pt-3 font-semibold"><span>Mensalidade</span><span>{formatCents(quote.totalCents)}</span></li>
        </ul>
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
  loading: boolean;
  paid: boolean;
  onPayMercadoPago: () => void;
  onPaySimulated: () => void;
};

export function PaymentStep({ gateway, quote, loading, paid, onPayMercadoPago, onPaySimulated }: PaymentProps) {
  return (
    <div className="mt-8 space-y-4">
      <h1 className="text-3xl font-semibold">{gateway === 'mock' ? 'Checkout de teste' : 'Pagamento'}</h1>
      {quote ? <p className="text-lg font-semibold">Mensalidade: {formatCents(quote.totalCents)}</p> : null}

      {gateway === 'mercadopago' ? (
        <>
          <ul className="space-y-2 rounded-3xl bg-white p-5 text-slate-700">
            <li>• Assinatura mensal, cobrada pelo Mercado Pago.</li>
            <li>• Você será levado ao ambiente seguro do Mercado Pago para concluir.</li>
            <li>• Depois do pagamento, você volta ao portal comercial para acompanhar a liberação.</li>
            <li>• Os módulos só são liberados depois que o Mercado Pago confirmar o pagamento.</li>
          </ul>
          <button type="button" onClick={onPayMercadoPago} disabled={loading} className="rounded-full bg-orange-600 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 disabled:opacity-50">
            {loading ? 'Abrindo o Mercado Pago…' : 'Pagar com Mercado Pago'}
          </button>
        </>
      ) : null}

      {gateway === 'mock' ? (
        <>
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-amber-950">Pagamento simulado. Não é uma cobrança real e não gera documento fiscal.</p>
          <button type="button" onClick={onPaySimulated} disabled={loading || paid} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50">
            {paid ? 'Pagamento simulado registrado' : loading ? 'Processando…' : 'Pagar com gateway simulado'}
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
