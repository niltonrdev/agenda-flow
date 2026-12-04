import {
  appleAppId,
  APPLE_TEAM_ID_PLACEHOLDER,
  BUNDLE_ID_IOS,
  CAMINHO_OAUTH_NATIVO,
  destinoAposCallbackOAuth,
  ESQUEMA_URL_IOS,
  NOME_EXIBIDO_IOS,
  ORIGEM_PRODUCAO,
  resultadoOAuthDaUrlDeRetorno,
  ticketDaUrlDeRetorno,
  urlEsquemaOAuthNativo,
  urlInicioOAuthNativo,
  urlTrocaOAuth,
  urlUniversalOAuthNativo,
} from "@/lib/ios-nativo";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("identidade iOS", () => {
  it("usa bundle ID reverso estável e o nome Agenda Inteligente", () => {
    expect(BUNDLE_ID_IOS).toBe("com.niltonrdev.agendainteligente");
    expect(NOME_EXIBIDO_IOS).toBe("Agenda Inteligente");
    expect(ESQUEMA_URL_IOS).toBe(BUNDLE_ID_IOS);
    expect(ORIGEM_PRODUCAO).toBe("https://agendainteligente.net.br");
    expect(appleAppId()).toBe(`${APPLE_TEAM_ID_PLACEHOLDER}.${BUNDLE_ID_IOS}`);
    expect(appleAppId("ABCDE12345")).toBe(
      "ABCDE12345.com.niltonrdev.agendainteligente",
    );
    const capacitor = readFileSync(
      path.join(process.cwd(), "capacitor.config.ts"),
      "utf8",
    );
    expect(capacitor).toContain(`appId: "${BUNDLE_ID_IOS}"`);
    expect(capacitor).toContain(`appName: "${NOME_EXIBIDO_IOS}"`);
    expect(capacitor).toContain('url: "https://agendainteligente.net.br"');
  });
});

describe("URLs do login nativo", () => {
  it("o início nativo só acrescenta nativo=1 na rota web já existente", () => {
    expect(urlInicioOAuthNativo(ORIGEM_PRODUCAO)).toBe(
      `${ORIGEM_PRODUCAO}/api/auth/google?nativo=1`,
    );
    expect(urlTrocaOAuth(ORIGEM_PRODUCAO)).toBe(
      `${ORIGEM_PRODUCAO}/api/auth/google/troca`,
    );
    expect(CAMINHO_OAUTH_NATIVO).toBe("/app/oauth-nativo");
  });

  it("depois do callback nativo o Dono volta pelo esquema, não pela WebView", () => {
    const ticket = "abc.def";
    expect(
      destinoAposCallbackOAuth({
        nativo: true,
        origem: ORIGEM_PRODUCAO,
        resultado: "ok",
        ticket,
      }),
    ).toBe(urlEsquemaOAuthNativo("ok", ticket));
    expect(urlEsquemaOAuthNativo("ok", ticket)).toMatch(
      /^com\.niltonrdev\.agendainteligente:\/\/oauth\?/,
    );
    expect(
      destinoAposCallbackOAuth({
        nativo: false,
        origem: ORIGEM_PRODUCAO,
        resultado: "ok",
      }),
    ).toBe(`${ORIGEM_PRODUCAO}/conversa?google=ok`);
  });

  it("lê o ticket do esquema e do Universal Link", () => {
    const ticket = "tkt-um";
    expect(ticketDaUrlDeRetorno(urlEsquemaOAuthNativo("ok", ticket))).toBe(
      ticket,
    );
    expect(
      ticketDaUrlDeRetorno(urlUniversalOAuthNativo(ORIGEM_PRODUCAO, ticket)),
    ).toBe(ticket);
    expect(
      ticketDaUrlDeRetorno(`${ESQUEMA_URL_IOS}://oauth?google=falha`),
    ).toBe(null);
    expect(
      resultadoOAuthDaUrlDeRetorno(`${ESQUEMA_URL_IOS}://oauth?google=negado`),
    ).toBe("negado");
  });
});
