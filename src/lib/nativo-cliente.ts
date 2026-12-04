export function hrefEhLoginGoogle(href: string): boolean {
  if (!href) return false;
  if (href.startsWith("/api/auth/google")) {
    const path = href.split("?")[0];
    return path === "/api/auth/google";
  }
  try {
    const url = new URL(href, "https://agendainteligente.net.br");
    return url.pathname === "/api/auth/google";
  } catch {
    return false;
  }
}

export function deveInterceptarCliqueNativo(
  href: string,
  nativo: boolean,
): "login" | "calshow" | null {
  if (!nativo) return null;
  if (hrefEhLoginGoogle(href)) return "login";
  if (/^calshow:/i.test(href.trim())) return "calshow";
  return null;
}
