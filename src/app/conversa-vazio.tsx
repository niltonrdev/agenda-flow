"use client";

import { EmblemaAgenda } from "@/app/marca";

export const SUGESTOES_CONVERSA = [
  { texto: "O que tenho hoje?", enviar: true },
  { texto: "Ver amanhã", enviar: true },
  { texto: "Próximos 7 dias", enviar: true },
  { texto: "Marcar compromisso", enviar: false },
] as const;

export const AVISO_CONFIRMACAO_VAZIO =
  "Nada é gravado, alterado ou cancelado sem a sua confirmação.";

export function saudacaoConversa(email: string | null, conectado: boolean): string {
  if (conectado && email) {
    const local = email.split("@")[0] ?? email;
    return `Olá, ${local}!`;
  }
  return "Olá!";
}

type Props = {
  email: string | null;
  conectado: boolean;
  onEnviar: (texto: string) => void;
  onPreencher: (texto: string) => void;
};

export function ConversaVazio({
  email,
  conectado,
  onEnviar,
  onPreencher,
}: Props) {
  return (
    <div className="conversa-vazio">
      <div className="conversa-vazio-marca">
        <EmblemaAgenda decorativo />
      </div>
      <h2 className="conversa-vazio-titulo">
        {saudacaoConversa(email, conectado)}
      </h2>
      <p className="conversa-vazio-texto">
        Pergunte sobre seus compromissos ou peça para marcar, alterar ou
        cancelar — por voz ou texto.
      </p>
      <p className="conversa-vazio-rotulo">Experimente perguntar</p>
      <div className="conversa-vazio-chips">
        {SUGESTOES_CONVERSA.map((item) => (
          <button
            key={item.texto}
            type="button"
            className="conversa-vazio-chip"
            onClick={() =>
              item.enviar ? onEnviar(item.texto) : onPreencher(item.texto)
            }
          >
            {item.texto}
          </button>
        ))}
      </div>
      <p className="conversa-vazio-aviso">{AVISO_CONFIRMACAO_VAZIO}</p>
    </div>
  );
}
