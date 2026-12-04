import { registerPlugin } from "@capacitor/core";

/** Ponte JS do plugin iOS `AuthSession` (ASWebAuthenticationSession). */

export type AuthSessionPlugin = {
  start: (opcoes: {
    url: string;
    callbackScheme: string;
  }) => Promise<{ callbackUrl: string }>;
  abrirUrl: (opcoes: { url: string }) => Promise<void>;
};

export const AuthSession = registerPlugin<AuthSessionPlugin>("AuthSession");
