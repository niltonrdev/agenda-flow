"use client";

import { CAMINHO_CONVERSA } from "@/lib/urls-app";
import { ticketDaUrlDeRetorno } from "@/lib/ios-nativo";
import { useEffect, useState } from "react";

/**
 * Universal Link de volta ao app. Na WebView, troca o ticket e vai à Conversa.
 * Se aberto no Safari (sem Capacitor), o cookie da sessão do callback já
 * pode existir neste host — ainda assim tentamos a troca e seguimos.
 */
export default function PaginaOAuthNativo() {
  const [aviso, setAviso] = useState("Voltando à Agenda…");

  useEffect(() => {
    const ticket = ticketDaUrlDeRetorno(window.location.href);
    if (!ticket) {
      window.location.replace(`${CAMINHO_CONVERSA}?google=falha`);
      return;
    }

    void fetch("/api/auth/google/troca", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
    })
      .then(async (resposta) => {
        if (!resposta.ok) {
          window.location.replace(`${CAMINHO_CONVERSA}?google=falha`);
          return;
        }
        window.location.replace(`${CAMINHO_CONVERSA}?google=ok`);
      })
      .catch(() => {
        setAviso("Não foi possível concluir o login. Tente de novo no app.");
      });
  }, []);

  return (
    <div className="entrada-shell">
      <p className="entrada-aguarde">{aviso}</p>
    </div>
  );
}
