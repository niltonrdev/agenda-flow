import { cifrarValor, decifrarValor } from "@/lib/criptografia";
import { randomBytes } from "node:crypto";

/** 90 s — o Dono volta do Safari e a WebView troca o ticket na hora. */
export const TTL_TICKET_TROCA_MS = 90_000;

const usados = new Set<string>();

export type TicketTroca = {
  sessaoCifrada: string;
  expiraEmMs: number;
  jti: string;
};

export function emitirTicketTroca(
  sessaoCifrada: string,
  secret: string,
  agora = Date.now(),
): string {
  const payload: TicketTroca = {
    sessaoCifrada,
    expiraEmMs: agora + TTL_TICKET_TROCA_MS,
    jti: randomBytes(16).toString("hex"),
  };
  return cifrarValor(JSON.stringify(payload), secret);
}

/**
 * Valida o ticket cifrado no servidor, marca o jti como usado neste isolado
 * e devolve a sessão já cifrada para gravar no cookie da WebView.
 * Sem Redis: o blob é autocontido (funciona entre instâncias da Vercel);
 * o uso único é best-effort por isolado + TTL curto.
 */
export function consumirTicketTroca(
  ticket: string,
  secret: string,
  agora = Date.now(),
): string | null {
  const valor = decifrarValor(ticket, secret);
  if (!valor) return null;
  let parsed: Partial<TicketTroca>;
  try {
    parsed = JSON.parse(valor) as Partial<TicketTroca>;
  } catch {
    return null;
  }
  if (
    typeof parsed.sessaoCifrada !== "string" ||
    typeof parsed.expiraEmMs !== "number" ||
    typeof parsed.jti !== "string" ||
    parsed.jti.length < 16
  ) {
    return null;
  }
  if (parsed.expiraEmMs <= agora) return null;
  if (usados.has(parsed.jti)) return null;
  usados.add(parsed.jti);
  return parsed.sessaoCifrada;
}

export function resetarTicketsParaTestes(): void {
  usados.clear();
}
