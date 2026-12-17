import { CatalogItem, formatCents } from '../../lib/api';

type Props = {
  items: CatalogItem[];
  selected: string[];
  ready: boolean;
  loading: boolean;
  onToggle: (key: string) => void;
  onContinue: () => void;
};

export function ModulesStep({ items, selected, ready, loading, onToggle, onContinue }: Props) {
  const total = items
    .filter((item) => selected.includes(item.key) && item.price)
    .reduce((sum, item) => sum + (item.price?.unitCents || 0), 0);

  return (
    <div className="mt-8 space-y-3">
      <h1 className="text-3xl font-semibold">Escolha os módulos</h1>
      <p className="text-slate-600">Marque o que sua casa vai usar. O valor é mensal e você confere tudo antes de pagar.</p>
      {!ready ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1].map((key) => <div key={key} className="h-28 animate-pulse rounded-2xl bg-orange-100/70" />)}
        </div>
      ) : null}
      {ready && items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-orange-200 bg-white p-6 text-slate-600">
          Nenhum módulo está disponível para contratação online agora. Fale com nossa equipe.
        </p>
      ) : null}
      {items.map((item) => {
        const checked = selected.includes(item.key);
        return (
          <article key={item.key} className={`rounded-2xl border bg-white p-4 transition ${checked ? 'border-orange-500 ring-2 ring-orange-100' : item.selectable ? 'border-orange-100' : 'border-slate-200 opacity-80'}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-orange-600" disabled={!item.selectable} checked={checked} onChange={() => onToggle(item.key)} />
                <span className="text-lg font-semibold">{item.name}</span>
              </label>
              <span className="font-semibold">{item.price ? `${formatCents(item.price.unitCents)} / mês` : 'Sob consulta'}</span>
            </div>
            <p className="mt-2 pl-8 text-sm text-slate-600">{item.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 pl-8">
              <a href={`/comercial/modulos/${item.key}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-orange-700 underline">Ver telas e como funciona</a>
              {!item.selectable ? <span className="text-xs text-slate-500">Disponível sob consulta com nossa equipe</span> : null}
            </div>
          </article>
        );
      })}
      {selected.length > 0 ? (
        <p className="rounded-2xl bg-white px-4 py-3 font-semibold" role="status">Total selecionado: {formatCents(total)} / mês</p>
      ) : null}
      <button type="button" disabled={loading || !ready || selected.length === 0} onClick={onContinue} className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50">
        {loading ? 'Calculando…' : 'Continuar'}
      </button>
    </div>
  );
}
