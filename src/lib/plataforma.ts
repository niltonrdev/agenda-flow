export type CapacitorLike = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
};

export function ehPlataformaNativa(capacitor?: CapacitorLike | null): boolean {
  return capacitor?.isNativePlatform?.() === true;
}

export function ehIosNativo(capacitor?: CapacitorLike | null): boolean {
  if (!ehPlataformaNativa(capacitor)) return false;
  return capacitor?.getPlatform?.() === "ios";
}

export function ehUrlCalshow(url: string): boolean {
  return /^calshow:/i.test(url.trim());
}

/**
 * No app Capacitor o WKWebView não entrega `calshow:` ao Calendário.
 * Abrir via API nativa (`App.openUrl`). Na web (Safari/PWA) o `<a href>` basta.
 */
export async function abrirLinkCalendario(opcoes: {
  url: string;
  nativo: boolean;
  abrirNativo?: (url: string) => Promise<unknown>;
  abrirWeb?: (url: string) => void;
}): Promise<"nativo" | "web"> {
  if (opcoes.nativo && ehUrlCalshow(opcoes.url) && opcoes.abrirNativo) {
    await opcoes.abrirNativo(opcoes.url);
    return "nativo";
  }
  opcoes.abrirWeb?.(opcoes.url);
  return "web";
}
