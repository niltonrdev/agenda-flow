import { caminhoOAuthResultado } from "@/lib/urls-app";

/** Identidade do app iOS. Não confundir com o cookie OAuth da web. */

export const BUNDLE_ID_IOS = "com.niltonrdev.agendainteligente";
export const NOME_EXIBIDO_IOS = "Agenda Inteligente";
/** Mesmo valor do bundle ID — callback da ASWebAuthenticationSession. */
export const ESQUEMA_URL_IOS = BUNDLE_ID_IOS;
export const HOST_PRODUCAO = "agendainteligente.net.br";
export const ORIGEM_PRODUCAO = `https://${HOST_PRODUCAO}`;

/** Placeholder até o Nilton colar o Team ID da conta Apple Developer. */
export const APPLE_TEAM_ID_PLACEHOLDER = "TEAM_ID";

export const CAMINHO_OAUTH_NATIVO = "/app/oauth-nativo";
export const CAMINHO_AASA = "/.well-known/apple-app-site-association";

export function appleAppId(teamId: string = APPLE_TEAM_ID_PLACEHOLDER): string {
  return `${teamId}.${BUNDLE_ID_IOS}`;
}

export function urlInicioOAuthNativo(origem: string): string {
  return `${origem.replace(/\/$/, "")}/api/auth/google?nativo=1`;
}

export function urlTrocaOAuth(origem: string): string {
  return `${origem.replace(/\/$/, "")}/api/auth/google/troca`;
}

export function urlUniversalOAuthNativo(origem: string, ticket: string): string {
  const base = `${origem.replace(/\/$/, "")}${CAMINHO_OAUTH_NATIVO}`;
  return `${base}?ticket=${encodeURIComponent(ticket)}`;
}

export function urlEsquemaOAuthNativo(
  resultado: "ok" | "falha" | "negado" | "host",
  ticket?: string,
): string {
  const params = new URLSearchParams();
  params.set("google", resultado);
  if (ticket) params.set("ticket", ticket);
  return `${ESQUEMA_URL_IOS}://oauth?${params.toString()}`;
}

export function ticketDaUrlDeRetorno(url: string): string | null {
  const query = queryDaUrlFlexivel(url);
  const ticket = query.get("ticket")?.trim();
  return ticket ? ticket : null;
}

export function resultadoOAuthDaUrlDeRetorno(
  url: string,
): "ok" | "falha" | "negado" | "host" | null {
  const valor = queryDaUrlFlexivel(url).get("google");
  if (valor === "ok" || valor === "falha" || valor === "negado" || valor === "host") {
    return valor;
  }
  return null;
}

function queryDaUrlFlexivel(url: string): URLSearchParams {
  try {
    return new URL(url).searchParams;
  } catch {
    const interrogacao = url.indexOf("?");
    if (interrogacao < 0) return new URLSearchParams();
    return new URLSearchParams(url.slice(interrogacao + 1));
  }
}

export function destinoAposCallbackOAuth(opcoes: {
  nativo: boolean;
  origem: string;
  resultado: "ok" | "falha" | "negado" | "host";
  ticket?: string;
}): string {
  if (opcoes.nativo) {
    // Esquema customizado: a ASWebAuthenticationSession fecha a folha sozinha.
    return urlEsquemaOAuthNativo(opcoes.resultado, opcoes.ticket);
  }
  return `${opcoes.origem.replace(/\/$/, "")}${caminhoOAuthResultado(opcoes.resultado)}`;
}
