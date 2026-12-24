export const ROTULO_CONFIRMAR = "Confirmar";
export const ROTULO_CANCELAR_CONFIRMACAO = "Cancelar";
export const DICA_CONFIRMAR_POR_VOZ = 'Ou diga "sim" para confirmar';

export function pareceListaCompromissos(texto: string): boolean {
  if (/^Confirmação:/i.test(texto.trim())) return false;
  return /\d{1,2}h|\bdas \d|\bdia inteiro\b/i.test(texto);
}

export function rotuloAcaoConfirmacao(acao: string | undefined): string {
  if (!acao) return "Confirmar";
  if (acao.startsWith("cancelar")) return "Cancelar";
  if (acao.startsWith("alterar")) return "Alterar";
  if (acao.startsWith("marcar")) return "Marcar";
  return "Confirmar";
}

type Props = {
  visivel: boolean;
  carregando: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
};

export function BotoesConfirmacaoPendente({
  visivel,
  carregando,
  onConfirmar,
  onCancelar,
}: Props) {
  if (!visivel) return null;
  return (
    <div
      className="conversa-sim-nao"
      role="group"
      aria-label="Confirmar ou cancelar"
    >
      <button
        type="button"
        className="conversa-sim"
        onClick={onConfirmar}
        disabled={carregando}
        aria-busy={carregando}
      >
        {ROTULO_CONFIRMAR}
      </button>
      <button
        type="button"
        className="conversa-nao"
        onClick={onCancelar}
        disabled={carregando}
      >
        {ROTULO_CANCELAR_CONFIRMACAO}
      </button>
      <p className="balao-confirmacao-dica">{DICA_CONFIRMAR_POR_VOZ}</p>
    </div>
  );
}
