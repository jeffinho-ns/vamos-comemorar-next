/**
 * Navegação Self-Service. Com a flag ausente ou desligada, o filtro legado
 * é devolvido sem alteração. A flag de tela não substitui o gate da API.
 */

export const SELF_SERVICE_PLATFORM_HREFS = [
  "/admin",
  "/admin/users",
  "/admin/estabelecimentos",
  "/admin/permissions",
  "/admin/enterprise",
  "/admin/contausuariopage",
] as const;

const PLATFORM_FOR_ACCOUNT_ADMIN = new Set<string>([
  "/admin/users",
  "/admin/estabelecimentos",
  "/admin/permissions",
  "/admin/enterprise",
  "/admin/contausuariopage",
]);

const PLATFORM_PATH_PREFIXES = [
  "/admin/estabelecimentos",
  "/admin/permissions",
  "/admin/enterprise",
] as const;

export function isSelfServiceNavEnabled(
  envValue: string | undefined = process.env.NEXT_PUBLIC_SAAS_SELF_SERVICE_NAV_ENABLED,
): boolean {
  return String(envValue || "").trim().toLowerCase() === "on";
}

export function resolveAdminNav<T extends { href: string }>(
  links: T[],
  legacyFilter: (links: T[]) => T[],
  options?: {
    enabled?: boolean;
    commercialMode?: string | null;
    isAccountAdmin?: boolean;
    modules?: string[];
  },
): T[] {
  const legacy = legacyFilter(links);
  if (!options?.enabled || options.commercialMode !== "self_service") return legacy;

  const allowed = new Set(legacy.map((link) => link.href));
  const contracted = new Set((options.modules || []).filter((key) => key && key !== "*"));
  if (options.isAccountAdmin || contracted.size > 0) allowed.add("/admin");
  if (options.isAccountAdmin) {
    for (const href of PLATFORM_FOR_ACCOUNT_ADMIN) allowed.add(href);
  }

  return links.filter((link) => allowed.has(link.href));
}

/**
 * Libera URL de plataforma para o account admin Self-Service.
 * Não cobre /admin/equipe nem /admin/reservas: o middleware e o gate
 * restringem essas rotas ao superadmin.
 * Com a flag desligada, devolve false e o gate segue a regra antiga.
 */
export function selfServiceGateAllows(
  pathname: string,
  options?: {
    enabled?: boolean;
    commercialMode?: string | null;
    isAccountAdmin?: boolean;
  },
): boolean {
  if (!options?.enabled || options.commercialMode !== "self_service") return false;
  if (!options.isAccountAdmin) return false;
  const path = pathname.split("?")[0];
  if (
    path === "/admin/equipe" ||
    path.startsWith("/admin/equipe/") ||
    path === "/admin/reservas" ||
    path.startsWith("/admin/reservas/")
  ) {
    return false;
  }
  return PLATFORM_PATH_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}
