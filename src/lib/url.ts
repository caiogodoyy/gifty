/** Domínio da loja para exibir ("amazon.com.br"), sem "www."; null se o link não for http(s) válido. */
export function storeDomain(url: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
