"use client";

import { useCallback, useEffect, useState } from "react";
import { commercialApiBase } from "@/app/comercial/lib/api";
import { CommercialAuditPanel } from "./CommercialAuditPanel";
import { CommercialContractsPanel } from "./CommercialContractsPanel";
import { CommercialOffersPanel } from "./CommercialOffersPanel";
import { CommercialSubscriptionsPanel } from "./CommercialSubscriptionsPanel";
import { CommercialUsagePoliciesPanel } from "./CommercialUsagePoliciesPanel";
import { commercialAdminFetch, commercialAdminMessage } from "./commercialAdminApi";
import {
  AuditRow,
  CommercialOffer,
  ContractRow,
  SubscriptionRow,
  UsagePolicyRow,
  latestOffers,
  parseAudit,
  parseContracts,
  parseOffersPayload,
  parseSubscriptions,
  parseUsagePolicies,
} from "./commercialAdminTypes";

type CatalogState = {
  offers: CommercialOffer[];
  source: string;
  canWrite: boolean;
};

export default function CommercialCatalogPanel() {
  const [catalog, setCatalog] = useState<CatalogState | null>(null);
  const [offersError, setOffersError] = useState<string | null>(null);
  const [policies, setPolicies] = useState<UsagePolicyRow[]>([]);
  const [policiesError, setPoliciesError] = useState<string | null>(null);
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [contractsError, setContractsError] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRow[]>([]);
  const [subscriptionsError, setSubscriptionsError] = useState<string | null>(null);

  const loadOffers = useCallback(async () => {
    try {
      const admin = await commercialAdminFetch<unknown>("/commercial/offers");
      const parsed = parseOffersPayload(admin);
      setCatalog({ offers: parsed.offers, source: "API superadmin", canWrite: true });
      setOffersError(null);
      return;
    } catch (error) {
      setOffersError(commercialAdminMessage(error, "Catálogo comercial autenticado"));
    }
    try {
      const response = await fetch(`${commercialApiBase()}/api/commercial/pricing/offers`);
      if (!response.ok) throw new Error("offers");
      const parsed = parseOffersPayload(await response.json());
      setCatalog({
        offers: parsed.offers,
        source: "Tabela pública versionada",
        canWrite: false,
      });
    } catch {
      setCatalog(null);
      setOffersError("Ofertas comerciais versionadas indisponíveis neste ambiente.");
    }
  }, []);

  const loadPolicies = useCallback(async () => {
    try {
      const payload = await commercialAdminFetch<unknown>("/commercial/usage-policies");
      setPolicies(parseUsagePolicies(payload));
      setPoliciesError(null);
    } catch (error) {
      setPolicies([]);
      setPoliciesError(commercialAdminMessage(error, "Franquias e excedentes"));
    }
  }, []);

  const loadContracts = useCallback(async () => {
    try {
      const payload = await commercialAdminFetch<unknown>("/commercial/contracts");
      setContracts(parseContracts(payload));
      setContractsError(null);
    } catch (error) {
      setContracts([]);
      setContractsError(commercialAdminMessage(error, "Contratos comerciais"));
    }
  }, []);

  const loadAudit = useCallback(async () => {
    try {
      const payload = await commercialAdminFetch<unknown>("/commercial/audit");
      setAudit(parseAudit(payload));
      setAuditError(null);
    } catch (error) {
      setAudit([]);
      setAuditError(commercialAdminMessage(error, "Auditoria comercial"));
    }
  }, []);

  const loadSubscriptions = useCallback(async () => {
    try {
      const payload = await commercialAdminFetch<unknown>("/commercial/subscriptions");
      setSubscriptions(parseSubscriptions(payload));
      setSubscriptionsError(null);
    } catch (error) {
      setSubscriptions([]);
      setSubscriptionsError(commercialAdminMessage(error, "Assinaturas comerciais por casa"));
    }
  }, []);

  const reloadAll = useCallback(async () => {
    await Promise.all([
      loadOffers(),
      loadPolicies(),
      loadContracts(),
      loadAudit(),
      loadSubscriptions(),
    ]);
  }, [loadAudit, loadContracts, loadOffers, loadPolicies, loadSubscriptions]);

  useEffect(() => {
    void reloadAll();
  }, [reloadAll]);

  const currentOffers = catalog ? latestOffers(catalog.offers) : [];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Gestão comercial</h3>
        <p className="text-sm text-slate-400">
          Preços versionados, franquias, contratos e auditoria da jornada self-service. O faturamento manual dos clientes atuais continua abaixo.
        </p>
      </div>
      {catalog ? (
        <CommercialOffersPanel
          offers={catalog.offers}
          source={catalog.source}
          canWrite={catalog.canWrite}
          onReload={loadOffers}
        />
      ) : (
        <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
          <p className="text-sm text-slate-500">{offersError || "Catálogo comercial indisponível neste ambiente."}</p>
        </section>
      )}
      {catalog && offersError && !catalog.canWrite ? (
        <p className="text-sm text-slate-500">{offersError} A listagem abaixo veio da tabela pública.</p>
      ) : null}
      <CommercialUsagePoliciesPanel
        policies={policies}
        unavailable={policiesError}
        onReload={loadPolicies}
      />
      <CommercialContractsPanel
        contracts={contracts}
        offers={currentOffers}
        unavailable={contractsError}
        onReload={loadContracts}
      />
      <CommercialSubscriptionsPanel rows={subscriptions} unavailable={subscriptionsError} />
      <CommercialAuditPanel rows={audit} unavailable={auditError} />
    </div>
  );
}
