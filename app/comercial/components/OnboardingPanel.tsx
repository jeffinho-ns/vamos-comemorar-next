'use client';

import { FormEvent, useState } from 'react';
import { setAuthSessionCookies } from '@/app/utils/authSession';
import { commercialFetch } from '../lib/api';

type Step = { stepKey: string; title: string; status: string; payload: Record<string, unknown> };
type Flow = { flowKey: string; title: string; steps: Step[] };

function nextStep(flows: Flow[]) {
  for (const flow of flows) {
    const step = flow.steps.find((item) => item.status !== 'done');
    if (step) return { flow, step };
  }
  return null;
}

const MODULE_PAGES: Record<string, { publicLabel: string; adminLabel: string; publicHref: (slug: string) => string; adminHref: string }> = {
  cardapio: {
    publicLabel: 'Página pública do cardápio',
    adminLabel: 'Admin do cardápio',
    publicHref: (slug) => `/cardapio/${slug}`,
    adminHref: '/admin/cardapio',
  },
  reservas: {
    publicLabel: 'Página pública de reservas',
    adminLabel: 'Admin de reservas',
    publicHref: (slug) => `/reservar/${slug}`,
    adminHref: '/admin/restaurant-reservations',
  },
};

async function openOperationalAdmin(href: string) {
  const session = await commercialFetch<{ token: string; role: string; email: string; userId: number }>(
    '/api/commercial/me/operational-session',
    { method: 'POST', body: '{}' },
  );
  localStorage.setItem('authToken', session.token);
  localStorage.setItem('role', session.role);
  localStorage.setItem('userEmail', session.email);
  localStorage.setItem('userId', String(session.userId));
  setAuthSessionCookies({
    authToken: session.token,
    role: session.role,
    userEmail: session.email,
    isSuperAdmin: false,
  });
  window.location.href = href;
}

function ModuleLinks({ flows, slug }: { flows: Flow[]; slug?: string | null }) {
  if (!slug) return null;
  const links = flows.flatMap((flow) => {
    const page = MODULE_PAGES[flow.flowKey];
    if (!page) return [];
    const published = flow.steps.find((step) => step.stepKey === 'publicacao')?.payload.published === true;
    return [{ flow, page, published }];
  });
  if (links.length === 0) return null;
  return (
    <ul className="space-y-2 text-sm">
      {links.map(({ flow, page, published }) => (
        <li key={flow.flowKey} className="rounded-2xl bg-slate-50 px-3 py-2">
          <p className="font-medium text-slate-800">{flow.title}</p>
          <a className="block text-orange-700 underline" href={page.publicHref(slug)}>{page.publicLabel}</a>
          <button type="button" className="block text-orange-700 underline" onClick={() => { void openOperationalAdmin(page.adminHref); }}>{page.adminLabel}</button>
          <p className="text-slate-500">{published ? 'Público neste ambiente local.' : 'A página pública aparece depois da publicação. O admin já é o do Agilizaiapp.'}</p>
        </li>
      ))}
    </ul>
  );
}

export default function OnboardingPanel({
  flows,
  slug,
  onDone,
}: {
  flows: Flow[];
  slug?: string | null;
  onDone: (message: string) => void;
}) {
  const [pending, setPending] = useState(false);
  const current = nextStep(flows);
  if (!current) {
    return (
      <div className="mt-4 space-y-3">
        <p className="text-slate-600">O módulo contratado usa a página pública e o admin que o Agilizaiapp já tem. No admin, a casa edita e adiciona os próprios itens.</p>
        <ModuleLinks flows={flows} slug={slug} />
        {flows.filter((flow) => flow.flowKey !== 'conta').map((flow) => {
          const published = flow.steps.find((step) => step.stepKey === 'publicacao')?.payload.published === true;
          return (
            <button
              key={flow.flowKey}
              type="button"
              disabled={pending}
              className="block rounded-full bg-slate-900 px-4 py-2 text-sm text-white"
              onClick={async () => {
                setPending(true);
                try {
                  await commercialFetch(`/api/commercial/onboarding/${flow.flowKey}/publication`, {
                    method: 'POST',
                    body: JSON.stringify({ published: !published }),
                  });
                  onDone(published ? `${flow.title} oculto. Item e mesa continuam no sistema atual.` : `${flow.title} gravado no cardápio e nas reservas atuais.`);
                } finally {
                  setPending(false);
                }
              }}
            >
              {published ? `Ocultar ${flow.title}` : `Publicar ${flow.title} no sistema atual`}
            </button>
          );
        })}
      </div>
    );
  }
  const { flow, step } = current;
  const saved = savedItems(flows);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = bodyFor(step.stepKey, form, saved);
    setPending(true);
    try {
      await commercialFetch(`/api/commercial/onboarding/${flow.flowKey}/${step.stepKey}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      onDone(`${flow.title}: ${step.title} guardado.`);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-4 space-y-2" onSubmit={submit}>
      <ModuleLinks flows={flows} slug={slug} />
      <p className="text-sm text-slate-500">{flow.title} · {step.title}</p>
      <Fields flowKey={flow.flowKey} stepKey={step.stepKey} saved={saved} />
      <button type="submit" disabled={pending} className="rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white">
        Guardar passo
      </button>
    </form>
  );
}

function savedItems(flows: Flow[]) {
  const menu = flows.find((flow) => flow.flowKey === 'cardapio');
  const categories = menu?.steps.find((step) => step.stepKey === 'categorias')?.payload.categories;
  const areas = flows.find((flow) => flow.flowKey === 'reservas')?.steps.find((step) => step.stepKey === 'areas')?.payload.areas;
  return {
    products: Array.isArray(categories)
      ? categories.flatMap((category) => {
        const record = category as { name?: string; items?: string[] };
        return (record.items || []).map((item) => ({ category: String(record.name || ''), name: item }));
      })
      : [],
    areas: Array.isArray(areas) ? areas.map((area) => String(area)) : [],
  };
}

function bodyFor(stepKey: string, form: FormData, saved: { products: { category: string; name: string }[]; areas: string[] }) {
  const text = (name: string) => String(form.get(name) || '');
  if (stepKey === 'conferir_nome') return { tradeName: text('tradeName') };
  if (stepKey === 'identidade') return { displayName: text('displayName') };
  if (stepKey === 'categorias') return { categories: [{ name: text('category'), items: [text('item')] }] };
  if (stepKey === 'precos') {
    return {
      items: saved.products.map((product, index) => {
        const reais = text(`price-${index}`).replace(',', '.');
        return { ...product, priceCents: Math.round(Number(reais) * 100) };
      }),
    };
  }
  if (stepKey === 'areas') return { areas: [{ name: text('area') }] };
  if (stepKey === 'mesas') return { tables: [{ area: text('area'), name: text('table'), seats: Number(text('seats')) }] };
  if (stepKey === 'horarios') return { opensAt: text('opensAt'), closesAt: text('closesAt') };
  if (stepKey === 'publicacao') return { published: form.get('published') === 'sim' };
  return {};
}

function Fields({
  flowKey,
  stepKey,
  saved,
}: {
  flowKey: string;
  stepKey: string;
  saved: { products: { category: string; name: string }[]; areas: string[] };
}) {
  if (stepKey === 'conferir_nome' || stepKey === 'identidade') {
    return <label className="block text-sm">Nome<input name={stepKey === 'conferir_nome' ? 'tradeName' : 'displayName'} required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>;
  }
  if (stepKey === 'categorias') {
    return (
      <>
        <label className="block text-sm">Categoria<input name="category" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
        <label className="block text-sm">Produto<input name="item" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
      </>
    );
  }
  if (stepKey === 'precos') {
    return (
      <>
        {saved.products.map((product, index) => (
          <label key={`${product.category}-${product.name}`} className="block text-sm">
            {product.category} · {product.name}
            <input name={`price-${index}`} inputMode="decimal" required className="mt-1 w-full rounded-xl border px-3 py-2" />
          </label>
        ))}
      </>
    );
  }
  if (flowKey === 'reservas' && stepKey === 'areas') {
    return <label className="block text-sm">Área<input name="area" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>;
  }
  if (stepKey === 'mesas') {
    return (
      <>
        <label className="block text-sm">Área já cadastrada
          <select name="area" required className="mt-1 w-full rounded-xl border px-3 py-2">
            {saved.areas.map((area) => <option key={area} value={area}>{area}</option>)}
          </select>
        </label>
        <label className="block text-sm">Mesa<input name="table" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
        <label className="block text-sm">Lugares<input name="seats" type="number" min={1} max={200} required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
      </>
    );
  }
  if (stepKey === 'horarios') {
    return (
      <>
        <label className="block text-sm">Abre<input name="opensAt" type="time" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
        <label className="block text-sm">Fecha<input name="closesAt" type="time" required className="mt-1 w-full rounded-xl border px-3 py-2" /></label>
      </>
    );
  }
  return (
    <label className="block text-sm">Publicar neste ambiente de teste
      <select name="published" className="mt-1 w-full rounded-xl border px-3 py-2">
        <option value="nao">Manter oculto</option>
        <option value="sim">Marcar como publicado no teste</option>
      </select>
    </label>
  );
}
