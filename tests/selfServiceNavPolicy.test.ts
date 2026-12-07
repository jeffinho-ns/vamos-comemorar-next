import assert from "node:assert/strict";
import test from "node:test";
import {
  keepSelfServiceModulePages,
  resolveAdminNav,
  selfServiceGateAllows,
} from "../app/config/selfServiceNavPolicy.ts";

const links = [
  { href: "/admin" },
  { href: "/admin/restaurant-reservations" },
  { href: "/admin/cardapio" },
  { href: "/admin/users" },
  { href: "/admin/equipe" },
  { href: "/admin/estabelecimentos" },
  { href: "/admin/whatsapp" },
  { href: "/admin/enterprise" },
];

function legacyCardapioOnly<T extends { href: string }>(input: T[]): T[] {
  return input.filter((link) => link.href === "/admin/cardapio" || link.href === "/admin/users");
}

test("flag desligada preserva o filtro legado mesmo em organização self-service", () => {
  const result = resolveAdminNav(links, legacyCardapioOnly, {
    enabled: false,
    commercialMode: "self_service",
    isAccountAdmin: true,
    modules: ["cardapio"],
  });
  assert.deepEqual(result.map((link) => link.href), ["/admin/cardapio", "/admin/users"]);
});

test("cliente gerenciado não muda de navegação com a flag ligada", () => {
  const result = resolveAdminNav(links, legacyCardapioOnly, {
    enabled: true,
    commercialMode: "managed",
    isAccountAdmin: true,
    modules: ["cardapio"],
  });
  assert.deepEqual(result.map((link) => link.href), ["/admin/cardapio", "/admin/users"]);
});

test("cardápio self-service ganha painel e conta sem ganhar reservas ou WhatsApp", () => {
  const result = resolveAdminNav(links, legacyCardapioOnly, {
    enabled: true,
    commercialMode: "self_service",
    isAccountAdmin: true,
    modules: ["cardapio"],
  });
  const hrefs = result.map((link) => link.href);
  assert.equal(hrefs.includes("/admin"), true);
  assert.equal(hrefs.includes("/admin/cardapio"), true);
  assert.equal(hrefs.includes("/admin/enterprise"), true);
  assert.equal(hrefs.includes("/admin/equipe"), false);
  assert.equal(hrefs.includes("/admin/restaurant-reservations"), false);
  assert.equal(hrefs.includes("/admin/whatsapp"), false);
});

test("usuário sem ser account admin não recebe gestão de equipe", () => {
  const result = resolveAdminNav(
    links,
    (input) => input.filter((link) => link.href === "/admin/cardapio"),
    {
      enabled: true,
      commercialMode: "self_service",
      isAccountAdmin: false,
      modules: ["cardapio"],
    },
  );
  const hrefs = result.map((link) => link.href);
  assert.equal(hrefs.includes("/admin"), true);
  assert.equal(hrefs.includes("/admin/cardapio"), true);
  assert.equal(hrefs.includes("/admin/equipe"), false);
  assert.equal(hrefs.includes("/admin/users"), false);
  assert.equal(hrefs.includes("/admin/enterprise"), false);
});

test("gate self-service libera empresa e não libera equipe", () => {
  assert.equal(
    selfServiceGateAllows("/admin/enterprise", {
      enabled: true,
      commercialMode: "self_service",
      isAccountAdmin: true,
    }),
    true,
  );
  assert.equal(
    selfServiceGateAllows("/admin/equipe", {
      enabled: true,
      commercialMode: "self_service",
      isAccountAdmin: true,
    }),
    false,
  );
  assert.equal(
    selfServiceGateAllows("/admin/enterprise", {
      enabled: false,
      commercialMode: "self_service",
      isAccountAdmin: true,
    }),
    false,
  );
});

test("casa self-service só vê o admin do módulo contratado", () => {
  const broad = [
    { href: "/admin/cardapio" },
    { href: "/admin/galeria" },
    { href: "/admin/restaurant-reservations" },
    { href: "/admin/gifts" },
    { href: "/admin/guia" },
    { href: "/admin/workdays" },
    { href: "/admin/whatsapp" },
  ];
  const result = keepSelfServiceModulePages(broad, {
    commercialMode: "self_service",
    modules: ["cardapio", "reservas"],
    isAccountAdmin: false,
  });
  assert.deepEqual(
    result.map((link) => link.href),
    ["/admin/cardapio", "/admin/restaurant-reservations"],
  );
});

test("cliente gerenciado conserva brindes e guia", () => {
  const broad = [{ href: "/admin/gifts" }, { href: "/admin/guia" }];
  const result = keepSelfServiceModulePages(broad, {
    commercialMode: "managed",
    modules: ["reservas"],
  });
  assert.deepEqual(
    result.map((link) => link.href),
    ["/admin/gifts", "/admin/guia"],
  );
});
