import { criarCalendarioEmMemoria } from "@/adapters/calendario-em-memoria";
import { processarTurno } from "@/domain/entrada-conversa";
import { FUSO_DONO } from "@/domain/fuso";
import { RESPOSTA_NAO_ENTENDI, RESPOSTA_SEM_CONTEXTO } from "@/domain/formatar-resposta";
import { interpretarMensagem } from "@/domain/interpretador";
import type { Compromisso } from "@/domain/compromisso";
import { DateTime } from "luxon";
import { describe, expect, it } from "vitest";

/** Segunda-feira 21/12/2026, Brasília — data de referência da bateria V2. */
const AGORA = DateTime.fromObject(
  { year: 2026, month: 12, day: 21, hour: 10, minute: 0 },
  { zone: FUSO_DONO },
);

function pontual(
  id: string,
  titulo: string,
  inicio: string,
  fim: string,
): Compromisso {
  return { id, tipo: "pontual", titulo, inicio, fim };
}

function periodo(
  id: string,
  titulo: string,
  primeiroDia: string,
  ultimoDia: string,
): Compromisso {
  return { id, tipo: "periodo", titulo, primeiroDia, ultimoDia };
}

describe("V2 PR1 — 32 frases (referência 2026-12-21)", () => {
  it("1: Tenho algo pra amanhã ? → 22/12/2026", async () => {
    expect(interpretarMensagem("Tenho algo pra amanhã ?", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-12-22",
    });
    const saida = await processarTurno(
      { mensagem: "Tenho algo pra amanhã ?", agora: AGORA },
      criarCalendarioEmMemoria(),
    );
    expect(saida.texto).toMatch(/22 de dezembro/i);
    expect(saida.texto).not.toBe(RESPOSTA_NAO_ENTENDI);
    expect(saida.diaParaCalendario).toBe("2026-12-22");
  });

  it("2: Eu tenho compromisso amanhã? → 22/12/2026", async () => {
    expect(interpretarMensagem("Eu tenho compromisso amanhã?", AGORA)).toMatchObject({
      tipo: "consulta_dia",
      dia: "2026-12-22",
    });
    const saida = await processarTurno(
      { mensagem: "Eu tenho compromisso amanhã?", agora: AGORA },
      criarCalendarioEmMemoria(),
    );
    expect(saida.diaParaCalendario).toBe("2026-12-22");
    expect(saida.texto).not.toBe(RESPOSTA_NAO_ENTENDI);
  });

  it("3: Amanhã → 22/12/2026", async () => {
    expect(interpretarMensagem("Amanhã", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-12-22",
    });
  });

  it("4: Hoje → 21/12/2026", async () => {
    expect(interpretarMensagem("Hoje", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-12-21",
    });
  });

  it("5: O que tenho hoje? → 21/12/2026", async () => {
    expect(interpretarMensagem("O que tenho hoje?", AGORA)).toMatchObject({
      tipo: "consulta_dia",
      dia: "2026-12-21",
    });
  });

  it("6: Depois de amanhã → 23/12/2026", async () => {
    expect(interpretarMensagem("Depois de amanhã", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-12-23",
    });
  });

  it("7: Dia 22 → 22/12/2026", async () => {
    expect(interpretarMensagem("Dia 22", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-12-22",
    });
  });

  it("8: Dia 5 → 05/01/2027", async () => {
    expect(interpretarMensagem("Dia 5", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2027-01-05",
    });
  });

  it("9: Tenho algo dia 22? → 22/12/2026", async () => {
    expect(interpretarMensagem("Tenho algo dia 22?", AGORA)).toMatchObject({
      tipo: "consulta_dia",
      dia: "2026-12-22",
    });
  });

  it("10: Dia 22/12 → 22/12/2026", async () => {
    expect(interpretarMensagem("Dia 22/12", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-12-22",
    });
  });

  it("11: Agenda de sexta → 25/12/2026", async () => {
    expect(interpretarMensagem("Agenda de sexta", AGORA)).toMatchObject({
      tipo: "consulta_dia",
      dia: "2026-12-25",
    });
  });

  it("12: O que tem na próxima segunda? → 28/12/2026", async () => {
    expect(interpretarMensagem("O que tem na próxima segunda?", AGORA)).toMatchObject({
      tipo: "consulta_dia",
      dia: "2026-12-28",
    });
  });

  it("13–15: essa semana / mostrar semana → 21/12 a 27/12/2026", async () => {
    for (const frase of [
      "Mostrar compromissos da semana",
      "Mostrar semana",
      "O que tenho essa semana?",
    ]) {
      expect(interpretarMensagem(frase, AGORA), frase).toEqual({
        tipo: "consulta_intervalo",
        primeiroDia: "2026-12-21",
        ultimoDia: "2026-12-27",
      });
      const saida = await processarTurno(
        { mensagem: frase, agora: AGORA },
        criarCalendarioEmMemoria(),
      );
      expect(saida.texto, frase).not.toBe(RESPOSTA_NAO_ENTENDI);
      expect(saida.texto, frase).toMatch(/livre|nenhum compromisso/i);
    }
  });

  it("16–17: próxima semana / semana que vem → 28/12/2026 a 03/01/2027", async () => {
    for (const frase of [
      "Compromissos da próxima semana",
      "Semana que vem",
    ]) {
      expect(interpretarMensagem(frase, AGORA), frase).toEqual({
        tipo: "consulta_intervalo",
        primeiroDia: "2026-12-28",
        ultimoDia: "2027-01-03",
      });
    }
  });

  it("18: fim de semana → 26/12 a 27/12/2026", async () => {
    expect(interpretarMensagem("O que tenho no fim de semana?", AGORA)).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2026-12-26",
      ultimoDia: "2026-12-27",
    });
    expect(interpretarMensagem("fds", AGORA)).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2026-12-26",
      ultimoDia: "2026-12-27",
    });
  });

  it("19: Mostrar compromissos do mês → mês atual", async () => {
    expect(interpretarMensagem("Mostrar compromissos do mês", AGORA)).toMatchObject({
      tipo: "consulta_todos",
      primeiroDia: "2026-12-01",
      ultimoDia: "2026-12-31",
    });
    const saida = await processarTurno(
      { mensagem: "Mostrar compromissos do mês", agora: AGORA },
      criarCalendarioEmMemoria(),
    );
    expect(saida.texto).not.toBe(RESPOSTA_NAO_ENTENDI);
    expect(saida.texto).toMatch(/nenhum compromisso/i);
  });

  it("20: Próximos 7 dias → 21/12 a 27/12/2026", async () => {
    expect(interpretarMensagem("Próximos 7 dias", AGORA)).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2026-12-21",
      ultimoDia: "2026-12-27",
    });
  });

  it("21: Olá marcar dentista amanhã às 15 horas → Dentista 22/12 15h–16h", async () => {
    const intencao = interpretarMensagem(
      "Olá marcar dentista amanhã às 15 horas",
      AGORA,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Dentista",
    });
    if (intencao.tipo !== "marcar_pontual") throw new Error("esperava marcar_pontual");
    expect(intencao.inicio).toContain("2026-12-22T15:00");
    expect(intencao.fim).toContain("2026-12-22T16:00");
  });

  it("22: Oi, bom dia, agendar reunião com a Ana quinta às 10h", async () => {
    const intencao = interpretarMensagem(
      "Oi, bom dia, agendar reunião com a Ana quinta às 10h",
      AGORA,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Reunião com a Ana",
    });
    if (intencao.tipo !== "marcar_pontual") throw new Error("esperava marcar_pontual");
    expect(intencao.inicio).toContain("2026-12-24T10:00");
    expect(intencao.fim).toContain("2026-12-24T11:00");
  });

  it("23: Por favor coloca revisão do carro dia 23 às 9h", async () => {
    const intencao = interpretarMensagem(
      "Por favor coloca revisão do carro dia 23 às 9h",
      AGORA,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Revisão do carro",
    });
    if (intencao.tipo !== "marcar_pontual") throw new Error("esperava marcar_pontual");
    expect(intencao.inicio).toContain("2026-12-23T09:00");
  });

  it("24: Viagem para quartel geral dos dias 10/02 a 17/02", async () => {
    const intencao = interpretarMensagem(
      "Viagem para quartel geral dos dias 10/02 a 17/02",
      AGORA,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_periodo",
      titulo: "Viagem para quartel geral",
      primeiroDia: "2027-02-10",
      ultimoDia: "2027-02-17",
    });
  });

  it("25: Marcar férias do dia 01/03 ao dia 10/03", async () => {
    expect(
      interpretarMensagem("Marcar férias do dia 01/03 ao dia 10/03", AGORA),
    ).toMatchObject({
      tipo: "marcar_periodo",
      titulo: "Férias",
      primeiroDia: "2027-03-01",
      ultimoDia: "2027-03-10",
    });
  });

  it("26: Lembrar de pagar conta amanhã às 14h", async () => {
    const intencao = interpretarMensagem(
      "Lembrar de pagar conta amanhã às 14h",
      AGORA,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Pagar conta",
    });
    if (intencao.tipo !== "marcar_pontual") throw new Error("esperava marcar_pontual");
    expect(intencao.inicio).toContain("2026-12-22T14:00");
  });

  it("27: após Dia 11/02, alterar essa viagem para 22/02 a 27/02", async () => {
    const calendario = criarCalendarioEmMemoria([
      periodo("v1", "Viagem para quartel geral", "2027-02-10", "2027-02-17"),
    ]);
    const consulta = await processarTurno(
      { mensagem: "Dia 11/02", agora: AGORA },
      calendario,
    );
    expect(consulta.texto).toMatch(/Viagem para quartel geral/i);
    expect(consulta.texto).not.toBe(RESPOSTA_NAO_ENTENDI);

    const alterar = await processarTurno(
      {
        mensagem: "Alterar essa viagem para os dias 22/02 a 27/02",
        agora: AGORA,
        confirmacaoPendente: consulta.confirmacaoPendente,
      },
      calendario,
    );
    expect(alterar.texto).toMatch(/Confirmação/i);
    expect(alterar.texto).toMatch(/Viagem para quartel geral/i);
    expect(alterar.texto).toMatch(/22 de fevereiro/i);
    expect(alterar.texto).toMatch(/27 de fevereiro/i);
    expect(alterar.confirmacaoPendente?.acao).toBe("alterar_periodo");
    expect(calendario.listarTodos()[0]).toMatchObject({
      primeiroDia: "2027-02-10",
      ultimoDia: "2027-02-17",
    });
  });

  it("28: após criar Dentista, Muda esse compromisso para 16h", async () => {
    const calendario = criarCalendarioEmMemoria();
    const proposta = await processarTurno(
      { mensagem: "Olá marcar dentista amanhã às 15 horas", agora: AGORA },
      calendario,
    );
    const criado = await processarTurno(
      {
        mensagem: "sim",
        agora: AGORA,
        confirmacaoPendente: proposta.confirmacaoPendente,
      },
      calendario,
    );
    expect(criado.texto).toMatch(/Marquei/i);

    const alterar = await processarTurno(
      {
        mensagem: "Muda esse compromisso para 16h",
        agora: AGORA,
        confirmacaoPendente: criado.confirmacaoPendente,
      },
      calendario,
    );
    expect(alterar.texto).toMatch(/Confirmação/i);
    expect(alterar.texto).toMatch(/Dentista/i);
    expect(alterar.texto).toMatch(/16h/i);
    expect(alterar.confirmacaoPendente?.acao).toBe("alterar_pontual");
  });

  it("29: após criar Dentista, Cancelar isso", async () => {
    const calendario = criarCalendarioEmMemoria();
    const proposta = await processarTurno(
      { mensagem: "Olá marcar dentista amanhã às 15 horas", agora: AGORA },
      calendario,
    );
    const criado = await processarTurno(
      {
        mensagem: "sim",
        agora: AGORA,
        confirmacaoPendente: proposta.confirmacaoPendente,
      },
      calendario,
    );
    const cancelar = await processarTurno(
      {
        mensagem: "Cancelar isso",
        agora: AGORA,
        confirmacaoPendente: criado.confirmacaoPendente,
      },
      calendario,
    );
    expect(cancelar.texto).toMatch(/Confirmação: cancelar/i);
    expect(cancelar.texto).toMatch(/Dentista/i);
    expect(cancelar.confirmacaoPendente?.acao).toBe("cancelar_pontual");
    expect(calendario.listarTodos()).toHaveLength(1);
  });

  it("30: lista Dentista e Reunião, Alterar essa reunião para 17h", async () => {
    const calendario = criarCalendarioEmMemoria([
      pontual(
        "d1",
        "Dentista",
        "2026-12-22T15:00:00.000-03:00",
        "2026-12-22T16:00:00.000-03:00",
      ),
      pontual(
        "r1",
        "Reunião",
        "2026-12-22T10:00:00.000-03:00",
        "2026-12-22T11:00:00.000-03:00",
      ),
    ]);
    const lista = await processarTurno(
      { mensagem: "Dia 22", agora: AGORA },
      calendario,
    );
    expect(lista.texto).toMatch(/Dentista/i);
    expect(lista.texto).toMatch(/Reunião/i);

    const alterar = await processarTurno(
      {
        mensagem: "Alterar essa reunião para 17h",
        agora: AGORA,
        confirmacaoPendente: lista.confirmacaoPendente,
      },
      calendario,
    );
    expect(alterar.texto).toMatch(/Confirmação/i);
    expect(alterar.texto).toMatch(/Reunião/i);
    expect(alterar.texto).toMatch(/17h/i);
    expect(alterar.confirmacaoPendente?.acao).toBe("alterar_pontual");
  });

  it("31: lista Dentista e Academia, Cancelar esse compromisso pede escolha", async () => {
    const calendario = criarCalendarioEmMemoria([
      pontual(
        "d1",
        "Dentista",
        "2026-12-22T15:00:00.000-03:00",
        "2026-12-22T16:00:00.000-03:00",
      ),
      pontual(
        "a1",
        "Academia",
        "2026-12-22T07:00:00.000-03:00",
        "2026-12-22T08:00:00.000-03:00",
      ),
    ]);
    const lista = await processarTurno(
      { mensagem: "Dia 22", agora: AGORA },
      calendario,
    );
    const cancelar = await processarTurno(
      {
        mensagem: "Cancelar esse compromisso",
        agora: AGORA,
        confirmacaoPendente: lista.confirmacaoPendente,
      },
      calendario,
    );
    expect(cancelar.texto).toMatch(/Qual você quer cancelar/i);
    expect(cancelar.texto).toMatch(/Dentista/i);
    expect(cancelar.texto).toMatch(/Academia/i);
    expect(cancelar.confirmacaoPendente?.acao).toBe("escolher_cancelamento");
  });

  it("32: sem contexto, Alterar essa viagem pede nome ou data", async () => {
    const saida = await processarTurno(
      { mensagem: "Alterar essa viagem para dia 22/02", agora: AGORA },
      criarCalendarioEmMemoria(),
    );
    expect(saida.texto).toBe(RESPOSTA_SEM_CONTEXTO);
    expect(saida.confirmacaoPendente).toBeNull();
  });
});
