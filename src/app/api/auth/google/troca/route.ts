import { comCachePrivado } from "@/lib/cabecalhos-privados";
import { pedidoDeEscritaSeguro } from "@/lib/csrf";
import {
  cookiesOAuth,
  credencialGoogleConfigurada,
  opcoesCookieSessaoAgora,
  segredoDaSessao,
} from "@/lib/google-oauth";
import { RATE_OAUTH_POR_MINUTO } from "@/lib/limites";
import { chaveCliente, consumirRateLimit } from "@/lib/rate-limit";
import { consumirTicketTroca } from "@/lib/ticket-oauth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limite = consumirRateLimit(
    `oauth-troca:${chaveCliente(request)}`,
    RATE_OAUTH_POR_MINUTO,
  );
  if (!limite.ok) {
    return comCachePrivado(
      NextResponse.json(
        { ok: false, erro: "Muitas tentativas. Espere um pouco e tente de novo." },
        { status: 429, headers: { "Retry-After": String(limite.retryAfterS) } },
      ),
    );
  }

  if (!pedidoDeEscritaSeguro(request)) {
    return comCachePrivado(
      NextResponse.json({ ok: false, erro: "Pedido rejeitado." }, { status: 403 }),
    );
  }

  if (!credencialGoogleConfigurada()) {
    return comCachePrivado(
      NextResponse.json(
        { ok: false, erro: "O servidor ainda não está pronto para o Google." },
        { status: 501 },
      ),
    );
  }

  let corpo: { ticket?: unknown };
  try {
    corpo = (await request.json()) as { ticket?: unknown };
  } catch {
    return comCachePrivado(
      NextResponse.json({ ok: false, erro: "JSON inválido." }, { status: 400 }),
    );
  }

  if (typeof corpo.ticket !== "string" || corpo.ticket.trim() === "") {
    return comCachePrivado(
      NextResponse.json({ ok: false, erro: "Ticket ausente." }, { status: 400 }),
    );
  }

  let sessao: string | null = null;
  try {
    sessao = consumirTicketTroca(corpo.ticket.trim(), segredoDaSessao());
  } catch {
    sessao = null;
  }

  if (!sessao) {
    return comCachePrivado(
      NextResponse.json(
        { ok: false, erro: "Ticket inválido ou já usado." },
        { status: 400 },
      ),
    );
  }

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(cookiesOAuth.sessao, sessao, opcoesCookieSessaoAgora());
  return comCachePrivado(resposta);
}
