"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSaasAccess } from "./useSaasAccess";
import { useEntitlements } from "../context/EntitlementsContext";
import { shouldEnforceEntitlements } from "../utils/saasMode";
import { firstAllowedAdminPath } from "../utils/adminRouteModules";
import { useCan } from "./useCan";

/**
 * Redireciona para o primeiro módulo contratado. Só cai em /acesso-negado
 * se o usuário autenticado não tiver nenhum módulo e não estiver em /admin.
 */
export function useRequireSaasModule(allowed: boolean) {
  const router = useRouter();
  const pathname = usePathname();
  const { entitlementsLoading, isLoading } = useSaasAccess();
  const { canModule, canPermission } = useCan();
  const { entitlements } = useEntitlements();
  const { allowAll, legacyScoped } = entitlements;
  const enforce = shouldEnforceEntitlements(entitlements);
  const permissionsLoading = entitlementsLoading || isLoading;

  useEffect(() => {
    if (!enforce || permissionsLoading || allowAll || legacyScoped || allowed) {
      return;
    }
    const fallback = firstAllowedAdminPath(canModule, allowAll, canPermission);
    if (fallback && fallback !== pathname) {
      router.replace(fallback);
      return;
    }
    if (pathname === "/admin" || pathname === "/admin/") return;
    router.replace("/admin");
  }, [
    enforce,
    permissionsLoading,
    allowAll,
    legacyScoped,
    allowed,
    router,
    canModule,
    canPermission,
    pathname,
  ]);

  const guardLoading =
    enforce && permissionsLoading && !allowAll && !legacyScoped && !allowed;

  const blocked =
    enforce && !permissionsLoading && !allowed && !allowAll && !legacyScoped;

  return { guardLoading, blocked };
}
