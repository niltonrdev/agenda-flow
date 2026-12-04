import type { CapacitorConfig } from "@capacitor/cli";

/**
 * O app Next.js tem rotas de API (`/api/auth/*`, `/api/conversa`) e cookie
 * OAuth httpOnly. Export estático quebraria login e a Conversa. Por isso o
 * WKWebView carrega a origem de produção na Vercel (`server.url`).
 * `webDir` só entra no fallback offline (`errorPath`).
 *
 * Bundle ID alinhado a `src/lib/ios-nativo.ts` (`com.niltonrdev.agendainteligente`).
 */
const config: CapacitorConfig = {
  appId: "com.niltonrdev.agendainteligente",
  appName: "Agenda Inteligente",
  webDir: "public",
  server: {
    url: "https://agendainteligente.net.br",
    cleartext: false,
    errorPath: "offline.html",
    allowNavigation: ["agendainteligente.net.br"],
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#1c2a24",
    preferredContentMode: "mobile",
    scheme: "App",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#1c2a24",
      showSpinner: false,
      launchAutoHide: true,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#1c2a24",
    },
    LocalNotifications: {
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#2f6b4f",
    },
  },
};

export default config;
