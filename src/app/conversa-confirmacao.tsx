export const ROTULO_CONFIRMAR = "Confirmar";
export const ROTULO_CANCELAR_CONFIRMACAO = "Cancelar";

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
    </div>
  );
}
