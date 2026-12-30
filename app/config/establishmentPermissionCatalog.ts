/** Catálogo único de permissões UEP — Super Admin e /admin/users. */

export type EstablishmentPermissionKey =
  | "can_manage_reservations"
  | "can_create_edit_reservations"
  | "can_manage_checkins"
  | "can_manage_whatsapp"
  | "can_configure_ia"
  | "can_view_cardapio"
  | "can_create_cardapio"
  | "can_edit_cardapio"
  | "can_delete_cardapio"
  | "can_access_gallery"
  | "can_view_os"
  | "can_download_os"
  | "can_create_os"
  | "can_edit_os"
  | "can_view_operational_detail"
  | "can_create_operational_detail"
  | "can_edit_operational_detail"
  | "can_view_reports"
  | "can_access_justino360"
  | "can_manage_justino360"
  | "can_validate_justino360";

export type EstablishmentPermissionFlags = Record<EstablishmentPermissionKey, boolean>;

export type PermissionGroup = {
  id: string;
  title: string;
  description?: string;
  fields: { key: EstablishmentPermissionKey; label: string; hint?: string }[];
};

export const ESTABLISHMENT_PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "reservas",
    title: "Reservas",
    description: "Sistema de reservas, lista de espera e walk-ins.",
    fields: [
      { key: "can_manage_reservations", label: "Acessar módulo de reservas" },
      {
        key: "can_create_edit_reservations",
        label: "Criar, editar e excluir reservas / lista de espera",
        hint: "Desligado = só visualizar, check-in e alocar mesa",
      },
    ],
  },
  {
    id: "checkin",
    title: "Check-in",
    fields: [{ key: "can_manage_checkins", label: "Gerenciar check-ins e listas" }],
  },
  {
    id: "atendimento",
    title: "Atendimento (WhatsApp)",
    description: "Inbox de conversas, assumir atendimento e responder clientes.",
    fields: [{ key: "can_manage_whatsapp", label: "Acessar atendimento WhatsApp" }],
  },
  {
    id: "ia",
    title: "IA e automação",
    fields: [
      {
        key: "can_configure_ia",
        label: "Configurar e treinar IA do estabelecimento",
        hint: "Regras, FAQs, tom de voz e handoff humano",
      },
    ],
  },
  {
    id: "cardapio",
    title: "Cardápio",
    fields: [
      { key: "can_view_cardapio", label: "Ver cardápio" },
      { key: "can_create_cardapio", label: "Criar itens/categorias" },
      { key: "can_edit_cardapio", label: "Editar cardápio" },
      { key: "can_delete_cardapio", label: "Excluir itens do cardápio" },
      {
        key: "can_access_gallery",
        label: "Acessar galeria",
        hint: "Libera a galeria de imagens desta casa",
      },
    ],
  },
  {
    id: "eventos",
    title: "Eventos e OS",
    fields: [
      { key: "can_view_os", label: "Ver ordens de serviço (OS)" },
      { key: "can_download_os", label: "Baixar/exportar OS" },
      { key: "can_create_os", label: "Criar OS" },
      { key: "can_edit_os", label: "Editar OS de artista/banda/DJ" },
    ],
  },
  {
    id: "operacional",
    title: "Detalhes operacionais",
    fields: [
      { key: "can_view_operational_detail", label: "Ver detalhes operacionais" },
      { key: "can_create_operational_detail", label: "Criar detalhes operacionais" },
      { key: "can_edit_operational_detail", label: "Editar detalhes operacionais" },
    ],
  },
  {
    id: "relatorios",
    title: "Relatórios",
    fields: [{ key: "can_view_reports", label: "Ver relatórios e logs" }],
  },
  {
    id: "justino360",
    title: "Justino360",
    description: "Operação do Seu Justino — checklists, tarefas, ocorrências e mais.",
    fields: [
      { key: "can_access_justino360", label: "Acessar Justino360" },
      {
        key: "can_manage_justino360",
        label: "Gerenciar Justino360",
        hint: "Criar templates, comunicados, documentos e calendário",
      },
      {
        key: "can_validate_justino360",
        label: "Validar tarefas Justino360",
        hint: "Fechar o ciclo de tarefas e inspeções",
      },
    ],
  },
];

/** Grupo da UI UEP → módulo contratado da organização. */
export const PERMISSION_GROUP_MODULE: Record<string, string> = {
  reservas: "reservas",
  checkin: "checkin",
  atendimento: "whatsapp",
  ia: "whatsapp",
  cardapio: "cardapio",
  eventos: "eventos",
  operacional: "reservas",
  relatorios: "relatorios",
  justino360: "justino360",
};

export const PERMISSION_FIELD_MODULE: Record<EstablishmentPermissionKey, string> =
  Object.fromEntries(
    ESTABLISHMENT_PERMISSION_GROUPS.flatMap((g) =>
      g.fields.map((f) => [f.key, PERMISSION_GROUP_MODULE[g.id] || g.id]),
    ),
  ) as Record<EstablishmentPermissionKey, string>;

export function permissionGroupsForModules(
  moduleKeys?: string[] | null,
): PermissionGroup[] {
  if (!moduleKeys || moduleKeys.includes("*")) {
    return ESTABLISHMENT_PERMISSION_GROUPS;
  }
  const allowed = new Set(moduleKeys);
  return ESTABLISHMENT_PERMISSION_GROUPS.filter((g) =>
    allowed.has(PERMISSION_GROUP_MODULE[g.id] || g.id),
  );
}

export const ALL_ESTABLISHMENT_PERMISSION_KEYS: EstablishmentPermissionKey[] =
  ESTABLISHMENT_PERMISSION_GROUPS.flatMap((g) => g.fields.map((f) => f.key));

export function emptyEstablishmentPermissions(): EstablishmentPermissionFlags {
  return Object.fromEntries(
    ALL_ESTABLISHMENT_PERMISSION_KEYS.map((k) => [k, false]),
  ) as EstablishmentPermissionFlags;
}

export function cardapioOnlyPermissions(): EstablishmentPermissionFlags {
  return {
    ...emptyEstablishmentPermissions(),
    can_view_cardapio: true,
    can_create_cardapio: true,
    can_edit_cardapio: true,
    can_access_gallery: true,
  };
}

export function atendimentoOnlyPermissions(): EstablishmentPermissionFlags {
  return {
    ...emptyEstablishmentPermissions(),
    can_manage_whatsapp: true,
    can_manage_reservations: true,
    can_create_edit_reservations: false,
    can_manage_checkins: true,
    can_view_operational_detail: true,
  };
}

/** Só liga flags de atendimento — use com merge para não apagar o resto. */
export function additiveAtendimentoFlags(): Partial<EstablishmentPermissionFlags> {
  return {
    can_manage_whatsapp: true,
    can_manage_reservations: true,
    can_manage_checkins: true,
    can_view_operational_detail: true,
  };
}

export function additiveReservasFlags(): Partial<EstablishmentPermissionFlags> {
  return {
    can_manage_reservations: true,
    can_create_edit_reservations: true,
    can_manage_checkins: true,
  };
}

export function additiveCardapioFlags(): Partial<EstablishmentPermissionFlags> {
  return {
    can_view_cardapio: true,
    can_create_cardapio: true,
    can_edit_cardapio: true,
    can_access_gallery: true,
  };
}

export function additiveGalleryFlags(): Partial<EstablishmentPermissionFlags> {
  return {
    can_view_cardapio: true,
    can_access_gallery: true,
  };
}

export function mergePermissionFlags(
  base: EstablishmentPermissionFlags,
  patch: Partial<EstablishmentPermissionFlags>,
): EstablishmentPermissionFlags {
  return { ...base, ...patch };
}

export function fullOperationPermissions(): EstablishmentPermissionFlags {
  const all = emptyEstablishmentPermissions();
  for (const key of ALL_ESTABLISHMENT_PERMISSION_KEYS) {
    all[key] = true;
  }
  return all;
}

export function permissionFlagsFromRow(
  row: Partial<Record<EstablishmentPermissionKey, boolean | undefined>>,
): EstablishmentPermissionFlags {
  const base = emptyEstablishmentPermissions();
  for (const key of ALL_ESTABLISHMENT_PERMISSION_KEYS) {
    if (row[key] === true) base[key] = true;
    else if (key.startsWith("can_view_") || key === "can_download_os") {
      base[key] = row[key] !== false;
    } else if (
      key === "can_create_edit_reservations" ||
      key === "can_create_cardapio" ||
      key === "can_edit_cardapio" ||
      key === "can_access_gallery"
    ) {
      base[key] = row[key] !== false;
    }
  }
  if (row.can_manage_reservations && row.can_manage_whatsapp === undefined) {
    base.can_manage_whatsapp = true;
  }
  return base;
}

export function activePermissionLabels(
  row: Partial<Record<EstablishmentPermissionKey, boolean | undefined>>,
): string[] {
  const flags = permissionFlagsFromRow(row);
  return ESTABLISHMENT_PERMISSION_GROUPS.flatMap((g) =>
    g.fields.filter((f) => flags[f.key]).map((f) => f.label),
  );
}
