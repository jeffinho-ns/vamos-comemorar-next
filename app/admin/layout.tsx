"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation"; // Hook para pegar a URL atual
import "./responsive.css";
import {
  MdMenu,
  MdDashboard,
  MdPerson,
  MdFactory,
  MdPhotoLibrary,
  MdQrCodeScanner,
  MdCheckCircle,
  MdTableBar,
  MdPlace,
  MdTimer,
  MdEditCalendar,
  MdCardGiftcard,
  MdEvent,
  MdBusiness,
  MdRestaurant,
  MdInfo,
  MdHistory,
  MdChat,
  MdAdminPanelSettings,
  MdGroup,
  MdAssignmentTurnedIn,
  MdPeople,
  MdQueryStats,
} from "react-icons/md";
import logBrand from "../assets/logo-agilizai-h.png"; // Verifique o caminho
import UserMenu from "../components/UserMenu/UserMenu"; // Verifique o caminho
import OrganizationSwitcher from "../components/admin/OrganizationSwitcher";
import AdminPageViewLogger from "../components/AdminPageViewLogger";
import { useSaasAccess } from "../hooks/useSaasAccess";
import { useEntitlements } from "../context/EntitlementsContext";
import { filterNavByEntitlements } from "../config/adminNavModules";
import {
  isSelfServiceNavEnabled,
  keepSelfServiceModulePages,
  resolveAdminNav,
} from "../config/selfServiceNavPolicy";
import {
  filterNavByMenuAccess,
  hasActiveMenuAccess,
} from "../config/adminMenuAccess";
import { groupNavLinks, flattenNavLinks } from "../config/adminNavGrouping";
import AdminPageGate from "../components/AdminPageGate";
import StaffAgentFloat from "../components/admin/StaffAgentFloat";
import AdminSidebarNav from "../components/admin/AdminSidebarNav";
import {
  canSeeGalleryNav,
  withGalleryNavLink,
} from "../utils/establishmentMediaNav";
import { useAppContext } from "../context/AppContext";
import { isWhatsappHighlineScopedEmail } from "../config/whatsapp-highline-access";
import {
  resolveEventPromoterDashboardPath,
  shouldUseEventPromoterPortal,
} from "../utils/promoterPortalAccess";
import { decodeJwtPayload, readSuperAdminFromCookie } from "../utils/superAdminAccess";
import {
  canEnterBiJustino,
  effectiveBiMenuAccess,
} from "../utils/biJustinoAccess";
import AdminMenuRecovery from "../components/admin/AdminMenuRecovery";
import { ensureAuthSessionFromStorage } from "../utils/authSession";
import { readAuthToken } from "../utils/readAuthToken";
import { installAdminApiAuthInterceptor } from "../utils/adminApiAuth";
import { ORGANIZATION_CHANGED_EVENT } from "../utils/activeOrganization";
import { shouldEnforceEntitlements } from "../utils/saasMode";
import {
  isAdminRole as isAdminNavRole,
  isGerenteRole,
  isPromoterRole,
  isReceptionRole,
  isStaffAdminRole,
  readSessionRoleSync,
} from "../utils/adminRole";
import { useUserPermissions } from "../hooks/useUserPermissions";
import { uepAllowsNavHref } from "../utils/uepModuleAccess";

// E-mail da analista com acesso restrito ao estabelecimento Pracinha do Seu Justino (menu próprio, não promoter)
const ANALISTA_EMAIL = "analista.mkt03@ideiaum.com.br";

// Gerentes do Seu Justino que têm acesso ao Gerenciamento do Cardápio (apenas estabelecimento Seu Justino)
const GERENTES_SEU_JUSTINO_CARDAPIO = [
  "gerente.sjm@seujustino.com.br",
  "subgerente.sjm@seujustino.com.br",
  // Highline: analista com acesso ao Cardápio do Highline (controlado também por permissões por estabelecimento)
  "analista@highline.com",
];

/** Hub único: atendimento WhatsApp + treinamento da IA por estabelecimento. */
const ATENDIMENTO_NAV_LINK = {
  href: "/admin/whatsapp",
  label: "Atendimento",
  icon: MdChat,
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname(); // Hook do Next.js para pegar a rota ativa
  const router = useRouter();
  const {
    canAccessCardapio,
    canAccessGallery,
    canAccessWhatsapp,
    canViewActionLogs,
    canAccessJustino360,
    canAccessRhIdeia,
    isLoading: isLoadingPerms,
    entitlementsLoading,
    canModule,
    canPermission,
  } = useSaasAccess();
  const { myEstablishmentPermissions } = useUserPermissions();
  const activeUep = myEstablishmentPermissions.filter((p) => p.is_active !== false);
  const uepLegacyRouteAllowed = (href: string, meta: { module: string }) =>
    uepAllowsNavHref(href, meta.module, activeUep) && canModule(meta.module);
  const { role: userRole, userEmail, isLoading } = useAppContext();
  const {
    entitlements,
    unauthorized: sessionExpired,
  } = useEntitlements();
  const [cookieRole, setCookieRole] = useState("");
  const [cookieEmail, setCookieEmail] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [clientSessionReady, setClientSessionReady] = useState(false);
  useEffect(() => {
    const uninstall = installAdminApiAuthInterceptor();
    const onOrganizationChanged = () => {
      window.location.reload();
    };
    window.addEventListener(ORGANIZATION_CHANGED_EVENT, onOrganizationChanged);
    return () => {
      window.removeEventListener(ORGANIZATION_CHANGED_EVENT, onOrganizationChanged);
      uninstall();
    };
  }, []);
  useEffect(() => {
    ensureAuthSessionFromStorage();
    setCookieRole(readSessionRoleSync());
    const emailMatch = document.cookie.match(/(?:^|;\s*)userEmail=([^;]*)/);
    let resolvedEmail = emailMatch
      ? decodeURIComponent(emailMatch[1]).trim().toLowerCase()
      : "";
    if (!resolvedEmail && typeof window !== "undefined") {
      resolvedEmail = (localStorage.getItem("userEmail") || "").trim().toLowerCase();
    }
    if (!resolvedEmail && typeof window !== "undefined") {
      const token = localStorage.getItem("authToken") || "";
      const payload = token ? decodeJwtPayload(token) : null;
      resolvedEmail = String(payload?.email || "").trim().toLowerCase();
    }
    setCookieEmail(resolvedEmail);
    setIsSuperAdmin(readSuperAdminFromCookie());
    setClientSessionReady(true);
  }, []);
  const decodedCookieRole = cookieRole
    ? decodeURIComponent(cookieRole).toLowerCase().trim()
    : "";
  const storedSessionRole = clientSessionReady ? readSessionRoleSync() : "";
  const effectiveEmail = (userEmail || cookieEmail).trim().toLowerCase();
  const effectiveRoleRaw = (
    userRole ||
    decodedCookieRole ||
    cookieRole ||
    storedSessionRole
  ).trim();
  const hasStoredAuth =
    clientSessionReady &&
    typeof window !== "undefined" &&
    !!readAuthToken();
  const roleResolved = effectiveRoleRaw.length > 0 || hasStoredAuth;
  const isStaffUser = isStaffAdminRole(effectiveRoleRaw);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const role = userRole || decodedCookieRole;
    const codigo = localStorage.getItem("promoterCodigo") || "";
    if (shouldUseEventPromoterPortal(role, userEmail, codigo)) {
      router.replace(resolveEventPromoterDashboardPath(codigo));
    }
  }, [userRole, userEmail, decodedCookieRole, router]);

  const isAnalista = userEmail === ANALISTA_EMAIL;
  const isWhatsappHighlineScopedUser = isWhatsappHighlineScopedEmail(userEmail);
  const enforceEntitlements = shouldEnforceEntitlements(entitlements);

  const appendWhatsappLink = <T extends { href: string; label: string; icon: typeof MdChat }>(
    links: T[],
  ): T[] => {
    if (!canAccessWhatsapp) return links;
    if (links.some((l) => l.href === ATENDIMENTO_NAV_LINK.href)) return links;
    return [
      ...links.slice(0, 2),
      ATENDIMENTO_NAV_LINK as T,
      ...links.slice(2),
    ];
  };

  // A lista de links da sua navegação baseada no role e no perfil (analista vs promoter)
  const getNavLinks = () => {
    // Analista (ex: analista.mkt03) – perfil analista, acesso amplo ao estabelecimento Pracinha (não é promoter)
    if (isAnalista) {
      return [
        { href: "/admin", label: "Dashboard", icon: MdDashboard },
        {
          href: "/admin/restaurant-reservations",
          label: "Sistema de Reservas",
          icon: MdRestaurant,
        },
        {
          href: "/admin/eventos/dashboard",
          label: "Dashboard de Eventos",
          icon: MdEvent,
        },
        {
          href: "/admin/eventos/promoters",
          label: "Promoters",
          icon: MdPerson,
        },
        { href: "/admin/eventos/listas", label: "Listas", icon: MdEvent },
        {
          href: "/admin/painel-eventos",
          label: "Painel de Eventos",
          icon: MdBusiness,
        },
        { href: "/admin/checkins", label: "Check-ins", icon: MdCheckCircle },
        { href: "/admin/workdays", label: "Funcionamento", icon: MdTimer },
        { href: "/admin/cardapio", label: "Cardápio", icon: MdRestaurant },
        {
          href: "/admin/qrcode",
          label: "Scanner QR Code",
          icon: MdQrCodeScanner,
        },
        { href: "/admin/reservas", label: "Reservas", icon: MdEditCalendar },
        {
          href: "/admin/detalhes-operacionais",
          label: "Detalhes Operacionais do Evento",
          icon: MdInfo,
        },
        { href: "/admin/guia", label: "Guia Interno", icon: MdInfo },
      ];
    }
    if (isPromoterRole(effectiveRoleRaw)) {
      // Promoter – acesso restrito ao cardápio, eventos, reservas, checkins do seu estabelecimento
      return [
        { href: "/admin/cardapio", label: "Cardápio", icon: MdRestaurant },
        { href: "/admin/eventos", label: "Eventos", icon: MdEvent },
        { href: "/admin/reservas", label: "Reservas", icon: MdEditCalendar },
        {
          href: "/admin/restaurant-reservations",
          label: "Sistema de Reservas",
          icon: MdRestaurant,
        },
        {
          href: "/admin/qrcode",
          label: "Scanner QR Code",
          icon: MdQrCodeScanner,
        },
        { href: "/admin/checkins", label: "Check-ins", icon: MdCheckCircle },
      ];
    } else if (isReceptionRole(effectiveRoleRaw)) {
      // Recepção/Atendente - acesso restrito aos estabelecimentos configurados (inclui Reserva Rooftop)
      const links = [
        { href: "/admin", label: "Dashboard", icon: MdDashboard },
        { href: "/admin/checkins", label: "Check-ins", icon: MdCheckCircle },
        {
          href: "/admin/checkins/rooftop-fluxo",
          label: "Fluxo Rooftop",
          icon: MdCheckCircle,
        },
        {
          href: "/admin/restaurant-reservations",
          label: "Sistema de Reservas",
          icon: MdRestaurant,
        },
        {
          href: "/admin/detalhes-operacionais",
          label: "Detalhes Operacionais do Evento",
          icon: MdInfo,
        },
        { href: "/admin/guia", label: "Guia Interno", icon: MdInfo },
        {
          href: "/admin/qrcode",
          label: "Scanner QR Code",
          icon: MdQrCodeScanner,
        },
        { href: "/admin/reservas", label: "Reservas", icon: MdEditCalendar },
      ];
      if (canAccessCardapio) {
        links.splice(2, 0, {
          href: "/admin/cardapio",
          label: "Cardápio",
          icon: MdRestaurant,
        });
      }
      return appendWhatsappLink(links);
    } else if (isGerenteRole(effectiveRoleRaw)) {
      // Gerente - acesso às páginas administrativas restritas aos seus estabelecimentos
      const baseLinks = [
        { href: "/admin", label: "Dashboard", icon: MdDashboard },
        {
          href: "/admin/restaurant-reservations",
          label: "Sistema de Reservas",
          icon: MdRestaurant,
        },
        {
          href: "/admin/detalhes-operacionais",
          label: "Detalhes Operacionais do Evento",
          icon: MdInfo,
        },
        ATENDIMENTO_NAV_LINK,
        {
          href: "/admin/painel-eventos",
          label: "Painel de Eventos",
          icon: MdBusiness,
        },
        {
          href: "/admin/eventos/dashboard",
          label: "Dashboard de Eventos",
          icon: MdEvent,
        },
        { href: "/admin/checkins", label: "Check-ins", icon: MdCheckCircle },
        {
          href: "/admin/qrcode",
          label: "Scanner QR Code",
          icon: MdQrCodeScanner,
        },
        { href: "/admin/reservas", label: "Reservas", icon: MdEditCalendar },
      ];
      // Apenas gerente.sjm e subgerente.sjm do Seu Justino têm acesso ao Gerenciamento do Cardápio
      const canAccessCardapioByEmail =
        GERENTES_SEU_JUSTINO_CARDAPIO.includes(userEmail);
      if (canAccessCardapioByEmail || canAccessCardapio) {
        return [
          ...baseLinks.slice(0, 2),
          { href: "/admin/cardapio", label: "Cardápio", icon: MdRestaurant },
          { href: "/admin/justino360", label: "Justino360", icon: MdAssignmentTurnedIn },
          ...baseLinks.slice(2),
        ];
      }
      return [
        ...baseLinks.slice(0, 2),
        { href: "/admin/justino360", label: "Justino360", icon: MdAssignmentTurnedIn },
        ...baseLinks.slice(2),
      ];
    } else if (isAdminNavRole(effectiveRoleRaw)) {
      // Administrador pode ver tudo
      const links = [
        { href: "/admin", label: "Dashboard", icon: MdDashboard },
        {
          href: "/admin/qrcode",
          label: "Scanner QR Code",
          icon: MdQrCodeScanner,
        },
        { href: "/admin/checkins", label: "Check-ins", icon: MdCheckCircle },
        { href: "/admin/users", label: "Usuários", icon: MdPerson },
        { href: "/admin/eventos", label: "Eventos", icon: MdEvent },
        {
          href: "/admin/painel-eventos",
          label: "Painel de Eventos",
          icon: MdBusiness,
        },
        {
          href: "/admin/detalhes-operacionais",
          label: "Detalhes Operacionais do Evento",
          icon: MdInfo,
        },
        ATENDIMENTO_NAV_LINK,
        { href: "/admin/reservas", label: "Reservas", icon: MdEditCalendar },
        {
          href: "/admin/restaurant-reservations",
          label: "Sistema de Reservas",
          icon: MdRestaurant,
        },
        { href: "/admin/guia", label: "Guia Interno", icon: MdInfo },
        { href: "/admin/enterprise", label: "Empresa", icon: MdFactory },
        // { href: "/admin/places", label: "Locais", icon: MdPlace },
        // { href: "/admin/tables", label: "Mesas", icon: MdTableBar },
        { href: "/admin/gifts", label: "Brindes", icon: MdCardGiftcard },
        { href: "/admin/workdays", label: "Funcionamento", icon: MdTimer },
        { href: "/admin/cardapio", label: "Cardápio", icon: MdRestaurant },
        { href: "/admin/commodities", label: "Commodities", icon: MdFactory },
        { href: "/admin/justino360", label: "Justino360", icon: MdAssignmentTurnedIn },
      ];

      return links;
    }

    // Para outros roles, retorna array vazio
    return [];
  };

  let navLinks = getNavLinks();

  // /admin/reservas: apenas Super Admins
  if (!isSuperAdmin) {
    navLinks = navLinks.filter((l) => l.href !== "/admin/reservas");
  }

  // Justino360 é exclusivo do Seu Justino: sem UEP/módulo, o link não existe.
  // Independe de enforceEntitlements — gerência de outras casas não deve vê-lo.
  if (!canAccessJustino360 && !isSuperAdmin) {
    navLinks = navLinks.filter((l) => l.href !== "/admin/justino360");
  }

  // Ideia RH: Grupo Ideia Um — visível com módulo rh_ideia ou super admin.
  if (!canAccessRhIdeia && !isSuperAdmin) {
    navLinks = navLinks.filter((l) => l.href !== "/admin/rh-ideia");
  }

  if (
    (canAccessRhIdeia || isSuperAdmin) &&
    !navLinks.some((l) => l.href === "/admin/rh-ideia")
  ) {
    const justinoIdx = navLinks.findIndex((l) => l.href === "/admin/justino360");
    const usersIdx = navLinks.findIndex((l) => l.href === "/admin/users");
    const insertAt =
      justinoIdx >= 0
        ? justinoIdx + 1
        : usersIdx >= 0
          ? usersIdx
          : navLinks.length;
    navLinks = [
      ...navLinks.slice(0, insertAt),
      { href: "/admin/rh-ideia", label: "Ideia RH", icon: MdPeople },
      ...navLinks.slice(insertAt),
    ];
  }

  if (
    isSuperAdmin &&
    canViewActionLogs &&
    !navLinks.some((l) => l.href === "/admin/logs")
  ) {
    navLinks = [
      ...navLinks,
      { href: "/admin/logs", label: "Logs de Ações", icon: MdHistory },
    ];
  }

  if (isSuperAdmin && !navLinks.some((l) => l.href === "/superadmin")) {
    navLinks = [
      ...navLinks,
      {
        href: "/superadmin",
        label: "Super Admin SaaS",
        icon: MdAdminPanelSettings,
      },
    ];
  }

  const showEquipeNav = isSuperAdmin;
  if (showEquipeNav && !navLinks.some((l) => l.href === "/admin/equipe")) {
    const usersIdx = navLinks.findIndex((l) => l.href === "/admin/users");
    const insertAt = usersIdx >= 0 ? usersIdx + 1 : navLinks.length;
    navLinks = [
      ...navLinks.slice(0, insertAt),
      { href: "/admin/equipe", label: "Equipe", icon: MdGroup },
      ...navLinks.slice(insertAt),
    ];
  }

  if (enforceEntitlements) {
    navLinks = resolveAdminNav(
      navLinks,
      (links) =>
        filterNavByEntitlements(
          links,
          canModule,
          canPermission,
          entitlements.allowAll,
          entitlements.permissions,
          false,
          uepLegacyRouteAllowed,
          entitlements.isAccountAdmin === true || isSuperAdmin,
        ),
      {
        enabled: isSelfServiceNavEnabled(),
        commercialMode: entitlements.commercialMode,
        isAccountAdmin: entitlements.isAccountAdmin === true || isSuperAdmin,
        modules: entitlements.modules,
      },
    );
    navLinks = keepSelfServiceModulePages(navLinks, {
      commercialMode: entitlements.commercialMode,
      modules: entitlements.modules,
      isAccountAdmin: entitlements.isAccountAdmin === true || isSuperAdmin,
    });
  }

  // Capacidade-base: Usuários para account admin mesmo em org só-cardápio.
  if (
    (entitlements.isAccountAdmin === true || isSuperAdmin) &&
    !navLinks.some((l) => l.href === "/admin/users")
  ) {
    const cardapioIdx = navLinks.findIndex((l) => l.href === "/admin/cardapio");
    const insertAt = cardapioIdx >= 0 ? cardapioIdx + 1 : Math.min(1, navLinks.length);
    navLinks = [
      ...navLinks.slice(0, insertAt),
      { href: "/admin/users", label: "Usuários", icon: MdPerson },
      ...navLinks.slice(insertAt),
    ];
  }

  // /admin/equipe: apenas Super Admin (não account admin de organização).
  if (!isSuperAdmin) {
    navLinks = navLinks.filter((l) => l.href !== "/admin/equipe");
  }

  if (navLinks.length === 0 && hasStoredAuth && clientSessionReady) {
    if (isSuperAdmin || entitlements.allowAll) {
      navLinks = [{ href: "/admin/checkins", label: "Check-ins", icon: MdCheckCircle }];
    } else if (canModule("cardapio")) {
      navLinks = [{ href: "/admin/cardapio", label: "Cardápio", icon: MdRestaurant }];
      if (entitlements.isAccountAdmin === true) {
        navLinks.push({ href: "/admin/users", label: "Usuários", icon: MdPerson });
      }
    }
  }

  if (
    !isSuperAdmin &&
    entitlements.commercialMode !== "self_service" &&
    hasActiveMenuAccess(entitlements.menuAccess)
  ) {
    navLinks = filterNavByMenuAccess(navLinks, entitlements.menuAccess);
    if (
      navLinks.length > 0 &&
      !navLinks.some((l) => l.href === "/admin")
    ) {
      navLinks = [
        { href: "/admin", label: "Dashboard", icon: MdDashboard },
        ...navLinks,
      ];
    }
  }

  if (enforceEntitlements && entitlements.commercialMode === "self_service") {
    navLinks = keepSelfServiceModulePages(navLinks, {
      commercialMode: entitlements.commercialMode,
      modules: entitlements.modules,
      isAccountAdmin: entitlements.isAccountAdmin === true || isSuperAdmin,
    });
  }

  const menuScoped = hasActiveMenuAccess(entitlements.menuAccess);
  const biMenuAccess = effectiveBiMenuAccess(entitlements.biMenuAccess, activeUep);
  const biAllowed = canEnterBiJustino({
    email: effectiveEmail,
    isSuperAdmin,
    menuAccess: entitlements.menuAccess,
    biMenuAccess,
  });
  // BI é exclusivo do Seu Justino via menu_access/bi_menu_access — não depende do Justino360.
  if (!biAllowed) {
    navLinks = navLinks.filter((l) => l.href !== "/admin/bi-justino");
  } else if (!navLinks.some((l) => l.href === "/admin/bi-justino")) {
    navLinks = [
      ...navLinks,
      { href: "/admin/bi-justino", label: "BI Seu Justino", icon: MdQueryStats },
    ];
  }

  const navItems = groupNavLinks(navLinks);

  const getActiveLabel = () => {
    const flatLinks = flattenNavLinks(navItems);
    const activeLink = flatLinks.find((link) =>
      pathname === link.href ||
      (link.href !== "/admin" && pathname.startsWith(link.href)) ||
      (link.href === ATENDIMENTO_NAV_LINK.href &&
        pathname.startsWith("/admin/estabelecimentos")),
    );
    if (isAnalista) {
      return "Admin - Analista";
    }
    if (isPromoterRole(effectiveRoleRaw)) {
      return "Painel Promoter";
    }
    if (isReceptionRole(effectiveRoleRaw)) {
      return "Admin - Recepção";
    }
    if (isGerenteRole(effectiveRoleRaw)) {
      return "Admin - Gerente";
    }
    return activeLink ? activeLink.label : "Admin";
  };

  const localModuleAdmin =
    clientSessionReady &&
    typeof window !== "undefined" &&
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    !hasStoredAuth &&
    (pathname === "/admin/cardapio" || pathname === "/admin/restaurant-reservations");
  if (localModuleAdmin) {
    navLinks = [
      { href: "/admin/cardapio", label: "Cardápio", icon: MdRestaurant },
      { href: "/admin/restaurant-reservations", label: "Reservas", icon: MdEditCalendar },
    ];
  }

  navLinks = withGalleryNavLink(
    navLinks,
    { href: "/admin/galeria", label: "Galeria", icon: MdPhotoLibrary },
    canSeeGalleryNav({
      canAccessCardapio,
      canAccessGallery,
      isSuperAdmin,
      navHrefs: navLinks.map((link) => link.href),
    }),
  );

  // Se não há links disponíveis para o usuário, redireciona para acesso negado
  useEffect(() => {
    if (
      !isLoading &&
      !entitlementsLoading &&
      roleResolved &&
      navLinks.length === 0 &&
      !isStaffUser &&
      !entitlements.legacyScoped &&
      !hasStoredAuth
    ) {
      window.location.href = "/acesso-negado";
    }
  }, [
    isLoading,
    entitlementsLoading,
    roleResolved,
    navLinks.length,
    isStaffUser,
    entitlements.legacyScoped,
    hasStoredAuth,
  ]);

  useEffect(() => {
    if (!sessionExpired) return;
    window.location.href = "/login";
  }, [sessionExpired]);

  if (
    !isLoading &&
    !entitlementsLoading &&
    roleResolved &&
    navLinks.length === 0 &&
    !isStaffUser &&
    !entitlements.legacyScoped &&
    !hasStoredAuth
  ) {
    return null;
  }

  // Nunca trava o Atendimento por entitlements lentos/falhos — mensagens
  // continuam chegando no webhook; o shell precisa abrir com fallback legado.
  const showBlockingLoader =
    !clientSessionReady ||
    ((isLoading || isLoadingPerms || !roleResolved) &&
      navLinks.length === 0 &&
      !isStaffUser &&
      !hasStoredAuth);

  if (showBlockingLoader) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 items-center justify-center">
        <AdminMenuRecovery />
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Overlay para mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar bg-gray-800/95 backdrop-blur-sm text-white w-60 sm:w-64 md:w-72 transform ${
          sidebarOpen ? "translate-x-0 open" : "-translate-x-full"
        } lg:translate-x-0 transition-transform duration-300 fixed lg:relative z-50 border-r border-gray-700/50 h-full`}
      >
        <div className="p-6 flex items-center gap-3 border-b border-gray-700/50">
          <div className="bg-white/10 p-2 rounded-xl">
            <Image
              src={logBrand}
              alt="Logo"
              width={32}
              height={32}
              className="rounded-lg"
            />
          </div>
          <span className="text-lg font-bold hidden lg:inline text-white">
            {isWhatsappHighlineScopedUser
              ? "Painel Admin"
              : isAnalista
                ? "Painel Analista"
                : userRole === "promoter" || userRole === "promoter-list"
                  ? "Painel Promoter"
                  : "Painel Admin"}
          </span>
        </div>

        {/* Indicador de Role */}
        <div className="px-6 py-3 border-b border-gray-700/50">
          <div className="flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                isAnalista
                  ? "bg-cyan-500"
                  : userRole === "admin"
                    ? "bg-blue-500"
                    : userRole === "promoter" || userRole === "promoter-list"
                      ? "bg-green-500"
                      : userRole === "gerente"
                        ? "bg-yellow-500"
                        : userRole === "recepção" ||
                            userRole === "recepcao" ||
                            userRole === "atendente"
                          ? "bg-purple-500"
                          : "bg-gray-500"
              }`}
            ></div>
            <span className="text-sm text-gray-300 capitalize">
              {isAnalista ? "Analista" : userRole}
            </span>
          </div>
        </div>

        <AdminSidebarNav
          items={navItems}
          pathname={pathname}
          onNavigate={() => setSidebarOpen(false)}
        />

        {/* Mensagem para Analista (acesso ao estabelecimento Pracinha do Seu Justino) */}
        {isAnalista && (
          <div className="p-4 mx-4 mt-4 bg-cyan-900/20 border border-cyan-700/30 rounded-lg">
            <p className="text-cyan-300 text-xs text-center">
              Acesso Analista: reservas, eventos, listas, painel, check-ins,
              funcionamento, cardápio e QR code do estabelecimento Pracinha do
              Seu Justino.
            </p>
          </div>
        )}
        {/* Mensagem para Promoters */}
        {!isAnalista &&
          (userRole === "promoter" || userRole === "promoter-list") && (
            <div className="p-4 mx-4 mt-4 bg-green-900/20 border border-green-700/30 rounded-lg">
              <p className="text-green-300 text-xs text-center">
                Você tem acesso ao gerenciamento do cardápio, eventos, reservas
                e QR code do seu estabelecimento.
              </p>
            </div>
          )}
      </aside>

      {/* Main Content */}
      <div className="admin-main-content flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white/95 backdrop-blur-sm flex justify-between items-center px-4 sm:px-6 lg:px-8 py-4 shadow-lg border-b border-gray-200/20 z-40 admin-header">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden text-gray-700 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <MdMenu size={24} />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-gray-800 admin-title">
              {getActiveLabel()}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <OrganizationSwitcher />
            <UserMenu />
          </div>
        </header>

        {/* O conteúdo da página ativa é renderizado aqui */}
        <AdminMenuRecovery />
        <main className="flex-1 overflow-y-auto sm:p-6 lg:p-8">
          {/* Page views admin: POST /api/action-logs (page_view_admin) em cada navegação */}
          <AdminPageViewLogger />
          <AdminPageGate>{children}</AdminPageGate>
        </main>
        <StaffAgentFloat />
      </div>
    </div>
  );
}
