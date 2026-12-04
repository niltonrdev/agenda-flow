import { lembreteAposConfirmacao } from "@/lib/lembrete-nativo";
import { ehPlataformaNativa } from "@/lib/plataforma";
import type { ConfirmacaoPendente } from "@/domain/confirmacao";

export async function agendarLembreteSeNativo(
  proposta: ConfirmacaoPendente | null,
): Promise<boolean> {
  const { Capacitor } = await import("@capacitor/core");
  if (!ehPlataformaNativa(Capacitor)) return false;
  const lembrete = lembreteAposConfirmacao(proposta);
  if (!lembrete) return false;

  const { LocalNotifications } = await import("@capacitor/local-notifications");
  const permissao = await LocalNotifications.requestPermissions();
  if (permissao.display !== "granted") return false;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: lembrete.id,
        title: lembrete.titulo,
        body: lembrete.corpo,
        schedule: { at: new Date(lembrete.emMs) },
        extra: { origem: "agenda-inteligente" },
      },
    ],
  });
  return true;
}
