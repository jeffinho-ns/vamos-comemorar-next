import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  isEstablishmentMediaEnabled,
  isEstablishmentMediaEnabledFor,
  parseEstablishmentMediaAllowlist,
  shouldUseEstablishmentMediaCatalog,
  classifyEstablishmentMediaFlow,
  persistStoragePath,
  previewUrlFromStoragePath,
  mediaErrorMessage,
  assertCroppedBlobWithinLimit,
  withOrganizationHeader,
} from "../app/utils/establishmentMediaCore.ts";
import {
  canSeeGalleryNav,
  withGalleryNavLink,
} from "../app/utils/establishmentMediaNav.ts";
import {
  ESTABLISHMENT_PERMISSION_GROUPS,
  permissionFlagsFromRow,
} from "../app/config/establishmentPermissionCatalog.ts";
import {
  setActiveOrganizationId,
  readActiveOrganizationId,
} from "../app/utils/activeOrganization.ts";
import {
  resolveCardapioImageUrl,
  warmCardapioImageIndex,
  resetCardapioImageResolverForTests,
} from "../app/utils/cardapioImageResolver.ts";
import { resolvePublicImageUrl } from "../app/utils/publicImageUrl.ts";
import {
  isPrivateMediaPath,
  isSharedGalleryPath,
  SHARED_GALLERY_PREFIX_OPTIONS,
} from "../app/utils/legacyGallery.ts";
import { authHeaders } from "../app/utils/readAuthToken.ts";

test("flag da galeria permanece desligada por padrão", () => {
  assert.equal(isEstablishmentMediaEnabled(undefined), false);
  assert.equal(isEstablishmentMediaEnabled(""), false);
  assert.equal(isEstablishmentMediaEnabled("false"), false);
  assert.equal(isEstablishmentMediaEnabled("true"), true);
  const previous = process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED;
  delete process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED;
  assert.equal(isEstablishmentMediaEnabled(), false);
  if (previous === undefined) {
    delete process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED;
  } else {
    process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED = previous;
  }
});

test("allowlist da galeria permanece inerte com a flag desligada", () => {
  assert.equal(isEstablishmentMediaEnabledFor(100, "false", "100"), false);
  assert.equal(isEstablishmentMediaEnabledFor(100, undefined, "100"), false);
});

test("allowlist vazia não libera nenhuma casa quando a flag está ligada", () => {
  assert.equal(shouldUseEstablishmentMediaCatalog("true", ""), false);
  assert.equal(shouldUseEstablishmentMediaCatalog("true", undefined), false);
  assert.equal(isEstablishmentMediaEnabledFor(7, "true", ""), false);
  assert.equal(isEstablishmentMediaEnabledFor(100, "true", undefined), false);
  assert.deepEqual(parseEstablishmentMediaAllowlist(""), { status: "empty" });
  assert.deepEqual(parseEstablishmentMediaAllowlist(undefined), { status: "empty" });
});

test("allowlist inválida falha fechado e ninguém entra no fluxo novo", () => {
  for (const raw of ["abc", "10,abc", "1e2", "10.5", "0", "-3", "10,", ",10", "10,,11", "01"]) {
    assert.deepEqual(parseEstablishmentMediaAllowlist(raw), { status: "invalid" }, raw);
    assert.equal(shouldUseEstablishmentMediaCatalog("true", raw), false, raw);
    assert.equal(isEstablishmentMediaEnabledFor(10, "true", raw), false, raw);
  }
});

test("allowlist preenchida limita a galeria aos IDs canônicos listados", () => {
  assert.deepEqual(parseEstablishmentMediaAllowlist("100, 101"), { status: "ok", ids: [100, 101] });
  assert.equal(shouldUseEstablishmentMediaCatalog("true", "100,101"), true);
  assert.equal(isEstablishmentMediaEnabledFor(100, "true", "100"), true);
  assert.equal(isEstablishmentMediaEnabledFor(7, "true", "100"), false);
  assert.equal(isEstablishmentMediaEnabledFor(null, "true", "100"), false);
});

test("flag sozinha não concede o catálogo novo sem allowlist e sem API", () => {
  assert.equal(isEstablishmentMediaEnabled("true"), true);
  assert.equal(shouldUseEstablishmentMediaCatalog("true", ""), false);
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: true,
      allowlistIds: [100],
      listStatus: 200,
      listedIds: [],
      mappingStatus: 200,
      canonicalId: 100,
      assetsStatus: 200,
    }),
    "legacy",
  );
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: true,
      allowlistIds: [100],
      listStatus: 200,
      listedIds: [100],
      mappingStatus: 200,
      canonicalId: 100,
      assetsStatus: 403,
    }),
    "deny",
  );
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: true,
      allowlistIds: [100],
      listStatus: 200,
      listedIds: [100],
      mappingStatus: 200,
      canonicalId: 100,
      assetsStatus: 200,
    }),
    "scoped",
  );
});

test("casa fora da allowlist permanece no fluxo legado autorizado", () => {
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: true,
      allowlistIds: [100],
      listStatus: 200,
      listedIds: [100],
      mappingStatus: 404,
      canonicalId: null,
      assetsStatus: null,
    }),
    "legacy",
  );
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: false,
      allowlistIds: [100],
      listStatus: 200,
      listedIds: [100],
      mappingStatus: 200,
      canonicalId: 100,
      assetsStatus: 200,
    }),
    "legacy",
  );
});

test("API 404 de flag desligada mantém legado; 401/403/409 não abrem acervo global", () => {
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: true,
      allowlistIds: [100],
      listStatus: 404,
      listedIds: [],
      mappingStatus: null,
      canonicalId: null,
      assetsStatus: null,
    }),
    "legacy",
  );
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: true,
      allowlistIds: [100],
      listStatus: 403,
      listedIds: [],
      mappingStatus: null,
      canonicalId: null,
      assetsStatus: null,
    }),
    "deny",
  );
  assert.equal(
    classifyEstablishmentMediaFlow({
      catalogEnabled: true,
      allowlistIds: [100],
      listStatus: 200,
      listedIds: [100],
      mappingStatus: 200,
      canonicalId: 100,
      assetsStatus: 409,
    }),
    "deny",
  );
});

test("persistStoragePath grava object path e não URL absoluta quando o path existe", () => {
  assert.equal(
    persistStoragePath("media/establishments/12/abc.webp", "https://api.example/public/images/x"),
    "media/establishments/12/abc.webp",
  );
  assert.equal(
    persistStoragePath("/media/establishments/12/abc.webp"),
    "media/establishments/12/abc.webp",
  );
  assert.equal(
    persistStoragePath("https://cdn.example/old.jpg", "cardapio/items/legacy.png"),
    "cardapio/items/legacy.png",
  );
  assert.equal(
    persistStoragePath("https://api.agilizaiapp.com.br/public/images/media%2Festablishments%2F3%2Ffoto.webp"),
    "media/establishments/3/foto.webp",
  );
  assert.equal(
    persistStoragePath("https://firebasestorage.googleapis.com/v0/b/x/o/events%2Fa.jpg?alt=media"),
    "https://firebasestorage.googleapis.com/v0/b/x/o/events%2Fa.jpg?alt=media",
  );
});

test("previewUrlFromStoragePath usa o proxy /public/images", () => {
  assert.equal(
    previewUrlFromStoragePath("media/establishments/3/foto.webp", "http://localhost:3001/"),
    "http://localhost:3001/public/images/media%2Festablishments%2F3%2Ffoto.webp",
  );
});

test("mensagens de erro distinguem 403 e 409", () => {
  assert.match(mediaErrorMessage(403), /403/);
  assert.match(mediaErrorMessage(409, { error: "context_required" }), /context_required/);
  assert.match(mediaErrorMessage(404), /acervo global/);
});

test("blob recortado acima de 5 MB é recusado", () => {
  const ok = new Blob([new Uint8Array(16)]);
  assert.doesNotThrow(() => assertCroppedBlobWithinLimit(ok));
  const big = new Blob([new Uint8Array(5 * 1024 * 1024 + 1)]);
  assert.throws(() => assertCroppedBlobWithinLimit(big), /5 MB/);
});

test("authHeaders envia x-organization-id da organização ativa", () => {
  const storage = new Map<string, string>();
  const previousWindow = (globalThis as { window?: unknown }).window;
  const previousLocalStorage = (globalThis as { localStorage?: unknown }).localStorage;
  (globalThis as { window: { sessionStorage: Storage; localStorage: { getItem: (key: string) => string | null } } }).window = {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
      clear: () => storage.clear(),
      key: () => null,
      length: 0,
    },
    localStorage: {
      getItem: (key: string) => (key === "authToken" ? "token-teste" : null),
    },
  };
  setActiveOrganizationId(4);
  const headers = authHeaders() as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer token-teste");
  assert.equal(headers["x-organization-id"], "4");
  setActiveOrganizationId(null);
  const withoutOrg = authHeaders() as Record<string, string>;
  assert.equal(withoutOrg["x-organization-id"], undefined);
  (globalThis as { window?: unknown }).window = previousWindow;
  (globalThis as { localStorage?: unknown }).localStorage = previousLocalStorage;
});

test("x-organization-id só entra quando a org ativa existe", () => {
  const withoutOrg = withOrganizationHeader({ Authorization: "Bearer t" }, null);
  assert.equal(withoutOrg["x-organization-id"], undefined);
  const withOrg = withOrganizationHeader({ Authorization: "Bearer t" }, 42);
  assert.equal(withOrg["x-organization-id"], "42");
  const invalid = withOrganizationHeader({ Authorization: "Bearer t", "x-organization-id": "9" }, 0);
  assert.equal(invalid["x-organization-id"], undefined);
});

test("reaplicar a mesma organização após reload não dispara troca falsa", () => {
  const storage = new Map<string, string>([["activeOrganizationId", "3"]]);
  const previousWindow = (globalThis as { window?: unknown }).window;
  let dispatched = 0;
  (globalThis as { window: { sessionStorage: Storage; dispatchEvent: (event: Event) => boolean } }).window = {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
      clear: () => storage.clear(),
      key: () => null,
      length: 0,
    },
    dispatchEvent: () => {
      dispatched += 1;
      return true;
    },
  };
  setActiveOrganizationId(null);
  storage.set("activeOrganizationId", "3");
  dispatched = 0;
  setActiveOrganizationId(3);
  assert.equal(dispatched, 0);
  setActiveOrganizationId(8);
  assert.equal(dispatched, 1);
  (globalThis as { window?: unknown }).window = previousWindow;
});

test("troca de organização atualiza o ID ativo sem inventar org", () => {
  setActiveOrganizationId(null);
  assert.equal(readActiveOrganizationId(), null);
  setActiveOrganizationId(7);
  assert.equal(readActiveOrganizationId(), 7);
  setActiveOrganizationId(11);
  assert.equal(readActiveOrganizationId(), 11);
  setActiveOrganizationId(0);
  assert.equal(readActiveOrganizationId(), null);
});

test("entitlements e troca de organização enviam x-organization-id", () => {
  const context = readFileSync(new URL("../app/context/EntitlementsContext.tsx", import.meta.url), "utf8");
  const switcher = readFileSync(new URL("../app/components/admin/OrganizationSwitcher.tsx", import.meta.url), "utf8");
  const layout = readFileSync(new URL("../app/admin/layout.tsx", import.meta.url), "utf8");
  assert.match(context, /withOrganizationHeader/);
  assert.match(context, /readActiveOrganizationId/);
  assert.match(context, /selectOrganization/);
  assert.match(switcher, /contextRequired/);
  assert.match(layout, /OrganizationSwitcher/);
});

test("timeout de entitlements não promove o tenant a allowAll", () => {
  const context = readFileSync(new URL("../app/context/EntitlementsContext.tsx", import.meta.url), "utf8");
  assert.match(context, /Fail-closed/);
  assert.match(context, /setEntitlements\(DENY_ALL\);\s*setFailed\(!readSuperAdminFromCookie\(\)\)/);
  assert.doesNotMatch(
    context,
    /catch \{[\s\S]*setEntitlements\(ALLOW_ALL\);\s*setFailed\(!readSuperAdminFromCookie\(\)\)/,
  );
});

test("super admin vê a opção Acessar galeria no grupo Cardápio", () => {
  const cardapio = ESTABLISHMENT_PERMISSION_GROUPS.find((group) => group.id === "cardapio");
  assert.ok(cardapio);
  assert.equal(
    cardapio.fields.some((field) => field.key === "can_access_gallery" && field.label === "Acessar galeria"),
    true,
  );
  assert.equal(permissionFlagsFromRow({ can_view_cardapio: true }).can_access_gallery, true);
  assert.equal(permissionFlagsFromRow({ can_access_gallery: false }).can_access_gallery, false);
});

test("menu da galeria segue o conjunto de quem acessa o cardápio", () => {
  assert.equal(canSeeGalleryNav({ canAccessCardapio: true, isSuperAdmin: false }), true);
  assert.equal(canSeeGalleryNav({ canAccessCardapio: false, isSuperAdmin: true }), true);
  assert.equal(
    canSeeGalleryNav({
      canAccessCardapio: false,
      isSuperAdmin: false,
      navHrefs: ["/admin/cardapio"],
    }),
    true,
  );
  assert.equal(canSeeGalleryNav({ canAccessCardapio: false, isSuperAdmin: false }), false);
  assert.equal(
    canSeeGalleryNav({
      canAccessCardapio: true,
      canAccessGallery: false,
      isSuperAdmin: false,
    }),
    false,
  );

  const links = withGalleryNavLink(
    [{ href: "/admin/cardapio" }, { href: "/admin/guia" }],
    { href: "/admin/galeria" },
    true,
  );
  assert.deepEqual(links.map((link) => link.href), [
    "/admin/cardapio",
    "/admin/galeria",
    "/admin/guia",
  ]);
});

test("sidebar admin inclui Galeria antes de agrupar o menu", () => {
  const layout = readFileSync(new URL("../app/admin/layout.tsx", import.meta.url), "utf8");
  const galleryAt = layout.lastIndexOf("withGalleryNavLink(");
  const groupAt = layout.lastIndexOf("groupNavLinks(navLinks)");
  assert.ok(galleryAt >= 0, "layout precisa injetar o link da galeria");
  assert.ok(groupAt >= 0, "layout precisa agrupar os links da sidebar");
  assert.ok(
    galleryAt < groupAt,
    "Galeria precisa entrar em navLinks antes de groupNavLinks, senão a sidebar ignora o atalho",
  );
});

test("guarda da galeria espera as permissões do usuário antes de redirecionar", () => {
  const guard = readFileSync(new URL("../app/hooks/useRequireSaasModule.ts", import.meta.url), "utf8");
  assert.match(guard, /entitlementsLoading \|\| isLoading/);
});

test("pickers admin usam authHeaders cookie-first e não só localStorage", () => {
  const picker = readFileSync(new URL("../app/components/EstablishmentMediaPicker.tsx", import.meta.url), "utf8");
  const eventPicker = readFileSync(new URL("../app/components/EventMediaPicker.tsx", import.meta.url), "utf8");
  const placePicker = readFileSync(new URL("../app/components/PlaceMediaPicker.tsx", import.meta.url), "utf8");
  assert.match(picker, /requireMediaAuthHeaders/);
  assert.doesNotMatch(picker, /localStorage\.getItem\(["']authToken["']\)/);
  assert.match(eventPicker, /organizationId: entitlements\.organizationId/);
  assert.match(placePicker, /organizationId: entitlements\.organizationId/);
});

test("fetches admin da galeria legado enviam mediaAuthHeaders", () => {
  const files = [
    "../app/admin/galeria/page.tsx",
    "../app/admin/cardapio/page.tsx",
    "../app/components/events/AddEvent.tsx",
    "../app/components/EditEvent/EditEvent.tsx",
    "../app/components/DuplicateEvent/DuplicateEvent.tsx",
    "../app/components/ExecutiveEventModal.tsx",
  ];
  for (const relative of files) {
    const source = readFileSync(new URL(relative, import.meta.url), "utf8");
    assert.match(source, /mediaAuthHeaders/);
    assert.match(source, /gallery\/images|cardapio\/gallery\/images/);
  }
  const publicResolver = readFileSync(new URL("../app/utils/cardapioImageResolver.ts", import.meta.url), "utf8");
  assert.match(publicResolver, /gallery\/images\?limit=2000/);
  assert.doesNotMatch(publicResolver, /mediaAuthHeaders|authHeaders/);
});

test("cardápio admin envia auth em lixeira e pausas", () => {
  const source = readFileSync(new URL("../app/admin/cardapio/page.tsx", import.meta.url), "utf8");
  assert.match(source, /items\/trash`, \{ headers: authHeaders\(\) \}/);
  assert.match(source, /pause-schedules\/clear-for-items[\s\S]*authHeaders\(\)/);
  assert.match(source, /pause-schedules\/apply[\s\S]*authHeaders\(\)/);
});

test("middleware da galeria usa o mesmo conjunto de roles do cardápio", () => {
  const source = readFileSync(new URL("../app/utils/adminMiddlewareAccess.ts", import.meta.url), "utf8");
  const cardapio = source.match(/"\/admin\/cardapio":\s*\[([^\]]+)\]/);
  const galeria = source.match(/"\/admin\/galeria":\s*\[([^\]]+)\]/);
  assert.ok(cardapio && galeria);
  assert.equal(galeria[1], cardapio[1]);
  assert.match(galeria[1], /gerente/);
  assert.match(galeria[1], /admin/);
});

test("resolver público do cardápio cai no proxy quando o índice falha com 403", async () => {
  resetCardapioImageResolverForTests();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response(null, { status: 403 })) as typeof fetch;
  try {
    await warmCardapioImageIndex("http://127.0.0.1:3016/api/cardapio");
    const filenameUrl = resolveCardapioImageUrl("ABC123XYZ9_full.webp", "full");
    assert.match(filenameUrl, /127\.0\.0\.1:3016\/public\/images\//);
    assert.doesNotMatch(filenameUrl, /placeholder/);
    const objectPathUrl = resolveCardapioImageUrl("cardapio/items/foto.webp", "medium");
    assert.match(objectPathUrl, /\/public\/images\//);
    const cloudinaryUrl = resolveCardapioImageUrl(
      "https://res.cloudinary.com/demo/image/upload/v1/cardapio-agilizaiapp/ABC123XYZ9.webp",
    );
    assert.match(cloudinaryUrl, /\/public\/images\//);
    const storagePathUrl = resolveCardapioImageUrl("media/establishments/12/capa.webp");
    assert.match(storagePathUrl, /media%2Festablishments%2F12%2Fcapa\.webp/);
  } finally {
    globalThis.fetch = originalFetch;
    resetCardapioImageResolverForTests();
  }
});

test("storage_path público de eventos e casas usa /public/images", () => {
  const eventUrl = resolvePublicImageUrl("media/establishments/8/evento.webp", {
    apiBase: "http://localhost:3001",
    legacyBase: "https://grupoideiaum.com.br/cardapio-agilizaiapp/",
  });
  assert.equal(
    eventUrl,
    "http://localhost:3001/public/images/media%2Festablishments%2F8%2Fevento.webp",
  );
  const objectPath = resolvePublicImageUrl("events/ABC123_full.webp", {
    apiBase: "http://localhost:3001",
  });
  assert.match(objectPath, /\/public\/images\/events%2FABC123_full\.webp/);
  assert.equal(
    resolvePublicImageUrl("https://firebasestorage.googleapis.com/v0/b/x/o/a.jpg"),
    "https://firebasestorage.googleapis.com/v0/b/x/o/a.jpg",
  );
  assert.equal(
    resolvePublicImageUrl("banner.jpg", {
      legacyBase: "https://grupoideiaum.com.br/cardapio-agilizaiapp/",
    }),
    "https://grupoideiaum.com.br/cardapio-agilizaiapp/banner.jpg",
  );
});

test("uploads compartilhados com flag off não chamam uploadImage do Firebase", () => {
  const files = [
    "../app/admin/galeria/page.tsx",
    "../app/admin/cardapio/page.tsx",
    "../app/components/events/AddEvent.tsx",
    "../app/components/EditEvent/EditEvent.tsx",
    "../app/components/DuplicateEvent/DuplicateEvent.tsx",
    "../app/components/ExecutiveEventModal.tsx",
    "../app/components/places/placeModal.tsx",
    "../app/components/editPlace/editPlaceModal.tsx",
  ];
  for (const relative of files) {
    const source = readFileSync(new URL(relative, import.meta.url), "utf8");
    assert.match(source, /uploadSharedImageViaApi/);
    assert.doesNotMatch(source, /uploadImageToFirebase|from ["']@\/app\/services\/uploadService["']/);
    assert.doesNotMatch(source, /signInAnonymously/);
  }
  const profile = readFileSync(new URL("../app/components/profile/profile.tsx", import.meta.url), "utf8");
  const operational = readFileSync(new URL("../app/components/OperationalDetailsModal.tsx", import.meta.url), "utf8");
  assert.match(profile, /uploadService/);
  assert.match(operational, /uploadService/);
});

test("galeria legado lista pela API e exclui prefixos privados", () => {
  const galeria = readFileSync(new URL("../app/admin/galeria/page.tsx", import.meta.url), "utf8");
  assert.match(galeria, /\/api\/images\/list/);
  assert.match(galeria, /gallery\/images/);
  assert.doesNotMatch(galeria, /listImagePathsFromStoragePrefix/);
  assert.doesNotMatch(galeria, /value: "users"/);
  assert.equal(isPrivateMediaPath("users/profile/a.png"), true);
  assert.equal(isPrivateMediaPath("operational-details/x.webp"), true);
  assert.equal(isPrivateMediaPath("flyers/sol.webp"), true);
  assert.equal(isPrivateMediaPath("whatsapp/campanha.webp"), true);
  assert.equal(isPrivateMediaPath("migrations/x.webp"), true);
  assert.equal(isPrivateMediaPath("smoke-test/x.webp"), true);
  assert.equal(isSharedGalleryPath("cardapio/items/a.webp"), true);
  const sharedUpload = readFileSync(new URL("../app/utils/establishmentMedia.ts", import.meta.url), "utf8");
  assert.match(sharedUpload, /isPrivateMediaPath/);
  assert.equal(
    SHARED_GALLERY_PREFIX_OPTIONS.some((option) => option.value === "users" || option.value.startsWith("users")),
    false,
  );
});

test("logout limpa a organização ativa da sessão", () => {
  const session = readFileSync(new URL("../app/utils/authSession.ts", import.meta.url), "utf8");
  assert.match(session, /setActiveOrganizationId\(null\)/);
});

test("listagens globais e troca de organização reenviam x-organization-id", () => {
  const appContext = readFileSync(new URL("../app/context/AppContext.tsx", import.meta.url), "utf8");
  const entitlements = readFileSync(new URL("../app/context/EntitlementsContext.tsx", import.meta.url), "utf8");
  const commodities = readFileSync(new URL("../app/admin/commodities/page.tsx", import.meta.url), "utf8");
  const painel = readFileSync(new URL("../app/admin/painel-eventos/page.tsx", import.meta.url), "utf8");
  const events = readFileSync(new URL("../app/admin/events/page.tsx", import.meta.url), "utf8");
  assert.match(appContext, /authHeaders\(/);
  assert.match(appContext, /ORGANIZATION_CHANGED_EVENT/);
  assert.match(entitlements, /ORGANIZATION_CHANGED_EVENT|notifyOrganizationChanged|setActiveOrganizationId/);
  assert.match(commodities, /authHeaders\(/);
  assert.match(painel, /authHeaders\(/);
  assert.match(events, /authHeaders\(/);
});

test("refetch forçado do AppContext espera o pedido em voo", () => {
  const appContext = readFileSync(new URL("../app/context/AppContext.tsx", import.meta.url), "utf8");
  assert.match(appContext, /await inFlightRef\.current/);
  assert.match(appContext, /if \(!force\) return/);
});

test("eventos e painel recarregam ao trocar organização", () => {
  const events = readFileSync(new URL("../app/admin/events/page.tsx", import.meta.url), "utf8");
  const painel = readFileSync(new URL("../app/admin/painel-eventos/page.tsx", import.meta.url), "utf8");
  const reservas = readFileSync(new URL("../app/admin/reservas/page.tsx", import.meta.url), "utf8");
  assert.match(events, /ORGANIZATION_CHANGED_EVENT/);
  assert.match(painel, /ORGANIZATION_CHANGED_EVENT/);
  assert.match(reservas, /ORGANIZATION_CHANGED_EVENT/);
  assert.match(reservas, /authHeaders\(/);
});

test("criar place com flag ligada não exige placeId antes do POST", () => {
  const modal = readFileSync(new URL("../app/components/places/placeModal.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(modal, /Salve o local antes de enviar logo e fotos ao acervo/);
  assert.match(modal, /uploadSharedImageViaApi/);
});

test("superfícies admin não entram no catálogo só com a flag pública", () => {
  const files = [
    "../app/admin/galeria/page.tsx",
    "../app/admin/cardapio/page.tsx",
    "../app/components/events/AddEvent.tsx",
    "../app/components/EditEvent/EditEvent.tsx",
    "../app/components/DuplicateEvent/DuplicateEvent.tsx",
    "../app/components/ExecutiveEventModal.tsx",
    "../app/components/places/placeModal.tsx",
    "../app/components/editPlace/editPlaceModal.tsx",
    "../app/components/EventMediaPicker.tsx",
    "../app/components/PlaceMediaPicker.tsx",
  ];
  for (const relative of files) {
    const source = readFileSync(new URL(relative, import.meta.url), "utf8");
    assert.match(source, /shouldUseEstablishmentMediaCatalog|decideEstablishmentMediaFlow|isEstablishmentMediaEnabledFor/, relative);
    assert.doesNotMatch(
      source,
      /process\.env\.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED === ['"]true['"]/,
      relative,
    );
  }
  const galeria = readFileSync(new URL("../app/admin/galeria/page.tsx", import.meta.url), "utf8");
  assert.match(galeria, /shouldUseEstablishmentMediaCatalog/);
  assert.match(galeria, /listAuthorizedMediaEstablishments|decideEstablishmentMediaFlow/);
  assert.match(galeria, /LegacyGalleryPage/);
  const cardapio = readFileSync(new URL("../app/admin/cardapio/page.tsx", import.meta.url), "utf8");
  assert.match(cardapio, /decideEstablishmentMediaFlow/);
  assert.doesNotMatch(cardapio, /A galeria nova ainda não está habilitada para este estabelecimento/);
});

test("leitura do cardápio não habilita upload da galeria", () => {
  const access = readFileSync(new URL("../app/hooks/useSaasAccess.ts", import.meta.url), "utf8");
  const legacy = readFileSync(new URL("../app/hooks/useUserPermissions.ts", import.meta.url), "utf8");
  assert.match(access, /canEditCardapio: resolvePermission\("cardapio:update", legacy\.canEditCardapio\)/);
  assert.doesNotMatch(access, /canEditCardapio: resolvePermission\("cardapio:update", legacy\.canAccessCardapio\)/);
  assert.match(legacy, /can_create_cardapio === true \|\| p\.can_edit_cardapio === true/);
});

test("pickers confirmam a casa na API e não caem no acervo global após recusa", () => {
  const eventPicker = readFileSync(new URL("../app/components/EventMediaPicker.tsx", import.meta.url), "utf8");
  const placePicker = readFileSync(new URL("../app/components/PlaceMediaPicker.tsx", import.meta.url), "utf8");
  const picker = readFileSync(new URL("../app/components/EstablishmentMediaPicker.tsx", import.meta.url), "utf8");
  assert.match(eventPicker, /decideEstablishmentMediaFlow/);
  assert.match(placePicker, /decideEstablishmentMediaFlow/);
  assert.match(eventPicker, /fallback|legacy/);
  assert.match(picker, /aria-label="Página anterior"/);
  assert.match(picker, /aria-label="Próxima página"/);
  const crop = readFileSync(new URL("../app/components/ImageCropModal.tsx", import.meta.url), "utf8");
  assert.match(crop, /z-\[80\]/);
  assert.match(crop, /createPortal/);
  assert.match(crop, /min\(500px,\s*50vh\)|max-h-\[50vh\]|h-\[min\(500px/);
  assert.match(crop, /await onCropComplete/);
});

test("admin injeta token cookie-first e x-organization-id nas chamadas da API", async () => {
  const { mergeAdminApiHeaders, isAdminApiRequestUrl } = await import(
    "../app/utils/adminApiAuth.ts"
  );
  const storage = new Map<string, string>();
  const previousWindow = (globalThis as { window?: unknown }).window;
  const previousLocalStorage = (globalThis as { localStorage?: unknown }).localStorage;
  (globalThis as { window: { sessionStorage: Storage; localStorage: { getItem: (key: string) => string | null } } }).window = {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
      clear: () => storage.clear(),
      key: () => null,
      length: 0,
    },
    localStorage: {
      getItem: (key: string) => (key === "authToken" ? "cookie-or-storage-token" : null),
    },
  };
  setActiveOrganizationId(9);
  assert.equal(isAdminApiRequestUrl("https://api.agilizaiapp.com.br/api/places"), true);
  assert.equal(isAdminApiRequestUrl("/api/bars"), true);
  assert.equal(isAdminApiRequestUrl("/_next/static/chunk.js"), false);
  const merged = mergeAdminApiHeaders("https://api.agilizaiapp.com.br/api/places", {
    Authorization: "Bearer localStorage-only",
  });
  assert.equal(merged.get("Authorization"), "Bearer cookie-or-storage-token");
  assert.equal(merged.get("x-organization-id"), "9");
  const untouched = mergeAdminApiHeaders("https://firebasestorage.googleapis.com/v0/b/x", {
    Authorization: "Bearer keep",
  });
  assert.equal(untouched.get("x-organization-id"), null);
  const fromCookie = mergeAdminApiHeaders("https://api.agilizaiapp.com.br/api/restaurant-reservations");
  assert.equal(fromCookie.get("Authorization"), "Bearer cookie-or-storage-token");
  assert.equal(fromCookie.get("x-organization-id"), "9");
  const previousWindowForAnon = (globalThis as { window?: unknown }).window;
  (globalThis as { window: { sessionStorage: Storage; localStorage: { getItem: (key: string) => string | null } } }).window = {
    sessionStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0,
    },
    localStorage: { getItem: () => null },
  };
  const anonymous = mergeAdminApiHeaders("https://api.agilizaiapp.com.br/api/places");
  assert.equal(anonymous.get("Authorization"), null);
  assert.equal(anonymous.get("x-organization-id"), null);
  (globalThis as { window?: unknown }).window = previousWindowForAnon;
  setActiveOrganizationId(null);
  (globalThis as { window?: unknown }).window = previousWindow;
  (globalThis as { localStorage?: unknown }).localStorage = previousLocalStorage;
});

test("layout admin instala o interceptor e recarrega ao trocar organização", () => {
  const layout = readFileSync(new URL("../app/admin/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /installAdminApiAuthInterceptor/);
  assert.match(layout, /ORGANIZATION_CHANGED_EVENT/);
  assert.match(layout, /window\.location\.reload/);
});

test("check-in admin do QR envia autenticação", () => {
  const qrcode = readFileSync(new URL("../app/admin/qrcode/page.tsx", import.meta.url), "utf8");
  assert.match(qrcode, /authHeaders/);
  assert.match(qrcode, /\/api\/checkin/);
});

test("ocupação e check-in de reservas enviam autenticação", () => {
  const modal = readFileSync(new URL("../app/components/ReservationModal.tsx", import.meta.url), "utf8");
  const waitlist = readFileSync(new URL("../app/components/WaitlistModal.tsx", import.meta.url), "utf8");
  const allocate = readFileSync(new URL("../app/components/AllocateTableModal.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../app/admin/restaurant-reservations/page.tsx", import.meta.url), "utf8");
  assert.match(modal, /authHeaders\(\)/);
  assert.match(waitlist, /authHeaders\(\)/);
  assert.match(allocate, /authHeaders\(\)/);
  assert.match(page, /authHeaders\(\)/);
});

test("proxies de reservas e waitlist encaminham autenticação", () => {
  const waitlist = readFileSync(new URL("../app/api/waitlist/route.ts", import.meta.url), "utf8");
  const walkIns = readFileSync(new URL("../app/api/walk-ins/route.ts", import.meta.url), "utf8");
  const areas = readFileSync(new URL("../app/api/restaurant-areas/route.ts", import.meta.url), "utf8");
  const forward = readFileSync(new URL("../app/utils/forwardAuth.ts", import.meta.url), "utf8");
  assert.match(waitlist, /forwardAuthHeaders/);
  assert.match(walkIns, /forwardAuthHeaders/);
  assert.match(areas, /forwardAuthHeaders/);
  assert.match(forward, /x-organization-id/);
});

test("galeria por casa abre modal da imagem com copiar, editar, recortar, filtros e excluir", () => {
  const galeria = readFileSync(new URL("../app/admin/galeria/page.tsx", import.meta.url), "utf8");
  const picker = readFileSync(new URL("../app/components/EstablishmentMediaPicker.tsx", import.meta.url), "utf8");
  const modal = readFileSync(new URL("../app/components/EstablishmentMediaAssetModal.tsx", import.meta.url), "utf8");
  const media = readFileSync(new URL("../app/utils/establishmentMediaAssets.ts", import.meta.url), "utf8");
  const crop = readFileSync(new URL("../app/components/ImageCropModal.tsx", import.meta.url), "utf8");
  assert.match(galeria, /mode=["']manage["']/);
  assert.match(picker, /mode === ["']manage["']/);
  assert.match(picker, /EstablishmentMediaAssetModal/);
  assert.match(modal, /Copiar caminho/);
  assert.match(modal, /Editar/);
  assert.match(modal, /Recortar/);
  assert.match(modal, /Filtros/);
  assert.match(modal, /Excluir/);
  assert.match(modal, /Confirmar exclusão/);
  assert.match(modal, /storage_path/);
  assert.match(modal, /deleteEstablishmentAsset/);
  assert.match(modal, /initialShowFilters/);
  assert.match(media, /export async function deleteEstablishmentAsset/);
  assert.match(media, /method: ["']DELETE["']/);
  assert.match(crop, /initialShowFilters/);
  assert.match(crop, /crossOrigin = ["']anonymous["']/);
  assert.doesNotMatch(crop, /setTimeout\(\(\) => \{\s*handleSave\(\);/);
});

test("páginas públicas do cardápio aquecem a mesma base local e não enviam token", () => {
  const slug = readFileSync(new URL("../app/cardapio/[slug]/page.tsx", import.meta.url), "utf8");
  const listing = readFileSync(new URL("../app/cardapio/page.tsx", import.meta.url), "utf8");
  const resolver = readFileSync(new URL("../app/utils/cardapioImageResolver.ts", import.meta.url), "utf8");
  assert.match(slug, /warmCardapioImageIndex\(API_BASE_URL\)/);
  assert.doesNotMatch(slug, /CARDAPIO_IMAGE_API/);
  assert.match(listing, /cardapioPublicApiBase/);
  assert.doesNotMatch(resolver, /mediaAuthHeaders|authHeaders|headers:\s*\{/);
  const publicEvent = readFileSync(new URL("../app/eventos/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(publicEvent, /resolvePublicImageUrl/);
  assert.doesNotMatch(publicEvent, /mediaAuthHeaders|authHeaders/);
});
