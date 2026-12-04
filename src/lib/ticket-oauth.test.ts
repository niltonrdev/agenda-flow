import { serializarSessao } from "@/lib/google-oauth";
import {
  consumirTicketTroca,
  emitirTicketTroca,
  resetarTicketsParaTestes,
  TTL_TICKET_TROCA_MS,
} from "@/lib/ticket-oauth";
import { afterEach, describe, expect, it } from "vitest";

const SECRET = "segredo-de-teste-com-32-bytes-ok!";

afterEach(() => {
  resetarTicketsParaTestes();
});

describe("ticket de troca OAuth (nativo)", () => {
  it("emite um blob cifrado e devolve a sessão uma vez", () => {
    const agora = 1_700_000_000_000;
    const sessao = serializarSessao(
      {
        accessToken: "at-secreto",
        refreshToken: "rt-secreto",
        expiraEmMs: agora + 3_600_000,
      },
      SECRET,
      agora,
    );
    const ticket = emitirTicketTroca(sessao, SECRET, agora);
    expect(ticket.startsWith("v1.")).toBe(true);
    expect(ticket).not.toContain("at-secreto");
    expect(ticket).not.toContain("rt-secreto");
    expect(consumirTicketTroca(ticket, SECRET, agora + 1_000)).toBe(sessao);
    expect(consumirTicketTroca(ticket, SECRET, agora + 2_000)).toBeNull();
  });

  it("rejeita ticket adulterado, de outro segredo ou vencido", () => {
    const agora = 1_000;
    const ticket = emitirTicketTroca("pacote-sessao", SECRET, agora);
    expect(consumirTicketTroca(ticket, "outro-segredo-com-32-bytes-ok!!", agora)).toBe(
      null,
    );
    expect(consumirTicketTroca(ticket.slice(0, -2) + "xx", SECRET, agora)).toBe(
      null,
    );
    expect(
      consumirTicketTroca(ticket, SECRET, agora + TTL_TICKET_TROCA_MS + 1),
    ).toBeNull();
  });
});
