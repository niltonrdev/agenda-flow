import { lembreteAposConfirmacao } from "@/lib/lembrete-nativo";
import { describe, expect, it } from "vitest";

describe("lembrete nativo após Confirmação", () => {
  it("agenda 15 minutos antes de um Pontual futuro", () => {
    const inicio = "2030-03-10T15:00:00.000-03:00";
    const agora = Date.parse("2030-03-10T12:00:00.000-03:00");
    const lembrete = lembreteAposConfirmacao(
      {
        acao: "marcar_pontual",
        titulo: "Reunião com a Ana",
        inicio,
        fim: "2030-03-10T16:00:00.000-03:00",
      },
      agora,
    );
    expect(lembrete).toEqual({
      id: expect.any(Number),
      titulo: "Reunião com a Ana",
      corpo: "Compromisso em 15 minutos.",
      emMs: Date.parse(inicio) - 15 * 60 * 1000,
    });
  });

  it("não agenda o passado, cancelamento nem escolha ambígua", () => {
    const agora = Date.parse("2030-03-10T15:10:00.000-03:00");
    expect(
      lembreteAposConfirmacao(
        {
          acao: "marcar_pontual",
          titulo: "Já começou",
          inicio: "2030-03-10T15:00:00.000-03:00",
          fim: "2030-03-10T16:00:00.000-03:00",
        },
        agora,
      ),
    ).toBeNull();
    expect(
      lembreteAposConfirmacao(
        {
          acao: "cancelar_pontual",
          id: "1",
          titulo: "X",
          inicio: "2030-03-10T16:00:00.000-03:00",
          fim: "2030-03-10T17:00:00.000-03:00",
        },
        agora,
      ),
    ).toBeNull();
    expect(lembreteAposConfirmacao(null, agora)).toBeNull();
  });
});
