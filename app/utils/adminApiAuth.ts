/**
 * Interceptor das chamadas autenticadas do admin.
 * Garante cookie-first e x-organization-id mesmo quando a tela ainda monta
 * Authorization só com localStorage. Páginas públicas não usam este módulo.
 */

import { authHeaders } from "./readAuthToken";

export function isAdminApiRequestUrl(url: string): boolean {
  const value = String(url || "").trim();
  if (!value || value.includes("/_next/")) return false;
  if (value.startsWith("/api/")) return true;
  try {
    const parsed = new URL(value, "http://localhost");
    return parsed.pathname.startsWith("/api/");
  } catch {
    return /\/api\//.test(value);
  }
}

export function mergeAdminApiHeaders(url: string, initHeaders?: HeadersInit): Headers {
  const headers = new Headers(initHeaders);
  if (!isAdminApiRequestUrl(url)) return headers;
  const auth = authHeaders() as Record<string, string>;
  if (auth.Authorization) {
    headers.set("Authorization", auth.Authorization);
  } else if (!headers.has("Authorization")) {
    return headers;
  }
  if (auth["x-organization-id"]) {
    headers.set("x-organization-id", auth["x-organization-id"]);
  } else {
    headers.delete("x-organization-id");
  }
  return headers;
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}

export function installAdminApiAuthInterceptor(): () => void {
  if (typeof window === "undefined" || typeof window.fetch !== "function") {
    return () => {};
  }
  const original = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = requestUrl(input);
    if (!isAdminApiRequestUrl(url)) {
      return original(input, init);
    }
    const headers = mergeAdminApiHeaders(
      url,
      init?.headers || (input instanceof Request ? input.headers : undefined),
    );
    if (input instanceof Request) {
      return original(new Request(input, { ...init, headers }));
    }
    return original(input, { ...init, headers });
  };
  return () => {
    window.fetch = original;
  };
}
