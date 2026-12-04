import type { ConfirmacaoPendente } from "@/domain/confirmacao";

export const ANTECEDENCIA_LEMBRETE_MS = 15 * 60 * 1000;

export type LembreteNativo = {
  id: number;
  titulo: string;
  corpo: string;
  emMs: number;
};

function instanteDeIso(iso: string): number | null {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

function inicioDoDiaCivil(dia: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(dia)) return null;
  const ms = Date.parse(`${dia}T09:00:00-03:00`);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Só agenda lembrete depois de uma Marcação ou Alteração gravada.
 * Cancelar não gera notificação. Só ativo no cliente nativo.
 */
export function lembreteAposConfirmacao(
  proposta: ConfirmacaoPendente | null,
  agora = Date.now(),
): LembreteNativo | null {
  if (!proposta) return null;

  if (proposta.acao === "marcar_pontual" || proposta.acao === "alterar_pontual") {
    const inicio = instanteDeIso(proposta.inicio);
    if (inicio == null) return null;
    const emMs = inicio - ANTECEDENCIA_LEMBRETE_MS;
    if (emMs <= agora) return null;
    return {
      id: Math.floor(inicio / 1000) % 2_147_483_647,
      titulo: proposta.titulo,
      corpo: "Compromisso em 15 minutos.",
      emMs,
    };
  }

  if (proposta.acao === "marcar_periodo" || proposta.acao === "alterar_periodo") {
    const inicio = inicioDoDiaCivil(proposta.primeiroDia);
    if (inicio == null) return null;
    const emMs = inicio - ANTECEDENCIA_LEMBRETE_MS;
    if (emMs <= agora) return null;
    return {
      id: Number(proposta.primeiroDia.replaceAll("-", "")) % 2_147_483_647,
      titulo: proposta.titulo,
      corpo: "Período começa hoje.",
      emMs,
    };
  }

  return null;
}
