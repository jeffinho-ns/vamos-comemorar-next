"use client";

/**
 * Combina useUserPermissions (UEP legado) com useCan (entitlements SaaS).
 */
import { useCan } from "./useCan";
import { useUserPermissions } from "./useUserPermissions";
import { useEntitlements } from "../context/EntitlementsContext";
import {
  resolveSaasModuleAccess,
  resolveSaasPermissionAccess,
} from "../utils/resolveSaasAccess";

export function useSaasAccess() {
  const { canModule, canPermission, allowAll, loading: entitlementsLoading } = useCan();
  const { entitlements, failed: entitlementsFailed } = useEntitlements();
  const legacy = useUserPermissions();
  const legacyScoped = entitlements.legacyScoped === true;
  // Enquanto entitlements carrega/falha, DENY_ALL temporário trava o WhatsApp.
  // Fail-open para UEP legado — a API continua autorizando de verdade.
  const useLegacyFallback = entitlementsLoading || entitlementsFailed;

  const resolveModule = (moduleKey: string, legacyAllowed: boolean) => {
    if (useLegacyFallback) return legacyAllowed;
    return resolveSaasModuleAccess(moduleKey, legacyAllowed, {
      allowAll,
      legacyScoped,
      canModule,
      canPermission,
    });
  };

  const resolvePermission = (permissionKey: string, legacyAllowed: boolean) => {
    if (useLegacyFallback) return legacyAllowed;
    return resolveSaasPermissionAccess(permissionKey, legacyAllowed, {
      allowAll,
      legacyScoped,
      canPermission,
      canModule,
    });
  };

  const isOrgAccountAdmin =
    entitlements.allowAll ||
    entitlements.isAccountAdmin === true ||
    legacy.isSuperAdmin;

  return {
    ...legacy,
    isLoading: legacy.isLoading,
    entitlementsLoading,
    allowAll,
    canModule,
    canPermission,
    resolveModule,
    resolvePermission,
    /** Account admin da org (ou super): gerencia funcionários em /admin/users. */
    canManageOrgUsers: isOrgAccountAdmin || resolvePermission("reservas:update", legacy.isAdmin),
    canAccessCardapio: resolveModule("cardapio", legacy.canAccessCardapio),
    canAccessGallery:
      legacy.isSuperAdmin ||
      (resolveModule("cardapio", legacy.canAccessCardapio) && legacy.canAccessGallery),
    canAccessWhatsapp: resolveModule("whatsapp", legacy.canAccessWhatsapp),
    canAccessEventos: resolveModule("eventos", legacy.canAccessAdmin),
    canAccessReservas: resolveModule("reservas", legacy.canAccessAdmin),
    canAccessCheckin:
      resolveModule("checkin", legacy.canAccessAdmin) ||
      legacy.myEstablishmentPermissions.some(
        (p) => p.is_active !== false && p.can_manage_checkins,
      ),
    canAccessRelatorios: resolveModule("relatorios", legacy.canViewActionLogs),
    canAccessJustino360: resolveModule(
      "justino360",
      legacy.myEstablishmentPermissions.some(
        (p) =>
          p.establishment_id === 1 &&
          p.is_active !== false &&
          (!!p.can_access_justino360 ||
            !!p.can_manage_justino360 ||
            legacy.isSuperAdmin ||
            legacy.isAdmin),
      ),
    ),
    canAccessRhIdeia: resolveModule(
      "rh_ideia",
      legacy.myEstablishmentPermissions.some(
        (p) =>
          p.is_active !== false &&
          (!!p.can_access_rh_ideia ||
            !!p.can_manage_rh_ideia ||
            !!p.can_validate_rh_ideia ||
            legacy.isSuperAdmin ||
            legacy.isAdmin),
      ),
    ),
    canManageRhIdeia: resolveModule(
      "rh_ideia",
      legacy.myEstablishmentPermissions.some(
        (p) =>
          p.is_active !== false &&
          (!!p.can_manage_rh_ideia || legacy.isSuperAdmin),
      ),
    ),
    canViewActionLogs: resolvePermission("relatorios:read", legacy.canViewActionLogs),
    canDeleteUsers:
      isOrgAccountAdmin || resolvePermission("reservas:delete", legacy.canDeleteUsers),
    canEditCardapio: resolvePermission("cardapio:update", legacy.canEditCardapio),
    canManageReservas: resolvePermission("reservas:update", legacy.canAccessAdmin),
    canReadReservas: resolvePermission("reservas:read", legacy.canAccessAdmin),
    canManageCheckins: resolvePermission("checkin:update", legacy.canAccessAdmin),
    canManageEventos: resolvePermission("eventos:update", legacy.canAccessAdmin),
  };
}
