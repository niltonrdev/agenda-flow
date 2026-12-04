import { registerPlugin } from "@capacitor/core";

export type AuthSessionPlugin = {
  start: (opcoes: {
    url: string;
    callbackScheme: string;
  }) => Promise<{ callbackUrl: string }>;
  abrirUrl: (opcoes: { url: string }) => Promise<void>;
};

export const AuthSession = registerPlugin<AuthSessionPlugin>("AuthSession");
