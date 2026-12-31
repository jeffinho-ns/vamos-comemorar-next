'use client';

import { useEffect, useMemo, useState } from 'react';
import { CatalogItem, commercialFetch } from '../lib/api';
import { INFORMATIONAL_MODULES } from '../lib/catalogFallback';
import { ModuleExperience } from './ModuleExperience';
import { ModulesListing } from './modules/ModulesListing';
import { PlansSection } from './home/PlansSection';
import { PricedPlansSection } from './home/PricedPlansSection';
import { FaqSection } from './home/FaqSection';
import { FinalCta } from './home/FinalCta';
import { Offer, applyOfferAvailability, loadOffers, pricingPreviewEnabled } from '../lib/pricing';

export function Marketplace({ initialKey }: { initialKey?: string }) {
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [demo, setDemo] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('todas');

  useEffect(() => {
    const initialQuery = new URLSearchParams(window.location.search).get('busca');
    if (initialQuery) setQuery(initialQuery);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const config = await commercialFetch<{ demo: boolean }>('/api/commercial/config');
        const path = config.demo ? '/api/commercial/demo/catalog' : '/api/commercial/catalog';
        const payload = await commercialFetch<{ items: CatalogItem[]; demonstration?: boolean }>(path);
        const offersPayload = pricingPreviewEnabled() ? await loadOffers().catch(() => ({ offers: [] as Offer[] })) : { offers: [] as Offer[] };
        if (!cancelled) {
          setDemo(Boolean(config.demo || payload.demonstration));
          const catalogItems = payload.items || [];
          const published = config.demo || payload.demonstration
            ? catalogItems
            : INFORMATIONAL_MODULES.map((item) => catalogItems.find((entry) => entry.key === item.key) || item).concat(
              catalogItems.filter((item) => !INFORMATIONAL_MODULES.some((info) => info.key === item.key)),
            );
          setItems(pricingPreviewEnabled() ? published.map((item) => applyOfferAvailability(item, offersPayload.offers || [])) : published);
        }
      } catch {
        if (!cancelled) setItems(INFORMATIONAL_MODULES);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => ['todas', ...new Set((items || []).map((item) => item.category))], [items]);
  const visible = (items || []).filter((item) => {
    const text = `${item.name} ${item.summary}`.toLowerCase();
    const matchesQuery = text.includes(query.trim().toLowerCase());
    const matchesCategory = category === 'todas' || item.category === category;
    return matchesQuery && matchesCategory;
  });
  const detail = initialKey ? (items || []).find((item) => item.key === initialKey) : null;

  if (!items) {
    return (
      <div aria-busy="true">
        <div className="h-[420px] animate-pulse bg-[#0b1120]" />
        <div className="mx-auto grid max-w-[1200px] gap-6 px-5 py-14 md:grid-cols-3">
          {[0, 1, 2].map((key) => <div key={key} className="h-96 animate-pulse rounded-3xl bg-slate-100" />)}
        </div>
      </div>
    );
  }

  if (initialKey) {
    if (!detail) {
      return <p className="mx-auto max-w-3xl px-5 py-16">Este módulo não está na vitrine.</p>;
    }
    return <ModuleExperience item={detail} demo={demo} />;
  }

  return (
    <>
      <ModulesListing
        items={items}
        visible={visible}
        demo={demo}
        query={query}
        onQuery={setQuery}
        category={category}
        categories={categories}
        onCategory={setCategory}
      />
      {pricingPreviewEnabled() ? <PricedPlansSection /> : <PlansSection />}
      <FaqSection />
      <FinalCta />
    </>
  );
}
