import { comCachePrivado } from "@/lib/cabecalhos-privados";
import {
  cookiesOAuth,
  credencialGoogleConfigurada,
  decidirRedirectOAuth,
  obterIdentidadeGoogle,
  opcoesCookieApagado,
  opcoesCookieSessaoAgora,
  segredoDaSessao,
  serializarSessao,
  trocarCodigoPorTokens,
} from "@/lib/google-oauth";
import { destinoAposCallbackOAuth } from "@/lib/ios-nativo";
import { emitirTicketTroca } from "@/lib/ticket-oauth";
import { caminhoOAuthResultado } from "@/lib/urls-app";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function redirectOAuth(
  origem: string,
  nativo: boolean,
  resultado: "ok" | "falha" | "negado" | "host",
  ticket?: string,
): NextResponse {
  const destino = nativo
    ? destinoAposCallbackOAuth({ nativo: true, origem, resultado, ticket })
    : new URL(caminhoOAuthResultado(resultado), origem).toString();
  // Esquema customizado (com.niltonrdev.agendainteligente://) não passa em NextResponse.redirect.
  const resposta = destino.startsWith("http")
    ? NextResponse.redirect(destino)
    : new NextResponse(null, { status: 302, headers: { Location: destino } });
  resposta.cookies.set(
    cookiesOAuth.nativo,
    "",
    opcoesCookieApagado(cookiesOAuth.opcoesNativo),
  );
  resposta.cookies.set(
    cookiesOAuth.state,
    "",
    opcoesCookieApagado(cookiesOAuth.opcoesState),
  );
  return comCachePrivado(resposta);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origem = url.origin;
  const jar = await cookies();
  const nativo = jar.get(cookiesOAuth.nativo)?.value === "1";
  const erroAuth = url.searchParams.get("error");
  if (erroAuth) {
    return redirectOAuth(origem, nativo, "negado");
  }

  if (!credencialGoogleConfigurada()) {
    return redirectOAuth(origem, nativo, "falha");
  }

  const decisao = decidirRedirectOAuth(origem);
  if (!decisao.ok) {
    return redirectOAuth(origem, nativo, "host");
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const stateEsperado = jar.get(cookiesOAuth.state)?.value;

  if (!code || !state || !stateEsperado || state !== stateEsperado) {
    return redirectOAuth(origem, nativo, "falha");
  }

  try {
    const tokens = await trocarCodigoPorTokens({
      code,
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      redirectUri: decisao.uri,
    });
    if (!tokens.refreshToken) {
      const consent = nativo
        ? "/api/auth/google?consent=1&nativo=1"
        : "/api/auth/google?consent=1";
      return comCachePrivado(NextResponse.redirect(new URL(consent, origem)));
    }

    let email: string | null = null;
    try {
      email = await obterIdentidadeGoogle({ accessToken: tokens.accessToken });
    } catch {
      email = null;
    }

    const sessaoCifrada = serializarSessao({ ...tokens, email }, segredoDaSessao());
    const ticket = nativo ? emitirTicketTroca(sessaoCifrada, segredoDaSessao()) : undefined;
    const resposta = redirectOAuth(origem, nativo, "ok", ticket);
    resposta.cookies.set(
      cookiesOAuth.sessao,
      sessaoCifrada,
      opcoesCookieSessaoAgora(),
    );
    return resposta;
  } catch {
    return redirectOAuth(origem, nativo, "falha");
  }
}
