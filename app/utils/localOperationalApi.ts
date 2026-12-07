/** No localhost, a sessão operacional da casa contratada fala com a API isolada. */
export function operationalApiBase(token: string | null): string | null {
  if (typeof window === "undefined" || !token) return null;
  const host = window.location.hostname;
  if (host !== "127.0.0.1" && host !== "localhost") return null;
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))) as { token_use?: string };
    if (payload.token_use !== "operations") return null;
  } catch {
    return null;
  }
  return "http://127.0.0.1:3016";
}
