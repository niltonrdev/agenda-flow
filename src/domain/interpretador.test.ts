import { FUSO_DONO } from "@/domain/fuso";
import {
  interpretarDestinoAlteracao,
  interpretarEscolhaLista,
  interpretarMensagem,
  interpretarRespostaDuracao,
  mensagemFalaDeViagem,
  periodoAPartirDaDuracao,
} from "@/domain/interpretador";
import { DateTime } from "luxon";
import { describe, expect, it } from "vitest";

const AGORA = DateTime.fromObject(
  { year: 2025, month: 8, day: 1, hour: 10, minute: 0 },
  { zone: FUSO_DONO },
);

const AGORA_SETEMBRO = DateTime.fromObject(
  { year: 2025, month: 9, day: 1, hour: 10, minute: 0 },
  { zone: FUSO_DONO },
);

describe("interpretador — Consulta de intervalo", () => {
  it("do dia 4 ao 7, no mês corrente futuro, cobre os quatro dias inclusive", () => {
    const intencao = interpretarMensagem("do dia 4 ao 7", AGORA_SETEMBRO);

    expect(intencao).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-09-04",
      ultimoDia: "2025-09-07",
    });
  });

  it("do dia 4 ao 7 sem mês, em agosto, não salta para setembro", () => {
    const intencao = interpretarMensagem("do dia 4 ao 7", AGORA);

    expect(intencao).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-08-04",
      ultimoDia: "2025-08-07",
    });
  });

  it("4 a 7 de setembro usa o mês dito", () => {
    const intencao = interpretarMensagem(
      "pescaria do dia 4 ao 7 de setembro",
      AGORA,
    );

    expect(intencao).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-09-04",
      ultimoDia: "2025-09-07",
    });
  });

  it("intervalo atravessando o mês resolve os dois extremos", () => {
    const intencao = interpretarMensagem(
      "de 30 de agosto a 2 de setembro",
      AGORA,
    );

    expect(intencao).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-08-30",
      ultimoDia: "2025-09-02",
    });
  });

  it("feriado num domingo recorta o sábado e o domingo", () => {
    const intencao = interpretarMensagem("feriado de 7 de setembro", AGORA);

    expect(intencao).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-09-06",
      ultimoDia: "2025-09-07",
    });
  });

  it("feriado numa quinta recorta até o domingo (emenda)", () => {
    const intencao = interpretarMensagem("feriado de 20 de novembro", AGORA);

    expect(intencao).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-11-20",
      ultimoDia: "2025-11-23",
    });
  });

  it("feriado numa quarta não alarga", () => {
    const intencao = interpretarMensagem("feriado de 1 de outubro", AGORA);

    expect(intencao).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-10-01",
      ultimoDia: "2025-10-01",
    });
  });

  it("esse fim de semana numa sexta é sábado e domingo seguintes", () => {
    const sexta = DateTime.fromObject(
      { year: 2025, month: 8, day: 1, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );

    expect(interpretarMensagem("esse fim de semana", sexta)).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-08-02",
      ultimoDia: "2025-08-03",
    });
  });

  it("fim de semana num sábado é o recorte corrente", () => {
    const sabado = DateTime.fromObject(
      { year: 2025, month: 8, day: 2, hour: 16, minute: 0 },
      { zone: FUSO_DONO },
    );

    expect(interpretarMensagem("fim de semana", sabado)).toEqual({
      tipo: "consulta_intervalo",
      primeiroDia: "2025-08-02",
      ultimoDia: "2025-08-03",
    });
  });

  it("data solta segue consulta de um dia, mesmo num sábado", () => {
    const sexta = DateTime.fromObject(
      { year: 2025, month: 11, day: 14, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );

    expect(interpretarMensagem("15 de novembro", sexta)).toEqual({
      tipo: "consulta_dia",
      dia: "2025-11-15",
    });
  });
});

describe("interpretador — Consulta de um dia (formatos)", () => {
  it("15/10 sem ano usa a próxima ocorrência futura", () => {
    const outubro = DateTime.fromObject(
      { year: 2025, month: 10, day: 27, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );

    expect(interpretarMensagem("15/10", outubro)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-10-15",
    });
  });

  it("dia 15/10 aceita prefixo dia", () => {
    const outubro = DateTime.fromObject(
      { year: 2025, month: 10, day: 27, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );

    expect(interpretarMensagem("dia 15/10", outubro)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-10-15",
    });
  });

  it("15 de novembro de 2027 usa o ano dito", () => {
    expect(interpretarMensagem("15 de novembro de 2027", AGORA)).toEqual({
      tipo: "consulta_dia",
      dia: "2027-11-15",
    });
  });
});

describe("interpretador — Marcação sem horário", () => {
  it("marcar com dia e sem horário pede completar, não consulta", () => {
    expect(
      interpretarMensagem(
        "marcar reunião dia 20 de dezembro com o nilton",
        AGORA,
      ),
    ).toEqual({
      tipo: "marcar_pontual_sem_hora",
      titulo: "Reunião com o nilton",
      dia: "2025-12-20",
    });
  });

  it("Marque com maiúscula também inicia Marcação", () => {
    expect(
      interpretarMensagem("Marque uma reunião dia 20 de dezembro", AGORA),
    ).toEqual({
      tipo: "marcar_pontual_sem_hora",
      titulo: "Reunião",
      dia: "2025-12-20",
    });
  });

  it("marcar sem dia fica incompleta", () => {
    expect(interpretarMensagem("marcar reunião então", AGORA)).toEqual({
      tipo: "marcar_incompleta",
      titulo: "Reunião",
    });
  });

  it("ordem informal e 19hs ainda produzem Pontual no ano corrente", () => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 6, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    const intencao = interpretarMensagem(
      "Marcar reunião com Luiza dia 10/11 às 19h",
      novembro,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Reunião com Luiza",
    });
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain("2026-11-10T19:00");
  });

  it.each([
    ["Marcar BH viagem dia 7/11", "Viagem BH"],
    ["Marcar viagem para BH dia 7/11", "Viagem para BH"],
    ["Marcar viagem BH dia 7/11", "Viagem BH"],
    ["marca viagem bh 07/11", "Viagem bh"],
    ["agendar BH viagem dia 7/11", "Viagem BH"],
  ])("%s reconhece a viagem sem exigir 'para'", (frase, titulo) => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 6, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    expect(interpretarMensagem(frase, novembro)).toEqual({
      tipo: "marcar_periodo_sem_duracao",
      titulo,
      dia: "2026-11-07",
    });
  });

  it.each([
    ["Marcar almoço com Tamires para 22/11 às 12 horas", "Almoço com Tamires"],
    ["Marcar almoço com Tamires pra 22/11 às 12horas", "Almoço com Tamires"],
    ["Marcar almoço com Tamires no dia 22/11 às 12 horas", "Almoço com Tamires"],
    ["Marcar almoço com Tamires dia 22/11 às 12horas", "Almoço com Tamires"],
    ["Marcar almoço com Tamires em 22/11 às 12 horas", "Almoço com Tamires"],
    [
      "Marcar almoço com Tamires para o dia 22/11 às 12 horas",
      "Almoço com Tamires",
    ],
  ])("%s tira o conector da data e lê 12 horas colado ou não", (frase, titulo) => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    const intencao = interpretarMensagem(frase, novembro);
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo,
    });
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain("2026-11-22T12:00");
    expect(intencao.fim).toContain("2026-11-22T13:00");
    expect(intencao.titulo).not.toMatch(/\bpara\b|\bpra\b|\bem\b/i);
  });

  it("não tira 'para' quando faz parte do nome e não há data", () => {
    expect(
      interpretarMensagem("marcar reunião para planejamento", AGORA),
    ).toEqual({
      tipo: "marcar_incompleta",
      titulo: "Reunião para planejamento",
    });
  });

  it("não tira 'para' no meio do título quando a data vem depois", () => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    expect(
      interpretarMensagem(
        "marcar reunião para planejamento dia 22/11 às 12 horas",
        novembro,
      ),
    ).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Reunião para planejamento",
    });
  });

  it("quebra de linha no meio da frase ainda lê 10h–12h", () => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    const intencao = interpretarMensagem(
      "Marcar Reunião de nome teste para o dia 07/12 às 10\nhoras às 12 horas",
      novembro,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Reunião de nome teste",
    });
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain("T10:00");
    expect(intencao.fim).toContain("T12:00");
  });

  it("Reunião de nome teste para o dia 07/12 não deixa 'para o' no título", () => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    const intencao = interpretarMensagem(
      "Marcar Reunião de nome teste para o dia 07/12 às 10 horas às 12 horas",
      novembro,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Reunião de nome teste",
    });
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain("2026-12-07T10:00");
    expect(intencao.fim).toContain("2026-12-07T12:00");
    expect(intencao.titulo).not.toMatch(/para o/i);
  });

  it.each([
    ["Marcar reunião dia 07/12 das 10 às 12", "T10:00", "T12:00"],
    ["Marcar reunião dia 07/12 das 10h às 12h", "T10:00", "T12:00"],
    ["Marcar reunião dia 07/12 de 10 até 12", "T10:00", "T12:00"],
    ["Marcar reunião dia 07/12 10h-12h", "T10:00", "T12:00"],
    ["Marcar reunião dia 07/12 das 9:30 às 11", "T09:30", "T11:00"],
    [
      "Marcar Reunião de nome teste para o dia 07/12 às 10 horas às 12 horas",
      "T10:00",
      "T12:00",
    ],
  ])("%s respeita início e fim", (frase, inicio, fim) => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    const intencao = interpretarMensagem(frase, novembro);
    expect(intencao.tipo).toBe("marcar_pontual");
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain(`2026-12-07${inicio}`);
    expect(intencao.fim).toContain(`2026-12-07${fim}`);
  });

  it("sem horário de fim a duração continua 1 hora", () => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    const intencao = interpretarMensagem(
      "Marcar reunião dia 07/12 às 10 horas",
      novembro,
    );
    expect(intencao.tipo).toBe("marcar_pontual");
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain("2026-12-07T10:00");
    expect(intencao.fim).toContain("2026-12-07T11:00");
  });

  it.each([
    "Marcar reunião dia 07/12 das 12 às 10",
    "Marcar reunião dia 07/12 às 12 horas às 10 horas",
    "Marcar reunião dia 07/12 das 10h às 10h",
    "Marcar reunião dia 07/12 12h-10h",
  ])("%s pede esclarecimento em vez de criar", (frase) => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    expect(interpretarMensagem(frase, novembro)).toEqual({
      tipo: "horario_invalido",
    });
  });

  it("aceita horário informal 19hs e às 19 sem h", () => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 6, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    for (const frase of [
      "marcar reunião luiza 10/11 19hs",
      "marcar reunião luiza dia 10/11 às 19",
    ]) {
      const intencao = interpretarMensagem(frase, novembro);
      expect(intencao.tipo).toBe("marcar_pontual");
      if (intencao.tipo !== "marcar_pontual") {
        throw new Error("esperava marcar_pontual");
      }
      expect(intencao.inicio).toContain("2026-11-10T19:00");
    }
  });

  it("data já passada sem ano usa o próximo ano", () => {
    const depois = DateTime.fromObject(
      { year: 2026, month: 11, day: 11, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    const intencao = interpretarMensagem(
      "marcar reunião com Luiza dia 10/11 às 19h",
      depois,
    );
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain("2027-11-10T19:00");
  });

  it("marcar com dia e horário produz Pontual direto", () => {
    const intencao = interpretarMensagem(
      "marcar reunião dia 20 de dezembro às 15h",
      AGORA,
    );
    expect(intencao).toMatchObject({
      tipo: "marcar_pontual",
      titulo: "Reunião",
    });
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.inicio).toContain("2025-12-20T15:00");
  });

  it("29/11 a 01/12 não interpreta o 11 do meio como dia inicial", () => {
    const outubro = DateTime.fromObject(
      { year: 2026, month: 10, day: 27, hour: 16 },
      { zone: FUSO_DONO },
    );
    expect(
      interpretarMensagem(
        "marcar viagem a praia para os dias 29/11 a 01/12",
        outubro,
      ),
    ).toEqual({
      tipo: "marcar_periodo",
      titulo: "Viagem a praia",
      primeiroDia: "2026-11-29",
      ultimoDia: "2026-12-01",
    });
  });

  it("alterar viagem do dia 29/11 sem destino pede completar", () => {
    const outubro = DateTime.fromObject(
      { year: 2026, month: 10, day: 27, hour: 16 },
      { zone: FUSO_DONO },
    );
    expect(interpretarMensagem("alterar viagem do dia 29/11", outubro)).toEqual({
      tipo: "alterar_sem_destino",
      termo: "viagem",
      dia: { dia: 29, mes: 11 },
    });
  });

  it("apagar é Cancelamento", () => {
    expect(interpretarMensagem("apagar viagem 29/11", AGORA)).toEqual({
      tipo: "cancelar",
      termo: "viagem",
      dia: { dia: 29, mes: 11 },
    });
  });

  it.each([
    ["às 5:30", "T05:30"],
    ["as 5:30h", "T05:30"],
    ["às 5 horas", "T05:00"],
    ["às 5 da manhã", "T05:00"],
    ["às 5h", "T05:00"],
  ])("aceita horário %s", (horario, trechoIso) => {
    const intencao = interpretarMensagem(
      `marcar viagem com Nilton 29 de novembro ${horario}`,
      AGORA,
    );
    expect(intencao.tipo).toBe("marcar_pontual");
    if (intencao.tipo !== "marcar_pontual") {
      throw new Error("esperava marcar_pontual");
    }
    expect(intencao.titulo).toBe("Viagem com Nilton");
    expect(intencao.inicio).toContain("2025-11-29");
    expect(intencao.inicio).toContain(trechoIso);
  });
});

describe("interpretador — Alteração", () => {
  it("muda a pescaria para o dia 5 aponta o termo e o novo primeiro dia", () => {
    expect(interpretarMensagem("muda a pescaria para o dia 5", AGORA_SETEMBRO)).toEqual({
      tipo: "alterar",
      termo: "pescaria",
      destino: { tipo: "dia", dia: 5 },
    });
  });

  it("Remarcar com R maiúsculo remove o verbo e lê DD/MM no destino", () => {
    const outubro = DateTime.fromObject(
      { year: 2026, month: 10, day: 28, hour: 16 },
      { zone: FUSO_DONO },
    );
    expect(
      interpretarMensagem("Remarcar a reunião para dia 03/11", outubro),
    ).toEqual({
      tipo: "alterar",
      termo: "reunião",
      destino: { tipo: "dia", dia: 3, mes: 11 },
    });
  });

  it("Remarcar reunião do dia 02/11 para o dia 03/11 recorta origem e destino", () => {
    const outubro = DateTime.fromObject(
      { year: 2026, month: 10, day: 28, hour: 16 },
      { zone: FUSO_DONO },
    );
    expect(
      interpretarMensagem(
        "Remarcar reunião do dia 02/11 para o dia 03/11",
        outubro,
      ),
    ).toEqual({
      tipo: "alterar",
      termo: "reunião",
      destino: { tipo: "dia", dia: 3, mes: 11 },
      dia: { dia: 2, mes: 11 },
    });
  });

  it("alterar o nome da viagem aponta o novo título, não a data", () => {
    const outubro = DateTime.fromObject(
      { year: 2026, month: 10, day: 27, hour: 16 },
      { zone: FUSO_DONO },
    );
    expect(
      interpretarMensagem(
        "alterar o nome da viagem do dia 05/01 para Viagem para Itacaré",
        outubro,
      ),
    ).toEqual({
      tipo: "alterar_titulo",
      termo: "viagem",
      novoTitulo: "Viagem para Itacaré",
      dia: { dia: 5, mes: 1 },
    });
    expect(interpretarMensagem("Alterar nome da viagem", outubro)).toEqual({
      tipo: "alterar_titulo",
      termo: "viagem",
    });
    expect(
      interpretarMensagem(
        "quero alterar o nome da viagem para viagem para itacaré",
        outubro,
      ),
    ).toMatchObject({
      tipo: "alterar_titulo",
      termo: "viagem",
      novoTitulo: "Viagem para itacaré",
    });
  });

  it("muda um Pontual para outro horário", () => {
    expect(
      interpretarMensagem("muda a reunião com a Ana para as 10h", AGORA),
    ).toEqual({
      tipo: "alterar",
      termo: "reunião com a ana",
      destino: { tipo: "hora", hora: 10, minuto: 0 },
    });
  });

  it.each([
    "Alterar almoço com Tamires para o dia 06/12 às 12horas",
    "Alterar almoço com Tamires para 06/12 às 12 horas",
    "Alterar almoço com Tamires pra 06/12 às 12horas",
    "Alterar almoço com Tamires no dia 06/12 às 12 horas",
    "Alterar almoço com Tamires dia 06/12 às 12horas",
    "Alterar almoço com Tamires em 06/12 às 12 horas",
  ])("%s lê data e 12horas colado ou não", (frase) => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    expect(interpretarMensagem(frase, novembro)).toEqual({
      tipo: "alterar",
      termo: "almoço com tamires",
      destino: {
        tipo: "dia_e_hora",
        dia: 6,
        mes: 12,
        hora: 12,
        minuto: 0,
      },
    });
  });

  it.each([
    [
      "Alterar reunião de nome teste para o dia 07/12 às 10 horas às 12 horas",
      { hora: 10, minuto: 0, horaFim: 12, minutoFim: 0 },
    ],
    [
      "Alterar reunião para o dia 07/12 das 10 às 12",
      { hora: 10, minuto: 0, horaFim: 12, minutoFim: 0 },
    ],
    [
      "Alterar reunião para o dia 07/12 das 10h às 12h",
      { hora: 10, minuto: 0, horaFim: 12, minutoFim: 0 },
    ],
    [
      "Alterar reunião para o dia 07/12 de 10 até 12",
      { hora: 10, minuto: 0, horaFim: 12, minutoFim: 0 },
    ],
    [
      "Alterar reunião para o dia 07/12 10h-12h",
      { hora: 10, minuto: 0, horaFim: 12, minutoFim: 0 },
    ],
    [
      "Alterar reunião para o dia 07/12 das 9:30 às 11",
      { hora: 9, minuto: 30, horaFim: 11, minutoFim: 0 },
    ],
  ])("%s leva o horário de fim no destino", (frase, horas) => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    expect(interpretarMensagem(frase, novembro)).toMatchObject({
      tipo: "alterar",
      destino: {
        tipo: "dia_e_hora",
        dia: 7,
        mes: 12,
        ...horas,
      },
    });
  });

  it("alterar só o horário das 10 às 12 mantém o dia e o fim", () => {
    expect(
      interpretarMensagem("muda a reunião com a Ana para das 10h às 12h", AGORA),
    ).toEqual({
      tipo: "alterar",
      termo: "reunião com a ana",
      destino: {
        tipo: "hora",
        hora: 10,
        minuto: 0,
        horaFim: 12,
        minutoFim: 0,
      },
    });
  });

  it.each([
    "Alterar reunião para o dia 07/12 das 12 às 10",
    "Alterar reunião para o dia 07/12 às 12 horas às 10 horas",
    "Alterar reunião para das 10h às 10h",
  ])("%s na alteração pede esclarecimento", (frase) => {
    const novembro = DateTime.fromObject(
      { year: 2026, month: 11, day: 18, hour: 10, minute: 0 },
      { zone: FUSO_DONO },
    );
    expect(interpretarMensagem(frase, novembro)).toEqual({
      tipo: "horario_invalido",
    });
  });

  it("não isolado é recusa da Confirmação", () => {
    expect(interpretarMensagem("não", AGORA)).toEqual({ tipo: "recusar" });
  });

  it("até o dia 8 é o último dia, não um deslocamento", () => {
    expect(interpretarDestinoAlteracao("até o dia 8", AGORA_SETEMBRO)).toEqual({
      tipo: "ultimo_dia",
      ultimoDia: "2025-09-08",
    });
  });
});

describe("interpretador — Cancelamento", () => {
  it("cancela a reunião da Ana aponta o termo, sem recortar dia", () => {
    expect(interpretarMensagem("cancela a reunião da Ana", AGORA)).toEqual({
      tipo: "cancelar",
      termo: "reunião da ana",
    });
  });

  it("tira o dia 5 da pescaria é recorte de um dia, não Cancelamento do Compromisso", () => {
    expect(
      interpretarMensagem("tira o dia 5 da pescaria", AGORA_SETEMBRO),
    ).toEqual({
      tipo: "cancelar",
      termo: "pescaria",
      dia: { dia: 5 },
    });
  });
});

describe("interpretador — fala de viagem", () => {
  it("reconhece viagem no singular e no plural", () => {
    expect(mensagemFalaDeViagem("marcar bh viagem dia 7/11")).toBe(true);
    expect(mensagemFalaDeViagem("marcar viagens para o sul")).toBe(true);
    expect(mensagemFalaDeViagem("marcar reunião com a ana")).toBe(false);
  });
});

describe("interpretador — duração da viagem", () => {
  const novembro = DateTime.fromObject(
    { year: 2026, month: 11, day: 6, hour: 10, minute: 0 },
    { zone: FUSO_DONO },
  );

  it("1 dia e mais dias são respostas explícitas", () => {
    expect(interpretarRespostaDuracao("1 dia", novembro)).toEqual({
      tipo: "um_dia",
    });
    expect(interpretarRespostaDuracao("mais dias", novembro)).toEqual({
      tipo: "mais_dias",
    });
    expect(interpretarRespostaDuracao("3 dias", novembro)).toEqual({
      tipo: "quantidade_dias",
      dias: 3,
    });
  });

  it("intervalo e um dia sugerido fecham o Período", () => {
    expect(
      periodoAPartirDaDuracao(
        { tipo: "um_dia" },
        "2026-11-07",
      ),
    ).toEqual({ primeiroDia: "2026-11-07", ultimoDia: "2026-11-07" });
    expect(
      periodoAPartirDaDuracao(
        { tipo: "quantidade_dias", dias: 3 },
        "2026-11-07",
      ),
    ).toEqual({ primeiroDia: "2026-11-07", ultimoDia: "2026-11-09" });
    expect(
      interpretarRespostaDuracao("7/11 a 10/11", novembro),
    ).toEqual({
      tipo: "intervalo",
      primeiroDia: "2026-11-07",
      ultimoDia: "2026-11-10",
    });
  });
});

describe("interpretador — Cancelamento e Alteração curtos", () => {
  it.each(["Cancelar", "Cancela", "Apagar", "Cancelar esse"])(
    "%s é Cancelamento sem termo, para usar o contexto",
    (mensagem) => {
      expect(interpretarMensagem(mensagem, AGORA)).toMatchObject({
        tipo: "cancelar",
        termo: "",
      });
    },
  );

  it("Alterar sozinho pede o contexto, sem destino", () => {
    expect(interpretarMensagem("Alterar", AGORA)).toMatchObject({
      tipo: "alterar_sem_destino",
      termo: "",
    });
  });

  it("cancela a reunião da Ana continua com o termo", () => {
    expect(interpretarMensagem("cancela a reunião da Ana", AGORA)).toEqual({
      tipo: "cancelar",
      termo: "reunião da ana",
    });
  });
});

describe("interpretador — escolha na lista", () => {
  const agora = DateTime.fromObject(
    { year: 2026, month: 11, day: 13, hour: 12, minute: 41 },
    { zone: FUSO_DONO },
  );

  it("lê posição por ordinal e por número", () => {
    expect(interpretarEscolhaLista("a segunda", agora)).toEqual({
      posicao: 2,
      termo: "",
    });
    expect(interpretarEscolhaLista("2", agora)).toEqual({
      posicao: 2,
      termo: "",
    });
  });

  it("lê data no estilo do dia 15/11 ou a do dia 15", () => {
    expect(interpretarEscolhaLista("Viagem do dia 15/11", agora)).toEqual({
      dia: { dia: 15, mes: 11 },
      termo: "viagem",
    });
    expect(interpretarEscolhaLista("a do dia 15", agora)).toEqual({
      dia: { dia: 15 },
      termo: "",
    });
  });

  it("lê trecho do título e hora", () => {
    expect(interpretarEscolhaLista("a com a Tamires", agora)).toMatchObject({
      termo: "tamires",
    });
    expect(interpretarEscolhaLista("Rio de Janeiro", agora)).toMatchObject({
      termo: "rio de janeiro",
    });
    expect(interpretarEscolhaLista("9h", agora)).toEqual({
      hora: { hour: 9, minute: 0 },
      termo: "",
    });
  });
});

describe("interpretador — listagem por tipo e busca livre", () => {
  const agora = DateTime.fromObject(
    { year: 2026, month: 11, day: 13, hour: 10 },
    { zone: FUSO_DONO },
  );

  it("reconhece pedidos de viagens e reuniões da V1", () => {
    expect(interpretarMensagem("Mostrar viagens", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "viagens",
      futuro: true,
    });
    expect(interpretarMensagem("Viagens marcadas", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "viagens",
    });
    expect(interpretarMensagem("Quais viagens tenho", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "viagens",
    });
    expect(interpretarMensagem("Minhas reuniões", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "reunioes",
      futuro: true,
    });
    expect(interpretarMensagem("Mostrar reuniões", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "reunioes",
    });
  });

  it("reuniões desta semana e viagens de dezembro reaproveitam o período falado", () => {
    expect(interpretarMensagem("reuniões desta semana", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "reunioes",
      futuro: false,
      primeiroDia: "2026-11-13",
      ultimoDia: "2026-11-19",
      rotuloPeriodo: "desta semana",
    });
    expect(interpretarMensagem("viagens de dezembro", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "viagens",
      futuro: false,
      rotuloPeriodo: "de dezembro",
    });
  });

  it("busca livre só dispara com gatilho explícito", () => {
    expect(interpretarMensagem("mostrar eventos com dentista", agora)).toMatchObject({
      tipo: "busca_livre",
      termo: "dentista",
      futuro: true,
    });
    expect(interpretarMensagem("eventos com joao", agora)).toMatchObject({
      tipo: "busca_livre",
      termo: "joao",
    });
    expect(interpretarMensagem("eventos com João em dezembro", agora)).toMatchObject({
      tipo: "busca_livre",
      termo: "joão",
      futuro: false,
      rotuloPeriodo: "em dezembro",
    });
    expect(interpretarMensagem("buscar pilates", agora)).toMatchObject({
      tipo: "busca_livre",
      termo: "pilates",
    });
    expect(interpretarMensagem("eventos com", agora)).toEqual({
      tipo: "busca_termo_invalido",
    });
    expect(interpretarMensagem("eventos com a", agora)).toEqual({
      tipo: "busca_termo_invalido",
    });
  });

  it("tipo desconhecido e mostrar mais", () => {
    expect(interpretarMensagem("Mostrar aniversários", agora)).toEqual({
      tipo: "tipo_nao_reconhecido",
    });
    expect(interpretarMensagem("Mostrar festas", agora)).toEqual({
      tipo: "tipo_nao_reconhecido",
    });
    expect(interpretarMensagem("mostrar mais", agora)).toEqual({
      tipo: "mostrar_mais",
    });
    expect(interpretarMensagem("mais", agora)).toEqual({ tipo: "mostrar_mais" });
  });

  it("lista todos os compromissos do mês, com digitação e 'em'", () => {
    expect(interpretarMensagem("mostrar compromissos de dezembro", agora)).toMatchObject({
      tipo: "consulta_todos",
      futuro: false,
      primeiroDia: "2026-12-01",
      ultimoDia: "2026-12-31",
      rotuloPeriodo: "de dezembro",
    });
    expect(interpretarMensagem("mostrar eventos de dezemobro", agora)).toMatchObject({
      tipo: "consulta_todos",
      rotuloPeriodo: "de dezembro",
    });
    expect(interpretarMensagem("mostrar eventos em dezembro", agora)).toMatchObject({
      tipo: "consulta_todos",
      rotuloPeriodo: "de dezembro",
    });
  });

  it("aceita o mês sem 'de', 'do mês de', agenda e maiúsculas", () => {
    const esperado = {
      tipo: "consulta_todos",
      futuro: false,
      primeiroDia: "2026-12-01",
      ultimoDia: "2026-12-31",
      rotuloPeriodo: "de dezembro",
    };
    for (const mensagem of [
      "Mostrar compromissos dezembro",
      "Mostrar eventos dezembro",
      "mostrar compromissos do mês de dezembro",
      "mostrar eventos do mes de dezembro",
      "mostrar agenda dezembro",
      "mostrar a agenda de dezembro",
      "MOSTRAR COMPROMISSOS DEZEMBRO",
      "mostrar compromissos dezemobro",
    ]) {
      expect(interpretarMensagem(mensagem, agora), mensagem).toMatchObject(
        esperado,
      );
    }
    expect(interpretarMensagem("mostrar eventos com dentista", agora)).toMatchObject({
      tipo: "busca_livre",
      termo: "dentista",
    });
  });

  it("só o ano pede o mês; busca+mês e tipo+mês continuam iguais", () => {
    expect(interpretarMensagem("mostrar compromissos de 2026", agora)).toEqual({
      tipo: "pedir_mes",
      ano: 2026,
    });
    expect(interpretarMensagem("eventos com João em dezembro", agora)).toMatchObject({
      tipo: "busca_livre",
      termo: "joão",
      rotuloPeriodo: "em dezembro",
    });
    expect(interpretarMensagem("viagens de dezembro", agora)).toMatchObject({
      tipo: "consulta_tipo",
      filtro: "viagens",
      rotuloPeriodo: "de dezembro",
    });
  });

  it("não confunde com Consultar, Marcar e Cancelar (CA17–CA19)", () => {
    expect(interpretarMensagem("Consultar amanhã", agora)).toEqual({
      tipo: "consulta_dia",
      dia: "2026-11-14",
    });
    expect(
      interpretarMensagem("Marcar reunião com João amanhã às 10h", agora),
    ).toMatchObject({ tipo: "marcar_pontual", titulo: "Reunião com João" });
    expect(interpretarMensagem("Cancelar reunião com João", agora)).toMatchObject({
      tipo: "cancelar",
      termo: "reunião com joão",
    });
  });
});
