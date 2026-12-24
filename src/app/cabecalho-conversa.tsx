"use client";

import { MarcaCompacta } from "@/app/marca";
import {
  CAMINHO_INICIO,
  CAMINHO_PRIVACIDADE,
  CAMINHO_TERMOS,
} from "@/lib/urls-app";
import { useNativo } from "@/app/nativo/contexto-nativo";
import Link from "next/link";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

export function emailAbreviado(email: string): string {
  const local = email.split("@")[0] ?? email;
  if (local.length <= 14) return local;
  return `${local.slice(0, 12)}…`;
}

export function inicialDaConta(email: string | null, conectado: boolean): string {
  if (!conectado) return "D";
  const fonte = email?.trim() || "G";
  return fonte.slice(0, 1).toUpperCase();
}

type CabecalhoConversaProps = {
  conectado: boolean;
  email: string | null;
  credencialConfigurada: boolean;
  desconectando: boolean;
  onDesconectar: () => void;
  ajuda: ReactNode;
};

export function CabecalhoConversa({
  conectado,
  email,
  credencialConfigurada,
  desconectando,
  onDesconectar,
  ajuda,
}: CabecalhoConversaProps) {
  const [aberto, setAberto] = useState(false);
  const idPainel = useId();
  const botaoRef = useRef<HTMLButtonElement>(null);
  const { compartilhar } = useNativo();

  useEffect(() => {
    if (!aberto) return;
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key !== "Escape") return;
      evento.preventDefault();
      setAberto(false);
      botaoRef.current?.focus();
    }
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  const rotuloIndicador = conectado
    ? email
      ? `Conta conectada: ${email}. Abrir detalhes.`
      : "Conta Google conectada. Abrir detalhes."
    : "Demonstração. Abrir detalhes da conta.";

  function fechar() {
    setAberto(false);
    botaoRef.current?.focus();
  }

  return (
    <header className="conversa-topo" data-tutorial="topo">
      <div className="conversa-topo-linha">
        <MarcaCompacta />
        <div className="conversa-topo-acoes">
          <button
            ref={botaoRef}
            type="button"
            className={
              conectado
                ? "conversa-conta-indicador conversa-conta-indicador-ok"
                : "conversa-conta-indicador"
            }
            data-conta-indicador
            aria-expanded={aberto}
            aria-controls={idPainel}
            aria-label={rotuloIndicador}
            title={conectado ? (email ?? "Conta Google") : "Demonstração"}
            onClick={() => setAberto((atual) => !atual)}
          >
            <span className="conversa-conta-icone" aria-hidden="true">
              {inicialDaConta(email, conectado)}
            </span>
            <span className="conversa-conta-rotulo">
              {conectado ? (email ? emailAbreviado(email) : "Google") : "Demo"}
            </span>
          </button>
          {ajuda}
        </div>
      </div>

      {aberto ? (
        <button
          type="button"
          className="conversa-conta-scrim"
          aria-label="Fechar menu da conta"
          onClick={fechar}
        />
      ) : null}

      <div
        id={idPainel}
        className="conversa-conta-painel"
        data-conta-painel
        role="dialog"
        aria-modal={aberto}
        aria-label="Menu da conta"
        hidden={!aberto}
      >
        <div className="conversa-conta-alca" aria-hidden="true" />
        <div className="conversa-conta-cabeca">
          <span className="conversa-conta-avatar" aria-hidden="true">
            {inicialDaConta(email, conectado)}
          </span>
          <div>
            <p className="conversa-conta-email">
              {conectado
                ? (email ?? "Conta Google")
                : "Demonstração"}
            </p>
            <p
              className={
                conectado
                  ? "conversa-conta-status"
                  : "conversa-conta-status conversa-conta-status-demo"
              }
            >
              {conectado
                ? "Conectado ao Google Agenda"
                : "Calendário de exemplo"}
            </p>
          </div>
        </div>
        {conectado ? (
          <p className="conversa-conta-nota">
            {email
              ? `Conectado como ${email}.`
              : "Conta Google conectada. Reconecte para ver o e-mail desta conta."}{" "}
            As consultas leem suas agendas visíveis e novos compromissos são
            salvos na agenda principal.
          </p>
        ) : (
          <p className="conversa-conta-nota conversa-demo">
            Demonstração somente leitura: calendário de exemplo no servidor,
            sem gravar. Não é um calendário deste aparelho.
          </p>
        )}
        <div className="conversa-conta-lista conversa-conta-acoes">
          <button
            type="button"
            className="conversa-conta-item conversa-google-link"
            onClick={() =>
              void compartilhar(
                email
                  ? `Agenda Inteligente conectada como ${email}.`
                  : "Agenda Inteligente — conversa com o Google Agenda.",
              )
            }
          >
            Compartilhar app
          </button>
          <Link className="conversa-conta-item conversa-google-link" href={CAMINHO_INICIO}>
            Voltar ao início
          </Link>
          <Link className="conversa-conta-item conversa-google-link" href={CAMINHO_PRIVACIDADE}>
            Privacidade
          </Link>
          <Link className="conversa-conta-item conversa-google-link" href={CAMINHO_TERMOS}>
            Termos de uso
          </Link>
          {!conectado && credencialConfigurada ? (
            <a className="conversa-conta-item conversa-google-link" href="/api/auth/google">
              Conectar Google
            </a>
          ) : null}
        </div>
        {conectado ? (
          <button
            type="button"
            className="conversa-conta-sair conversa-sair"
            onClick={onDesconectar}
            disabled={desconectando}
          >
            {desconectando ? "Saindo…" : "Desconectar"}
          </button>
        ) : null}
      </div>
    </header>
  );
}
