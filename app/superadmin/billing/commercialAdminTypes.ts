export type CommercialOffer = {
  offerKey: string;
  version: number;
  amountCents: number;
  moduleKeys: string[];
};

export type OffersPayload = {
  offers: CommercialOffer[];
  setupCents: number | null;
  billingUnit: string | null;
};

export type UsagePolicyRow = {
  id: number | null;
  organizationId: number | null;
  establishmentId: number | null;
  moduleKey: string;
  period: string | null;
  includedQuantity: number | null;
  overageAmountCents: number | null;
  alertThreshold: number | null;
  hardLimit: number | null;
  unlimited: boolean;
  overageBillingEnabled: boolean;
};

export type ContractRow = {
  id: number | null;
  organizationId: number | null;
  establishmentId: number | null;
  offerKey: string;
  amountCents: number | null;
  reason: string | null;
  status: string | null;
};

export type AuditRow = {
  id: string;
  action: string;
  reason: string | null;
  actor: string | null;
  createdAt: string | null;
  detail: string | null;
};

export type SubscriptionRow = {
  id: string;
  organizationId: number | null;
  establishmentId: number | null;
  offerKey: string;
  status: string | null;
  amountCents: number | null;
  houseName: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readString(row: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return "";
}

function readNumber(row: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

function readNullableNumber(row: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(row, key)) continue;
    const value = row[key];
    if (value == null || value === "") return null;
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
      return Number(value);
    }
  }
  return null;
}

function readBoolean(row: Record<string, unknown>, keys: string[]): boolean {
  for (const key of keys) {
    if (row[key] === true) return true;
  }
  return false;
}

function asRows(payload: unknown, keys: string[]): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload.filter(isRecord);
  }
  if (!isRecord(payload)) return [];
  for (const key of keys) {
    const value = payload[key];
    if (Array.isArray(value)) return value.filter(isRecord);
  }
  return [];
}

function readModuleKeys(row: Record<string, unknown>): string[] {
  const value = row.moduleKeys ?? row.module_keys;
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function offerFromRow(row: Record<string, unknown>, fallbackKey = ""): CommercialOffer | null {
  const offerKey = readString(row, ["offerKey", "offer_key", "key"]) || fallbackKey;
  if (!offerKey) return null;
  return {
    offerKey,
    version: readNumber(row, ["version"]) || 0,
    amountCents: readNumber(row, ["amountCents", "amount_cents"]) || 0,
    moduleKeys: readModuleKeys(row),
  };
}

export function parseOffersPayload(payload: unknown): OffersPayload {
  const root = isRecord(payload) ? payload : {};
  const offers = asRows(payload, ["offers", "versions", "items"])
    .map((row) => offerFromRow(row))
    .filter((offer): offer is CommercialOffer => Boolean(offer));
  if (isRecord(root.history)) {
    for (const [offerKey, versions] of Object.entries(root.history)) {
      if (!Array.isArray(versions)) continue;
      for (const entry of versions) {
        if (!isRecord(entry)) continue;
        const parsed = offerFromRow(entry, offerKey);
        if (!parsed) continue;
        const exists = offers.some((offer) => offer.offerKey === parsed.offerKey && offer.version === parsed.version);
        if (!exists) offers.push(parsed);
      }
    }
  }
  return {
    offers,
    setupCents: readNullableNumber(root, ["setupCents", "setup_cents"]),
    billingUnit: readString(root, ["billingUnit", "billing_unit"]) || null,
  };
}

export function latestOffers(offers: CommercialOffer[]): CommercialOffer[] {
  const byKey = new Map<string, CommercialOffer>();
  for (const offer of offers) {
    const current = byKey.get(offer.offerKey);
    if (
      !current
      || offer.version > current.version
      || (offer.version === current.version && offer.moduleKeys.length > current.moduleKeys.length)
    ) {
      byKey.set(offer.offerKey, offer);
    }
  }
  return [...byKey.values()].sort((a, b) => a.offerKey.localeCompare(b.offerKey));
}

export function previousOffer(offers: CommercialOffer[], offerKey: string, version: number): CommercialOffer | null {
  return offers
    .filter((offer) => offer.offerKey === offerKey && offer.version < version)
    .sort((a, b) => b.version - a.version)[0] || null;
}

export function parseUsagePolicies(payload: unknown): UsagePolicyRow[] {
  return asRows(payload, ["policies", "usagePolicies", "items"]).map((row, index) => ({
    id: readNumber(row, ["id"]),
    organizationId: readNullableNumber(row, ["organizationId", "organization_id"]),
    establishmentId: readNullableNumber(row, ["establishmentId", "establishment_id"]),
    moduleKey: readString(row, ["moduleKey", "module_key"]),
    period: readString(row, ["period"]) || null,
    includedQuantity: readNullableNumber(row, ["includedQuantity", "included_quantity"]),
    overageAmountCents: readNullableNumber(row, ["overageAmountCents", "overage_amount_cents"]),
    alertThreshold: readNullableNumber(row, ["alertThreshold", "alert_threshold"]),
    hardLimit: readNullableNumber(row, ["hardLimit", "hard_limit"]),
    unlimited: readBoolean(row, ["unlimited"]),
    overageBillingEnabled: readBoolean(row, ["overageBillingEnabled", "overage_billing_enabled"]),
  })).filter((row) => row.moduleKey);
}

function contractFromRow(row: Record<string, unknown>): ContractRow {
  return {
    id: readNumber(row, ["id"]),
    organizationId: readNullableNumber(row, ["organizationId", "organization_id"]),
    establishmentId: readNullableNumber(row, ["establishmentId", "establishment_id"]),
    offerKey: readString(row, ["offerKey", "offer_key", "packageKey", "package_key"]),
    amountCents: readNullableNumber(row, ["amountCents", "amount_cents", "contractedCents", "contracted_cents"]),
    reason: readString(row, ["reason"]) || null,
    status: readString(row, ["status"]) || null,
  };
}

export function parseContracts(payload: unknown): ContractRow[] {
  if (isRecord(payload) && (Array.isArray(payload.customContracts) || Array.isArray(payload.custom_contracts))) {
    return asRows(payload, ["customContracts", "custom_contracts"]).map(contractFromRow);
  }
  return asRows(payload, ["contracts", "items"]).map(contractFromRow);
}

export function parseAudit(payload: unknown): AuditRow[] {
  return asRows(payload, ["audit", "events", "logs", "items"]).map((row, index) => {
    const id = readString(row, ["id", "publicId", "public_id"]) || String(index + 1);
    const extra = isRecord(row.additional_data) ? row.additional_data : (isRecord(row.additionalData) ? row.additionalData : {});
    const detailParts = [
      readString(row, ["offerKey", "offer_key"]) || readString(extra, ["offerKey", "offer_key"]),
      readString(row, ["resourceType", "resource_type"]),
      readString(row, ["actionDescription", "action_description"]),
    ].filter(Boolean);
    return {
      id,
      action: readString(row, ["action", "actionType", "action_type", "kind"]) || "alteração",
      reason: readString(row, ["reason"]) || readString(extra, ["reason"]) || null,
      actor: readString(row, ["actor", "userName", "user_name", "userEmail", "user_email"]) || null,
      createdAt: readString(row, ["createdAt", "created_at", "at"]) || null,
      detail: detailParts.join(" · ") || null,
    };
  });
}

function subscriptionFromRow(row: Record<string, unknown>, index: number): SubscriptionRow {
  return {
    id: readString(row, ["id", "publicId", "public_id"]) || String(index + 1),
    organizationId: readNullableNumber(row, ["organizationId", "organization_id"]),
    establishmentId: readNullableNumber(row, ["establishmentId", "establishment_id"]),
    offerKey: readString(row, ["offerKey", "offer_key", "packageKey", "package_key"]),
    status: readString(row, ["status"]) || null,
    amountCents: readNullableNumber(row, ["amountCents", "amount_cents", "monthlyCents", "monthly_cents", "contractedCents", "contracted_cents"]),
    houseName: readString(row, ["houseName", "establishmentName", "establishment_name", "establishmentRef", "establishment_ref", "reference", "name", "email"]) || null,
  };
}

export function parseSubscriptions(payload: unknown): SubscriptionRow[] {
  return asRows(payload, ["subscriptions", "houses", "items"]).flatMap((row, index) => {
    const houses = Array.isArray(row.houses) ? row.houses.filter(isRecord) : [];
    if (!houses.length) return [subscriptionFromRow(row, index)];
    return houses.map((house, houseIndex) => subscriptionFromRow({ ...row, ...house }, index * 100 + houseIndex));
  });
}

export function definedOrPending(value: number | null): string {
  return value == null ? "ainda não definido" : String(value);
}

export function parseOptionalInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error("Informe um número inteiro maior ou igual a zero, ou deixe em branco.");
  }
  return parsed;
}

export function parseMoneyToCents(raw: string): number {
  let normalized = raw.trim().replace(/\s/g, "").replace("R$", "");
  // Separador de milhar BRL: "1.234,56" → vírgula é decimal, ponto é milhar.
  // Separador de milhar US: "1,234.56" → ponto é decimal, vírgula é milhar.
  // Se ambos estiverem presentes, ponto antes de vírgula → padrão BRL.
  if (normalized.includes(".") && normalized.includes(",")) {
    const lastDot = normalized.lastIndexOf(".");
    const lastComma = normalized.lastIndexOf(",");
    if (lastComma > lastDot) {
      // "1.234,56" — remove pontos (milhar) e troca vírgula por ponto
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else {
      // "1,234.56" — remove vírgulas (milhar)
      normalized = normalized.replace(/,/g, "");
    }
  } else {
    // Apenas um separador: trata vírgula como decimal
    normalized = normalized.replace(",", ".");
  }
  const parsed = Math.round(parseFloat(normalized) * 100);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error("Informe um valor em reais válido.");
  }
  return parsed;
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}
