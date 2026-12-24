import {
  FUSO_DONO,
  MESES_PT,
  NOMES_MESES_PT,
  mesPorNome,
  recorteFeriado,
  recorteFimDeSemana,
  recorteMes,
  recorteMesAtual,
  recorteProximaSemana,
  recorteProximoMes,
  recorteProximosDias,
  resolverAnoDaData,
  resolverDiaDaSemana,
  resolverDiaMesConsulta,
  weekdayPorNome,
} from "./fuso";
import { DateTime } from "luxon";

export type IntencaoConsultaDia = {
  tipo: "consulta_dia";
  dia: string;
};

export type IntencaoConsultaIntervalo = {
  tipo: "consulta_intervalo";
  primeiroDia: string;
  ultimoDia: string;
};

export type IntencaoMarcarPontual = {
  tipo: "marcar_pontual";
  titulo: string;
  inicio: string;
  fim: string;
};

/** Pedido de marcar com dia, mas sem horário — a Conversa pede o horário. */
export type IntencaoMarcarPontualSemHora = {
  tipo: "marcar_pontual_sem_hora";
  titulo: string;
  dia: string;
};

/** Pedido de marcar sem dia nem horário (ex.: "marcar reunião então"). */
export type IntencaoMarcarIncompleta = {
  tipo: "marcar_incompleta";
  titulo: string;
};

export type IntencaoMarcarPeriodo = {
  tipo: "marcar_periodo";
  titulo: string;
  primeiroDia: string;
  ultimoDia: string;
};

/** Viagem (ou similar) sem intervalo: a Conversa pergunta se é 1 dia ou mais. */
export type IntencaoMarcarPeriodoSemDuracao = {
  tipo: "marcar_periodo_sem_duracao";
  titulo: string;
  dia?: string;
};

export type RespostaDuracaoPeriodo =
  | { tipo: "um_dia" }
  | { tipo: "mais_dias" }
  | { tipo: "quantidade_dias"; dias: number }
  | { tipo: "intervalo"; primeiroDia: string; ultimoDia: string }
  | { tipo: "dia"; dia: string };

export type IntencaoConfirmar = {
  tipo: "confirmar";
};

export type IntencaoRecusar = {
  tipo: "recusar";
};

export type DestinoAlteracao =
  | { tipo: "dia"; dia: number; mes?: number; ano?: number }
  | {
      tipo: "hora";
      hora: number;
      minuto: number;
      horaFim?: number;
      minutoFim?: number;
    }
  | {
      tipo: "dia_e_hora";
      dia: number;
      mes?: number;
      ano?: number;
      hora: number;
      minuto: number;
      horaFim?: number;
      minutoFim?: number;
    }
  | { tipo: "periodo"; primeiroDia: string; ultimoDia: string }
  | { tipo: "primeiro_dia"; primeiroDia: string }
  | { tipo: "ultimo_dia"; ultimoDia: string };

export type IntencaoAlterar = {
  tipo: "alterar";
  termo: string;
  destino: DestinoAlteracao;
  /** Recorte opcional para achar o Compromisso (ex.: "do dia 29/11"). */
  dia?: DiaRecorte;
  /** Referência deítica ("essa viagem", "isso") — usa o contexto da conversa. */
  contextual?: boolean;
};

/** "alterar a viagem" sem dizer o destino — a Conversa pergunta para quando. */
export type IntencaoAlterarSemDestino = {
  tipo: "alterar_sem_destino";
  termo: string;
  dia?: DiaRecorte;
  contextual?: boolean;
};

/** "alterar o nome da viagem para Viagem para Itacaré". */
export type IntencaoAlterarTitulo = {
  tipo: "alterar_titulo";
  termo: string;
  novoTitulo?: string;
  dia?: DiaRecorte;
};

export type DiaRecorte = {
  dia: number;
  mes?: number;
  ano?: number;
};

export type IntencaoCancelar = {
  tipo: "cancelar";
  termo: string;
  dia?: DiaRecorte;
  contextual?: boolean;
};

export type IntencaoDesconhecida = {
  tipo: "desconhecida";
};

/** Filtros da resposta enquanto a Conversa lista candidatos. */
export type FiltrosEscolha = {
  /** 1-based; "a segunda", "2". */
  posicao?: number;
  ultima?: boolean;
  dia?: DiaRecorte;
  hora?: { hour: number; minute: number };
  termo: string;
};

export type PeriodoFalado = {
  primeiroDia: string;
  ultimoDia: string;
  rotulo: string;
};

export type IntencaoConsultaTipo = {
  tipo: "consulta_tipo";
  filtro: "viagens" | "reunioes";
  futuro: boolean;
  primeiroDia?: string;
  ultimoDia?: string;
  rotuloPeriodo?: string;
};

export type IntencaoBuscaLivre = {
  tipo: "busca_livre";
  termo: string;
  futuro: boolean;
  primeiroDia?: string;
  ultimoDia?: string;
  rotuloPeriodo?: string;
};

export type IntencaoBuscaTermoInvalido = {
  tipo: "busca_termo_invalido";
};

export type IntencaoMostrarMais = {
  tipo: "mostrar_mais";
};

export type IntencaoTipoNaoReconhecido = {
  tipo: "tipo_nao_reconhecido";
};

/** Todos os Compromissos de um recorte (ex.: mês), sem filtro de tipo/termo. */
export type IntencaoConsultaTodos = {
  tipo: "consulta_todos";
  futuro: boolean;
  primeiroDia?: string;
  ultimoDia?: string;
  rotuloPeriodo?: string;
};

/** Início e fim ditos, mas o fim não é depois do início. */
export type IntencaoHorarioInvalido = {
  tipo: "horario_invalido";
};

/** "mostrar compromissos de 2026" — falta o mês. */
export type IntencaoPedirMes = {
  tipo: "pedir_mes";
  ano: number;
};

export type Intencao =
  | IntencaoConsultaDia
  | IntencaoConsultaIntervalo
  | IntencaoMarcarPontual
  | IntencaoMarcarPontualSemHora
  | IntencaoMarcarIncompleta
  | IntencaoMarcarPeriodo
  | IntencaoMarcarPeriodoSemDuracao
  | IntencaoConfirmar
  | IntencaoRecusar
  | IntencaoAlterar
  | IntencaoAlterarSemDestino
  | IntencaoAlterarTitulo
  | IntencaoCancelar
  | IntencaoConsultaTipo
  | IntencaoConsultaTodos
  | IntencaoPedirMes
  | IntencaoBuscaLivre
  | IntencaoBuscaTermoInvalido
  | IntencaoMostrarMais
  | IntencaoTipoNaoReconhecido
  | IntencaoHorarioInvalido
  | IntencaoDesconhecida;

const GRUPO_MES =
  "janeiro|fevereiro|mar[cç]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro";

/** Intervalo por extenso; não casa pedaço de DD/MM (lookbehind evita "11 a 01" em "29/11 a 01/12"). */
const RE_INTERVALO = new RegExp(
  String.raw`(?<![\d/])(?:(?:do|de)\s+)?(?:dias?\s+)?(\d{1,2})(?:\s+de\s+(${GRUPO_MES}))?\s+(?:a|ao|até)\s+(?:o\s+)?(?:dias?\s+)?(\d{1,2})(?:\s+de\s+(${GRUPO_MES}))?\b`,
  "u",
);

/** Intervalo numérico: 29/11 a 01/12, do dia 01/03 ao dia 10/03. */
const RE_INTERVALO_NUM = new RegExp(
  String.raw`(?<![\d/])(?:(?:dos?|nos?)\s+)?(?:dias?\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s+(?:a|ao|até)\s+(?:(?:o\s+)?(?:dias?\s+)?)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b`,
  "u",
);

const RE_FERIADO = new RegExp(
  String.raw`\bferiado\s+(?:de\s+)?(?:dia\s+)?(\d{1,2})\s+de\s+(${GRUPO_MES})\b`,
  "u",
);

const RE_FIM_DE_SEMANA =
  /\b(?:(?:esse|este|neste|nessa|nesta)\s+)?(?:fim|final)\s+de\s+semana\b|\bfds\b/u;

const RE_ESTA_SEMANA =
  /\b(?:d?esta|dessa|essa|nesta|neste)\s+semana\b/u;

const RE_PROXIMA_SEMANA =
  /\b(?:pr[oó]xima\s+semana|semana\s+que\s+vem)\b/u;

const RE_ESTE_MES =
  /\b(?:d?este|desse|esse|neste|nesta|nesse)\s+m[eê]s\b|\bcompromissos?\s+do\s+m[eê]s(?!\s+de)\b|\bm[eê]s\s+atual\b/u;

const RE_PROXIMO_MES = /\bpr[oó]xim[oa]\s+m[eê]s\b/u;

const RE_PROXIMOS_DIAS = /\bpr[oó]ximos?\s+(\d{1,2})\s+dias?\b/u;

const RE_SEMANA_SOLTA =
  /^(?:(?:mostrar|listar|ver|quais|o que\s+(?:eu\s+)?tenho(?:\s+n[oa])?|minha\s+agenda|agenda)\s+)?(?:(?:os\s+|meus\s+)?compromissos?\s+(?:d[aeo]\s+)?)?(?:a\s+)?semana\s*[.!?]?$/iu;

const GRUPO_WEEKDAY =
  "domingo|segunda(?:-feira)?|ter[cç]a(?:-feira)?|quarta(?:-feira)?|quinta(?:-feira)?|sexta(?:-feira)?|s[aá]bado";

const RE_WEEKDAY = new RegExp(
  String.raw`(?:^|\b)(?:(?:na|no|de|da|em)\s+)?((?:pr[oó]xim[oa]\s+)|(?:n?ess[ea]\s+|n?est[ea]\s+|aquele\s+|aquela\s+))?(${GRUPO_WEEKDAY})\b`,
  "u",
);

const RE_MES_SOLTO = new RegExp(
  String.raw`\b((?:em|de|no)\s+(${GRUPO_MES}))\b`,
  "u",
);

const RE_MOSTRAR_MAIS = /^(?:mostrar\s+)?mais\s*[.!?]?$/u;

const RE_BUSCA_EVENTOS =
  /(?:(?:mostrar|listar|ver|buscar|procurar)\s+)?(?:os\s+)?(?:eventos|compromissos)\s+(?:com|de|sobre)(?:\s+|$)(.*)/iu;

const RE_BUSCA_CURTA = /^(?:buscar|procurar)\s*(.*)$/iu;

const RE_MOSTRAR_COISA =
  /^(?:mostrar|listar|ver)\s+(?:os\s+|as\s+|meus\s+|minhas\s+)?([\p{L}\p{N}'-]+)\s*[.!?]?$/iu;

const RE_PREP_MES =
  String.raw`(?:do\s+m[eê]s(?:\s+de)?|m[eê]s(?:\s+de)?|de|em|no|do|da|na)`;

const RE_LISTAR_MES = new RegExp(
  String.raw`^(?:(?:mostrar|listar|ver|quais)\s+)?(?:os\s+|as\s+|a\s+|o\s+|meus\s+|minhas\s+|minha\s+)?(?:eventos|compromissos|agenda)(?:\s+${RE_PREP_MES})?\s+(.+)$`,
  "iu",
);

const RE_DATA = new RegExp(
  String.raw`(?:^|\b)(?:dia\s+)?(\d{1,2})\s+de\s+(${GRUPO_MES})(?:\s+de\s+(\d{4}))?\b`,
  "u",
);

const RE_DATA_NUM = new RegExp(
  String.raw`(?:^|\b)(?:dia\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b`,
  "u",
);

const RE_CONFIRMAR = /^(?:sim|confirmo|pode gravar)\s*[.!]?\s*$/u;

const RE_RECUSAR = /^(?:n[aã]o)\s*[.!]?\s*$/u;

/** Formas longas antes das curtas (senão "remarca" engole "remarcar"). `i` para Remarcar/Cancela. */
const RE_ALTERAR =
  /^(?:mudar|muda|alterar|altere|remarcar|remarca|renomear|renomeie)(?:\s+(?:o|a|os|as))?(?:\s+|$)/iu;

const RE_PREFIXO_PEDIDO =
  /^(?:(?:ol[aá]|oi|ei|opa|bom dia|boa tarde|boa noite|por favor|pfv|gostaria de|quero(?:\s+que)?|preciso|pode|consegue)[,!]?\s+)+/iu;

const RE_CANCELAR =
  /^(?:cancelar|cancela|cancele|desmarcar|desmarca|tirar|tira|apagar|apaga|apague|excluir|exclui|delete)(?:\s+(?:o|a|os|as))?(?:\s+|$)/iu;

const RE_DEITICO =
  /^(?:ess[ea]s?|est[ea]s?|isso|ele|ela|aquel[ea]s?)(?:\s+(?:compromissos?|eventos?))?$/u;

const RE_DEITICO_INICIO =
  /^(?:ess[ea]s?|est[ea]s?|aquel[ea]s?|isso|ele|ela)\b/u;

const RE_PREFIXO_ESCOLHA =
  /^(?:a|o|essa|esse|este|esta|quero(?:\s+(?:a|o))?)(?:\s+(?:de|do|da|com))?\s+/iu;

const PALAVRA = String.raw`(?<![\p{L}\p{N}])`;
const FIM_PALAVRA = String.raw`(?![\p{L}\p{N}])`;
/** 5h, 5hs, 5h30, 5:30, 5:30h, 5 hrs, 5 horas, 12horas */
const HORA = String.raw`(\d{1,2})(?:h(?:s)?(\d{2})?|:(\d{2})h?s?|\s*hrs?|\s*horas?)`;
/** Como HORA, mas o sufixo é opcional — “de 10 até 12”, “das 9:30 às 11”. */
const HORA_FLEX = String.raw`(\d{1,2})(?:h(?:s)?(\d{2})?|:(\d{2})h?s?|\s*hrs?|\s*horas?)?`;
const HORA_TITULO = String.raw`\d{1,2}(?:h(?:s)?\d{0,2}|:\d{2}h?s?|\s*hrs?|\s*horas?)?`;

const RE_TEM_HORA = new RegExp(
  [
    `${PALAVRA}\\d{1,2}\\s*hs?(?:\\d{2})?${FIM_PALAVRA}`,
    `${PALAVRA}\\d{1,2}\\s*hrs?${FIM_PALAVRA}`,
    `${PALAVRA}\\d{1,2}:\\d{2}h?s?${FIM_PALAVRA}`,
    `${PALAVRA}\\d{1,2}\\s*horas?${FIM_PALAVRA}`,
    `${PALAVRA}[aà]s\\s+\\d{1,2}${FIM_PALAVRA}`,
    `${PALAVRA}\\d{1,2}(?:h\\d{0,2}|:\\d{2}h?)?\\s+da\\s+(?:manh[aã]|tarde|noite)${FIM_PALAVRA}`,
    `${PALAVRA}das?\\s+\\d{1,2}${FIM_PALAVRA}`,
    `${PALAVRA}de\\s+\\d{1,2}(?:h|:\\d{2}|\\s*horas?)?\\s+at[eé]\\s+\\d{1,2}${FIM_PALAVRA}`,
    `${PALAVRA}\\d{1,2}h\\s*-\\s*\\d{1,2}${FIM_PALAVRA}`,
  ].join("|"),
  "u",
);

const RE_HORA_SO_AS = new RegExp(
  `${PALAVRA}[aà]s\\s+(\\d{1,2})${FIM_PALAVRA}`,
  "u",
);

const RE_MARCAR =
  /\b(?:marcar|marca|marque|agendar|agende)\b/u;

const RE_VIAGEM =
  /\bviage(?:m|ns)\b|\bviaj(?:ar|o|a|amos|ei|aremos)\b/u;

const RE_UM_DIA =
  /^(?:(?:s[oó]|apenas|somente)\s+)?(?:1|um)\s+dias?\s*[.!]?\s*$/u;

const RE_MAIS_DIAS =
  /^(?:mais(?:\s+de\s+um)?\s+dias?|v[aá]rios(?:\s+dias)?|alguns\s+dias)\s*[.!]?\s*$/u;

const RE_QUANTIDADE_DIAS =
  /\b(?:por\s+)?(\d{1,2})\s+dias?\b/u;

const RE_INTERVALO_HORAS = new RegExp(
  `${PALAVRA}das?\\s+${HORA_FLEX}\\s+[aà]s\\s+${HORA_FLEX}${FIM_PALAVRA}`,
  "u",
);

const RE_INTERVALO_ATE = new RegExp(
  `${PALAVRA}de\\s+${HORA_FLEX}\\s+at[eé]\\s+${HORA_FLEX}${FIM_PALAVRA}`,
  "u",
);

const RE_INTERVALO_HIFEN = new RegExp(
  `${PALAVRA}${HORA}\\s*-\\s*${HORA_FLEX}${FIM_PALAVRA}`,
  "u",
);

const RE_INTERVALO_DUAS_AS = new RegExp(
  `${PALAVRA}[aà]s\\s+${HORA_FLEX}\\s+[aà]s\\s+${HORA_FLEX}${FIM_PALAVRA}`,
  "u",
);

const RES_INTERVALO_HORAS = [
  RE_INTERVALO_HORAS,
  RE_INTERVALO_ATE,
  RE_INTERVALO_HIFEN,
  RE_INTERVALO_DUAS_AS,
];

const RE_HORA_INICIO = new RegExp(
  `${PALAVRA}(?:[aà]s\\s+)?${HORA}${FIM_PALAVRA}`,
  "u",
);

const RE_HORA_PERIODO = new RegExp(
  `${PALAVRA}(?:[aà]s\\s+)?(\\d{1,2})(?:h(\\d{2})?|:(\\d{2})h?)?\\s+da\\s+(manh[aã]|tarde|noite)${FIM_PALAVRA}`,
  "u",
);

const RE_DURACAO =
  /\bpor\s+(?:(meia)\s+hora|(uma)\s+hora|(\d+)\s*(minutos?|min|horas?))\b/u;

function normalizarMes(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

function mesDe(nome: string | undefined): number | undefined {
  if (!nome) return undefined;
  return MESES_PT[normalizarMes(nome)];
}

/**
 * Resto da fala após "compromissos de …": um mês (com digitação tolerada),
 * um ano, ou os dois.
 */
export function interpretarMesOuAno(
  texto: string,
): { mes?: number; ano?: number } | null {
  const limpo = texto
    .toLowerCase()
    .normalize("NFC")
    .replace(/[?.!,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!limpo) return null;
  const anoMatch = /\b(20\d{2})\b/.exec(limpo);
  const ano = anoMatch ? Number(anoMatch[1]) : undefined;
  const semAno = limpo
    .replace(/\bde\s+20\d{2}\b/g, " ")
    .replace(/\b20\d{2}\b/g, " ")
    .replace(/\b(?:o\s+)?m[eê]s(?:\s+de)?\b/g, " ")
    .replace(/\b(?:em|de|no|do|da|na)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!semAno) {
    return ano != null ? { ano } : null;
  }
  const mes = mesPorNome(semAno);
  if (mes == null) return null;
  return ano != null ? { mes, ano } : { mes };
}

function isoDeMatchExtenso(
  match: RegExpExecArray,
  agora: DateTime,
): string | null {
  const dia = Number(match[1]);
  const mes = mesDe(match[2]);
  if (!mes || dia < 1 || dia > 31) return null;
  const ano = match[3] ? Number(match[3]) : undefined;
  try {
    return resolverDiaMesConsulta(dia, mes, agora, ano);
  } catch {
    return null;
  }
}

function isoDeMatchNumerico(
  match: RegExpExecArray,
  agora: DateTime,
): string | null {
  const dia = Number(match[1]);
  const mes = Number(match[2]);
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;
  const ano = match[3] ? Number(match[3]) : undefined;
  try {
    return resolverDiaMesConsulta(dia, mes, agora, ano);
  } catch {
    return null;
  }
}

function interpretarConsultaDia(
  texto: string,
  agora: DateTime,
): IntencaoConsultaDia | IntencaoDesconhecida | null {
  if (RE_TEM_HORA.test(texto)) return null;

  const dia = diaExplicitoNaMensagem(texto, agora);
  if (dia) return { tipo: "consulta_dia", dia };

  const matchNum = RE_DATA_NUM.exec(texto);
  if (matchNum) {
    return { tipo: "desconhecida" };
  }
  const matchData = RE_DATA.exec(texto);
  if (matchData) {
    return { tipo: "desconhecida" };
  }

  return null;
}

function diaCivilValido(
  ano: number,
  mes: number,
  dia: number,
): DateTime | null {
  const dt = DateTime.fromObject(
    { year: ano, month: mes, day: dia },
    { zone: FUSO_DONO },
  );
  return dt.isValid ? dt : null;
}

function exigirDia(ano: number, mes: number, dia: number): DateTime {
  const baseMes = DateTime.fromObject(
    { year: ano, month: mes, day: 1 },
    { zone: FUSO_DONO },
  );
  if (!baseMes.isValid || mes < 1 || mes > 12 || dia < 1) {
    throw new Error(`Data inválida: ${dia}/${mes}/${ano}`);
  }
  const diaAjustado = Math.min(dia, baseMes.endOf("month").day);
  const dt = diaCivilValido(ano, mes, diaAjustado);
  if (!dt) {
    throw new Error(`Data inválida: ${dia}/${mes}/${ano}`);
  }
  return dt;
}

function montarIntervaloNumerico(
  match: RegExpExecArray,
  agora: DateTime,
): Intencao {
  const diaI = Number(match[1]);
  const mesI = Number(match[2]);
  const anoI = match[3] ? Number(match[3]) : undefined;
  const diaF = Number(match[4]);
  const mesF = Number(match[5]);
  const anoF = match[6] ? Number(match[6]) : undefined;
  if (
    mesI < 1 ||
    mesI > 12 ||
    mesF < 1 ||
    mesF > 12 ||
    diaI < 1 ||
    diaI > 31 ||
    diaF < 1 ||
    diaF > 31
  ) {
    return { tipo: "desconhecida" };
  }
  try {
    const primeiroDia = resolverDiaMesConsulta(diaI, mesI, agora, anoI);
    let ultimo = DateTime.fromISO(
      resolverDiaMesConsulta(diaF, mesF, agora, anoF),
      { zone: FUSO_DONO },
    );
    const primeiro = DateTime.fromISO(primeiroDia, { zone: FUSO_DONO });
    if (ultimo < primeiro) {
      ultimo = ultimo.plus({ years: 1 });
    }
    return {
      tipo: "consulta_intervalo",
      primeiroDia,
      ultimoDia: ultimo.toISODate()!,
    };
  } catch {
    return { tipo: "desconhecida" };
  }
}

/** Extrai intervalo por DD/MM ou por extenso. */
export function extrairIntervalo(
  texto: string,
  agora: DateTime,
): IntencaoConsultaIntervalo | IntencaoDesconhecida | null {
  const normalizado = texto.trim().toLowerCase().normalize("NFC");
  const matchNum = RE_INTERVALO_NUM.exec(normalizado);
  if (matchNum) {
    const recorte = montarIntervaloNumerico(matchNum, agora);
    return recorte.tipo === "consulta_intervalo" || recorte.tipo === "desconhecida"
      ? recorte
      : null;
  }
  const match = RE_INTERVALO.exec(normalizado);
  if (!match) return null;
  return montarIntervalo(
    Number(match[1]),
    mesDe(match[2]),
    Number(match[3]),
    mesDe(match[4]),
    agora,
  ) as IntencaoConsultaIntervalo | IntencaoDesconhecida;
}

function montarIntervalo(
  diaInicio: number,
  mesInicio: number | undefined,
  diaFim: number,
  mesFim: number | undefined,
  agora: DateTime,
): Intencao {
  if (diaInicio < 1 || diaInicio > 31 || diaFim < 1 || diaFim > 31) {
    return { tipo: "desconhecida" };
  }

  const base = agora.setZone(FUSO_DONO).startOf("day");

  try {
    let inicio: DateTime;
    let fim: DateTime;

    if (mesInicio == null && mesFim == null) {
      inicio = exigirDia(base.year, base.month, diaInicio);
      if (inicio < base) {
        const proximoMes = inicio.plus({ months: 1 });
        inicio = exigirDia(proximoMes.year, proximoMes.month, diaInicio);
      }
      if (diaFim >= diaInicio) {
        fim = exigirDia(inicio.year, inicio.month, diaFim);
      } else {
        const proximo = inicio.plus({ months: 1 });
        fim = exigirDia(proximo.year, proximo.month, diaFim);
      }
    } else {
      const mesI = mesInicio ?? mesFim!;
      const mesF = mesFim ?? mesInicio!;
      inicio = DateTime.fromISO(resolverAnoDaData(diaInicio, mesI, agora), {
        zone: FUSO_DONO,
      });
      fim = exigirDia(inicio.year, mesF, diaFim);
      if (fim < inicio) {
        fim = fim.plus({ years: 1 });
      }
    }

    return {
      tipo: "consulta_intervalo",
      primeiroDia: inicio.toISODate()!,
      ultimoDia: fim.toISODate()!,
    };
  } catch {
    return { tipo: "desconhecida" };
  }
}

function horaMinuto(
  hora: string,
  minutoH: string | undefined,
  minutoColon: string | undefined,
): { hour: number; minute: number } | null {
  const hour = Number(hora);
  const minute = Number(minutoH ?? minutoColon ?? "0");
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

/** "5 da manhã" → 05:00; "5 da tarde/noite" → 17:00. */
function aplicarPeriodoDoDia(
  base: { hour: number; minute: number },
  periodo: string,
): { hour: number; minute: number } | null {
  const p = periodo
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  const { minute } = base;
  let hour = base.hour;

  if (p.startsWith("manh")) {
    if (hour === 12) hour = 0;
    if (hour > 11) return null;
    return { hour, minute };
  }
  if (p === "tarde" || p === "noite") {
    if (hour === 12) return { hour: p === "noite" ? 0 : 12, minute };
    if (hour >= 1 && hour <= 11) return { hour: hour + 12, minute };
    if (hour >= 13 && hour <= 23) return { hour, minute };
    return null;
  }
  return null;
}

function extrairHoraInicio(
  texto: string,
): { hour: number; minute: number } | null {
  const periodo = RE_HORA_PERIODO.exec(texto);
  if (periodo) {
    const base = horaMinuto(periodo[1], periodo[2], periodo[3]);
    if (!base) return null;
    return aplicarPeriodoDoDia(base, periodo[4]);
  }
  const hora = RE_HORA_INICIO.exec(texto);
  if (hora) {
    return horaMinuto(hora[1], hora[2], hora[3]);
  }
  const soAs = RE_HORA_SO_AS.exec(texto);
  if (!soAs) return null;
  return horaMinuto(soAs[1], undefined, undefined);
}

type HoraMinuto = { hour: number; minute: number };

function intervaloDeGrupos(
  match: RegExpExecArray,
): { inicio: HoraMinuto; fim: HoraMinuto } | null {
  const inicio = horaMinuto(match[1], match[2], match[3]);
  const fim = horaMinuto(match[4], match[5], match[6]);
  if (!inicio || !fim) return null;
  return { inicio, fim };
}

/** Início e fim ditos no mesmo turno (“das 10 às 12”, “10h-12h”, “às 10 às 12”). */
export function extrairIntervaloDeHoras(
  texto: string,
): { inicio: HoraMinuto; fim: HoraMinuto } | null {
  const normalizado = texto.trim().toLowerCase().normalize("NFC");
  for (const re of RES_INTERVALO_HORAS) {
    const match = re.exec(normalizado);
    if (match) return intervaloDeGrupos(match);
  }
  return null;
}

export function fimNaoPosteriorAoInicio(
  inicio: HoraMinuto,
  fim: HoraMinuto,
): boolean {
  return (
    fim.hour < inicio.hour ||
    (fim.hour === inicio.hour && fim.minute <= inicio.minute)
  );
}

function isoDeWeekday(texto: string, agora: DateTime): string | null {
  const match = RE_WEEKDAY.exec(texto);
  if (!match) return null;
  const weekday = weekdayPorNome(match[2]);
  if (!weekday) return null;
  const prefixo = (match[1] ?? "").toLowerCase();
  const proxima = /pr[oó]xim/u.test(prefixo);
  return resolverDiaDaSemana(weekday, agora, proxima);
}

/** Dia dito na Mensagem; null se não houver data explícita. */
export function diaExplicitoNaMensagem(
  texto: string,
  agora: DateTime,
): string | null {
  const base = agora.setZone(FUSO_DONO);
  const normalizado = texto.trim().toLowerCase().normalize("NFC");
  if (
    new RegExp(`${PALAVRA}depois de amanh[aã]${FIM_PALAVRA}`, "u").test(
      normalizado,
    )
  ) {
    return base.plus({ days: 2 }).toISODate();
  }
  if (new RegExp(`${PALAVRA}amanh[aã]${FIM_PALAVRA}`, "u").test(normalizado)) {
    return base.plus({ days: 1 }).toISODate();
  }
  if (new RegExp(`${PALAVRA}hoje${FIM_PALAVRA}`, "u").test(normalizado)) {
    return base.toISODate();
  }
  const matchData = RE_DATA.exec(normalizado);
  if (matchData) {
    return isoDeMatchExtenso(matchData, agora);
  }
  const matchNum = RE_DATA_NUM.exec(normalizado);
  if (matchNum) {
    return isoDeMatchNumerico(matchNum, agora);
  }
  const weekday = isoDeWeekday(normalizado, agora);
  if (weekday) return weekday;
  const matchDia = /(?:^|\b)(?:o\s+)?dia\s+(\d{1,2})\b/u.exec(normalizado);
  if (matchDia) {
    return resolverDiaDoMes(Number(matchDia[1]), agora);
  }
  return null;
}

function diaDoPontual(texto: string, agora: DateTime): string | null {
  return (
    diaExplicitoNaMensagem(texto, agora) ??
    agora.setZone(FUSO_DONO).toISODate()
  );
}

export function mensagemTemHora(texto: string): boolean {
  return RE_TEM_HORA.test(texto.trim().toLowerCase().normalize("NFC"));
}

function duracaoEmMinutos(texto: string): number | null {
  const match = RE_DURACAO.exec(texto);
  if (!match) return null;
  if (match[1] === "meia") return 30;
  if (match[2] === "uma") return 60;
  const quantidade = Number(match[3]);
  const unidade = match[4] ?? "";
  if (quantidade <= 0) return null;
  if (unidade.startsWith("hora")) return quantidade * 60;
  return quantidade;
}

export function mensagemFalaDeViagem(texto: string): boolean {
  return RE_VIAGEM.test(texto);
}

export function ehPedidoDeMarcacao(texto: string): boolean {
  return RE_MARCAR.test(texto);
}

function capitalizarTitulo(titulo: string): string {
  const limpo = titulo.replace(/\s+/g, " ").trim();
  if (!limpo) return "Compromisso";
  return limpo.charAt(0).toLocaleUpperCase("pt-BR") + limpo.slice(1);
}

function tituloDaViagem(mensagemOriginal: string): string {
  const titulo = tituloDaMensagem(mensagemOriginal);
  const invertido = /^(.+?)\s+viagem$/iu.exec(titulo);
  if (invertido) {
    const dest = invertido[1].replace(/^(?:para|pra|em)\s+/iu, "").trim();
    return dest ? `Viagem ${capitalizarTitulo(dest)}` : "Viagem";
  }
  return titulo;
}

function periodoPorQuantidade(
  primeiroDia: string,
  dias: number,
): { primeiroDia: string; ultimoDia: string } | null {
  if (dias < 1) return null;
  const inicio = DateTime.fromISO(primeiroDia, { zone: FUSO_DONO });
  if (!inicio.isValid) return null;
  return {
    primeiroDia,
    ultimoDia: inicio.plus({ days: dias - 1 }).toISODate()!,
  };
}

/** Resposta enquanto a Conversa pergunta a duração da viagem. */
export function interpretarRespostaDuracao(
  mensagem: string,
  agora: DateTime,
  diaSugerido?: string,
): RespostaDuracaoPeriodo | null {
  const texto = mensagem.trim().toLowerCase().normalize("NFC");
  if (!texto) return null;

  const recorte = extrairIntervalo(texto, agora);
  if (recorte?.tipo === "consulta_intervalo") {
    return {
      tipo: "intervalo",
      primeiroDia: recorte.primeiroDia,
      ultimoDia: recorte.ultimoDia,
    };
  }

  if (RE_UM_DIA.test(texto)) return { tipo: "um_dia" };
  if (RE_MAIS_DIAS.test(texto)) return { tipo: "mais_dias" };

  const quantidade = RE_QUANTIDADE_DIAS.exec(texto);
  if (quantidade) {
    const dias = Number(quantidade[1]);
    if (dias >= 1) return { tipo: "quantidade_dias", dias };
  }

  const dia = diaExplicitoNaMensagem(texto, agora);
  if (dia) return { tipo: "dia", dia };

  if (diaSugerido && RE_UM_DIA.test(texto)) return { tipo: "um_dia" };
  return null;
}

export function periodoAPartirDaDuracao(
  resposta: RespostaDuracaoPeriodo,
  diaSugerido?: string,
): { primeiroDia: string; ultimoDia: string } | null {
  if (resposta.tipo === "intervalo") {
    return { primeiroDia: resposta.primeiroDia, ultimoDia: resposta.ultimoDia };
  }
  if (resposta.tipo === "dia") {
    return { primeiroDia: resposta.dia, ultimoDia: resposta.dia };
  }
  if (resposta.tipo === "um_dia" && diaSugerido) {
    return { primeiroDia: diaSugerido, ultimoDia: diaSugerido };
  }
  if (resposta.tipo === "quantidade_dias" && diaSugerido) {
    return periodoPorQuantidade(diaSugerido, resposta.dias);
  }
  return null;
}

/** Prep./conector só quando vem imediatamente antes da data. */
const PREP_ANTES_DATA = String.raw`(?:(?:para|pra|em)\s+(?:o\s+)?)?(?:no\s+)?(?:dia\s+)?`;

const RE_CORTESIA_INICIO = new RegExp(
  `^(?:(?:ol[aá]|oi|ei|opa|bom dia|boa tarde|boa noite|por favor|pfv|gostaria de|quero(?:\\s+que)?|preciso|pode|consegue)[,!?\\.]*)\\s+`,
  "iu",
);

const RE_VERBO_ACAO = new RegExp(
  `${PALAVRA}(?:marcar|marca|marque|agendar|agende|anotar|anote|criar|crie|colocar|coloca|coloque|botar|bota|inserir|insira|lembrar(?:\\s+de)?)${FIM_PALAVRA}`,
  "giu",
);

const RE_LOCUCAO_DATA_BORDA =
  /^(?:dos dias|nos dias|do dia|no dia|para os dias|para o dia|para os|pra os dias|pra o dia|ao dia)\s+|\s+(?:dos dias|nos dias|do dia|no dia|para os dias|para o dia|para os|pra os dias|pra o dia|ao dia)$/giu;

const RE_PREP_BORDA =
  /^(?:de|em|para|pra|no|na|ao|às|as|a)\s+|\s+(?:de|em|para|pra|no|na|ao|às|as|a)$/giu;

function tituloDaMensagem(mensagemOriginal: string): string {
  let titulo = mensagemOriginal.normalize("NFC").trim();
  while (RE_CORTESIA_INICIO.test(titulo)) {
    titulo = titulo.replace(RE_CORTESIA_INICIO, "");
  }
  titulo = titulo.replace(RE_VERBO_ACAO, " ");
  titulo = titulo.replace(/^\s*(?:uma|um|a|o)\s+/iu, "");
  titulo = titulo.replace(
    new RegExp(`${PALAVRA}ent[aã]o${FIM_PALAVRA}`, "giu"),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}${PREP_ANTES_DATA}depois de amanh[aã]${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(`${PALAVRA}${PREP_ANTES_DATA}amanh[aã]${FIM_PALAVRA}`, "giu"),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(`${PALAVRA}${PREP_ANTES_DATA}hoje${FIM_PALAVRA}`, "giu"),
    " ",
  );
  titulo = titulo.replace(new RegExp(RE_INTERVALO_NUM.source, "giu"), " ");
  titulo = titulo.replace(new RegExp(RE_INTERVALO.source, "giu"), " ");
  titulo = titulo.replace(/\bpara\s+os\s+dias?\b/giu, " ");
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}${PREP_ANTES_DATA}\\d{1,2}\\s+de\\s+(?:${GRUPO_MES})(?:\\s+de\\s+\\d{4})?${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}${PREP_ANTES_DATA}\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}das?\\s+${HORA_TITULO}\\s+[aà]s\\s+${HORA_TITULO}${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}de\\s+${HORA_TITULO}\\s+at[eé]\\s+${HORA_TITULO}${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}\\d{1,2}(?:h(?:s)?\\d{0,2}|:\\d{2}h?s?)\\s*-\\s*${HORA_TITULO}${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}[aà]s\\s+${HORA_TITULO}\\s+[aà]s\\s+${HORA_TITULO}${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}(?:[aà]s\\s+)?\\d{1,2}(?:h\\d{0,2}|:\\d{2}h?)?\\s+da\\s+(?:manh[aã]|tarde|noite)${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}[aà]s\\s+\\d{1,2}(?:h\\d{0,2}|:\\d{2}h?s?|\\s*hrs?|\\s*horas?)?${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}\\d{1,2}(?:hs?(?:\\d{2})?|:\\d{2}h?s?|\\s*hrs?|\\s*horas?)${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    new RegExp(
      `${PALAVRA}por\\s+(?:meia hora|uma hora|\\d+\\s*(?:minutos?|min|horas?))${FIM_PALAVRA}`,
      "giu",
    ),
    " ",
  );
  titulo = titulo.replace(
    /(?:^|\b)(?:(?:no|do|em|para o|pra o)\s+)?(?:o\s+)?dia\s+\d{1,2}\b/giu,
    " ",
  );
  titulo = titulo.replace(new RegExp(RE_WEEKDAY.source, "giu"), " ");
  titulo = titulo.replace(/[?.!,]+/g, " ").replace(/\s+/g, " ").trim();
  titulo = titulo.replace(RE_LOCUCAO_DATA_BORDA, " ").replace(/\s+/g, " ").trim();
  titulo = titulo.replace(RE_PREP_BORDA, " ").replace(/\s+/g, " ").trim();
  if (!titulo) return "Compromisso";
  return titulo.charAt(0).toLocaleUpperCase("pt-BR") + titulo.slice(1);
}

function resolverDiaDoMes(dia: number, agora: DateTime): string | null {
  if (dia < 1 || dia > 31) return null;
  const base = agora.setZone(FUSO_DONO).startOf("day");
  try {
    let candidato = exigirDia(base.year, base.month, dia);
    if (candidato < base) {
      const proximoMes = candidato.plus({ months: 1 });
      candidato = exigirDia(proximoMes.year, proximoMes.month, dia);
    }
    return candidato.toISODate()!;
  } catch {
    return null;
  }
}

function partesDoDia(
  texto: string,
): { dia: number; mes?: number; ano?: number } | null {
  const matchData = RE_DATA.exec(texto);
  if (matchData) {
    const dia = Number(matchData[1]);
    const mes = mesDe(matchData[2]);
    if (!mes || dia < 1 || dia > 31) return null;
    return {
      dia,
      mes,
      ...(matchData[3] ? { ano: Number(matchData[3]) } : {}),
    };
  }
  const matchNum = RE_DATA_NUM.exec(texto);
  if (matchNum) {
    const dia = Number(matchNum[1]);
    const mes = Number(matchNum[2]);
    if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;
    return {
      dia,
      mes,
      ...(matchNum[3] ? { ano: Number(matchNum[3]) } : {}),
    };
  }
  const matchDia = /(?:^|\b)(?:o\s+)?dia\s+(\d{1,2})\b/u.exec(texto);
  if (matchDia) {
    const dia = Number(matchDia[1]);
    if (dia < 1 || dia > 31) return null;
    return { dia };
  }
  return null;
}

function diaIsoDeTexto(texto: string, agora: DateTime): string | null {
  return diaExplicitoNaMensagem(texto, agora);
}

export function interpretarDestinoAlteracao(
  textoDestino: string,
  agora: DateTime,
): DestinoAlteracao | null {
  const texto = textoDestino
    .trim()
    .toLowerCase()
    .normalize("NFC")
    .replace(/^(?:para\s+)/u, "");
  if (!texto) return null;

  const aPartir = /(?:a\s+partir\s+d[eo]|come[cç]a(?:ndo)?(?:\s+no)?)\s+/u.test(texto);
  const ate = new RegExp(`${PALAVRA}at[eé]${FIM_PALAVRA}`, "u").test(texto);
  const intervaloHoras = extrairIntervaloDeHoras(texto);

  const recorteIntervalo = intervaloHoras
    ? null
    : extrairIntervalo(texto, agora);
  if (recorteIntervalo) {
    if (recorteIntervalo.tipo !== "consulta_intervalo") return null;
    return {
      tipo: "periodo",
      primeiroDia: recorteIntervalo.primeiroDia,
      ultimoDia: recorteIntervalo.ultimoDia,
    };
  }

  const diaIso = diaIsoDeTexto(texto, agora);
  let partes = partesDoDia(texto);
  if (!partes && diaIso) {
    const dt = DateTime.fromISO(diaIso, { zone: FUSO_DONO });
    if (dt.isValid) {
      partes = { dia: dt.day, mes: dt.month, ano: dt.year };
    }
  }
  const intervalo = intervaloHoras;
  const hora = intervalo?.inicio ?? extrairHoraInicio(texto);
  const horaFim = intervalo?.fim;
  const fimOpcional =
    horaFim != null
      ? { horaFim: horaFim.hour, minutoFim: horaFim.minute }
      : {};

  if (aPartir && diaIso && !intervalo) {
    return { tipo: "primeiro_dia", primeiroDia: diaIso };
  }
  if (ate && diaIso && !intervalo) {
    return { tipo: "ultimo_dia", ultimoDia: diaIso };
  }
  if (partes && hora) {
    return {
      tipo: "dia_e_hora",
      dia: partes.dia,
      ...(partes.mes != null ? { mes: partes.mes } : {}),
      ...(partes.ano != null ? { ano: partes.ano } : {}),
      hora: hora.hour,
      minuto: hora.minute,
      ...fimOpcional,
    };
  }
  if (hora && !partes) {
    return { tipo: "hora", hora: hora.hour, minuto: hora.minute, ...fimOpcional };
  }
  if (partes) {
    return {
      tipo: "dia",
      dia: partes.dia,
      ...(partes.mes != null ? { mes: partes.mes } : {}),
      ...(partes.ano != null ? { ano: partes.ano } : {}),
    };
  }
  return null;
}

function extrairDiaRecorteDoTexto(texto: string): {
  dia?: DiaRecorte;
  semDia: string;
} {
  const normalizado = texto.toLowerCase().normalize("NFC");
  const matchNum =
    /(?:^|\b)(?:(?:do|de|no|em)\s+)?(?:dia\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/u.exec(
      normalizado,
    );
  if (matchNum && matchNum.index != null) {
    const diaN = Number(matchNum[1]);
    const mesN = Number(matchNum[2]);
    if (diaN >= 1 && diaN <= 31 && mesN >= 1 && mesN <= 12) {
      return {
        dia: {
          dia: diaN,
          mes: mesN,
          ...(matchNum[3] ? { ano: Number(matchNum[3]) } : {}),
        },
        semDia:
          texto.slice(0, matchNum.index) +
          texto.slice(matchNum.index + matchNum[0].length),
      };
    }
  }

  const matchData = RE_DATA.exec(normalizado);
  if (matchData && matchData.index != null) {
    const numero = Number(matchData[1]);
    const mes = mesDe(matchData[2]);
    if (numero >= 1 && numero <= 31 && mes) {
      return {
        dia: {
          dia: numero,
          mes,
          ...(matchData[3] ? { ano: Number(matchData[3]) } : {}),
        },
        semDia:
          texto.slice(0, matchData.index) +
          texto.slice(matchData.index + matchData[0].length),
      };
    }
  }

  const matchDia = /(?:^|\b)(?:(?:do|de|no|em)\s+)?(?:o\s+)?dia\s+(\d{1,2})\b/u.exec(
    normalizado,
  );
  if (matchDia && matchDia.index != null) {
    const numero = Number(matchDia[1]);
    if (numero >= 1 && numero <= 31) {
      return {
        dia: { dia: numero },
        semDia:
          texto.slice(0, matchDia.index) +
          texto.slice(matchDia.index + matchDia[0].length),
      };
    }
  }

  return { semDia: texto };
}

function analisarReferencia(trecho: string): {
  termo: string;
  contextual: boolean;
} {
  let termo = trecho
    .replace(/^(?:o|a|os|as)\s+/iu, "")
    .replace(/^(?:data|hora|hor[aá]rio|t[ií]tulo|nome)\s+(?:d[aoe]\s+)?/iu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .normalize("NFC");
  const deitico = !termo ? false : RE_DEITICO_INICIO.test(termo) || RE_DEITICO.test(termo);
  if (RE_DEITICO.test(termo)) {
    return { termo: "", contextual: true };
  }
  if (deitico) {
    termo = termo
      .replace(RE_DEITICO_INICIO, "")
      .replace(/^(?:compromissos?|eventos?)\s*/u, "")
      .trim();
  }
  if (/^(?:compromissos?|eventos?)$/u.test(termo)) {
    return { termo: "", contextual: true };
  }
  return { termo, contextual: deitico };
}

function termoDeAlteracao(trecho: string): string {
  return analisarReferencia(trecho).termo;
}

function ehPedidoDeRenomear(mensagem: string, semVerbo: string): boolean {
  if (/\brenomear\b/iu.test(mensagem)) return true;
  return /^(?:o\s+|a\s+)?(?:nome|t[ií]tulo)\b/iu.test(semVerbo.trim());
}

function termoDeNome(trecho: string): string {
  return termoDeAlteracao(
    trecho.replace(
      /^(?:o\s+|a\s+)?(?:nome|t[ií]tulo)(?:\s+d[aeo]\s+)?/iu,
      "",
    ),
  );
}

function montarCancelar(mensagem: string): Intencao {
  const semVerbo = mensagem.trim().replace(RE_CANCELAR, "");
  const { dia, semDia } = extrairDiaRecorteDoTexto(semVerbo);
  const ref = analisarReferencia(
    semDia
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^(?:o|a|os|as|da|do|de|na|no|em)\s+/iu, ""),
  );
  const base: IntencaoCancelar = ref.contextual
    ? { tipo: "cancelar", termo: ref.termo, contextual: true }
    : { tipo: "cancelar", termo: ref.termo };
  return dia ? { ...base, dia } : base;
}

const ORDINAIS_ESCOLHA: { re: RegExp; valor: number | "ultima" }[] = [
  { re: /^(?:a|o)?\s*(?:primeira|primeiro|1[ªºao]?)\s*[.!]?\s*$/iu, valor: 1 },
  { re: /^(?:a|o)?\s*(?:segunda|segundo|2[ªºao]?)\s*[.!]?\s*$/iu, valor: 2 },
  { re: /^(?:a|o)?\s*(?:terceira|terceiro|3[ªºao]?)\s*[.!]?\s*$/iu, valor: 3 },
  { re: /^(?:a|o)?\s*(?:quarta|quarto|4[ªºao]?)\s*[.!]?\s*$/iu, valor: 4 },
  { re: /^(?:a|o)?\s*(?:quinta|quinto|5[ªºao]?)\s*[.!]?\s*$/iu, valor: 5 },
  { re: /^(?:a|o)?\s*(?:sexta|sexto|6[ªºao]?)\s*[.!]?\s*$/iu, valor: 6 },
  { re: /^(?:a|o)?\s*(?:s[eé]tima|s[eé]timo|7[ªºao]?)\s*[.!]?\s*$/iu, valor: 7 },
  { re: /^(?:a|o)?\s*(?:oitava|oitavo|8[ªºao]?)\s*[.!]?\s*$/iu, valor: 8 },
  { re: /^(?:a|o)?\s*(?:nona|nono|9[ªºao]?)\s*[.!]?\s*$/iu, valor: 9 },
  { re: /^(?:a|o)?\s*(?:d[eé]cima|d[eé]cimo|10[ªºao]?)\s*[.!]?\s*$/iu, valor: 10 },
  { re: /^(?:a|o)?\s*[uú]ltim[oa]\s*[.!]?\s*$/iu, valor: "ultima" },
];

function termoDaEscolha(trecho: string): string {
  let limpo = trecho;
  for (const re of RES_INTERVALO_HORAS) {
    limpo = limpo.replace(new RegExp(re.source, "giu"), " ");
  }
  return limpo
    .replace(new RegExp(RE_HORA_PERIODO.source, "giu"), " ")
    .replace(new RegExp(RE_HORA_INICIO.source, "giu"), " ")
    .replace(new RegExp(RE_HORA_SO_AS.source, "giu"), " ")
    .replace(/[?.!,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:o|a|os|as|da|do|de|na|no|em|com)\s+/iu, "")
    .replace(/\s+(?:o|a|os|as|da|do|de|na|no|em|com)$/iu, "")
    .trim()
    .toLowerCase()
    .normalize("NFC");
}

/**
 * Resposta à lista “Qual você quer cancelar/alterar?”: posição, data, hora ou trecho do título.
 */
export function interpretarEscolhaLista(
  mensagem: string,
  agora: DateTime,
): FiltrosEscolha {
  void agora;
  const texto = mensagem.trim().toLowerCase().normalize("NFC");
  if (!texto) return { termo: "" };

  for (const { re, valor } of ORDINAIS_ESCOLHA) {
    if (re.test(texto)) {
      return valor === "ultima" ? { ultima: true, termo: "" } : { posicao: valor, termo: "" };
    }
  }

  const soNumero = /^(?:a|o)?\s*([1-9])\s*[.!]?\s*$/u.exec(texto);
  if (soNumero) {
    return { posicao: Number(soNumero[1]), termo: "" };
  }

  let resto = texto.replace(RE_CANCELAR, "").replace(RE_ALTERAR, "").trim();
  resto = resto.replace(RE_PREFIXO_ESCOLHA, "").trim();

  const { dia, semDia } = extrairDiaRecorteDoTexto(resto);
  const hora = extrairHoraInicio(semDia);
  const termoBruto = termoDaEscolha(semDia);
  const termo = !termoBruto || RE_DEITICO.test(termoBruto) ? "" : termoBruto;
  return {
    ...(dia ? { dia } : {}),
    ...(hora ? { hora } : {}),
    termo,
  };
}

function partirTermoDestinoAlteracao(
  semVerbo: string,
): { termoBruto: string; destinoBruto: string } | null {
  const para = /\s+(?:para|pra)\s+/iu.exec(semVerbo);
  if (para && para.index != null) {
    return {
      termoBruto: semVerbo.slice(0, para.index),
      destinoBruto: semVerbo.slice(para.index + para[0].length),
    };
  }

  const extremo = /\s+((?:a\s+partir|at[eé]|come[cç]a).+)$/iu.exec(semVerbo);
  if (extremo && extremo.index != null) {
    return {
      termoBruto: semVerbo.slice(0, extremo.index),
      destinoBruto: extremo[1],
    };
  }

  const emData = /\s+em\s+(?=(?:o\s+)?(?:dia\s+)?\d)/iu.exec(semVerbo);
  if (emData && emData.index != null) {
    return {
      termoBruto: semVerbo.slice(0, emData.index),
      destinoBruto: semVerbo.slice(emData.index + emData[0].length),
    };
  }

  const diaDestino =
    /(?<!(?:^|\s)(?:do|de))\s+(?:no\s+dia|dia)\s+(?=\d)/iu.exec(semVerbo);
  if (diaDestino && diaDestino.index != null) {
    return {
      termoBruto: semVerbo.slice(0, diaDestino.index),
      destinoBruto: semVerbo.slice(diaDestino.index + diaDestino[0].length),
    };
  }

  return null;
}

function montarAlterar(mensagem: string, agora: DateTime): Intencao {
  const semVerbo = mensagem.trim().replace(RE_ALTERAR, "");
  let termoBruto = semVerbo;
  let destinoBruto = "";

  const partido = partirTermoDestinoAlteracao(semVerbo);
  if (partido) {
    termoBruto = partido.termoBruto;
    destinoBruto = partido.destinoBruto;
  } else {
    const { dia, semDia } = extrairDiaRecorteDoTexto(termoBruto);
    if (ehPedidoDeRenomear(mensagem, semDia)) {
      const termo = termoDeNome(semDia);
      return dia
        ? { tipo: "alterar_titulo", termo, dia }
        : { tipo: "alterar_titulo", termo };
    }
    const ref = analisarReferencia(semDia);
    const base: IntencaoAlterarSemDestino = {
      tipo: "alterar_sem_destino",
      termo: ref.termo,
      ...(ref.contextual ? { contextual: true } : {}),
    };
    return dia ? { ...base, dia } : base;
  }

  const { dia, semDia } = extrairDiaRecorteDoTexto(termoBruto);
  if (ehPedidoDeRenomear(mensagem, semDia)) {
    const termo = termoDeNome(semDia);
    const novoTitulo = destinoBruto.trim()
      ? capitalizarTitulo(destinoBruto.trim())
      : undefined;
    const base: IntencaoAlterarTitulo = novoTitulo
      ? { tipo: "alterar_titulo", termo, novoTitulo }
      : { tipo: "alterar_titulo", termo };
    return dia ? { ...base, dia } : base;
  }
  const ref = analisarReferencia(semDia);
  const intervaloDestino = extrairIntervaloDeHoras(destinoBruto);
  if (
    intervaloDestino &&
    fimNaoPosteriorAoInicio(intervaloDestino.inicio, intervaloDestino.fim)
  ) {
    return { tipo: "horario_invalido" };
  }
  const destino = interpretarDestinoAlteracao(destinoBruto, agora);
  if (!destino) return { tipo: "desconhecida" };
  const contextual = ref.contextual || !ref.termo;
  if (!ref.termo && !contextual) return { tipo: "desconhecida" };
  const base: IntencaoAlterar = {
    tipo: "alterar",
    termo: ref.termo,
    destino,
    ...(contextual ? { contextual: true } : {}),
  };
  return dia ? { ...base, dia } : base;
}

type HorariosNoDia =
  | { tipo: "ok"; inicio: string; fim: string }
  | { tipo: "invalido" };

function horariosNoDia(dia: string, texto: string): HorariosNoDia | null {
  const base = DateTime.fromISO(dia, { zone: FUSO_DONO });
  if (!base.isValid) return null;

  const intervalo = extrairIntervaloDeHoras(texto);
  let inicio: DateTime;
  let fim: DateTime;

  if (intervalo) {
    if (fimNaoPosteriorAoInicio(intervalo.inicio, intervalo.fim)) {
      return { tipo: "invalido" };
    }
    inicio = base.set(intervalo.inicio);
    fim = base.set(intervalo.fim);
  } else {
    const começo = extrairHoraInicio(texto);
    if (!começo) return null;
    inicio = base.set(começo);
    const minutos = duracaoEmMinutos(texto) ?? 60;
    fim = inicio.plus({ minutes: minutos });
  }

  return { tipo: "ok", inicio: inicio.toISO()!, fim: fim.toISO()! };
}

function montarPontual(mensagem: string, texto: string, agora: DateTime): Intencao {
  const dia = diaDoPontual(texto, agora);
  if (!dia) return { tipo: "desconhecida" };
  const horarios = horariosNoDia(dia, texto);
  if (!horarios) return { tipo: "desconhecida" };
  if (horarios.tipo === "invalido") return { tipo: "horario_invalido" };

  return {
    tipo: "marcar_pontual",
    titulo: tituloDaMensagem(mensagem),
    inicio: horarios.inicio,
    fim: horarios.fim,
  };
}

/**
 * Completa uma Marcação pendente de horário: título conhecido + dia + Mensagem
 * com hora (ex.: "às 15h" ou "20 de dezembro às 15h").
 */
export function completarMarcacaoPontual(
  titulo: string,
  diaBase: string | undefined,
  mensagem: string,
  agora: DateTime,
):
  | IntencaoMarcarPontual
  | IntencaoMarcarPontualSemHora
  | IntencaoHorarioInvalido
  | IntencaoDesconhecida {
  const texto = mensagem
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    .trim()
    .toLowerCase();
  const dia = diaExplicitoNaMensagem(texto, agora) ?? diaBase;
  if (!dia) return { tipo: "desconhecida" };

  if (!mensagemTemHora(texto)) {
    return {
      tipo: "marcar_pontual_sem_hora",
      titulo: titulo.trim() || "Compromisso",
      dia,
    };
  }

  const horarios = horariosNoDia(dia, texto);
  if (!horarios) return { tipo: "desconhecida" };
  if (horarios.tipo === "invalido") return { tipo: "horario_invalido" };

  return {
    tipo: "marcar_pontual",
    titulo: titulo.trim() || "Compromisso",
    inicio: horarios.inicio,
    fim: horarios.fim,
  };
}

function rotuloDeIntervaloFalado(
  primeiroDia: string,
  ultimoDia: string,
): string {
  if (primeiroDia === ultimoDia) {
    const dt = DateTime.fromISO(primeiroDia, { zone: FUSO_DONO });
    return `${dt.day} de ${NOMES_MESES_PT[dt.month]}`;
  }
  const a = DateTime.fromISO(primeiroDia, { zone: FUSO_DONO });
  const b = DateTime.fromISO(ultimoDia, { zone: FUSO_DONO });
  if (a.month === b.month && a.year === b.year) {
    return `de ${a.day} a ${b.day} de ${NOMES_MESES_PT[a.month]}`;
  }
  return `de ${a.day} de ${NOMES_MESES_PT[a.month]} a ${b.day} de ${NOMES_MESES_PT[b.month]}`;
}

export function extrairPeriodoFalado(
  texto: string,
  agora: DateTime,
): PeriodoFalado | null {
  const intervalo = extrairIntervalo(texto, agora);
  if (intervalo?.tipo === "consulta_intervalo") {
    return {
      primeiroDia: intervalo.primeiroDia,
      ultimoDia: intervalo.ultimoDia,
      rotulo: rotuloDeIntervaloFalado(intervalo.primeiroDia, intervalo.ultimoDia),
    };
  }
  if (RE_FIM_DE_SEMANA.test(texto)) {
    const recorte = recorteFimDeSemana(agora);
    return { ...recorte, rotulo: "neste fim de semana" };
  }
  if (RE_PROXIMA_SEMANA.test(texto)) {
    const recorte = recorteProximaSemana(agora);
    return { ...recorte, rotulo: "da próxima semana" };
  }
  const proximos = RE_PROXIMOS_DIAS.exec(texto);
  if (proximos) {
    const n = Number(proximos[1]);
    if (n >= 1) {
      const recorte = recorteProximosDias(agora, n);
      return { ...recorte, rotulo: `nos próximos ${n} dias` };
    }
  }
  if (RE_ESTA_SEMANA.test(texto) || RE_SEMANA_SOLTA.test(texto)) {
    const recorte = recorteProximosDias(agora, 7);
    return { ...recorte, rotulo: "desta semana" };
  }
  const dia = diaExplicitoNaMensagem(texto, agora);
  if (dia) {
    let rotulo = rotuloDeIntervaloFalado(dia, dia);
    if (new RegExp(`${PALAVRA}depois de amanh[aã]${FIM_PALAVRA}`, "u").test(texto)) {
      rotulo = "depois de amanhã";
    } else if (new RegExp(`${PALAVRA}amanh[aã]${FIM_PALAVRA}`, "u").test(texto)) {
      rotulo = "amanhã";
    } else if (new RegExp(`${PALAVRA}hoje${FIM_PALAVRA}`, "u").test(texto)) {
      rotulo = "hoje";
    }
    return { primeiroDia: dia, ultimoDia: dia, rotulo };
  }
  const matchMes = RE_MES_SOLTO.exec(texto);
  if (matchMes) {
    const mes = mesDe(matchMes[2]);
    if (mes) {
      const recorte = recorteMes(mes, agora);
      const prep = /^\s*em\b/u.test(matchMes[1]) ? "em" : "de";
      return { ...recorte, rotulo: `${prep} ${NOMES_MESES_PT[mes]}` };
    }
  }
  return null;
}

function removerPeriodoDoTermo(resto: string): string {
  return resto
    .replace(new RegExp(RE_INTERVALO_NUM.source, "giu"), " ")
    .replace(new RegExp(RE_INTERVALO.source, "giu"), " ")
    .replace(new RegExp(RE_FIM_DE_SEMANA.source, "giu"), " ")
    .replace(new RegExp(RE_PROXIMA_SEMANA.source, "giu"), " ")
    .replace(new RegExp(RE_PROXIMOS_DIAS.source, "giu"), " ")
    .replace(new RegExp(RE_ESTA_SEMANA.source, "giu"), " ")
    .replace(new RegExp(RE_DATA.source, "giu"), " ")
    .replace(new RegExp(RE_DATA_NUM.source, "giu"), " ")
    .replace(new RegExp(RE_MES_SOLTO.source, "giu"), " ")
    .replace(
      new RegExp(
        `${PALAVRA}(?:depois de amanh[aã]|amanh[aã]|hoje)${FIM_PALAVRA}`,
        "giu",
      ),
      " ",
    )
    .replace(/[?!]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function comPeriodo<T extends { futuro: boolean }>(
  base: T,
  periodo: PeriodoFalado | null,
): T & {
  primeiroDia?: string;
  ultimoDia?: string;
  rotuloPeriodo?: string;
} {
  if (!periodo) return base;
  return {
    ...base,
    futuro: false,
    primeiroDia: periodo.primeiroDia,
    ultimoDia: periodo.ultimoDia,
    rotuloPeriodo: periodo.rotulo,
  };
}

function detectarFiltroTipo(
  texto: string,
): "viagens" | "reunioes" | null {
  const gatilho =
    /\b(?:mostrar|listar|ver|quais|minhas|meus)\b/u.test(texto) ||
    /\bmarcadas\b/u.test(texto);
  if (/\bviagens\b/u.test(texto) || (gatilho && /\bviagem\b/u.test(texto))) {
    return "viagens";
  }
  if (
    /\breuni[oõ]es\b/u.test(texto) ||
    (gatilho && /\breuni[aã]o\b/u.test(texto))
  ) {
    return "reunioes";
  }
  return null;
}

function interpretarBuscaLivre(
  texto: string,
  agora: DateTime,
): IntencaoBuscaLivre | IntencaoBuscaTermoInvalido | null {
  const eventos = RE_BUSCA_EVENTOS.exec(texto);
  let bruto: string | null = null;
  let preposicaoCom = false;
  if (eventos) {
    bruto = (eventos[1] ?? "").trim();
    preposicaoCom = /\s(?:com|sobre)\s/iu.test(eventos[0]);
  } else {
    const curta = RE_BUSCA_CURTA.exec(texto);
    if (!curta) return null;
    bruto = (curta[1] ?? "").trim();
  }
  const periodo = extrairPeriodoFalado(texto, agora);
  const termo = removerPeriodoDoTermo(bruto);
  if (!preposicaoCom) {
    const soMes = interpretarMesOuAno(termo) ?? interpretarMesOuAno(bruto);
    if (soMes) return null;
  }
  if (termo.length < 2 || termo.length > 50) {
    return { tipo: "busca_termo_invalido" };
  }
  return comPeriodo(
    { tipo: "busca_livre" as const, termo, futuro: true },
    periodo,
  );
}

function interpretarConsultaTodos(
  texto: string,
  agora: DateTime,
): IntencaoConsultaTodos | IntencaoPedirMes | null {
  const match = RE_LISTAR_MES.exec(texto);
  let resto: string | null = null;
  if (match) {
    resto = (match[1] ?? "").trim();
  } else {
    const mostrar = RE_MOSTRAR_COISA.exec(texto);
    if (mostrar) resto = mostrar[1];
  }
  if (!resto) return null;
  const parsed = interpretarMesOuAno(resto);
  if (!parsed) return null;
  if (parsed.mes == null && parsed.ano != null) {
    return { tipo: "pedir_mes", ano: parsed.ano };
  }
  if (parsed.mes == null) return null;
  const recorte = recorteMes(parsed.mes, agora, parsed.ano);
  const nome = NOMES_MESES_PT[parsed.mes];
  const rotuloPeriodo = parsed.ano
    ? `de ${nome} de ${parsed.ano}`
    : `de ${nome}`;
  return {
    tipo: "consulta_todos",
    futuro: false,
    primeiroDia: recorte.primeiroDia,
    ultimoDia: recorte.ultimoDia,
    rotuloPeriodo,
  };
}

function interpretarConsultaTipo(
  texto: string,
  agora: DateTime,
): IntencaoConsultaTipo | IntencaoTipoNaoReconhecido | null {
  const filtro = detectarFiltroTipo(texto);
  if (filtro) {
    const periodo = extrairPeriodoFalado(texto, agora);
    return comPeriodo(
      { tipo: "consulta_tipo" as const, filtro, futuro: true },
      periodo,
    );
  }
  const mostrar = RE_MOSTRAR_COISA.exec(texto);
  if (mostrar) {
    const coisa = mostrar[1]
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase();
    if (
      coisa === "viagem" ||
      coisa === "viagens" ||
      coisa === "reuniao" ||
      coisa === "reunioes"
    ) {
      return null;
    }
    return { tipo: "tipo_nao_reconhecido" };
  }
  return null;
}

function interpretarConsultaPeriodo(
  texto: string,
  agora: DateTime,
): IntencaoConsultaIntervalo | IntencaoConsultaTodos | null {
  if (RE_PROXIMA_SEMANA.test(texto)) {
    return { tipo: "consulta_intervalo", ...recorteProximaSemana(agora) };
  }
  const proximos = RE_PROXIMOS_DIAS.exec(texto);
  if (proximos) {
    const n = Number(proximos[1]);
    if (n >= 1) {
      return { tipo: "consulta_intervalo", ...recorteProximosDias(agora, n) };
    }
  }
  if (RE_PROXIMO_MES.test(texto)) {
    const recorte = recorteProximoMes(agora);
    return {
      tipo: "consulta_todos",
      futuro: false,
      primeiroDia: recorte.primeiroDia,
      ultimoDia: recorte.ultimoDia,
      rotuloPeriodo: "do próximo mês",
    };
  }
  if (RE_ESTE_MES.test(texto)) {
    const recorte = recorteMesAtual(agora);
    return {
      tipo: "consulta_todos",
      futuro: false,
      primeiroDia: recorte.primeiroDia,
      ultimoDia: recorte.ultimoDia,
      rotuloPeriodo: "deste mês",
    };
  }
  if (RE_FIM_DE_SEMANA.test(texto) && !RE_DATA.test(texto)) {
    return { tipo: "consulta_intervalo", ...recorteFimDeSemana(agora) };
  }
  if (RE_ESTA_SEMANA.test(texto) || RE_SEMANA_SOLTA.test(texto)) {
    return { tipo: "consulta_intervalo", ...recorteProximosDias(agora, 7) };
  }
  return null;
}

function interpretarConsultaComVerbo(
  texto: string,
  agora: DateTime,
): Intencao | null {
  const match = /^(?:consultar|consulta)\s+(.+)$/u.exec(texto);
  if (!match) return null;
  const resto = match[1].trim();
  const dia = diaExplicitoNaMensagem(resto, agora);
  if (dia) return { tipo: "consulta_dia", dia };
  const consultaDia = interpretarConsultaDia(resto, agora);
  if (consultaDia) return consultaDia;
  const intervalo = extrairIntervalo(resto, agora);
  if (intervalo) return intervalo;
  if (RE_FIM_DE_SEMANA.test(resto)) {
    return { tipo: "consulta_intervalo", ...recorteFimDeSemana(agora) };
  }
  return { tipo: "desconhecida" };
}

/**
 * Pedidos de listagem por tipo, busca livre, "mostrar mais" e verbo consultar.
 * Chamado depois de Marcação/Alteração/Cancelamento, para não roubar esses fluxos.
 */
export function interpretarListagem(
  texto: string,
  agora: DateTime,
): Intencao | null {
  if (RE_MOSTRAR_MAIS.test(texto)) {
    return { tipo: "mostrar_mais" };
  }
  const tipo = interpretarConsultaTipo(texto, agora);
  if (tipo && tipo.tipo === "consulta_tipo") return tipo;
  const periodo = interpretarConsultaPeriodo(texto, agora);
  if (periodo) return periodo;
  const todos = interpretarConsultaTodos(texto, agora);
  if (todos) return todos;
  const busca = interpretarBuscaLivre(texto, agora);
  if (busca) return busca;
  if (tipo) return tipo;
  return interpretarConsultaComVerbo(texto, agora);
}

/**
 * Interpretador por regras (PT-BR).
 * Consulta, Marcação, Alteração e Cancelamento por regras (PT-BR). Sem LLM.
 */
export function interpretarMensagem(
  mensagem: string,
  agora: DateTime,
): Intencao {
  const original = mensagem
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    .trim()
    .replace(RE_PREFIXO_PEDIDO, "");
  const texto = original.toLowerCase();

  if (RE_CONFIRMAR.test(texto)) {
    return { tipo: "confirmar" };
  }

  if (RE_RECUSAR.test(texto)) {
    return { tipo: "recusar" };
  }

  if (RE_ALTERAR.test(texto)) {
    return montarAlterar(original, agora);
  }

  if (RE_CANCELAR.test(texto)) {
    return montarCancelar(original);
  }

  if (RE_TEM_HORA.test(texto)) {
    return montarPontual(original, texto, agora);
  }

  const pedidoDeMarcacao = ehPedidoDeMarcacao(texto);
  const recorteIntervalo = extrairIntervalo(texto, agora);
  if (recorteIntervalo?.tipo === "consulta_intervalo") {
    const tituloViagem = mensagemFalaDeViagem(texto)
      ? tituloDaViagem(original)
      : tituloDaMensagem(original);
    const tituloSoViagem = /^viage(?:m|ns)$/iu.test(tituloViagem);
    if (pedidoDeMarcacao || (mensagemFalaDeViagem(texto) && !tituloSoViagem)) {
      return {
        tipo: "marcar_periodo",
        titulo: tituloViagem,
        primeiroDia: recorteIntervalo.primeiroDia,
        ultimoDia: recorteIntervalo.ultimoDia,
      };
    }
  }

  const listagem = interpretarListagem(texto, agora);
  if (listagem) {
    return listagem;
  }

  if (recorteIntervalo) {
    return recorteIntervalo;
  }

  const matchFeriado = RE_FERIADO.exec(texto);
  if (matchFeriado) {
    const dia = Number(matchFeriado[1]);
    const mes = mesDe(matchFeriado[2]);
    if (!mes || dia < 1 || dia > 31) {
      return { tipo: "desconhecida" };
    }
    try {
      const diaIso = resolverAnoDaData(dia, mes, agora);
      const recorte = recorteFeriado(diaIso);
      return { tipo: "consulta_intervalo", ...recorte };
    } catch {
      return { tipo: "desconhecida" };
    }
  }

  if (RE_FIM_DE_SEMANA.test(texto) && !RE_DATA.test(texto)) {
    const recorte = recorteFimDeSemana(agora);
    return { tipo: "consulta_intervalo", ...recorte };
  }

  const periodo = interpretarConsultaPeriodo(texto, agora);
  if (periodo) return periodo;

  if (pedidoDeMarcacao && mensagemFalaDeViagem(texto)) {
    const dia = diaExplicitoNaMensagem(texto, agora) ?? undefined;
    return {
      tipo: "marcar_periodo_sem_duracao",
      titulo: tituloDaViagem(original),
      ...(dia ? { dia } : {}),
    };
  }

  if (pedidoDeMarcacao) {
    const dia = diaExplicitoNaMensagem(texto, agora);
    if (dia) {
      return {
        tipo: "marcar_pontual_sem_hora",
        titulo: tituloDaMensagem(original),
        dia,
      };
    }
    return {
      tipo: "marcar_incompleta",
      titulo: tituloDaMensagem(original),
    };
  }

  const consultaDia = interpretarConsultaDia(texto, agora);
  if (consultaDia) {
    return consultaDia;
  }

  return { tipo: "desconhecida" };
}
