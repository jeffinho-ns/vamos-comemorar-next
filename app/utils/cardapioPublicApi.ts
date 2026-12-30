/** Base pública do cardápio: localhost usa a API local das demais chamadas da página. */

export function cardapioPublicApiBase(): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "127.0.0.1" || host === "localhost") {
      return "http://127.0.0.1:3016/api/cardapio";
    }
  }
  return "https://api.agilizaiapp.com.br/api/cardapio";
}
