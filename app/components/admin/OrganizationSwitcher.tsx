"use client";

import { useEntitlements } from "@/app/context/EntitlementsContext";

export default function OrganizationSwitcher() {
  const { entitlements, selectOrganization } = useEntitlements();
  const ids = entitlements.organizationIds || [];
  const needsChoice = entitlements.contextRequired === true && ids.length > 1;
  const canSwitch = !entitlements.allowAll && ids.length > 1;

  if (!needsChoice && !canSwitch) return null;

  return (
    <label className="flex items-center gap-2 text-sm text-gray-700">
      <span>Organização</span>
      <select
        className="border rounded px-2 py-1 bg-white"
        value={entitlements.organizationId ?? ""}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (Number.isSafeInteger(next) && next > 0) {
            void selectOrganization(next);
          }
        }}
      >
        {needsChoice && <option value="">Selecione</option>}
        {ids.map((id) => (
          <option key={id} value={id}>
            Organização {id}
          </option>
        ))}
      </select>
    </label>
  );
}
