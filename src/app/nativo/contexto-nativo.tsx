"use client";

import { ehPlataformaNativa } from "@/lib/plataforma";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ContextoNativoValor = {
  nativo: boolean;
  online: boolean;
  compartilhar: (texto: string) => Promise<void>;
};

const ContextoNativo = createContext<ContextoNativoValor>({
  nativo: false,
  online: true,
  compartilhar: async () => undefined,
});

export function useNativo(): ContextoNativoValor {
  return useContext(ContextoNativo);
}

export function ProvedorNativo({ children }: { children: ReactNode }) {
  const [nativo, setNativo] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let vivo = true;
    void import("@capacitor/core").then(({ Capacitor }) => {
      if (vivo) setNativo(ehPlataformaNativa(Capacitor));
    });
    return () => {
      vivo = false;
    };
  }, []);

  const valor = useMemo<ContextoNativoValor>(
    () => ({
      nativo,
      online,
      compartilhar: async (texto: string) => {
        const url = "https://agendainteligente.net.br";
        if (nativo) {
          const { Share } = await import("@capacitor/share");
          await Share.share({
            title: "Agenda Inteligente",
            text: texto,
            url,
            dialogTitle: "Compartilhar",
          });
          return;
        }
        if (typeof navigator !== "undefined" && navigator.share) {
          await navigator.share({
            title: "Agenda Inteligente",
            text: texto,
            url,
          });
        }
      },
    }),
    [nativo, online],
  );

  return (
    <ContextoNativo.Provider value={valor}>
      <EfeitosNativosIos onOnline={setOnline} />
      {children}
      {nativo && !online ? <TelaOffline /> : null}
    </ContextoNativo.Provider>
  );
}

function TelaOffline() {
  return (
    <div className="nativo-offline" role="alert">
      <p>
        Sem conexão. A Agenda Inteligente precisa da internet para falar com o
        Google Agenda. Assim que a rede voltar, esta tela some.
      </p>
    </div>
  );
}

function EfeitosNativosIos({
  onOnline,
}: {
  onOnline: (online: boolean) => void;
}) {
  useEffect(() => {
    let cancelar: (() => void) | undefined;
    void iniciarEfeitosNativos(onOnline).then((fn) => {
      cancelar = fn;
    });
    return () => {
      cancelar?.();
    };
  }, [onOnline]);
  return null;
}

async function iniciarEfeitosNativos(
  onOnline: (online: boolean) => void,
): Promise<() => void> {
  const { Capacitor } = await import("@capacitor/core");
  if (!ehPlataformaNativa(Capacitor)) {
    return () => undefined;
  }

  const [{ App }, { StatusBar, Style }, { Network }, { Haptics, ImpactStyle }] =
    await Promise.all([
      import("@capacitor/app"),
      import("@capacitor/status-bar"),
      import("@capacitor/network"),
      import("@capacitor/haptics"),
    ]);

  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: "#13261D" });
  } catch {
    /* iOS ignora cor de fundo em alguns modos */
  }

  const status = await Network.getStatus();
  onOnline(status.connected);
  const rede = await Network.addListener("networkStatusChange", (evento) => {
    onOnline(evento.connected);
  });

  const { ESQUEMA_URL_IOS, urlInicioOAuthNativo, ticketDaUrlDeRetorno, resultadoOAuthDaUrlDeRetorno } =
    await import("@/lib/ios-nativo");
  const { deveInterceptarCliqueNativo } = await import("@/lib/nativo-cliente");
  const { abrirLinkCalendario } = await import("@/lib/plataforma");
  const { AuthSession } = await import("@/app/nativo/auth-session");

  async function concluirTicket(url: string) {
    const ticket = ticketDaUrlDeRetorno(url);
    const resultado = resultadoOAuthDaUrlDeRetorno(url);
    if (ticket) {
      const resposta = await fetch("/api/auth/google/troca", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket }),
      });
      window.location.assign(
        resposta.ok ? "/conversa?google=ok" : "/conversa?google=falha",
      );
      return;
    }
    if (resultado && resultado !== "ok") {
      window.location.assign(`/conversa?google=${resultado}`);
    }
  }

  async function iniciarLogin() {
    const url = urlInicioOAuthNativo(window.location.origin);
    try {
      const { callbackUrl } = await AuthSession.start({
        url,
        callbackScheme: ESQUEMA_URL_IOS,
      });
      await concluirTicket(callbackUrl);
    } catch {
      /* Dono fechou a janela de login do sistema */
    }
  }

  function aoClicar(evento: MouseEvent) {
    const alvo = evento.target;
    if (!(alvo instanceof Element)) return;
    const ancora = alvo.closest("a");
    if (ancora) {
      const href = ancora.getAttribute("href") ?? "";
      const tipo = deveInterceptarCliqueNativo(href, true);
      if (tipo === "login") {
        evento.preventDefault();
        evento.stopPropagation();
        void iniciarLogin();
        return;
      }
      if (tipo === "calshow") {
        evento.preventDefault();
        evento.stopPropagation();
        void abrirLinkCalendario({
          url: href,
          nativo: true,
          abrirNativo: (u) => AuthSession.abrirUrl({ url: u }),
        });
        return;
      }
    }
    if (alvo.closest(".conversa-sim, .conversa-nao")) {
      void Haptics.impact({ style: ImpactStyle.Medium });
    }
  }

  document.addEventListener("click", aoClicar, true);
  const urlAberta = await App.addListener("appUrlOpen", (evento) => {
    void concluirTicket(evento.url);
  });

  return () => {
    document.removeEventListener("click", aoClicar, true);
    void rede.remove();
    void urlAberta.remove();
  };
}
